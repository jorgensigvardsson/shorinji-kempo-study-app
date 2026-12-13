# Plan: serve the backends through a Node.js proxy on the web host

Status: **plan only, nothing here is implemented.** This is the fallback in case Azure
Container Apps still cannot bind a publicly trusted certificate when production's current
one expires on **2027-01-09**.

## Why

Since 2026-12-10, Azure Container Apps (Sweden Central) never applies a custom-domain binding
to a publicly trusted certificate: Let's Encrypt, ZeroSSL and Azure-managed certificates all
hang for ~20 minutes and end `Failed`, while private-CA certificates bind in seconds. Reported
as [microsoft/azure-container-apps#1921](https://github.com/microsoft/azure-container-apps/issues/1921).
Renew-Certs is paused meanwhile.

The apps' own Azure hostnames are unaffected: they serve Microsoft's certificate.

| Service | Production | Staging |
|---|---|---|
| auth | `sk-study-app-auth.agreeablestone-ab2177b3.swedencentral.azurecontainerapps.io` | `sk-study-app-staging-auth.delightfulpond-0daa9af0.swedencentral.azurecontainerapps.io` |
| persistence | `sk-study-app-persistence.agreeablestone-ab2177b3.swedencentral.azurecontainerapps.io` | `sk-study-app-staging-persistence.delightfulpond-0daa9af0.swedencentral.azurecontainerapps.io` |

The browser cannot call those names directly: login lives in `HttpOnly`, `SameSite=Lax`
cookies on `.app.shorinjikempo.net`, and an `azurecontainerapps.io` host is a third-party
site from the app's point of view (cookies not sent on cross-site POSTs, third-party cookies
blocked by Safari and Firefox). So the plan is to put the backends **on the app's own
origin**, behind a small Node.js reverse proxy run by the web host, which already serves a
working certificate for `app.shorinjikempo.net`.

## Target layout

```
browser ── https://app.shorinjikempo.net ──► LiteSpeed (web host, host's certificate)
                                              ├─ static files: the app (as today)
                                              └─ /auth/*, /api/*, /push/*, /.well-known/jwks.json
                                                     └─► Node.js proxy (DirectAdmin "Setup Node.js App")
                                                             ├─► https://sk-study-app-auth.<env>.azurecontainerapps.io
                                                             └─► https://sk-study-app-persistence.<env>.azurecontainerapps.io
```

This is **exactly the layout the development stack already uses**: see
`infrastructure/dev-proxy/nginx.conf`, where nginx routes `/auth/` and `/.well-known/jwks.json`
to auth, `/api/` and `/push/` to persistence, and the rest to the app, and
`docker-compose.yml` sets `VITE_AUTH_URL` and `VITE_API_URL` to `""`. The frontend therefore
already works same-origin; production just has not run that way.

### Why keep the backend paths (`/auth/…`, `/api/…`) instead of `/api/auth/…`

Prefixed paths (`/api/auth/…`, `/api/persistence/…`) would work too, but keeping the paths
unchanged means:

- **No frontend code change.** Only `VITE_AUTH_URL`/`VITE_API_URL` change.
- **Cookie paths stay right.** The refresh cookie is `Path=/auth/refresh` and the OIDC
  transaction cookie `Path=/auth/callback` (`backend/auth/internal/api/handlers.go`). Under a
  prefix the proxy would have to rewrite `Set-Cookie` paths.
- **Existing sessions survive.** The cookies were set with `Domain=.app.shorinjikempo.net`,
  which also covers `app.shorinjikempo.net`, so the browser keeps sending the refresh cookie
  to `https://app.shorinjikempo.net/auth/refresh`. With a prefix, everyone logs in again once.

Fall back to a prefix only if the web host cannot route several paths into one Node app (see
"Open questions"). If so, mount at e.g. `/svc`, map `/svc/auth/…` → auth `/auth/…` and
`/svc/api/…`, `/svc/push/…` → persistence, set both `VITE_*_URL` to `https://app.shorinjikempo.net/svc`,
and rewrite `Path=/auth/` to `Path=/svc/auth/` in `Set-Cookie`.

## Work items

### 1. The proxy (new, e.g. `proxy/`)

A single file using only Node's built-in `node:http`/`node:https` (Node ≥ 18), so there are no
npm dependencies to keep updated. Configured by environment variables set in DirectAdmin:
`AUTH_ORIGIN`, `PERSISTENCE_ORIGIN` (the `https://…azurecontainerapps.io` origins above).

It must:

- **Route by path:** `/auth/`, `= /.well-known/jwks.json` → auth; `/api/`, `/push/` →
  persistence; anything else → 404. The same table as the dev nginx config. Not `/healthz`:
  the browser has no use for it.
- **Connect to the upstream by its Azure hostname**, so SNI, the certificate check and the
  `Host` header are the Azure name. Never forward the incoming `Host`: ACA routes on it.
