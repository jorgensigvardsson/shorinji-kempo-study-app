# Plan: serve the backends through a Node.js proxy on the web host

Status: **the proxy (item 1) is written and tested, in `proxy/`; nothing else is implemented
or deployed.** This is the fallback in case Azure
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

Fall back to a prefix only if the web host cannot route several paths into one Node app
(it can: see "Findings on the web host"). If it could not, mount at e.g. `/svc`, map `/svc/auth/…` → auth `/auth/…` and
`/svc/api/…`, `/svc/push/…` → persistence, set both `VITE_*_URL` to `https://app.shorinjikempo.net/svc`,
and rewrite `Path=/auth/` to `Path=/svc/auth/` in `Set-Cookie`.

## Work items

### 1. The proxy (done: `proxy/`)

`proxy.js` is Passenger's startup file and only loads `main.mts` (configuration from the
environment), which starts `server.mts` (the proxy). `npm test` runs `server.test.mts`;
`npm run typecheck` runs `tsc`. Both run in CI (`proxy-test`). Locally, Ubuntu's Node cannot
run TypeScript; use a container, e.g.
`docker run --rm -v "$PWD":/app -w /app node:24-alpine npm test` from `proxy/`.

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
- **Send the client IP as `X-Forwarded-For`** and set `X-Forwarded-Proto: https` and
  `X-Forwarded-Host: app.shorinjikempo.net`. The client IP is the **rightmost** entry of the
  incoming `X-Forwarded-For` (LiteSpeed appends it); everything left of it is client-supplied
  and dropped. See "Findings on the web host".
- **Time out** upstream requests at ~60 s and answer `502`/`504` on upstream failure, without
  leaking upstream error details.
- **Log** one line per failed request, never cookies or `Authorization`.

Rate limiting: none in the proxy, by the owner's decision (2026-12-13). It costs nothing on
the web host, and every request it forwards still passes the backend's `IPRateLimiter` per
client IP (item 4), which is where the cost is.

Tests: a small `node --test` suite that starts the proxy against a local fake upstream and
checks routing, `Set-Cookie` pass-through (multiple), redirects not followed, `Host`
rewritten, `X-Forwarded-For` appended, and 502 on a dead upstream.

### 2. Web host

- DirectAdmin → **Setup Node.js App**, by hand, once per site: Node 24, mode Production,
  Application URL `/svc`, startup file `proxy.js`, no environment variables. App root
  `nodeapps/staging-service-proxy` for staging (**done**, 2026-12-13; first created as
  `nodeapps/service-proxy`) and `nodeapps/prod-service-proxy` for production (not
  yet). The path is relative to the home directory. Both sites share one
  hosting account, so the roots must differ. The workflows' `PROXY_PATH` names them.
- Route the proxied paths into it. How depends on the host (Passenger under LiteSpeed); see
  "Open questions".
- `frontend/public/.htaccess` (**done**): the rewrite into `svc/` sits before the SPA
  fallback. Shared by both sites; production only gets it at the switch, since its deploys
  are locked. Originally: the SPA fallback sent every non-file path to
  `index.html`. `/auth/`, `/api/`, `/push/` and `/.well-known/jwks.json` must be excluded from
  it (or handed to the app before it), or the browser gets the app shell instead of the API.
- Deployment (**done**): the `Deploy service proxy` step in `deploy.yml`/`deploy-staging.yml`
  copies `proxy.js`, `main.mts` and `server.mts` into `$PROXY_PATH`, writes `origins.json`
  from the Bicep outputs `authAzureUrl`/`persistenceAzureUrl` (the apps' Azure names,
  whatever custom domains are set), touches `tmp/restart.txt`, and checks that `/svc/`
  answers the proxy's own plain-text `Not Found`. Without the app root it only warns. The
  site sync excludes `/svc/`, where DirectAdmin keeps the app's `.htaccess`. The proxy reads
  `origins.json` first and falls back to `AUTH_ORIGIN`/`PERSISTENCE_ORIGIN` only without it,
  so the variables are not set on the host.

### 3. Service worker (done in code, 2026-12-13; not yet deployed)

