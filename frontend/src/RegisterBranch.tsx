import { useEffect, useState } from "react";
import { Button, Form, Spinner } from "react-bootstrap";
import type { Translator } from "./i18n";
import { getSyncManager } from "./sync/manager";
import { RateLimitError, type JoinContext } from "./sync/backend";
import Loading from "./components/Loading";
import RegistrationClubPicker, { type ClubSelection } from "./components/RegistrationClubPicker";
import RegistrationProgress from "./components/RegistrationProgress";
import type { ClubChoice } from "./club-search";
import "./RegisterBranch.css";

type Props = {
  translator: Translator;
  language: string;
  // Returns to the sign-in form, for somebody who arrived here by mistake or
  // whose ticket has expired.
  onBack: () => void;
  onSignIn?: () => void;
  // A verified visitor who chose sign-in gets a choice before applying. Pending
  // applicants see their existing request regardless of which entry they chose.
  onCreateAccount?: () => void;
};

export function RegisterBranch({ translator, language, onBack, onSignIn = onBack, onCreateAccount }: Props) {
  const [context, setContext] = useState<JoinContext | null>(null);
  const [choices, setChoices] = useState<ClubChoice[]>([]);
  const [loaded, setLoaded] = useState(false);
  // Set when there is no usable ticket: the remedy is to verify the address
  // again, which is a sign-in rather than an error the user can fix here.
  const [ticketLost, setTicketLost] = useState(false);

  const [name, setName] = useState("");
  const [selection, setSelection] = useState<ClubSelection | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ticketSpent, setTicketSpent] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const [ctx, list] = await Promise.all([
          getSyncManager().getJoinContext(),
          getSyncManager().listBranches(),
        ]);
        if (ctx === null) {
          setTicketLost(true);
          return;
        }
        setContext(ctx);
        setName(ctx.name);
        const directory = await import("./club-directory");
        setChoices(directory.clubChoices(list));
      } catch {
        setError(translator.translate("Kunde inte hämta klubbarna. Försök igen."));
      } finally {
        setLoaded(true);
      }
    })();
    // The translator changes with the language picker, but re-fetching on that
    // would discard anything already typed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName || !selection) return;
    const { branchId, proposedBranch } = selection;

    setBusy(true);
    setError(null);
    try {
      const result = proposedBranch
        ? await getSyncManager().submitJoinRequest(branchId, trimmedName, note.trim(), language, proposedBranch)
        : await getSyncManager().submitJoinRequest(branchId, trimmedName, note.trim(), language);
      if (result.ok) {
        // The server consumes the ticket on submission. Withdrawing then needs
        // a fresh address verification, rather than a request that must fail.
        setTicketSpent(true);
        setContext(prev => prev && {
          ...prev,
          pending: { branchId, branchName: selection.name, createdAt: new Date().toISOString() },
        });
        return;
      }
      switch (result.reason) {
        case "pending":
          // Somebody applied from another tab, or a retry landed twice. Their
          // request exists either way, which is what they wanted.
          setContext(prev => prev && {
            ...prev,
            pending: { branchId, branchName: selection.name, createdAt: "" },
          });
          break;
        case "account_exists":
          setError(translator.translate("Det finns redan ett konto för den här adressen. Logga in i stället."));
          break;
        case "no_ticket":
          setTicketLost(true);
          break;
        default:
          setError(translator.translate("Ansökan kunde inte skickas. Försök igen."));
      }
    } catch (err) {
      setError(err instanceof RateLimitError
        ? translator.translate("För många försök just nu. Vänta en stund och försök igen.")
        : translator.translate("Ansökan kunde inte skickas. Försök igen."));
    } finally {
      setBusy(false);
    }
  };

  const withdraw = async () => {
    setBusy(true);
    setError(null);
    try {
      await getSyncManager().withdrawJoinRequest();
      setContext(prev => prev && { ...prev, pending: undefined });
    } catch {
      setError(translator.translate("Ansökan kunde inte återkallas. Försök igen."));
    } finally {
      setBusy(false);
    }
  };

  if (!loaded) {
    // The translator is passed rather than taken from context: this screen runs on
    // the language the visitor picked here, which is not the one the app holds.
    return (
      <Loading
        className="justify-content-center py-4"
        translator={translator}
        label={`${translator.translate("Hämtar klubbar")}…`}
      />
    );
  }

  if (ticketLost) {
    return (
      <>
        <h1 className="h5 mb-3">{translator.translate("Bekräfta din mejladress")}</h1>
        <RegistrationProgress step={1} translator={translator} />
        <p className="text-body-secondary">
          {translator.translate("Bekräfta din mejladress igen för att fortsätta eller se en redan skickad ansökan.")}
        </p>
        <div className="d-grid">
          <Button variant="primary" onClick={onBack}>{translator.translate("Bekräfta mejladress")}</Button>
        </div>
      </>
    );
  }

  if (context?.pending) {
    return (
      <>
        <h1 className="h5 mb-3">{translator.translate("Din ansökan är mottagen")}</h1>
        <RegistrationProgress step={3} translator={translator} />
        <dl className="small">
          <dt>{translator.translate("E-postadress")}</dt>
          <dd className="text-break">{context.email}</dd>
          <dt>{translator.translate("Klubb")}</dt>
          <dd>{context.pending.branchName}</dd>
        </dl>
        <p className="text-body-secondary">
          {translator.translate("En administratör granskar din ansökan. Du får ett mejl när din ansökan har blivit godkänd. Du kan stänga sidan nu.")}
        </p>
        <p className="text-body-secondary">
          {translator.translate("Följ länken i mejlet och logga in med samma e-postadress.")}
        </p>
        {error !== null && <p className="text-danger">{error}</p>}
        <div className="d-grid gap-2">
          <Button variant="outline-secondary" onClick={() => { if (ticketSpent) onBack(); else void withdraw(); }} disabled={busy}>
            {ticketSpent
              ? translator.translate("Bekräfta mejladress för att återkalla")
              : busy
              ? <><Spinner size="sm" className="me-2" />{translator.translate("Återkalla ansökan")}…</>
              : translator.translate("Återkalla ansökan")}
          </Button>
          <Button variant="link" onClick={onSignIn}>{translator.translate("Till inloggningen")}</Button>
        </div>
      </>
    );
  }

  if (onCreateAccount && context) {
    return (
      <>
        <h1 className="h5 mb-3">{translator.translate("Inget konto ännu")}</h1>
        <p className="text-body-secondary">
          {translator.translate("Det finns inget konto för {0}. Din mejladress är bekräftad och du kan gå vidare med en ansökan.", { params: [context.email] })}
        </p>
        <div className="d-grid gap-2">
          <Button variant="primary" onClick={onCreateAccount}>{translator.translate("Skapa konto")}</Button>
          <Button variant="link" onClick={onSignIn}>{translator.translate("Till inloggningen")}</Button>
        </div>
      </>
    );
  }

  return (
    <Form className="registration-form" onSubmit={(e) => { void submit(e); }}>
      <h1 className="h5 mb-3">{translator.translate("Skicka ansökan")}</h1>
      <RegistrationProgress step={2} translator={translator} />
      <p className="text-body-secondary">
        {translator.translate("Din mejladress är bekräftad. Fyll i dina uppgifter och skicka ansökan.")}
      </p>
      <p className="small text-body-secondary text-break">
        {context?.email}
      </p>
      <Form.Group className="mb-3" controlId="registerName">
        <Form.Label>{translator.translate("Ditt namn")}</Form.Label>
        <Form.Control
          value={name}
          autoComplete="name"
          required
          onChange={e => { setName(e.target.value); setError(null); }}
          disabled={busy}
          autoFocus
        />
      </Form.Group>

      <RegistrationClubPicker choices={choices} translator={translator} language={language}
        disabled={busy} value={selection} onChange={value => { setSelection(value); setError(null); }} />

      <Form.Group className="mb-3" controlId="registerNote">
        <Form.Label>
          {translator.translate("Meddelande till administratören")}{" "}
          <span className="text-body-secondary">({translator.translate("frivilligt")})</span>
        </Form.Label>
        <Form.Control
          as="textarea"
          rows={2}
          value={note}
          maxLength={500}
          onChange={e => { setNote(e.target.value); setError(null); }}
          placeholder={translator.translate("Vill du lägga till något till din ansökan?")}
          disabled={busy}
        />
      </Form.Group>

      {error !== null && <p className="text-danger">{error}</p>}

      <div className="d-grid gap-2">
        <Button type="submit" variant="primary" disabled={busy || !name.trim() || !selection}>
          {busy
            ? <><Spinner size="sm" className="me-2" />{translator.translate("Skicka ansökan")}…</>
            : translator.translate("Skicka ansökan")}
        </Button>
        <p className="small text-center mb-1">
          {translator.translate("En administratör granskar din ansökan.")}
        </p>
        <Button variant="link" className="text-body-secondary" onClick={onSignIn} disabled={busy}>{translator.translate("Till inloggningen")}</Button>
      </div>
    </Form>
  );
}

export default RegisterBranch;
