import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { canRestorePush, restorePushSubscription, subscribeToPush, unsubscribeFromPush } from "./push";
import { fakePublicKey, installPushBrowser, type FakePushBrowser } from "./test-stubs/push-browser";

let browser: FakePushBrowser;

beforeEach(() => {
  localStorage.clear();
  browser = installPushBrowser();
});

afterEach(() => browser.restore());

describe("restorePushSubscription", () => {
  it("subscribes again when the subscription was lost", async () => {
    await subscribeToPush();
    browser.lose();

    await restorePushSubscription();

    expect(browser.endpoint()).toBe("https://push.example/2");
    expect(browser.registered()).toEqual(["https://push.example/1", "https://push.example/2"]);
  });

  it("re-registers a subscription the browser still holds without replacing it", async () => {
    await subscribeToPush();

    await restorePushSubscription();

    expect(browser.subscribe).toHaveBeenCalledTimes(1);
    expect(browser.registered()).toEqual(["https://push.example/1", "https://push.example/1"]);
  });

  // Everyone who turned notifications on before the choice was recorded.
  it("remembers the choice of a device that was already subscribed", async () => {
    browser.hold("https://push.example/old");
    await restorePushSubscription();
    browser.lose();

    await restorePushSubscription();

    expect(browser.endpoint()).toBe("https://push.example/1");
  });

  it("leaves a device alone that never turned notifications on", async () => {
    await restorePushSubscription();

    expect(browser.endpoint()).toBeNull();
    expect(browser.requests()).toBe(0);
  });

  it("leaves notifications off once they have been turned off", async () => {
    await subscribeToPush();
    await unsubscribeFromPush();

    await restorePushSubscription();

    expect(canRestorePush()).toBe(false);
    expect(browser.endpoint()).toBeNull();
  });

  it("does not subscribe when permission has been withdrawn", async () => {
    await subscribeToPush();
    browser.lose();
    vi.stubGlobal("Notification", { permission: "default" });

    await restorePushSubscription();

    expect(browser.endpoint()).toBeNull();
  });

  it("shares one attempt between overlapping calls", async () => {
    await subscribeToPush();
    browser.lose();

    await Promise.all([restorePushSubscription(), restorePushSubscription()]);

    expect(browser.subscribe).toHaveBeenCalledTimes(2);
  });

  it("gives way to the user turning notifications off while it waits for the backend", async () => {
    await subscribeToPush();
    const before = browser.requests();
    let answer: (response: Response) => void = () => {};
    browser.answerNextFetch(() => new Promise<Response>(resolve => { answer = resolve; }));

    const restoring = restorePushSubscription();
    await vi.waitFor(() => expect(browser.requests()).toBe(before + 1));
    await unsubscribeFromPush();
    answer(new Response(fakePublicKey));
    await restoring;

    expect(browser.endpoint()).toBeNull();
  });

  it("tries again after a failed attempt", async () => {
    await subscribeToPush();
    browser.lose();
    browser.answerNextFetch(() => Promise.reject(new Error("offline")));
    await expect(restorePushSubscription()).rejects.toThrow("offline");

    await restorePushSubscription();

    expect(browser.endpoint()).not.toBeNull();
  });
});
