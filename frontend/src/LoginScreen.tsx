import { useEffect, useMemo, useRef, useState } from "react";
import { Button, Form, Modal, Spinner } from "react-bootstrap";
import { type Language, noTranslate, TranslatorImplementation } from "./i18n";
import { useDocumentLanguage, useTranslations } from "./hooks";
import { ensureAllTranslations } from "./translations";
import PrivacyPolicy from "./PrivacyPolicy";
import RegisterBranch from "./RegisterBranch";
import AppPresentation from "./AppPresentation";
import RegistrationProgress from "./components/RegistrationProgress";
import { getSyncManager } from "./sync/manager";
import { RateLimitError } from "./sync/backend";
import "./LoginScreen.css";

const SUPPORTED: Language[] = ["sv", "en", "es", "fr", "fi", "tr", "ja"];

// Each language's own name for itself, so it stays recognizable no matter
// which language is currently selected — never run through the translator.
const LANGUAGE_NAMES: Record<Language, string> = {
  sv: "Svenska",
  en: "English",
  es: "Español",
  fr: "Français",
  fi: "Suomi",
  tr: "Türkçe",
  ja: "日本語",
};

function detectBrowserLanguage(): Language {
  for (const lang of navigator.languages ?? [navigator.language]) {
    const primary = lang.split("-")[0].toLowerCase() as Language;
    if (SUPPORTED.includes(primary)) return primary;
  }
  return "sv";
}

// "email": collecting the address. "code": a code was emailed and we're awaiting
// it. "join": the address is verified but has no account, so the visitor is
// choosing a branch to apply to.
type Phase = "email" | "code" | "join";
type Intent = "login" | "signup";

function intentUrl(intent: Intent): string {
  const url = new URL(window.location.href);
  url.searchParams.delete("join");
  if (intent === "signup") url.searchParams.set("signup", "1");
  else url.searchParams.delete("signup");
  return `${url.pathname}${url.search}${url.hash}`;
}

