import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Regression: notifications used to turn themselves off when the app updated. A stuck
// update is rescued by unregistering the service worker, the push subscription goes
// with it, and nothing put it back — the user found out by not being told about the
// next version. These run the real App across that reset and the reload after it, so
// they fail if any link goes: the reset clearing the remembered choice, App no longer
// restoring at startup, or Settings reporting the state too early.
const manager = vi.hoisted(() => {
  const state = { status: "connected", message: null };
  return {
    getState: () => state,
    subscribe: () => () => {},
    reportLanguage: () => {},
    getBackendUserInfo: () => null,
    refreshBackendUserInfo: () => Promise.resolve(),
    disconnect: () => {},
  };
});
vi.mock("./sync/manager", () => ({ getSyncManager: () => manager }));

import App from "./App";
import gradePlans from "./assets/kamokuhyo.json";
import type { GradePlan } from "./data";
import { load } from "./persistence/data";
import { subscribeToPush, unsubscribeFromPush } from "./push";
import { resetSyncProviderCache, setSyncProvider } from "./sync/provider";
import { installPushBrowser, type FakePushBrowser } from "./test-stubs/push-browser";

let browser: FakePushBrowser;
let deployedVersion: string;
let reload: ReturnType<typeof vi.spyOn>;

const openApp = (path: string) => render(
  <MemoryRouter initialEntries={[path]}>
    <App
      gradePlans={gradePlans as GradePlan[]}
      textSizeData={load("test-text-size", 1)}
      bodyFontFamilyData={load("test-body-font", "")}
      headingFontFamilyData={load("test-heading-font", "")}
      kanjiFontFamilyData={load("test-kanji-font", "")}
    />
  </MemoryRouter>,
);

// Waits for the app to ask for a reload, then does what the browser would: throws the
// page away and opens it again at the same address, now on the deployed build.
const followReload = async (page: ReturnType<typeof openApp>, path: string) => {
  await waitFor(() => expect(reload).toHaveBeenCalled());
  expect(browser.endpoint()).toBeNull();
  page.unmount();
  deployedVersion = "dev";
  browser.reload();
  return openApp(path);
};

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  resetSyncProviderCache();
  setSyncProvider("backend");
  deployedVersion = "dev";
  browser = installPushBrowser({ deployedVersion: () => deployedVersion });
  reload = vi.spyOn(window.location, "reload").mockImplementation(() => {});
});

afterEach(() => {
  reload.mockRestore();
  browser.restore();
});

// A session that already tried the ordinary handover and is still on the old build is
// what makes App reset the installation.
const makeUpdateStuck = () => {
  deployedVersion = "newer";
  sessionStorage.setItem("app-update-handover-attempts", "1");
};

describe("notifications across an app update", () => {
  it("are still on after a stuck update has been cleared", async () => {
    await subscribeToPush();
    makeUpdateStuck();

    await followReload(openApp("/"), "/");

    await waitFor(() => expect(browser.registered()).toContain("https://push.example/2"));
    expect(browser.endpoint()).toBe("https://push.example/2");
  });

  it("stay off after a stuck update when the user had turned them off", async () => {
    await subscribeToPush();
    await unsubscribeFromPush();
    makeUpdateStuck();

    await followReload(openApp("/settings"), "/settings");

    expect(await screen.findByRole("button", { name: "Aktivera notiser" }, { timeout: 4000 })).toBeTruthy();
    expect(browser.endpoint()).toBeNull();
  });

  it("are still on, and shown as on, after reinstalling the app from Settings", async () => {
    const user = userEvent.setup();
    await subscribeToPush();
    const page = openApp("/settings");

    await user.click(await screen.findByRole("button", { name: "Installera om appen" }, { timeout: 4000 }));
    await followReload(page, "/settings");

    expect(await screen.findByText("Notiser är aktiverade.", {}, { timeout: 4000 })).toBeTruthy();
    expect(browser.registered()).toContain("https://push.example/2");
    await act(async () => {});
  });
});