- **Pass headers through** in both directions, minus hop-by-hop headers (`Connection`,
  `Keep-Alive`, `Transfer-Encoding`, `Upgrade`, `TE`, `Trailer`, `Proxy-*`). Keep **every**
  `Set-Cookie` (there are several per response; use `rawHeaders` or the array form).
- **Not follow redirects.** `/auth/login` and `/auth/callback` answer `302` to Google/Microsoft
  and back to the app; the browser must get them as-is.
- **Stream bodies** both ways (`pipe`), so documents are never buffered whole in memory.
- **Append the client IP to `X-Forwarded-For`** and set `X-Forwarded-Proto: https` and
  `X-Forwarded-Host: app.shorinjikempo.net`. Where the client IP comes from depends on how
  LiteSpeed hands requests to the app; see "Open questions".
- **Time out** upstream requests at ~60 s and answer `502`/`504` on upstream failure, without
  leaking upstream error details.
- **Log** one line per failed request, never cookies or `Authorization`.

Rate limiting: AGENTS.md requires every backend HTTP endpoint to be protected with
`backend/shared/ratelimit`. The proxy only forwards to endpoints that are, and every
forwarded request still passes the backend's `IPRateLimiter` per client IP (item 4). Decide
whether that satisfies the rule or the proxy needs its own coarse limit as well.

Tests: a small `node --test` suite that starts the proxy against a local fake upstream and
checks routing, `Set-Cookie` pass-through (multiple), redirects not followed, `Host`
rewritten, `X-Forwarded-For` appended, and 502 on a dead upstream.

### 2. Web host

- DirectAdmin → **Setup Node.js App** for `app.shorinjikempo.net` (and `app-staging.…`),
  pointing at the proxy file, with `AUTH_ORIGIN`/`PERSISTENCE_ORIGIN` set.
- Route the proxied paths into it. How depends on the host (Passenger under LiteSpeed); see
  "Open questions".
- `frontend/public/.htaccess`: the SPA fallback currently sends every non-file path to
  `index.html`. `/auth/`, `/api/`, `/push/` and `/.well-known/jwks.json` must be excluded from
  it (or handed to the app before it), or the browser gets the app shell instead of the API.
- Deployment: decide whether the proxy is deployed by `deploy.yml`/`deploy-staging.yml` (rsync
  like the frontend, then restart the app, e.g. `touch tmp/restart.txt` for Passenger) or by
  hand. It rarely changes.

### 3. Service worker (required, do this first)

`frontend/src/sw.ts` registers
`new NavigationRoute(createHandlerBoundToURL('index.html'), { allowlist: [/^(?!\/_).*/] })`.
Once auth is same-origin, the top-level navigations to `/auth/login` (from
`sync/backend.ts`, `window.location.href = …/auth/login…`) and the provider's redirect back to
`/auth/callback` would be answered **from the precache with `index.html`**, and login breaks.

Add `denylist: [/^\/(auth|api|push)\//, /^\/\.well-known\//]` to that `NavigationRoute`.

Ship this **before** the switch. It is harmless while the backends are still cross-origin, and
installed apps only pick up a new service worker after an update cycle; an installed app still
running the old one at switch time would fail its first login.

### 4. Rate limiting behind a proxy

`clientIP()` in `backend/shared/ratelimit/ratelimit.go` takes the **rightmost**
`X-Forwarded-For` entry, because ACA's ingress appends the connecting IP. Behind the proxy that
is the web host's IP for every user, so everybody would share one bucket.

