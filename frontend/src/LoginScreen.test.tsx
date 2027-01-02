import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// The code phase is reached by asking the backend to send a code, so the sync
// manager stands in for the auth service here.
const startEmailAuth = vi.fn();
const verifyEmailCode = vi.fn();
const beginBackendAuthorization = vi.fn();
const completeEmailLogin = vi.fn();
const getJoinContext = vi.fn();
vi.mock("./sync/manager", () => ({
  getSyncManager: () => ({
    startEmailAuth,
    beginBackendAuthorization,
    verifyEmailCode,
    completeEmailLogin,
    getJoinContext,
    listBranches: () => Promise.resolve([]),
  }),
}));

// Only the on-demand fetch is stubbed out — the rest of the module backs the
// translations hook. The assertions read the Swedish source text, so no section
// needs to have loaded.
vi.mock("./translations", async (importOriginal) => ({
  ...await importOriginal<typeof import("./translations")>(),
  ensureAllTranslations: () => Promise.resolve(),
}));

import { LoginScreen } from "./LoginScreen";

// The screen picks its language from the browser, and these assertions are
// written against the Swedish source text.
Object.defineProperty(navigator, "languages", { value: ["sv-SE"], configurable: true });

beforeEach(() => {
  vi.clearAllMocks();
  verifyEmailCode.mockResolvedValue({ ok: false, error: "invalid_code" });
  getJoinContext.mockResolvedValue({ email: "kenshi@example.org", name: "", provider: "email" });
});

afterEach(() => {
  window.history.replaceState({}, "", "/");
});

describe("LoginScreen — public introduction", () => {
  beforeEach(() => {
    startEmailAuth.mockReset();
  });

  it("defaults to sign-in with a separate create-account link", async () => {
    startEmailAuth.mockResolvedValue({ action: "existing", expiresInSeconds: 900 });
    const user = userEvent.setup();
    render(<LoginScreen />);

    const email = screen.getByLabelText("Din e-postadress");
    expect(document.activeElement).not.toBe(email);

    expect(screen.getAllByRole("button", { name: "Logga in" })).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Skapa konto" }).getAttribute("href")).toBe("/?signup=1");
    expect(screen.queryByRole("list", { name: "Steg för att skapa konto" })).toBeNull();
    expect(screen.queryByText("Kom igång")).toBeNull();
    expect(screen.queryByRole("link", { name: /Logga in/ })).toBeNull();
    expect(startEmailAuth).not.toHaveBeenCalled();

    await user.type(email, "kenshi@example.org");
    await user.click(screen.getByRole("button", { name: "Logga in" }));

    expect(startEmailAuth).toHaveBeenCalledWith("kenshi@example.org", "sv");
    expect(await screen.findByLabelText("Verifieringskod")).toBeTruthy();
    expect(screen.getByText(/Koden ersätter ett lösenord/)).toBeTruthy();
    expect(screen.queryByRole("article")).toBeNull();
  });

  it("marks the page with the language picked on the sign-in page", async () => {
    render(<LoginScreen />);
    await userEvent.click(screen.getByRole("button", { name: "Suomi" }));
    expect(document.documentElement.lang).toBe("fi");
  });

  it("keeps a bookmarked app page focused on signing in", () => {
    window.history.replaceState({}, "", "/grading");
    render(<LoginScreen />);

    expect(screen.queryByRole("article")).toBeNull();
    expect(document.activeElement).toBe(screen.getByLabelText("Din e-postadress"));
    expect(window.location.pathname).toBe("/grading");
  });
});

