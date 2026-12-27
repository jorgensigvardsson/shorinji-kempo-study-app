import { useContext, useEffect, useState } from "react";
import { Alert, Button, Card, Form, Spinner } from "react-bootstrap";
import { Link, useParams } from "react-router-dom";
import { TranslatorContext } from "./i18n";
import { getSyncManager } from "./sync/manager";
import { AdminRequestError, type AdminOrgTree, type AdminUser as User, type PublicBranch } from "./sync/backend";
import { ROLE_ADMIN, ROLE_WSKO_ADMIN, administeredBranches, administeredFederations, branchAdmin, coversEverything, federationAdmin } from "./roles";
import Loading from "./components/Loading";
import FederationFlag from "./components/FederationFlag";
import RenamePencil from "./components/RenamePencil";
import { memberNameRefusal } from "./adminOrgRefusal";
import InlineNameEditor from "./components/InlineNameEditor";

// Display names for the OIDC providers; "email" is translated inline.
const providerDisplayName: Record<string, string> = {
  google: "Google",
  microsoft: "Microsoft",
};

// The placeholder an account carries between an admin creating it and the member
// first signing in. It is not a way to sign in and so is not a sign-in method:
// the page reports its presence as what it means — nobody has been here yet —
// rather than listing it beside Google and Microsoft.
const INVITE_PROVIDER = "invite";

// A role this page can offer, with the reason it is or is not on the table.
interface Grant {
  role: string;
  label: string;
  offered: boolean;
}