Change: a configured set of trusted proxy addresses/CIDRs (e.g. `RATE_LIMIT_TRUSTED_PROXIES`,
the web host's outbound IP). Walk `X-Forwarded-For` from the right, skip trusted entries, and
use the first untrusted one. A request that does not come through the proxy has an untrusted
rightmost entry and is limited by it, as today, so spoofing a leftmost value still gains
nothing. Unit tests in `ratelimit_test.go` for: direct request, via proxy, spoofed header via
proxy, spoofed header direct. Wire the setting through both services and both Bicep modules.

Optional hardening: restrict both apps' ingress to the web host's IP
(`ingress.ipSecurityRestrictions` in the Bicep app modules), so the Azure names cannot be used
to go around the proxy. Not needed for correctness, since the limiter already handles direct
requests.

### 5. Auth service configuration

Today `infrastructure/main.bicep` derives everything from one `authBaseUrl` (the custom domain
if set, otherwise the Azure name): the issuer, both OAuth redirect URIs, and persistence's
`AUTH_JWKS_URL` and `AUTH_ISSUER_URL`. Split it:

| Setting | New value | Notes |
|---|---|---|
| `SERVICE_ISSUER` / persistence `AUTH_ISSUER_URL` | **unchanged**: `https://auth.app.shorinjikempo.net` | Only an identifier compared on both sides; nothing fetches it. Keeping it means access tokens (1 h) and join tickets (15 min) issued before the switch stay valid. |
| `GOOGLE_REDIRECT_URI`, `MICROSOFT_REDIRECT_URI` | `https://app.shorinjikempo.net/auth/callback` | **Register in Google Cloud Console and Microsoft Entra first**, alongside the old ones (keep the old ones until rollback is no longer needed). |
| persistence `AUTH_JWKS_URL` | `https://sk-study-app-auth.<env>.azurecontainerapps.io/.well-known/jwks.json` | Server-to-server, so straight to the Azure name, not through the proxy. |
| `SERVICE_FRONTEND_URL` | unchanged: `https://app.shorinjikempo.net` | CSRF (`backend/shared/csrf`) compares `Origin` with it; a same-origin request carries the same origin, so it still passes. CORS becomes unused but harmless. |
| `SERVICE_COOKIE_DOMAIN` | unchanged: `.app.shorinjikempo.net` | Covers `app.shorinjikempo.net`; keeping it is what keeps existing sessions. |

Concretely: new Bicep parameters, for example `issuerUrl` and `publicAuthBaseUrl`, instead of
deriving both from `authCustomDomain`, and `authCustomDomain`/`persistenceCustomDomain` set to
`''` in `main.parameters.json` and `main-staging.parameters.json` so the apps no longer carry
the broken custom domains.

### 6. Frontend configuration

GitHub variables `VITE_AUTH_URL` and `VITE_API_URL` (used by `deploy.yml` and
`deploy-staging.yml`) → `https://app.shorinjikempo.net` (staging: `https://app-staging.shorinjikempo.net`).
A full origin rather than `""`, so the deploy workflows' `require VITE_AUTH_URL` checks keep
working unchanged. The CSP in `.htaccess` (`connect-src 'self' https:`) already allows it.

### 7. Deploy workflows

- Remove the "bind hostnames" steps (and their use of `.github/scripts/current-cert-name.sh`)
  from `deploy.yml` and `deploy-staging.yml`. With the custom domains gone there is nothing
  to bind, and a bind against the current bug would hang every deploy.
- Leave Renew-Certs disabled. Retire it (or keep it for a later return to custom domains)
  once the proxy has been running for a while.

### 8. Docs

`README.md` (deployment, the proxy app on the web host), `BACKEND.md` (public URLs, issuer
vs. public base URL, trusted proxies). Per the owner, **no changelog entry about
certificates**; the switch is invisible to users.

## Order of work

1. Service worker denylist (item 3) and the rate-limit change (item 4): ship to production
   right away. Both are harmless before the switch.
2. Write and test the proxy (item 1). Set it up on `app-staging.shorinjikempo.net` (item 2).
3. Staging switch: Bicep parameters (item 5), staging `VITE_*` variables (item 6), staging
   workflow (item 7). Register the staging redirect URI with Google and Microsoft.
4. Test on staging (checklist below).
5. Production: register the production redirect URIs, set up the proxy app, switch the
   parameters and variables, deploy. Well before 2027-01-09, so a problem leaves time.

## Test checklist (staging, then production)

- Email login (start + verify), Google login, Microsoft login; linking a second provider.
- Still logged in after the switch, from a session made before it (refresh cookie carried
  over).
- Refresh after the access token expires (1 h), or force it by deleting the access cookie.
- Document sync up and down, including a large document; `?account=` (admin view).
- Push: public key, subscribe, unsubscribe; broadcast with the admin token.
- Admin pages (org tree, members, transfers, club reviews, usage).
- Join flow, branch transfer, logout.
- An **installed** PWA that updates its service worker, then logs in.
- Rate limiting: two clients from different IPs do not share a bucket (check the backend's
  logged client IP); a spoofed `X-Forwarded-For` does not change it.
- Persistence still validates tokens (JWKS fetched from the Azure name).

## Rollback

Until 2027-01-09 the old hostnames still serve the October certificate. Rolling back is
setting the `VITE_*` variables and Bicep parameters back and redeploying; keep the old OAuth
redirect URIs registered until then. After 2027-01-09 there is no rollback to the custom
domains until Azure fixes the bug.

## Open questions (check on the web host before building on them)

1. **Routing several paths into one Node app.** DirectAdmin's Node.js Selector mounts an app
   at one Application URL. Can LiteSpeed hand `/auth/`, `/api/`, `/push/` and
   `/.well-known/jwks.json` to that app (several mounts of the same app, or `.htaccess`
   rewrites into its base URI), while the rest stays static? If not, use the prefix variant
   above.
2. **What the Node app sees as the client.** Under LiteSpeed the app is reached locally, so
   the socket address is not the client. Which header carries the real client IP
   (`X-Forwarded-For`, `X-Real-IP`, …)? Log the incoming headers once on staging.
3. **The web host's outbound IP**, for `RATE_LIMIT_TRUSTED_PROXIES` (and the optional ingress
   restriction), and whether it is stable.
4. **Limits:** Node versions offered (≥ 18 needed), memory/CPU/process limits of the account,
   request body size and timeouts in front of the app, and how long an idle app takes to wake.
