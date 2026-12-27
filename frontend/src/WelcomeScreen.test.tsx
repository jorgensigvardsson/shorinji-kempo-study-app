import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import WelcomeScreen from "./WelcomeScreen";
import { captureWelcomeEntry } from "./welcome-entry";
import { RateLimitError } from "./sync/backend";

const completeWelcomeLogin = vi.fn();
const getWelcomeContext = vi.fn();
vi.mock("./sync/manager", () => ({ getSyncManager: () => ({ completeWelcomeLogin, getWelcomeContext }) }));
const token = "A".repeat(43);
beforeEach(() => {
  completeWelcomeLogin.mockReset().mockResolvedValue({ ok: true });
  getWelcomeContext.mockReset().mockResolvedValue({ ok: true, email: "welcome@example.org" });
  window.history.replaceState({}, "", "/");
  localStorage.clear(); sessionStorage.clear();
});

it("keeps the fragment credential in memory and removes it from the URL without consuming it", async () => {
  window.history.replaceState({}, "", `/welcome#token=${token}&language=sv`);
  const entry = captureWelcomeEntry();
  expect(entry).toEqual({ token, language: "sv" });
  expect(window.location.href).not.toContain(token);
  expect(localStorage.length).toBe(0); expect(sessionStorage.length).toBe(0);
  render(<WelcomeScreen entry={entry!} />);
  expect(await screen.findByRole("button", { name: "Fortsätt till appen" })).toBeTruthy();
  expect(screen.getByText("welcome@example.org")).toBeTruthy();
  expect(completeWelcomeLogin).not.toHaveBeenCalled();
});

it("uses the credential only on an explicit click, then hands off to ordinary app sign-in", async () => {
  const onSignedIn = vi.fn();
  render(<WelcomeScreen entry={{ token, language: "sv" }} onSignedIn={onSignedIn} />);
  await userEvent.setup().click(await screen.findByRole("button", { name: "Fortsätt till appen" }));
  expect(completeWelcomeLogin).toHaveBeenCalledExactlyOnceWith(token);
  expect(onSignedIn).toHaveBeenCalledOnce();
});

it("offers ordinary sign-in for a missing credential without calling the backend", () => {
  window.history.replaceState({}, "", "/welcome#token=invalid&language=sv");
  render(<WelcomeScreen entry={captureWelcomeEntry()!} />);
  expect(screen.queryByRole("button", { name: "Fortsätt till appen" })).toBeNull();
  expect(screen.getByRole("link", { name: "Till inloggningen" }).getAttribute("href")).toBe("/");
  expect(completeWelcomeLogin).not.toHaveBeenCalled();
});

it("offers ordinary sign-in after the server refuses an expired or reused link", async () => {
  completeWelcomeLogin.mockResolvedValue({ ok: false, error: "invalid_link" });
  render(<WelcomeScreen entry={{ token, language: "sv" }} />);
  await userEvent.setup().click(await screen.findByRole("button", { name: "Fortsätt till appen" }));
  expect(screen.getByText(/Länken har gått ut eller har redan använts/)).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Fortsätt till appen" })).toBeNull();
});

it("does not replace another session or sign out automatically", async () => {
  completeWelcomeLogin.mockResolvedValue({ ok: false, error: "already_signed_in" });
  const onSignedIn = vi.fn();
  render(<WelcomeScreen entry={{ token, language: "sv" }} onSignedIn={onSignedIn} />);
  await userEvent.setup().click(await screen.findByRole("button", { name: "Fortsätt till appen" }));
  expect(screen.getByText(/Du är redan inloggad/)).toBeTruthy();
  expect(screen.getByRole("link", { name: "Öppna appen" })).toBeTruthy();
  expect(onSignedIn).not.toHaveBeenCalled();
});

it("retains the credential for a retry after rate limiting", async () => {
  completeWelcomeLogin.mockRejectedValueOnce(new RateLimitError());
  const onSignedIn = vi.fn();
  render(<WelcomeScreen entry={{ token, language: "sv" }} onSignedIn={onSignedIn} />);
  const user = userEvent.setup();
  await user.click(await screen.findByRole("button", { name: "Fortsätt till appen" }));
  expect(screen.getByRole("alert").textContent).toContain("För många försök");
  await user.click(await screen.findByRole("button", { name: "Fortsätt till appen" }));
  expect(onSignedIn).toHaveBeenCalledOnce();
});

it("ignores fragments on ordinary app routes", () => {
  window.history.replaceState({}, "", `/#token=${token}`);
  expect(captureWelcomeEntry()).toBeNull();
});

it("can retry a failed confirmation lookup without spending the link", async () => {
  getWelcomeContext.mockRejectedValueOnce(new RateLimitError());
  render(<WelcomeScreen entry={{ token, language: "sv" }} />);
  expect((await screen.findByRole("alert")).textContent).toContain("För många försök");
  expect(screen.queryByRole("button", { name: "Fortsätt till appen" })).toBeNull();
  await userEvent.setup().click(screen.getByRole("button", { name: "Försök igen" }));
  expect(await screen.findByRole("button", { name: "Fortsätt till appen" })).toBeTruthy();
  expect(completeWelcomeLogin).not.toHaveBeenCalled();
});
