// Web Push subscription helpers. These talk to the persistence backend's
// /push/* endpoints to hand out the VAPID public key and store/delete the
// browser's push subscription. See backend/persistence/internal/api/push_handlers.go.

const apiUrl = (import.meta.env.VITE_API_URL as string | undefined) ?? "http://localhost:8080";

// Set while the user wants notifications on this device. The browser's subscription
// cannot be the only record of that: it belongs to the service worker registration,
// and app-update.ts unregisters the worker to rescue an install stuck on an old
// build, which takes the subscription with it. Kept in localStorage, which that
// rescue leaves alone, and outside the synced document, because it is about this
// device and not the account.
const PUSH_WANTED_KEY = "push-notifications-wanted";

const isPushWanted = (): boolean => localStorage.getItem(PUSH_WANTED_KEY) === "true";

// Converts a base64url VAPID public key into the Uint8Array that
// PushManager.subscribe expects as applicationServerKey.
function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const output = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) output[i] = raw.charCodeAt(i);
  return output;
}

// True when the browser can do Web Push at all.
export function isPushSupported(): boolean {
  return (
    typeof navigator !== "undefined" &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

async function fetchPublicKey(): Promise<string> {
  const resp = await fetch(`${apiUrl}/push/public-key`);
  if (!resp.ok) throw new Error(`GET /push/public-key: ${resp.status}`);
  const key = (await resp.text()).trim();
  if (!key) throw new Error("push public key not available");
  return key;
}

// Returns the active push subscription for this device, or null if none.
export async function getCurrentSubscription(): Promise<PushSubscription | null> {
  if (!isPushSupported()) return null;
  const reg = await navigator.serviceWorker.ready;
  return reg.pushManager.getSubscription();
}

// Subscribes this device to push and registers it with the backend, which
// requires a signed-in session and ties the subscription to that user.
// Caller is responsible for having obtained notification permission first.
export async function subscribeToPush(): Promise<void> {
  localStorage.setItem(PUSH_WANTED_KEY, "true");
  await registerSubscription();
}

// True when notifications were turned on here and the browser still allows them, so
// that a missing subscription is one to put back rather than one to ask about.
export function canRestorePush(): boolean {
  return isPushSupported() && isPushWanted() && Notification.permission === "granted";
}

let restoring: Promise<void> | null = null;

// Brings the subscription back in line with what the user chose: registers the one
// the browser holds with the backend again, or makes a new one if it has been lost.
// Does nothing on a device where notifications were never turned on, or were turned
// off. Never prompts. Calls that overlap share one attempt.
export function restorePushSubscription(): Promise<void> {
  restoring ??= restore().finally(() => { restoring = null; });
  return restoring;
}

async function restore(): Promise<void> {
  if (await getCurrentSubscription() !== null) {
    // Also how a device that subscribed before the choice was recorded gets it recorded.
    localStorage.setItem(PUSH_WANTED_KEY, "true");
  } else if (!canRestorePush()) {
    return;
  }
  await registerSubscription();
}

async function registerSubscription(): Promise<void> {
  const reg = await navigator.serviceWorker.ready;
  const publicKey = await fetchPublicKey();
  // The backend may have had to wake up to answer that, which is long enough for the
  // user to have turned notifications off in the meantime.
  if (!isPushWanted()) return;
  const applicationServerKey = urlBase64ToUint8Array(publicKey);

  let sub = await reg.pushManager.getSubscription();
  // If a subscription exists for a different VAPID key (e.g. the key was rotated),
  // drop it and make a fresh one so the backend can encrypt to us.
  if (sub && !applicationServerKeyMatches(sub, applicationServerKey)) {
    await sub.unsubscribe();
    sub = null;
  }
  if (!sub) {
    sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey,
    });
  }

  const resp = await fetch(`${apiUrl}/push/subscribe`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include", // access_token cookie — the endpoint rejects anonymous callers
    body: JSON.stringify(sub.toJSON()),
  });
  if (!resp.ok) throw new Error(`POST /push/subscribe: ${resp.status}`);
}

// Unsubscribes this device from push and removes it from the backend.
export async function unsubscribeFromPush(): Promise<void> {
  localStorage.removeItem(PUSH_WANTED_KEY);
  const reg = await navigator.serviceWorker.ready;
  const sub = await reg.pushManager.getSubscription();
  if (!sub) return;

  await fetch(`${apiUrl}/push/unsubscribe`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ endpoint: sub.endpoint }),
  }).catch(() => {
    // Best effort: even if the backend call fails, drop the local subscription.
  });
  await sub.unsubscribe();
}

// One entry in a broadcast's audience — a WSKO/federation/branch scope,
// mirroring authz.Scope's wire shape on the auth side. "kind":"wsko" carries
// no id, since it's a singleton.
export interface AudienceScope {
  kind: "wsko" | "federation" | "branch";
  id?: string;
}

export interface BroadcastPayload {
  title: string;
  body?: string;
  url?: string;
  // Omitted (or absent) means everybody.
  audience?: AudienceScope[];
}

export interface BroadcastResult {
  sent: number;
  pruned: number;
  failed: number;
}

// Sends a push notification to every subscriber. Authorized by the signed-in
// user's session cookie — the backend requires the "admin" role.
export async function broadcastPush(payload: BroadcastPayload): Promise<BroadcastResult> {
  const resp = await fetch(`${apiUrl}/push/broadcast`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });
  if (!resp.ok) throw new Error(`POST /push/broadcast: ${resp.status}`);
  return resp.json() as Promise<BroadcastResult>;
}

function applicationServerKeyMatches(sub: PushSubscription, key: Uint8Array<ArrayBuffer>): boolean {
  const existing = sub.options.applicationServerKey;
  if (!existing) return false;
  const a = new Uint8Array(existing as ArrayBuffer);
  if (a.length !== key.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== key[i]) return false;
  return true;
}