export function LoginScreen() {
  const translations = useTranslations();
  // Detection picks the initial language; the links below let the user override it.
  const [language, setLanguage] = useState<Language>(detectBrowserLanguage);
  useDocumentLanguage(language);
  // Nobody is signed in yet, so there is no stored language for main.tsx to have
  // waited on — a Turkish, Spanish, French or Finnish browser reaches this screen with its section still
  // to come, and every language offered here has to be ready the moment they are picked.
  useEffect(() => { void ensureAllTranslations(); }, []);
  const translator = useMemo(
    () => new TranslatorImplementation(translations, language),
    [translations, language]
  );

  // An OIDC provider sends an unknown identity back to the app with ?join=1 and
  // a join ticket in a cookie, so the phase has to be recoverable from the URL
  // rather than only from a form submission in this tab.
  const [phase, setPhase] = useState<Phase>(
    () => new URLSearchParams(window.location.search).has("join") ? "join" : "email");
  const [intent, setIntent] = useState<Intent>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.has("signup") || params.has("join") ? "signup" : "login";
  });

  // Take the marker out of the address bar once it has been read: reloading the
  // page should not re-enter registration if the ticket has since been spent.
  useEffect(() => {
    if (phase !== "join") return;
    const url = new URL(window.location.href);
    if (url.searchParams.has("join")) {
      url.searchParams.delete("join");
      url.searchParams.set("signup", "1");
      window.history.replaceState({}, "", url.toString());
    }
  }, [phase]);

  const [email, setEmail] = useState("");
  const emailInputRef = useRef<HTMLInputElement>(null);
  const [code, setCode] = useState("");
  // How long the code the server just sent stays valid; null until it says.
  const [codeTtlSeconds, setCodeTtlSeconds] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPrivacy, setShowPrivacy] = useState(false);

  // Submit the email: redirect to OIDC, or move to the code phase.
  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;

    setLoading(true);
    setError(null);
    try {
      const result = await getSyncManager().startEmailAuth(trimmed, language);
      if (result.action === "oidc") {
        getSyncManager().beginBackendAuthorization(trimmed);
        return; // page navigates away; keep the spinner
      }
      setCodeTtlSeconds(result.expiresInSeconds);
      setPhase("code");
    } catch (err) {
      setError(err instanceof RateLimitError
        ? translator.translate("Vänta några sekunder och försök igen.")
        : translator.translate("Inloggning misslyckades. Försök igen."));
    } finally {
      setLoading(false);
    }
  };

  // Names belong to the application, after the address has been verified.
  const handleCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedCode = code.trim();
    if (!trimmedCode) return;

    setLoading(true);
    setError(null);
    try {
      const result = await getSyncManager().verifyEmailCode(email.trim(), trimmedCode, "");
      if (result.ok) {
        chooseIntent("login");
        getSyncManager().completeEmailLogin(); // switches provider → App hides the login screen
        return;
      }
      if (result.error === "join_required") {
        // The code was right; the address simply has no account behind it yet.
        setPhase("join");
        return;
      }
      setError(result.error === "too_many_attempts"
        ? translator.translate("För många försök. Begär en ny kod.")
        : translator.translate("Fel kod. Försök igen."));
    } catch {
      setError(translator.translate("Inloggning misslyckades. Försök igen."));
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getSyncManager().startEmailAuth(email.trim(), language);
      if (result.action === "oidc") {
        getSyncManager().beginBackendAuthorization(email.trim());
        return;
      }
      setCodeTtlSeconds(result.expiresInSeconds);
      setCode("");
    } catch (err) {
      setError(err instanceof RateLimitError
        ? translator.translate("Vänta några sekunder och försök igen.")
        : translator.translate("Inloggning misslyckades. Försök igen."));
    } finally {
      setLoading(false);
    }
  };

  const backToEmail = () => {
    setPhase("email");
    setEmail("");
    setCode("");
    setCodeTtlSeconds(null);
    setError(null);
  };

  const chooseIntent = (next: Intent) => {
    setIntent(next);
    setError(null);
    window.history.replaceState({}, "", intentUrl(next));
  };

  const goToLogin = () => {
    backToEmail();
    chooseIntent("login");
  };

  // The validity is worded in whole minutes, and part-minutes are dropped rather
  // than rounded so the sentence never offers more time than the code has (the
  // verification email does the same). A TTL the server didn't state — or one
  // shorter than a minute — leaves the sentence out rather than saying "0 minutes".
  const ttlMinutes = codeTtlSeconds !== null && codeTtlSeconds >= 60
    ? Math.floor(codeTtlSeconds / 60)
    : null;
  const validityText = ttlMinutes === null
    ? null
    : ttlMinutes === 1
      ? translator.translate("Koden är giltig i en minut.")
      : translator.translate("Koden är giltig i {0} minuter.", { params: [String(ttlMinutes)] });

  // Keep the introduction on the public home page, away from verification
  // and bookmarked app pages. Avoid opening a mobile keyboard on arrival.
  const showPresentation = phase === "email" && intent === "login" && window.location.pathname === "/";

  return (
    <div className="login-screen">
      <main className="login-screen-main">
        <div className="login-screen-card">
          <div className={showPresentation ? "login-screen-brand mb-3" : "login-screen-brand"}>
            <img src="/shorinjikempo.svg" alt="" className="login-screen-logo" />
            <span className="login-screen-title">Shorinji Kempo</span>
          </div>

          {showPresentation && (
            <div className="login-screen-intro mb-3">
              <p className="mb-2">{translator.translate("Shorinji Kempo Studieapp – ditt digitala träningsstöd")}</p>
              <p className="mb-0">{translator.translate("Utforska tekniker genom materialet från Kamokuhyō, lägg till dina egna kommentarer, testa dina kunskaper och mycket mera.")}</p>
            </div>
          )}

          {phase === "join" ? (
            <RegisterBranch translator={translator} language={language} onBack={backToEmail}
              onSignIn={goToLogin}
              onCreateAccount={intent === "login" ? () => chooseIntent("signup") : undefined} />
          ) : phase === "email" ? (
            <Form key={intent} onSubmit={(e) => { void handleEmailSubmit(e); }}>
              <h1 className="h5 mb-3">{translator.translate(intent === "signup" ? "Skapa konto" : "Logga in")}</h1>
              {intent === "signup" ? (
                <>
                  <RegistrationProgress step={1} translator={translator} />
                  <p className="text-body-secondary">
                    {translator.translate("Bekräfta din mejladress, välj klubb och skicka ansökan. En administratör behöver godkänna den innan du får tillgång.")}
                  </p>
                </>
              ) : (
                <p className="text-body-secondary">
                  {translator.translate("Du loggar in via Google, Microsoft eller en kod i mejlen.")}
                </p>
              )}
              <Form.Group className="mb-3" controlId="loginEmail">
                <Form.Label>{translator.translate("Din e-postadress")}</Form.Label>
                <Form.Control
                  ref={emailInputRef}
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={e => { setEmail(e.target.value); setError(null); }}
                  placeholder="namn@example.com"
                  disabled={loading}
                  isInvalid={error !== null}
                  autoFocus={!showPresentation}
                />
                <Form.Control.Feedback type="invalid">{error}</Form.Control.Feedback>
              </Form.Group>

              <div className="d-grid mb-2">
                <Button type="submit" variant="primary" disabled={loading || !email.trim()}>
                  {loading
                    ? <><Spinner size="sm" className="me-2" />{translator.translate(intent === "signup" ? "Bekräfta mejladress" : "Logga in")}…</>
                    : translator.translate(intent === "signup" ? "Bekräfta mejladress" : "Logga in")}
                </Button>
              </div>
              <div className="text-center">
                <a href={intentUrl(intent === "login" ? "signup" : "login")}
                  className="text-decoration-underline"
                  onClick={event => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                    event.preventDefault();
                    if (loading) return;
                    chooseIntent(intent === "login" ? "signup" : "login");
                  }}>
                  {translator.translate(intent === "login" ? "Skapa konto" : "Till inloggningen")}
                </a>
              </div>
            </Form>
          ) : (
            <Form onSubmit={(e) => { void handleCodeSubmit(e); }}>
              <h1 className="h5 mb-3">{translator.translate(intent === "signup" ? "Bekräfta din mejladress" : "Logga in")}</h1>
              {intent === "signup" && <RegistrationProgress step={1} translator={translator} />}
              <p className="text-body-secondary">
                {translator.translate("Vi har skickat en verifieringskod till {0}.", { params: [email.trim()] })}
                {validityText !== null && <> {validityText}</>}
              </p>
              <p className="text-body-secondary">
                {translator.translate(intent === "signup"
                  ? "Ange koden. Därefter fyller du i din ansökan."
                  : "Ange koden för att logga in.")}
              </p>
              {intent === "login" && (
                <p className="small text-body-secondary">
                  {translator.translate("Koden ersätter ett lösenord. Du förblir normalt inloggad på den här enheten och behöver ingen ny kod varje gång du öppnar appen.")}
                </p>
              )}

              <Form.Group className="mb-3" controlId="loginCode">
                <Form.Label>{translator.translate("Verifieringskod")}</Form.Label>
                <Form.Control
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={code}
                  onChange={e => { setCode(e.target.value); setError(null); }}
                  disabled={loading}
                  isInvalid={error !== null}
                  autoFocus
                />
                <Form.Control.Feedback type="invalid">{error}</Form.Control.Feedback>
              </Form.Group>

              <div className="d-grid mb-2">
                <Button type="submit" variant="primary" disabled={loading || !code.trim()}>
                  {loading
                    ? <><Spinner size="sm" className="me-2" />{translator.translate(intent === "signup" ? "Bekräfta mejladress" : "Logga in")}…</>
                    : translator.translate(intent === "signup" ? "Bekräfta mejladress" : "Logga in")}
                </Button>
              </div>

              <div className="d-flex justify-content-between">
                <Button variant="link" size="sm" className="p-0" onClick={() => { void handleResend(); }} disabled={loading}>
                  {translator.translate("Skicka ny kod")}
                </Button>
                <Button variant="link" size="sm" className="p-0 text-body-secondary" onClick={backToEmail} disabled={loading}>
                  {translator.translate("Använd en annan e-postadress")}
                </Button>
              </div>
            </Form>
          )}

          {showPresentation && (
            <AppPresentation translator={translator} onCreateAccount={() => chooseIntent("signup")} />
          )}
        </div>
      </main>

      <footer className="login-screen-footer">
        <div className="text-center">
          <Button variant="link" size="sm" className="p-0 text-body-secondary" onClick={() => setShowPrivacy(true)}>
            {translator.translate("Integritetspolicy")}
          </Button>
        </div>

        <div className="login-screen-langs">
          {SUPPORTED.map(lang => (
            <button
              key={lang}
              type="button"
              className="login-screen-lang-btn"
              aria-current={lang === language}
              onClick={() => setLanguage(lang)}
            >
              {noTranslate(LANGUAGE_NAMES[lang])}
            </button>
          ))}
        </div>
      </footer>

      <Modal show={showPrivacy} onHide={() => setShowPrivacy(false)} scrollable>
        <Modal.Header closeButton>
          <Modal.Title>{translator.translate("Integritetspolicy")}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <PrivacyPolicy embedded />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowPrivacy(false)}>
            {translator.translate("Stäng")}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
