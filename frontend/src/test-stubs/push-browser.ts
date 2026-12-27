import { vi } from "vitest";

// A browser's side of Web Push, faithful in the one respect that matters here: the
// subscription belongs to the service worker registration. Unregistering the worker
// drops it, and the page is left with a dead registration until it reloads.
export interface FakePushBrowser {
  // The endpoint currently subscribed, or null. This is all that getSubscription shows.
  endpoint(): string | null;
  // Gives the browser a subscription that push.ts had no part in making.
  hold(endpoint: string): void;
  // Drops the subscription the way losing the registration does.
  lose(): void;
  // What a page reload does: a fresh worker, and a registration that works again.
  reload(): void;
  // Every endpoint the backend has been told about, in order.
  registered(): string[];
  // Replaces the fake's answer to the next request.
  answerNextFetch(answer: () => Promise<Response>): void;
  requests(): number;
  subscribe: ReturnType<typeof vi.fn>;
  restore(): void;
}

interface HeldSubscription {
  endpoint: string;
  options: { applicationServerKey: ArrayBuffer };
  toJSON(): { endpoint: string };
  unsubscribe(): Promise<boolean>;
}

// Base64url for the bytes 1, 2, 3.
export const fakePublicKey = "AQID";

export function installPushBrowser(options: {
  permission?: NotificationPermission;
  deployedVersion?: () => string;
} = {}): FakePushBrowser {
  let held: HeldSubscription | null = null;
  let created = 0;

  const makeSubscription = (endpoint: string): HeldSubscription => ({
    endpoint,
    options: { applicationServerKey: new Uint8Array([1, 2, 3]).buffer },
    toJSON: () => ({ endpoint }),
    unsubscribe: () => { held = null; return Promise.resolve(true); },
  });

  const subscribe = vi.fn(() => {
    created += 1;
    held = makeSubscription(`https://push.example/${created}`);
    return Promise.resolve(held);
  });

  const makeRegistration = () => {
    let alive = true;
    return {
      pushManager: {
        getSubscription: () => Promise.resolve(alive ? held : null),
        subscribe: () => alive ? subscribe() : Promise.reject(new Error("no active service worker")),
      },
      unregister: () => { alive = false; held = null; return Promise.resolve(true); },
    };
  };
  let registration = makeRegistration();

  const fetchMock = vi.fn((input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    void init;
    const url = String(input);
    if (url.endsWith("/push/public-key")) return Promise.resolve(new Response(fakePublicKey));
    if (url.endsWith("/version.json")) {
      return Promise.resolve(Response.json({ version: options.deployedVersion?.() ?? "dev" }));
    }
    return Promise.resolve(new Response(null, { status: 201 }));
  });

  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("PushManager", class {});
  vi.stubGlobal("Notification", { permission: options.permission ?? "granted" });
  Object.defineProperty(navigator, "serviceWorker", {
    configurable: true,
    value: {
      get ready() { return Promise.resolve(registration); },
      getRegistrations: () => Promise.resolve([registration]),
      addEventListener: () => {},
    },
  });

  return {
    endpoint: () => held?.endpoint ?? null,
    hold: endpoint => { held = makeSubscription(endpoint); },
    lose: () => { held = null; },
    reload: () => { registration = makeRegistration(); },
    registered: () => fetchMock.mock.calls
      .filter(([url]) => String(url).endsWith("/push/subscribe"))
      .map(([, init]) => (JSON.parse(init?.body as string) as { endpoint: string }).endpoint),
    answerNextFetch: answer => { fetchMock.mockImplementationOnce(answer); },
    requests: () => fetchMock.mock.calls.length,
    subscribe,
    restore: () => {
      vi.unstubAllGlobals();
      Reflect.deleteProperty(navigator, "serviceWorker");
    },
  };
}