`frontend/src/sw-navigation.ts` holds the denylist, tested in `sw-navigation.test.ts`, and
`sw.ts` passes it to the `NavigationRoute`. Shipping it before the switch is preferable but
not required: see "Deploy sequence and the old hostnames" for what shipping it with the
switch costs.

Why: `sw.ts` used to register
`new NavigationRoute(createHandlerBoundToURL('index.html'), { allowlist: [/^(?!\/_).*/] })`.
Once auth is same-origin, the top-level navigations to `/auth/login` (from
`sync/backend.ts`, `window.location.href = …/auth/login…`) and the provider's redirect back to
`/auth/callback` would be answered **from the precache with `index.html`**, and login breaks:
for everyone, without the denylist; with it, only for an installed app still running a worker
from before it.

### 4. Rate limiting behind a proxy

`clientIP()` in `backend/shared/ratelimit/ratelimit.go` takes the **rightmost**
`X-Forwarded-For` entry, because ACA's ingress appends the connecting IP. Behind the proxy that
is the web host's IP for every user, so everybody would share one bucket.

**Done in code (2026-12-13): trust by secret.** The owner's rule: rate limiting is the Azure
services' concern and must have no holes; the proxy abides by the services' rules and has no
limits of its own. Without this, every user behind the proxy would share one user's limits
(persistence: 2 req/s, burst 10).

- The proxy sends `X-Service-Proxy-Token` (the secret) and `X-Service-Proxy-Client` (the
  rightmost incoming `X-Forwarded-For` entry, the address LiteSpeed saw) on every request it
  forwards, and always strips incoming copies of both (`proxy/server.mts`).
- `backend/shared/ratelimit` limits on `X-Service-Proxy-Client` only when the token matches
  (constant-time) and the value is an IP; otherwise on the rightmost `X-Forwarded-For` entry,
  exactly as before. No token configured: as before, for every request.
- The secret: repository secrets `SERVICE_PROXY_TOKEN` (production) and
  `STAGING_SERVICE_PROXY_TOKEN` (staging). The deploys pass it to both apps as an Azure app
  secret (`serviceProxyToken` → `SERVICE_PROXY_TOKEN`) and to the proxy as `proxyToken` in
  `origins.json`, copied with mode 600. Unset: a deploy warning, and the shared limit.
- Development: `docker-compose.yml` sets a fixed dev token on all three services.

**Rejected: trusting the web host's address.** The first idea was a configured set of trusted
proxy addresses (`RATE_LIMIT_TRUSTED_PROXIES`, the web host's 86.106.25.10 and
2001:67c:750::28): walk `X-Forwarded-For` from the right, skip trusted entries, limit on the
first untrusted one. It was written and then reverted, because it has a hole:
`prime4.inleed.net` is **shared hosting**, so 86.106.25.10 is also the outbound address of
every other Inleed customer on that server. Any of them could call the Azure names directly
with a made-up `X-Forwarded-For` value: ACA appends 86.106.25.10, the backend skips it as
trusted and counts the made-up value, so a fresh value per request goes around the per-IP
limit entirely. Do not reintroduce trust by address. (`ipSecurityRestrictions` on the apps'
ingress would not help either: it can only allow the same shared address.)

### 5. Auth service configuration

**Staging: done in code** (2026-12-13): `main-staging.bicep` has `servedThroughProxy` and
`issuerUrl`, set in `main-staging.parameters.json`; persistence fetches the JWKS from auth's
Azure name. Production: the same in `main.bicep` and `main.parameters.json`, in the switch
commit.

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

**Staging: done.** Staging builds from the Bicep outputs, which with `servedThroughProxy` are
the site's own origin; no variables to change. Production: the same since the switch commit;
the repository variables `VITE_AUTH_URL`/`VITE_API_URL` are no longer read, and can be
deleted once production runs through the proxy.

GitHub variables `VITE_AUTH_URL` and `VITE_API_URL` (used by `deploy.yml` and
`deploy-staging.yml`) → `https://app.shorinjikempo.net` (staging: `https://app-staging.shorinjikempo.net`).
A full origin rather than `""`, so the deploy workflows' `require VITE_AUTH_URL` checks keep
working unchanged. The CSP in `.htaccess` (`connect-src 'self' https:`) already allows it.

### 7. Deploy workflows

