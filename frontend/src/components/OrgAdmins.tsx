import { useEffect, useState } from "react";
import { Card, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import type { Translator } from "../i18n";
import { getSyncManager } from "../sync/manager";
import type { OrgAdmin } from "../sync/backend";

// Who administers a federation or, without one, WSKO. The server answers only
// those who administer that level themselves, so render it only for them.
export default function OrgAdmins({ translator, federationId }: { translator: Translator; federationId?: string }) {
  // Kept with the place it is about, so that going from one federation to the
  // next never shows the first one's people under the second one's name.
  const [loaded, setLoaded] = useState<{ place: string | undefined; admins: OrgAdmin[] | null } | null>(null);

  useEffect(() => {
    let current = true;
    void (async () => {
      let admins: OrgAdmin[] | null = null;
      try {
        admins = await getSyncManager().adminListOrgAdmins(federationId);
      } catch { /* null says so below */ }
      if (current) setLoaded({ place: federationId, admins });
    })();
    return () => { current = false; };
  }, [federationId]);

  const ready = loaded !== null && loaded.place === federationId;

  return (
    <section className="mt-4">
      <h2 className="h6 text-body-secondary">
        {federationId === undefined ? translator.translate("WSKO-administratörer") : translator.translate("Förbundsadministratörer")}
      </h2>
      <Card>
        <Card.Body className="d-flex flex-column gap-2">
          {!ready ? <Spinner size="sm" />
            : loaded.admins === null ? <span className="text-danger">{translator.translate("Kunde inte hämta administratörerna.")}</span>
            : loaded.admins.length === 0 ? <span className="text-body-secondary">{translator.translate("Inga administratörer ännu.")}</span>
            : loaded.admins.map(admin => (
              <div key={admin.email}>
                {admin.name !== "" && (
                  <div className="fw-semibold">
                    {admin.id !== undefined
                      ? <Link to={`/admin/users/${encodeURIComponent(admin.id)}`}>{admin.name}</Link> : admin.name}
                  </div>
                )}
                <a href={`mailto:${admin.email}`} className="small text-break">{admin.email}</a>
              </div>
            ))}
        </Card.Body>
      </Card>
    </section>
  );
}