// One member, and everything an admin may do to their standing. Which of those
// controls appears depends on what the caller's roles cover — and every one of
// them is checked again by the server against what they actually cover.
const AdminUser = () => {
  const translator = useContext(TranslatorContext);
  const { id = "" } = useParams<{ id: string }>();
  const callerRoles = getSyncManager().getBackendUserInfo()?.roles ?? [];
  const callerEmail = getSyncManager().getBackendUserInfo()?.email ?? "";

  const [user, setUser] = useState<User | null>(null);
  // The organization is fetched alongside the user because a branch id is not
  // something to show anybody: the tree turns it into the name of a club and the
  // federation above it.
  const [tree, setTree] = useState<AdminOrgTree | null>(null);
  // Every branch by name, which is public, for naming a role held over one that
  // the caller's own tree leaves out.
  const [publicBranches, setPublicBranches] = useState<PublicBranch[]>([]);
  const [missing, setMissing] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [renaming, setRenaming] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [loggedOut, setLoggedOut] = useState(false);

  // A move is picked, then confirmed, since it emails the member. Once made, the
  // page says whether that email got out — the one part an admin may have to
  // finish by hand.
  const [moveTo, setMoveTo] = useState("");
  const [confirmMove, setConfirmMove] = useState(false);
  const [moved, setMoved] = useState<{ notified: boolean } | null>(null);

  // Bumped to ask again, so a retry re-runs the effect rather than firing a
  // second request beside it.
  const [attempt, setAttempt] = useState(0);

  // Both requests go out together and the effect can abandon their answers, so
  // walking from one member to the next cannot leave the slower reply on top of
  // the newer one.
  useEffect(() => {
    let current = true;
    void (async () => {
      try {
        const [fetchedUser, fetchedTree, fetchedBranches] = await Promise.all([
          getSyncManager().adminGetUser(id),
          getSyncManager().adminOrgTree(),
          // Only names hang on this, so the page stands without it.
          getSyncManager().listBranches().catch((): PublicBranch[] => []),
        ]);
        if (!current) return;
        setUser(fetchedUser);
        setTree(fetchedTree);
        setPublicBranches(fetchedBranches);
        setRenaming(false);
        setMoveTo("");
        setConfirmMove(false);
        setMoved(null);
        setLoadError(false);
        setMissing(false);
      } catch (err) {
        if (!current) return;
        const notThere = err instanceof AdminRequestError && err.status === 404;
        setMissing(notThere);
        setLoadError(!notThere);
      }
    })();
    return () => { current = false; };
  }, [id, attempt]);

  const retry = () => { setLoadError(false); setAttempt(n => n + 1); };

  const refusal = (err: unknown): string => {
    if (err instanceof AdminRequestError) {
      if (err.status === 409) return translator.translate("Du kan inte ta bort din egen administratörsroll.");
      if (err.status === 403) return translator.translate("Du har inte behörighet att göra det.");
    }
    return translator.translate("Ändringen kunde inte sparas. Försök igen.");
  };

  const act = async (run: () => Promise<void>, after?: () => void) => {
    setBusy(true);
    setError(null);
    try {
      await run();
      after?.();
    } catch (err) {
      setError(refusal(err));
    } finally {
      setBusy(false);
    }
  };

  if (missing) {
    return (
      <div>
        <p className="text-body-secondary">{translator.translate("Den här användaren finns inte, eller så har du inte behörighet till den.")}</p>
        <Link to="/admin/organization">{translator.translate("Till organisationen")}</Link>
      </div>
    );
  }

  if (loadError) {
    return (
      <div>
        <p className="text-danger">{translator.translate("Kunde inte hämta användaren.")}</p>
        <Button variant="outline-secondary" onClick={retry}>{translator.translate("Försök igen")}</Button>
      </div>
    );
  }

  if (user === null) {
    return <Loading />;
  }

  // Where this member sits, resolved through the tree the caller was served — so
  // a branch they cannot see is one they cannot name either.
  const federation = tree?.federations.find(f => f.branches.some(b => b.id === user.branchId));
  const branch = federation?.branches.find(b => b.id === user.branchId)
    ?? tree?.wskoBranches.find(b => b.id === user.branchId);

  const atWSKO = coversEverything(callerRoles);
  const coversFederation = (fid: string) => atWSKO || administeredFederations(callerRoles).includes(fid);
  const coversBranch = (bid: string) =>
    atWSKO
    || administeredBranches(callerRoles).includes(bid)
    || (federation !== undefined && coversFederation(federation.id));

  const isSelf = user.email.toLowerCase() === callerEmail.toLowerCase();

  // Where this member could be moved: every branch the caller covers except the
  // one they are in. The server asks for authority over both ends, and the end
  // they leave is already covered — the caller could not see them otherwise. So
  // a federation admin is offered their own federation's branches, a WSKO admin
  // every branch, and a branch admin, whose one branch is both ends, nothing.
  const coversDestination = (bid: string, fid?: string) =>
    atWSKO
    || administeredBranches(callerRoles).includes(bid)
    || (fid !== undefined && administeredFederations(callerRoles).includes(fid));
  const destinationGroups = [
    ...(tree?.federations ?? []).map(f => ({
      key: f.id,
      label: f.name,
      branches: f.branches.filter(b => b.id !== user.branchId && coversDestination(b.id, f.id)),
    })),
    {
      key: "",
      label: "WSKO",
      branches: (tree?.wskoBranches ?? []).filter(b => b.id !== user.branchId && coversDestination(b.id)),
    },
  ].filter(g => g.branches.length > 0);
  const moveTarget = destinationGroups.flatMap(g => g.branches).find(b => b.id === moveTo);

  // The roles on offer, narrowest first. Each is grantable exactly where the
  // server says it is — authority over the scope the role confers — with one
  // rule that does not follow from scope: the technical superuser is handed out
  // by admins alone, or a WSKO admin could grant themselves the one power their
  // own role withholds.
  const grantsHere: Grant[] = [
    ...(user.branchId !== undefined && user.branchId !== "" && branch !== undefined ? [{
      role: branchAdmin(user.branchId),
      label: `${translator.translate("Administratör för")} ${branch.name}`,
      offered: coversBranch(user.branchId),
    }] : []),
    ...(federation !== undefined ? [{
      role: federationAdmin(federation.id),
      label: `${translator.translate("Administratör för")} ${federation.name}`,
      offered: coversFederation(federation.id),
    }] : []),
    { role: ROLE_WSKO_ADMIN, label: translator.translate("Administratör för hela WSKO"), offered: atWSKO },
    { role: ROLE_ADMIN, label: translator.translate("Teknisk administratör"), offered: callerRoles.includes(ROLE_ADMIN) },
  ];

  // Whatever they hold somewhere other than where they train. Never on offer,
  // but always shown: a role this page kept quiet about would be one nobody
  // could find, let alone take back.
  const elsewhere = (role: string) => user.roles.includes(role) && !grantsHere.some(g => g.role === role);
  const grants: Grant[] = [
    ...grantsHere,
    ...administeredBranches(user.roles).filter(bid => elsewhere(branchAdmin(bid))).map(bid => {
      const known = publicBranches.find(b => b.id === bid);
      const above = tree?.federations.find(f => f.branches.some(b => b.id === bid));
      const name = known?.name ?? [...(above?.branches ?? []), ...(tree?.wskoBranches ?? [])].find(b => b.id === bid)?.name ?? bid;
      return {
        role: branchAdmin(bid),
        label: `${translator.translate("Administratör för")} ${name}`,
        offered: coversDestination(bid, above?.id ?? known?.federationId),
      };
    }),
    ...administeredFederations(user.roles).filter(fid => elsewhere(federationAdmin(fid))).map(fid => ({
      role: federationAdmin(fid),
      label: `${translator.translate("Administratör för")} ${
        tree?.federations.find(f => f.id === fid)?.name
        ?? publicBranches.find(b => b.federationId === fid)?.federationName ?? fid}`,
      offered: coversFederation(fid),
    })),
  ];

  // What a move takes with it: their authority over the branch they leave.
  const administersOwnBranch = user.branchId !== undefined && user.branchId !== "" && user.roles.includes(branchAdmin(user.branchId));

  const setRole = (role: string, held: boolean) => {
    // The whole set goes over, not a flag, so a role nobody touched here —
    // authority over some other branch — is carried through rather than dropped.
    const next = held
      ? Array.from(new Set([...user.roles, role]))
      : user.roles.filter(r => r !== role);
    void act(
      () => getSyncManager().adminSetRoles(user.id, next),
      () => setUser({ ...user, roles: next }));
  };

  const saveName = (name: string) => {
    // Not `act`: its 409 means a role, and a name has its own 409 to tell.
    setBusy(true);
    setError(null);
    void (async () => {
      try {
        await getSyncManager().adminUpdateDisplayName(user.id, name);
        setUser({ ...user, displayName: name });
        setRenaming(false);
      } catch (err) {
        setError(memberNameRefusal(err, translator));
      } finally {
        setBusy(false);
      }
    })();
  };

  const forceLogout = () => {
    void act(
      () => getSyncManager().adminLogoutUser(user.id),
      () => { setConfirmLogout(false); setLoggedOut(true); });
  };

  const move = () => {
    if (moveTarget === undefined) return;
    // Not `act`: its 409 means a role, and a move has its own refusals to tell.
    setBusy(true);
    setError(null);
    setMoved(null);
    void (async () => {
      try {
        const notified = await getSyncManager().adminMoveUser(user.id, moveTarget.id);
        // The server has taken their authority over the branch they left.
        setUser({
          ...user, branchId: moveTarget.id,
          roles: user.roles.filter(r => user.branchId === undefined || r !== branchAdmin(user.branchId)),
        });
        setMoveTo("");
        setConfirmMove(false);
        setMoved({ notified });
      } catch (err) {
        const status = err instanceof AdminRequestError ? err.status : 0;
        setError(status === 403 ? translator.translate("Du har inte behörighet att göra det.")
          : status === 429 ? translator.translate("För många på kort tid. Vänta en stund och försök igen.")
          : translator.translate("Ändringen kunde inte sparas. Försök igen."));
      } finally {
        setBusy(false);
      }
    })();
  };

  const providerLabel = (p: string) => p === "email" ? translator.translate("E-post") : (providerDisplayName[p] ?? p);
  const signInMethods = Object.entries(user.linkedIdentities).filter(([provider]) => provider !== INVITE_PROVIDER);

  return (
    <div className="app-content-page organization-detail-page">
      {renaming ? (
        <div className="mb-2">
          <InlineNameEditor translator={translator} initial={user.displayName} busy={busy}
                            onSave={saveName} onCancel={() => setRenaming(false)} />
        </div>
      ) : (
        <div className="d-flex align-items-center gap-1 mb-2">
          {/* An OIDC member's name comes from Google or Microsoft, which would
              put its own back at the next sign-in — so it gets no pencil, and the
              heading says why for anyone who wonders. */}
          <h1 className="app-page-heading mb-0" title={user.oidc ? translator.translate("Namnet hanteras av inloggningsleverantören.") : undefined}>
            {user.displayName || user.email}
          </h1>
          {!user.oidc && (
            <RenamePencil translator={translator} disabled={busy} onClick={() => { setRenaming(true); setError(null); }} />
          )}
        </div>
      )}
      <p className="text-secondary">
        {branch !== undefined
          ? <Link to={`/admin/branches/${encodeURIComponent(branch.id)}/members`}>{branch.name}</Link>
          : translator.translate("Ingen klubb")}
        {federation !== undefined && <> · <FederationFlag federationId={federation.id} className="me-1" />{federation.name}</>}
      </p>

      {error !== null && <p className="text-danger">{error}</p>}
      {moved !== null && (
        <Alert variant={moved.notified ? "success" : "warning"} dismissible onClose={() => setMoved(null)}>
          {moved.notified
            ? translator.translate("Medlemmen har flyttats och har fått ett mejl om det.")
            : translator.translate("Medlemmen har flyttats, men mejlet kunde inte skickas. Berätta gärna själv.")}
        </Alert>
      )}

      <Card className="mb-3">
        <Card.Body className="d-flex flex-column gap-3">
          <div>
            <div className="small text-body-secondary">{translator.translate("E-post")}</div>
            <a href={`mailto:${user.email}`} className="text-break">{user.email}</a>
          </div>

          <div>
            <div className="small text-body-secondary">{translator.translate("Inloggningssätt")}</div>
            {signInMethods.length === 0 ? (
              <div className="small">{translator.translate("Har inte loggat in ännu. Kontot väntar på e-postadressen ovan.")}</div>
            ) : signInMethods.map(([provider, identity]) => (
              <div key={provider} className="text-break small">
                {providerLabel(provider)}: {identity.email || identity.sub}
              </div>
            ))}
          </div>
        </Card.Body>
      </Card>

      {destinationGroups.length > 0 && (
        <Card className="mb-3">
          <Card.Header>{translator.translate("Byt klubb")}</Card.Header>
          <Card.Body>
            {confirmMove && moveTarget !== undefined ? (
              <div className="d-flex gap-2 align-items-center flex-wrap">
                <span>{translator.translate("Flytta medlemmen till {0}? Medlemmen får ett mejl om flytten.", { params: [moveTarget.name] })}</span>
                {administersOwnBranch && (
                  <span>{translator.translate("Medlemmen är administratör för {0} och förlorar den rollen vid flytten.", { params: [branch?.name ?? ""] })}</span>
                )}
                <Button size="sm" variant="primary" disabled={busy} onClick={move}>
                  {busy ? <Spinner size="sm" /> : translator.translate("Ja, flytta")}
                </Button>
                <Button size="sm" variant="outline-secondary" disabled={busy} onClick={() => setConfirmMove(false)}>
                  {translator.translate("Avbryt")}
                </Button>
              </div>
            ) : (
              <div className="d-flex gap-2" style={{ maxWidth: "28rem" }}>
                <Form.Select
                  size="sm"
                  value={moveTo}
                  disabled={busy}
                  aria-label={translator.translate("Flytta till")}
                  onChange={e => setMoveTo(e.target.value)}
                >
                  <option value="">{translator.translate("Välj klubb")}</option>
                  {destinationGroups.map(g => (
                    <optgroup key={g.key} label={g.label}>
                      {g.branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </optgroup>
                  ))}
                </Form.Select>
                <Button size="sm" variant="outline-primary" disabled={busy || moveTarget === undefined}
                        onClick={() => setConfirmMove(true)}>
                  {translator.translate("Flytta")}
                </Button>
              </div>
            )}
          </Card.Body>
        </Card>
      )}

      <Card className="mb-3">
        <Card.Header>{translator.translate("Behörigheter")}</Card.Header>
        <Card.Body className="d-flex flex-column gap-2">
          {grants.filter(g => g.offered || user.roles.includes(g.role)).map(grant => {
            const held = user.roles.includes(grant.role);
            // Somebody can hold a role this caller cannot grant — appointed from
            // further up. It is shown, so the page tells the truth about their
            // standing, but not as something to switch off.
            const locked = !grant.offered
              || (isSelf && held && (grant.role === ROLE_ADMIN || grant.role === ROLE_WSKO_ADMIN));
            return (
              <Form.Check
                key={grant.role}
                type="switch"
                id={`grant-${grant.role}`}
                label={grant.label}
                checked={held}
                disabled={busy || locked}
                title={isSelf && held ? translator.translate("Du kan inte ta bort din egen administratörsroll.") : undefined}
                onChange={e => setRole(grant.role, e.target.checked)}
              />
            );
          })}
        </Card.Body>
      </Card>

      <Card>
        <Card.Header>{translator.translate("Sessioner")}</Card.Header>
        <Card.Body>
          {loggedOut ? (
            <span className="text-success">{translator.translate("Utloggad")}</span>
          ) : confirmLogout ? (
            <div className="d-flex gap-2 align-items-center flex-wrap">
              <span>{translator.translate("Logga ut användaren på alla enheter?")}</span>
              <Button size="sm" variant="danger" disabled={busy} onClick={forceLogout}>
                {busy ? <Spinner size="sm" /> : translator.translate("Ja, logga ut")}
              </Button>
              <Button size="sm" variant="outline-secondary" disabled={busy} onClick={() => setConfirmLogout(false)}>
                {translator.translate("Avbryt")}
              </Button>
            </div>
          ) : (
            <Button size="sm" variant="outline-warning" disabled={busy}
                    title={translator.translate("Loggar ut användaren på alla enheter. En pågående session kan vara aktiv i upp till en timme till.")}
                    onClick={() => setConfirmLogout(true)}>
              {translator.translate("Logga ut")}
            </Button>
          )}
        </Card.Body>
      </Card>
    </div>
  );
};

export default AdminUser;