**Staging: done.** The bind step is gone, the smoke test checks the Azure names, and "Verify
site is serving" checks `/.well-known/jwks.json` (200) and `/api/v1/document` (401) through
the site. Production: the same in the switch commit, which also removes the lock (the
`locked` job in `deploy.yml` and its section in AGENTS.md).

- Remove the "bind hostnames" steps (and their use of `.github/scripts/current-cert-name.sh`)
  from `deploy.yml` and `deploy-staging.yml`. With the custom domains gone there is nothing
  to bind, and a bind against the current bug would hang every deploy.
- Leave Renew-Certs disabled. Retire it (or keep it for a later return to custom domains)
  once the proxy has been running for a while.

### 8. Docs

`README.md` (deployment, the proxy app on the web host), `BACKEND.md` (public URLs, issuer
vs. public base URL, trusted proxies). Per the owner, **no changelog entry about
certificates**; the switch is invisible to users.

## Deploy sequence and the old hostnames

The switch is two production deploys, with time between them:

1. **Service worker denylist** (item 3). Changes nothing visible: the bundle still calls the
   old hostnames. It only has to reach installed apps before step 2. Optional as a separate
   deploy: shipped with step 2 instead, the only casualty is a Google/Microsoft login from an
   installed app not opened since before the switch, in the seconds before the login screen
   takes the update on its own; the retry works. Worth it only if a deploy without the Bicep
   is available (below).
2. **The switch** (items 4–7): the bundle calls its own origin, the root `.htaccess` hands the
   backend paths to the proxy, the auth service redirects to `/auth/callback` on the app's origin.

Why the gap matters: an installed app's service worker serves the bundle it came with. After
the switch, an app still on a pre-step-1 worker that logs in with Google or Microsoft is sent
back to `https://app.shorinjikempo.net/auth/callback`, a navigation on the app's origin, which
the old worker answers with `index.html`; the login fails. Email-code login, refresh, sync and
push are `fetch`es, which the navigation route does not touch. A signed-out app takes a pending
update on its own (`autoApply` in `frontend/src/app-update.ts`), so a few days to a week is
plenty.

**The old hostnames should outlive step 2.** Every bundle from before step 2 calls
`auth.app.shorinjikempo.net` and `persistence.app.shorinjikempo.net`. If those keep working
after the switch, nobody notices: each app moves over at its next update. If they stop at
the switch, apps not yet updated show sync errors until their update check (`/version.json`,
same-origin, independent of the backends) pulls in the new build. They stop on 2027-01-09
whatever we do, when the October certificate expires.

### Every Bicep deploy unbinds the custom domains (checked 2026-12-13)

Both app modules declare their custom domain with `bindingType: 'Disabled'` and no
certificate (`infrastructure/modules/auth-app.bicep`, `persistence-app.bicep`), so each deploy
resets the hostnames to **unbound**, and the workflows' "Bind custom domain TLS certificates"
step binds them again afterwards. Since 2026-12-10 that rebind is exactly what Azure hangs on.
The last production deploy was 2026-12-09.

**Production deploys are locked** until the switch (2026-12-13): the first job of `deploy.yml`
fails on purpose, and AGENTS.md tells agents not to deploy. The switch commit removes the
lock. Step 1 therefore ships with step 2.

So **any** production deploy that runs the Bicep, step 1 included, probably takes
`auth.app.…` and `persistence.app.…` off TLS until 2027-01-09, and today's bundle uses
exactly those names: the whole app would lose its backend. Options:

- **Step 1 without the Bicep.** Production's frontend build takes its backend URLs from
  repository variables, not from the Bicep outputs, so a frontend-only deploy needs no Azure
  change at all. Needs a way to run `deploy.yml` without its backend jobs (e.g. a dispatch
  input). The rate-limit change (item 4) then ships with step 2 instead, which is when it
  starts to matter anyway.
- **Declare the live binding in the Bicep**: `bindingType: 'SniEnabled'` and the current
  certificate's id (`current-cert-name.sh` already finds it), so the desired state equals the
  live one and the bind step has nothing to do. Unknown whether Azure then leaves the route
  alone: a deploy still makes a new revision, and the failure Azure shows is its route
  reconciler never applying a configuration with the certificate bound. Try it on staging
  first: `persistence.app-staging.…` still serves a Let's Encrypt certificate (expiring
  2027-01-09); `auth.app-staging.…` serves a private test CA's, left from the investigation.
