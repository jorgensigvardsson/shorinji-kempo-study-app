import { useEffect, useRef, useState } from "react";
import { Button, Spinner } from "react-bootstrap";
import { TranslatorImplementation } from "./i18n";
import { useDocumentLanguage, useTranslations } from "./hooks";
import { getSyncManager } from "./sync/manager";
import { RateLimitError } from "./sync/backend";
import type { WelcomeEntry } from "./welcome-entry";
import "./LoginScreen.css";

export default function WelcomeScreen({ entry, onSignedIn = () => window.location.replace("/?auth_success=1") }: {
  entry: WelcomeEntry;
  onSignedIn?: () => void;
}) {
  const translations = useTranslations();
  useDocumentLanguage(entry.language);
  const translator = new TranslatorImplementation(translations, entry.language);
  const [busy, setBusy] = useState(false);
  const [unusable, setUnusable] = useState(!entry.token);
  const [alreadySignedIn, setAlreadySignedIn] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const contextRequest = useRef<ReturnType<ReturnType<typeof getSyncManager>["getWelcomeContext"]> | null>(null);

  useEffect(() => {
    if (!entry.token) return;
    let active = true;
    // Reuse the read across StrictMode's effect replay. A scanner may read this
    // confirmation, but only the button below can consume the credential.
    contextRequest.current ??= getSyncManager().getWelcomeContext(entry.token);
    void contextRequest.current.then(result => {
      if (!active) return;
      if (result.ok) setEmail(result.email);
      else setUnusable(true);
    }).catch(error => {
      if (active) setError(error instanceof RateLimitError
        ? translator.translate("För många försök just nu. Vänta en stund och försök igen.")
        : translator.translate("Inloggning misslyckades. Försök igen."));
    });
    return () => { active = false; };
    // The link's language and credential are fixed for this document.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entry.token, retry]);

  const continueToApp = async () => {
    if (!entry.token || !email || busy) return;
    setBusy(true);
    setError(null);
    try {
      const result = await getSyncManager().completeWelcomeLogin(entry.token);
      if (result.ok) { onSignedIn(); return; }
      if (result.error === "already_signed_in") setAlreadySignedIn(true);
      else setUnusable(true);
    } catch (error) {
      setError(error instanceof RateLimitError
        ? translator.translate("För många försök just nu. Vänta en stund och försök igen.")
        : translator.translate("Inloggning misslyckades. Försök igen."));
    }
    setBusy(false);
  };

  return (
    <div className="login-screen">
      <main className="login-screen-main">
        <div className="login-screen-card">
          <div className="login-screen-brand">
            <img src="/shorinjikempo.svg" alt="" className="login-screen-logo" />
            <span className="login-screen-title">{translator.translate("Shorinji Kempo Studieapp")}</span>
          </div>
          <h1 className="h5 mb-3">{translator.translate("Välkommen till appen!")}</h1>
          <p className="text-body-secondary">
            {alreadySignedIn
              ? translator.translate("Du är redan inloggad. Öppna appen, eller logga ut först om länken gäller ett annat konto.")
              : unusable
                ? translator.translate("Länken har gått ut eller har redan använts. Du kan logga in med din e-postadress som vanligt.")
                : translator.translate("Din ansökan är godkänd. Välj Fortsätt till appen för att logga in utan en ny kod.")}
          </p>
          {email && !unusable && !alreadySignedIn && <p className="text-break">{email}</p>}
          {error && <p role="alert" className="text-danger">{error}</p>}
          <div className="d-grid gap-2">
            {!unusable && !alreadySignedIn && email && (
              <Button onClick={() => { void continueToApp(); }} disabled={busy}>
                {busy && <Spinner size="sm" className="me-2" />}
                {translator.translate("Fortsätt till appen")}
              </Button>
            )}
            {!unusable && !alreadySignedIn && !email && !error && <Spinner role="status" />}
            {!email && error && <Button onClick={() => {
              contextRequest.current = null;
              setError(null);
              setRetry(value => value + 1);
            }}>{translator.translate("Försök igen")}</Button>}
            <a href="/" className={unusable || alreadySignedIn ? "btn btn-primary" : "text-center"}>
              {translator.translate(alreadySignedIn ? "Öppna appen" : "Till inloggningen")}
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