describe("LoginScreen — account applications", () => {
  beforeEach(() => {
    startEmailAuth.mockReset().mockResolvedValue({ action: "new", expiresInSeconds: 600 });
  });

  it("explains the application before sending a code and collects no name with the code", async () => {
    const user = userEvent.setup();
    render(<LoginScreen />);
    await user.type(screen.getByLabelText("Din e-postadress"), "kenshi@example.org");
    await user.click(screen.getByRole("link", { name: "Skapa konto" }));
    expect(window.location.search).toBe("?signup=1");
    expect(screen.getByText(/Bekräfta din mejladress, välj klubb och skicka ansökan/)).toBeTruthy();
    expect(screen.getByRole("list", { name: "Steg för att skapa konto" }).querySelector('[aria-current="step"]')?.textContent).toBe("Bekräfta mejladress");
    expect(startEmailAuth).not.toHaveBeenCalled();
    expect((screen.getByLabelText("Din e-postadress") as HTMLInputElement).value).toBe("kenshi@example.org");

    await user.click(screen.getByRole("button", { name: "Bekräfta mejladress" }));
    expect(await screen.findByText("Ange koden. Därefter fyller du i din ansökan.")).toBeTruthy();
    expect(screen.getByText(/Vi har skickat en verifieringskod till kenshi@example.org/)).toBeTruthy();
    expect(screen.queryByLabelText("Ditt namn")).toBeNull();
    expect(screen.queryByText(/Koden ersätter ett lösenord/)).toBeNull();

    verifyEmailCode.mockResolvedValue({ ok: false, error: "join_required" });
    await user.type(screen.getByLabelText("Verifieringskod"), "123456");
    await user.click(screen.getByRole("button", { name: "Bekräfta mejladress" }));
    expect(await screen.findByLabelText("Ditt namn")).toBeTruthy();
    expect(screen.getByText("Din mejladress är bekräftad. Fyll i dina uppgifter och skicka ansökan.")).toBeTruthy();
    expect(verifyEmailCode).toHaveBeenCalledWith("kenshi@example.org", "123456", "");
  });

  it("opens the signup entry directly without changing a bookmarked path", () => {
    window.history.replaceState({}, "", "/grading?signup=1");
    render(<LoginScreen />);
    expect(screen.getByRole("heading", { name: "Skapa konto" })).toBeTruthy();
    expect(window.location.pathname).toBe("/grading");
  });

  it("lets a verified sign-in visitor apply without requesting another code", async () => {
    verifyEmailCode.mockResolvedValue({ ok: false, error: "join_required" });
    const user = userEvent.setup();
    await reachCodePhase();
    await user.type(screen.getByLabelText("Verifieringskod"), "123456");
    await user.click(screen.getByRole("button", { name: "Logga in" }));
    expect(await screen.findByRole("heading", { name: "Inget konto ännu" })).toBeTruthy();
    expect(screen.queryByLabelText("Sök klubb")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Skapa konto" }));
    expect(await screen.findByLabelText("Ditt namn")).toBeTruthy();
    expect(startEmailAuth).toHaveBeenCalledTimes(1);
    expect(verifyEmailCode).toHaveBeenCalledTimes(1);
  });

  it("shows a returning applicant their pending request after sign-in verification", async () => {
    verifyEmailCode.mockResolvedValue({ ok: false, error: "join_required" });
    getJoinContext.mockResolvedValue({
      email: "kenshi@example.org", name: "", provider: "email",
      pending: { branchId: "karlstad", branchName: "Karlstad", createdAt: "2026-12-27T09:00:00Z" },
    });
    const user = userEvent.setup();
    await reachCodePhase();
    await user.type(screen.getByLabelText("Verifieringskod"), "123456");
    await user.click(screen.getByRole("button", { name: "Logga in" }));
    expect(await screen.findByRole("heading", { name: "Din ansökan är mottagen" })).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Inget konto ännu" })).toBeNull();
  });

  it("signs in an existing account even when the visitor chose create account", async () => {
    window.history.replaceState({}, "", "/?signup=1");
    verifyEmailCode.mockResolvedValue({ ok: true });
    const user = userEvent.setup();
    render(<LoginScreen />);
    await user.type(screen.getByLabelText("Din e-postadress"), "kenshi@example.org");
    await user.click(screen.getByRole("button", { name: "Bekräfta mejladress" }));
    await user.type(await screen.findByLabelText("Verifieringskod"), "123456");
    await user.click(screen.getByRole("button", { name: "Bekräfta mejladress" }));
    expect(completeEmailLogin).toHaveBeenCalledTimes(1);
    expect(window.location.search).toBe("");
    expect(getJoinContext).not.toHaveBeenCalled();
  });

  it("continues through Google without offering an extra email code", async () => {
    startEmailAuth.mockResolvedValue({ action: "oidc", provider: "google" });
    const user = userEvent.setup();
    render(<LoginScreen />);
    await user.type(screen.getByLabelText("Din e-postadress"), "kenshi@gmail.com");
    await user.click(screen.getByRole("button", { name: "Logga in" }));
    expect(beginBackendAuthorization).toHaveBeenCalledWith("kenshi@gmail.com");
    expect(screen.queryByLabelText("Verifieringskod")).toBeNull();
  });

  it("resumes the application after the Google callback with the supplied name", async () => {
    window.history.replaceState({}, "", "/?join=1");
    getJoinContext.mockResolvedValue({ email: "kenshi@gmail.com", name: "Kenshi", provider: "google" });
    render(<LoginScreen />);
    expect((await screen.findByLabelText("Ditt namn") as HTMLInputElement).value).toBe("Kenshi");
    expect(screen.queryByLabelText("Verifieringskod")).toBeNull();
    expect(startEmailAuth).not.toHaveBeenCalled();
  });
});

const reachCodePhase = async () => {
  const user = userEvent.setup();
  render(<LoginScreen />);
  await user.type(screen.getByLabelText("Din e-postadress"), "kenshi@example.org");
  await user.click(screen.getByRole("button", { name: "Logga in" }));
};

describe("LoginScreen — how long the code lasts", () => {
  beforeEach(() => {
    startEmailAuth.mockReset();
  });

  it("states the validity the server reported, not a number of its own", async () => {
    startEmailAuth.mockResolvedValue({ action: "existing", expiresInSeconds: 900 });

    await reachCodePhase();

    expect(await screen.findByText(/Koden är giltig i 15 minuter\./)).toBeTruthy();
  });

  // Down, never up: a code with 2½ minutes left is not a three-minute code.
  it("drops a part-minute rather than rounding it up", async () => {
    startEmailAuth.mockResolvedValue({ action: "existing", expiresInSeconds: 150 });

    await reachCodePhase();

    expect(await screen.findByText(/Koden är giltig i 2 minuter\./)).toBeTruthy();
  });

  it("words a one-minute code in the singular", async () => {
    startEmailAuth.mockResolvedValue({ action: "existing", expiresInSeconds: 60 });

    await reachCodePhase();

    expect(await screen.findByText(/Koden är giltig i en minut\./)).toBeTruthy();
  });

  it("leaves the validity out when the server didn't state one", async () => {
    startEmailAuth.mockResolvedValue({ action: "existing", expiresInSeconds: null });

    await reachCodePhase();

    expect(await screen.findByText(/Vi har skickat en verifieringskod/)).toBeTruthy();
    expect(screen.queryByText(/giltig i/)).toBeNull();
  });
});