- **Accept the loss at step 2**: remove the custom domains at the switch as items 5 and 7
  say. Pre-switch bundles then show sync errors until they update. Acceptable as a fallback,
  not as the plan.

## Order of work

1. Service worker denylist (item 3): ship to production right away, **without running the
   Bicep** (see "Every Bicep deploy unbinds the custom domains"). The rate-limit change
   (item 4) can ship then only if a backend deploy is safe; otherwise with the switch.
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

## Findings on the web host (2026-12-13, staging)

Measured with a throwaway probe app (Application URL `/svc`, app root
`~/nodeapps/service-proxy`, startup file `proxy.js`) that echoed what it received.

- **TypeScript runs as is.** The host's Node v24.22.3 has type stripping, so the proxy can be
  erasable-syntax TypeScript with no build step: the startup file `proxy.js` (CommonJS, as
  Passenger loads it) only does `import('./….mts')`. (Ubuntu's own Node package is built
  without it; test locally in a `node:24` container.)
- **Passenger does not strip the base URI.** The app sees the full original path
  (`/svc/test?q=1`).
- **The unprefixed paths work** (open question 1 answered: yes). One rule in the root
  `.htaccess`, right after `RewriteBase /`, hands them to the app, which then sees the
  **original** path (`/auth/…`, not `/svc/auth/…`):

  ```apache
  RewriteRule ^((auth|api|push)/.*|\.well-known/jwks\.json)$ svc/$1 [L]
  ```

  Checked for `/auth/…`, `/api/…`, `/push/…`, `/.well-known/jwks.json`, GET and POST, while
  `/` and other paths still got the app shell. The prefix variant is not needed. The
  `public_html/svc/` directory (DirectAdmin's `.htaccess` with the Passenger block) must stay,
  so the deploy's `rsync --delete-after` needs `--exclude='/svc/'`, and the rule above goes into
  `frontend/public/.htaccess`.
- **Client IP** (open question 2): the socket is `127.0.0.1`. LiteSpeed **appends** the client's
  address to `X-Forwarded-For` (a client-sent value arrives as
  `203.0.113.7, 203.0.113.7,176.10.146.125`), so only the **rightmost** entry is trustworthy.
  `X-Real-IP` is passed through from the client unchanged: never trust it. The proxy should
  take the rightmost entry as the client IP and send upstream only that, as
  `X-Forwarded-For: <client>`, so the backend sees `<client>, <web host>` after ACA appends.
- **Headers in:** `Host` is the public name; LiteSpeed sets `X-Forwarded-Host` and
  `X-Forwarded-Proto: https`.
- **Responses out:** a `302` with `Location`, and two `Set-Cookie` headers, reach the client
  unchanged.
- **Body size:** a 50 MB POST reached the app whole.
- `/svc` without a slash answers `301` (to `/svc/`); harmless.
- **The proxy against the staging backends** (temporary root rewrite, since removed):
  `/.well-known/jwks.json` and `/push/public-key` 200, `/auth/me` and `/api/v1/document` 401,
  `POST /auth/refresh` 403 with a foreign `Origin` and 401 with the app's (CSRF works through
  it), backend security headers passed through. The first requests took ~24 s: the Container
  Apps waking from zero, inside the proxy's 60 s timeout.
- **The app idles out:** Passenger stops it after 300 s without requests
  (`lsnode: no request in 300 seconds, exit.` in `~/nodeapps/service-proxy/stderr.log`); the
  next request starts it again.
- The selector keeps the app's settings, environment variables included, in
  `~/.cl.selector/node-selector.json`; `cloudlinux-selector` is available over SSH.

## Open questions (check on the web host before building on them)

1. ~~The web host's outbound IP.~~ Answered 2026-12-13: 86.106.25.10 and 2001:67c:750::28,
   the server's own addresses, shared with every other account on it. See item 4 for why that
   rules out trusting it.
2. **Limits:** memory/CPU/process limits of the account, timeouts in front of the app, and
   how long an idle app takes to wake.
