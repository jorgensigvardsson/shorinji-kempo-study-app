import type { Language } from "./i18n";

export type WelcomeEntry = { token: string | null; language: Language };

// Called before the app or sync manager starts. Fragments are not sent in HTTP
// requests; remove this one before telemetry can observe the page URL as well.
// Keep the credential only in this document's memory, never in browser storage.
export function captureWelcomeEntry(): WelcomeEntry | null {
  if (window.location.pathname !== "/welcome") return null;
  const fragment = new URLSearchParams(window.location.hash.slice(1));
  const candidate = fragment.get("token");
  const supported: Language[] = ["sv", "en", "es", "fr", "fi", "tr", "ja"];
  const requested = fragment.get("language") as Language | null;
  const browser = (navigator.language || "sv").split("-")[0] as Language;
  const language = requested && supported.includes(requested)
    ? requested : supported.includes(browser) ? browser : "sv";
  window.history.replaceState(window.history.state, "", "/welcome");
  return { token: candidate && /^[A-Za-z0-9_-]{43}$/.test(candidate) ? candidate : null, language };
}
