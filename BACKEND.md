# Shorinji Kempo App — Backend Architecture

The app is client-first: user data lives locally and syncs to our own backend. An account is
**required** — the app shows the login screen until a session exists, and every device holds
a full local copy of the document that the backend keeps in step.

The backend consists of two Go services plus shared packages:

| Service | Purpose |
|---------|---------|
| `backend/auth` | OIDC federated login, user enrollment, JWT issuance, account linking, account deletion |
| `backend/persistence` | Per-user app data storage, account data deletion, web push notifications |
| `backend/shared` | Cross-cutting middleware: `ratelimit`, `cors`, `csrf`, `secureheaders`, `envutil` |

Every endpoint in both services is wrapped in the same middleware chain:
`secureheaders → cors → csrf → ratelimit` (see `RegisterRoutes` in each service's
`internal/api/handlers.go`). Rate limiting via `backend/shared/ratelimit` (`IPRateLimiter`)
is a hard requirement on every endpoint.

### What the per-IP limit is for, and what it is not

The `IPRateLimiter` ceiling is auth 5 req/s (burst 20), persistence 2 req/s
(burst 10), settable per deployment with `RATE_LIMIT_RPS` / `RATE_LIMIT_BURST`. It
is there to stop a scanner grinding through the API — not to protect the mail
quota or the bill, which is what the per-endpoint `GlobalRateLimiter`s do, and
they are measured in seconds per message rather than messages per second.

Two things make this budget smaller in practice than it looks, and both are worth
remembering before lowering it:

- **It is per IP, so it is per household.** A family shares one public address, as
  does everybody behind a mobile carrier's NAT.
- **One page view is not one request.** Opening the admin queue costs `/auth/me`,
  possibly a refresh, and the queue itself.

Set at 1 req/s with a burst of 5, this refused ordinary use: an admin approving
members hit 53 rejections in a single minute on 2026-09-06, each surfacing to her
as a decision that would not save. The frontend now retries a rate-limited write
once (see `AdminRequests.tsx`) and names the refusal rather than reporting every
failure identically, but the limit itself was the fault.

### Behind the service proxy

Deployed, the browser never reaches the services directly: the web host's Node.js service
proxy (`proxy/`, see *Public URLs and the service proxy* below) forwards to them, so every
request arrives from the web host's address. Limited by that address, all users would share
one bucket. The proxy therefore sends two headers of its own, and strips any copies a client
sent:

- `X-Service-Proxy-Client` — the client's address, as the web server saw it (the rightmost
  `X-Forwarded-For` entry, which LiteSpeed appends; anything left of it came from the client).
- `X-Service-Proxy-Token` — a secret shared with the services (`SERVICE_PROXY_TOKEN`).

`IPRateLimiter` uses the client header only when the token matches (constant-time compare,
`TrustProxyToken`) and the value parses as an IP address. Otherwise — no token configured,
wrong token, or a request straight to the Azure hostname — it limits by the rightmost
`X-Forwarded-For` entry as before. The limits themselves stay here, in the services: the proxy
does no rate limiting of its own, and requests through it obey exactly the same rules as
direct ones.

Trust is by secret, not by address. The web host is shared hosting: its outbound addresses
belong to every customer on the server, so trusting them would let anyone there set their own
client address and escape the limit. Do not reintroduce trust by address.

---

## Services

### `backend/auth` — Identity & Token Service

**Responsibilities:**
- Initiate OIDC flows and handle provider callbacks
- Validate ID tokens (signature, issuer, audience, expiry, nonce)
- Enroll new users (first login → create user record)
- Issue signed JWTs (1 h access token + 30-day refresh token, rotated on use)
- Serve public keys at `/.well-known/jwks.json` so other services can verify tokens
  offline without calling back to the auth service
- Refresh and revoke tokens; handle logout
- Delete the user record and refresh tokens on account deletion
- Stamp user roles (from the role store) into the access token

**Does NOT:** store app data or know about grades, notes, hokei, etc.

**Providers configured:** Google (`gmail.com`, `googlemail.com`) and Microsoft
(`outlook.com`, `hotmail.com`, `live.com`, `msn.com`). Microsoft uses the `common`
multi-tenant endpoint; the issuer check is replaced by a prefix assertion against
`https://login.microsoftonline.com/`. Provider selection is driven entirely by the email
domain the user types — no provider picker is shown.

### `backend/persistence` — Data Persistence Service

**Responsibilities:**
- Store and retrieve one `AppDataDocument` per authenticated user
- Validate JWTs by verifying their signature against the auth service's published JWKS
- Use the JWT `sub` claim (our internal UUID) as the storage key
- Delete the user's document on account deletion
- Web push: store subscriptions, hand out the VAPID public key, broadcast notifications

**Does NOT:** know about OIDC or issue tokens.

---

## OIDC Auth Flow

1. User picks "Sign in" and types their email address
2. Frontend sends the email to `GET /auth/login?email=foo@company.com`
3. Auth service extracts the domain, looks it up in the provider config, and initiates the
   OIDC flow for that provider (state + nonce generated server-side; pending state is held
   in-process, which is why the auth service runs as a single replica)
4. Provider authenticates the user and redirects back to `GET /auth/callback`
5. Auth service validates state + nonce, exchanges the code for tokens, validates the ID token
6. Auth service looks up the user by `(provider, sub)` in `linkedIdentities`:
   - **Existing user:** update `lastLoginAt`
   - **No match, but an account is waiting for this address:** an admin created it by hand
     (`POST /auth/admin/users`). The provider has just vouched for the address, which is what
     entitles the holder to claim it — the `invite` placeholder is swapped for this identity
   - **Neither:** no account is created. A join ticket is issued instead and the applicant is
     sent to ask a branch to admit them (`/auth/join/*`)
7. Auth service issues a signed JWT (`sub` = our UUID), delivers it as an httpOnly cookie,
   and redirects to the frontend
8. Frontend detects successful login and switches the sync provider to `"backend"`
9. On JWT expiry the frontend silently refreshes via the refresh token before surfacing
   `AuthExpiredError`

```
Browser          Frontend App      Auth Service      OIDC Provider     Database
   |                  |                 |                  |               |
   | Open app         |                 |                  |               |
   |----------------->|                 |                  |               |
   |          (no cookie - login screen is shown)          |               |
   | Click "Sign in"  |                 |                  |               |
   |----------------->|                 |                  |               |
   | User types email address           |                  |               |
   |<-----------------|                 |                  |               |
   | GET /auth/login?email=foo@co.com   |                  |               |
   |-------------------------------------------------->    |               |
   |                               Extract domain          |               |
   |                               Look up provider cfg    |               |
   |                               Build OIDC URL          |               |
   |                               + state + nonce         |               |
   | Redirect to provider                                  |               |
   |<--------------------------------------------------|                   |
   | Authenticate with provider                                            |
   |---------------------------------------------------------------->|     |
   | Redirect to /auth/callback?code=...&state=...                        |
   |<----------------------------------------------------------------|     |
   |-------------------------------------------------->|                   |
   |                               Validate state+nonce                    |
   |                               Exchange code for tokens                |
   |                               Validate ID token                       |
   |                               FindByLinkedIdentity(provider, sub)     |
   |                               ---------------------------------->|    |
   |                               <----------------------------------|    |
   |                               Enroll if new (gen UUID) ---------->|   |
   |                               Issue JWT (sub=UUID)                    |
   | Redirect to frontend, set httpOnly cookies         |               |
   |<--------------------------------------------------|                   |
   | App resumes; sync provider = "backend"            |               |
```

### Account linking
An authenticated user can link additional providers: `POST /auth/link?email=...` initiates a
second OIDC flow; the callback adds the identity to the existing account. Uniqueness is
enforced — an identity already linked to any account is rejected. `DELETE /auth/link/{provider}`
unlinks one identity and returns 409 if it would be the last one.

### Email (verification code) login
For email domains **without** a configured OIDC provider, users sign in with a one-time code:

1. `POST /auth/email/start` `{email, language}`. If the domain actually has an OIDC provider it
   returns `{action:"oidc", provider}` (no email sent). Otherwise it emails a 6-digit code and
   returns `{action:"existing"}` or `{action:"new"}` (whether the address is already a user),
   along with `expires_in_seconds` — the code's TTL, which the sign-in screen states to the user
   rather than keeping its own copy of the number.
2. `POST /auth/email/verify` `{email, code, name}`. On a valid code it looks up or creates the
   user (storing `name` as `DisplayName` only on creation) and issues the session cookies.

Codes are held **in memory** (single replica, like OIDC pending state): SHA-256 hashed, 10-min
TTL, max 5 attempts, one active code per address (resend overwrites), swept periodically. The
linked-identity provider key is `"email"` with `sub` = the lowercased address. `/auth/email/start`
carries a **global** 1-req-per-5s limiter on top of the per-IP limit to protect the email quota.

Email goes out over plain **SMTP** (`internal/email`, `net/smtp`), configured with:

| Variable | Meaning |
|---|---|
| `SMTP_HOST` | relay hostname |
| `SMTP_PORT` | `587` for STARTTLS, `465` for implicit TLS (default `587`) |
| `SMTP_USERNAME` / `SMTP_PASSWORD` | credentials; an empty username disables AUTH |
| `SMTP_FROM` | `noreply@example.com` or `Shorinji Kempo <noreply@example.com>` |
| `SMTP_TLS` | `starttls` (explicit, the default), `implicit` (SMTPS), or `none` |

Encryption is not optional in practice: `starttls` **fails** if the server does not advertise
STARTTLS rather than falling back to plaintext, and configuring credentials with `SMTP_TLS=none`
is refused at startup. AUTH prefers PLAIN and falls back to LOGIN when that is all the server
offers (common on Exim/cPanel hosts). The client identifies itself in EHLO as the sender's domain,
since relays routinely reject the `localhost` that `net/smtp` would otherwise send. The recipient is
re-parsed with `mail.ParseAddress` before it reaches a header, so a CR/LF in the address cannot
inject headers of its own.

Each message is **multipart/alternative** — plain text first, HTML second, since a client renders
the last part it understands. Both parts are base64-encoded with a MIME-word subject, because every
language we send in has non-ASCII text. The `From` display name is the app's name in the
recipient's language (matching `frontend/public/site.webmanifest`); the address itself is always
`SMTP_FROM`, so bounces still work. `Reply-To` is set to `noreply@<SMTP_FROM's domain>` — a human
hitting "Reply" lands there instead of in the (unmonitored) `SMTP_FROM` mailbox. The HTML carries the app's gold accent on a card, styled with
inline attributes and layout tables; a `prefers-color-scheme: dark` block in the one `<style>`
element gives a dark card to clients that honour the **reader's** system theme. The app's own
theme setting lives in the browser's `localStorage` and is deliberately not plumbed through — see
`internal/email/email.go`. No images: Gmail blocks `data:` URIs in `<img>`.

The application receipt and approval welcome use short, courteous letters with the
app's approved description, without repeating the selected club. Both plain text and
HTML preserve paragraphs and the sign-off. The approval welcome and administrator
invitation include an app link
from `SERVICE_FRONTEND_URL` / `--frontend-url`, so staging and local mail point to their
own frontend rather than production. Administrator-created accounts receive an
invitation explaining who created the account and that using it is optional. A separate
section at the end explains how to delete the account at any time.
Declined applicants receive a brief, courteous decision without the selected club
name and are directed to someone at their club; an existing app user can contact
the maintainer through the feedback feature to help resolve a mistake.

When `SMTP_HOST`/`SMTP_FROM` are unset (local dev), codes are logged to stdout instead.

The deploy pipeline feeds the host, port, username, sender and TLS mode in as GitHub repo
*variables* and the password as a repo *secret*, which bicep passes to the container app as an
ACA secret (`smtp-password`). Neither backend app carries a managed identity: Cosmos is reached
with an account key and mail with a password.

### First sign-in after approval

An approved applicant whose provider is `email` receives a **24-hour, one-use**
first-login link in the existing welcome email. The account is created through the
existing `authz.Covers`-protected approval handler first; the link never creates an
account, grants a role, or links an identity. Google/Microsoft applicants and
administrator-created accounts retain their existing paths. Failure to create a
link falls back to the ordinary sign-in URL; a failed email still leaves the approved
account usable through normal sign-in.

The URL is `<frontend>/welcome#token=…&language=…`. The secret is 32 random bytes;
only its SHA-256 hash is stored. Fragments are not sent in HTTP requests. Before
starting the normal app, sync or telemetry, `captureWelcomeEntry` removes the
fragment from the current history entry and keeps the credential in document memory
only. This landing view uses the existing fonts, theme and translation files.
It reads the bound address through `POST /auth/welcome/context` and displays it
before **Continue to the app** becomes available. That read-only request neither
consumes the credential nor issues cookies; only the explicit button consumes it.
The address comes from the stored credential and current account, not editable
URL metadata, so the person can see which account they are choosing.
Reloading the cleaned URL loses the in-memory secret: reopen the original email
or use ordinary sign-in. No credential is put in local/session storage.

`POST /auth/welcome/consume` is behind the shared `IPRateLimiter` and its own global
1 request/s, burst 5 limit shared with the context endpoint. It accepts a bounded JSON body, atomically consumes the
link and checks that the account still exists with the same email identity and a
current branch. It issues the ordinary one-hour access cookie and rotating 30-day
refresh cookie. A valid existing access cookie returns `409 already_signed_in`
without consuming the link or replacing that person's session. Invalid, expired,
revoked and reused links all return `400 invalid_link`; `GET`/`HEAD` cannot consume
anything. A session-write failure after consumption fails closed; ordinary email
sign-in remains available. No resend endpoint or extra email is introduced.

`welcome_links` is a separate Cosmos container, partitioned by `/id` (the hash),
with a 24-hour TTL and an index on `/userId` for deletion. Consumption is a point
read followed by an ETag-conditional delete; only one concurrent caller wins.
The file-backed development store uses atomic rename to claim a hash-named,
mode-0600 file under `devdata/auth/welcome-links`; expiry cleanup runs at startup
and credential creation. Signing out, account deletion and admin force-logout
remove that user's unused links. Deleted or changed accounts cannot use old links
even if a record temporarily remains. The container is provisioned additively at
startup (and declared in Bicep), sharing the existing throughput pool; no existing
record or progress id is migrated. `COSMOS_WELCOME_CONTAINER` overrides the default
container name. Production logs never print secrets; local `LogSender` prints the
welcome URL as the development substitute for sending the email, like local codes.

**Jörgen's review before production:**

- Review `internal/api/welcome.go`, `internal/store/welcome*.go`, and frontend
  `welcome-entry.ts`, `WelcomeScreen.tsx` and the early entry in `main.tsx`.
  Check isolation from refresh/join credentials, expiry, concurrent consumption,
  existing-session protection and cleanup on account deletion/force-logout.
- In staging, verify the real Cosmos container's partition/index/TTL settings,
  persistence across a service restart and the ETag race behavior. Local tests
  exercise the SDK contract using a fake container, not Azure itself.
- Submit a test application, receive the code and receipt, check the administrator
  notice and approve it. Open the real welcome email on another browser/device,
  then continue once. Check `/auth/me`, persistence/sync and later silent refresh.
- Check the real mail relay's link scanning/rewriting: previewing or opening a link
  must not consume it; confirm that secrets stay out of request logs and telemetry.
  Check expired/reused links and two tabs, existing sessions for another member,
  logout, force-logout, deletion, and ordinary email/Google/Microsoft login.
- Check a phone and an installed PWA, including one running a previous version.
  Confirm that ordinary sign-in remains accessible if the app needs an update or
  the original welcome URL is reopened after its one-use credential is gone.

Automated coverage includes file/Cosmos-contract concurrent claims, a real HTTPS
application → approval → first-login test with separate cookie jars, backend
expiry/identity/rate/CSRF checks, frontend click/fallback/privacy tests and browser
tests on mobile and desktop. No real mail or existing member data is used by these
tests. The mail preview includes a **Välkommen med engångslänk** example in all four
languages with an intentionally unusable example token.

### Members added by an administrator
Joining normally runs the other way round — the member proves an address, a branch admits them —
which is the right shape for a stranger at the door and the wrong one for the twelve people an
instructor already trains every Tuesday. `POST /auth/admin/users` lets the branch vouch first:

1. An admin covering the branch posts `{email, name, branchId, language}`. The address is refused
   if **any** account already uses it, as its own or as a linked identity's — a full scan of the
   users container, since (provider, sub) is the only index and a Google `sub` is not an address.
   The alternative to the scan is not a cheaper query but a second account for one person
2. The account is written with a single `invite` placeholder identity whose `sub` is the
   lowercased address (see the user record above). Any application they had pending is deleted:
   left behind it would sit in the admin queue, and approving it creates rather than looks up
3. They are mailed — always, since an account made in somebody's name must not happen quietly.
   The message names the branch, not the admin, and says they can sign in and delete the account
   if it was a mistake. It is written in the **admin's** language: the only guess available at an
   address that has never opened the app, and one `PUT /auth/me/language` corrects on first use
4. The response carries the created user plus `notified`. The account is written before the mail
   goes out, so a relay that is down leaves a real account nobody knows they have — which the
   admin who made it is the only person able to put right
5. The first sign-in **claims** it, by either route: the OIDC callback and `/auth/email/verify`
   both look for a waiting account when the identity does not match, and swap the placeholder for
   the real identity. Every sign-in after that is an ordinary lookup

---

## Data Models

### User Record (`users` container)
```json
{
  "id":          "550e8400-e29b-41d4-a716-446655440000",
  "email":       "jane@example.com",
  "displayName": "Jane Doe",
  "branchId":    "8f3c0b1e-…",
  "linkedIdentities": {
    "google":    { "sub": "1234567890", "email": "jane@gmail.com" },
    "microsoft": { "sub": "abcdef1234", "email": "jane@company.com" }
  },
  "createdAt":   "2026-05-22T18:00:00Z",
  "lastLoginAt": "2026-05-22T18:00:00Z",
  "language":    "sv"
}
```
- `id` is a server-generated UUID — stable regardless of which provider the user logs in with
- `branchId` is the one branch this practitioner belongs to. It is absent only for accounts
  created before the branch model existed; a user without one is visible to a global admin
  alone, since an empty branch resolves to no federation and so to nobody's scope
- `language` is the UI language the app last reported for this account, so that mail we send
  unprompted — "somebody has asked to join your branch" — is written in a language the reader
  reads. The browser is the only place that knows it, and it has no other reason to tell us.
  Absent until the app reports one, in which case the default (`en`) applies
- `linkedIdentities` maps provider name → `{sub, email}` for each linked provider. Two keys are
  not providers: `email` is our own code login, and `invite` is a **placeholder** on an account an
  admin created by hand, whose `sub` is the lowercased address it is waiting for. Nothing
  authenticates against `invite` — it exists so the first real sign-in finds the account with a
  point read instead of a scan, and it is replaced by the real identity when that happens
- Provider lookup happens only at login; the UUID is used for everything else.
  In Cosmos a dedicated `identity_index` container gives O(1) `FindByLinkedIdentity`
  lookups without cross-partition queries

### Organization Node (`organizations` container)
```json
{ "id": "SE",  "type": "federation", "name": "Svenska Shorinji Kempoförbundet" }
{ "id": "8f3c0b1e-…", "type": "branch", "name": "Shorinji Kempo Karlstad Branch", "federationId": "SE" }
```
The organization is WSKO over national federations over branches, and every practitioner
belongs to exactly one branch. **WSKO itself is never stored**: it is the implicit root, and a
branch with an empty `federationId` hangs directly from it — which makes "a branch belongs to
a federation or to WSKO, never both and never neither" the shape of the data rather than a
rule anybody has to check.

Federation ids are ISO 3166-1 alpha-2 country codes and branch ids are UUIDs, so the two kinds
share a container without their id spaces colliding. Names are the organization's own, in its
own language, shown verbatim whatever language the reader is using — proper nouns, never
translated.

The tree is **held in memory** by the auth service (`internal/org`), loaded once at startup and
rebuilt on every write, so resolving a branch to its federation on each token issue costs
nothing. This works for the same reason OIDC pending state does: the service runs a single
replica. A failed load is fatal rather than a warning — an empty tree is not a degraded tree,
it silently strips every federation admin of every branch they administer.

### Role Record (`roles` container)
```json
{ "id": "jane@example.com", "roles": ["admin", "branch_admin:8f3c0b1e-…"] }
```
Keyed by lowercased email — deliberately, since that lets a role be granted to somebody who does
not have an account yet. Roles are flat strings scoped by suffix:

| Role | Authority |
|---|---|
| `admin` | Everything. The technical superuser — root over the application itself, as distinct from `wsko_admin`'s authority over the organization it manages |
| `wsko_admin` | The whole organization, including sending a push broadcast to everybody in it — `all` is just another audience scope, authorized like any other |
| `federation_admin:<CC>` | One federation and every branch in it |
| `branch_admin:<uuid>` | One branch |

One function decides every organizational permission (`internal/authz`): does this role set cover
this scope? Seeing a user is authority over their branch; creating a branch is authority over its
federation; **granting a role is authority over the scope that role confers**, which is why
delegating downwards needs no rule of its own. Roles are managed through the admin UI, and a
caller may only add or remove roles whose scope they already cover — the first grant in a new
environment is still made by writing to the store directly.

**Leaving a branch ends the authority over it.** Whichever way a member changes branch, a
`branch_admin` role for the one they leave goes with the move. Federation, WSKO and technical roles
are not tied to a branch and stay. An access token already issued keeps the role for at most its
hour, as after any other change of roles.

One rule does not follow from scope: **`admin` is granted and revoked by an `admin` alone.** Both
it and `wsko_admin` scope to the root, so covering alone would let a WSKO admin hand themselves the
one power their own role deliberately withholds.

### App Data Document (`userdata` container)
One document per user, stored as several items sharing the user as partition key: a `meta`
envelope plus one item per top-level field of `data`.

```json
// id: "meta", userId: "<user UUID>"
{
  "version":       1,
  "updatedAt":     "2026-05-22T18:00:00Z",
  "deviceId":      "...",
  "schemaVersion": 2,
  "clientCompat":  3,
  "fields":        ["grade", "notes", "hokeiRanks"],
  "itemScheme":    1
}

// id: "field_notes", userId: "<user UUID>"
{ "value": { "kote nage": "hold the elbow" } }
```

The split is structural, not semantic — the service never interprets a field, which is what
lets it carry fields the client has not invented yet. `fields` names the items to read back,
so reassembly is point reads rather than a query and the container needs no indexing.

Sharing a partition key is what makes a write atomic: Cosmos offers transactional batches
only within one partition. Concurrency rides on the `meta` item — every write rewrites it, so
an `If-Match` on it guards the whole batch.

### JWT Access Token Claims
```json
{
  "iss":   "<auth service issuer URL>",
  "sub":   "<user UUID>",
  "aud":   ["shorinji-persistence"],
  "iat":   1716400000,
  "exp":   1716403600,
  "email": "jane@example.com",
  "name":  "Jane Doe",
  "role":  ["branch_admin:8f3c0b1e-…"],
  "branch": "8f3c0b1e-…",
  "fed":   "SE"
}
```
- `sub` is our internal UUID, not the provider's `sub` — stable across provider changes
- `role` is omitted entirely when the user has no roles
- `branch` and `fed` say where the holder trains, resolved when the token is minted so another
  service can scope a request without calling back here. Both are omitted when empty, and empty
  is meaningful in both directions: a member of a WSKO-attached branch has a branch and no
  federation, and an account predating the branch model has neither. Both are stale for at most
  the token's hour — the right precision for a branch transfer, the wrong one for anything that
  must take effect at once
- Signed RS256; the `kid` header is derived from the public key modulus hash, so it rotates
  automatically with the key
- Access token lifetime: **1 hour**; the frontend silently refreshes on 401
- `fam` carries the refresh-token **family** of the session the token belongs to, so any
  authenticated endpoint can identify the caller's own session (used by "log out other
  devices"). Omitted on tokens minted before this claim existed
- Refresh token: opaque, stored server-side, **30-day** TTL, rotated on every use. Revoked
  server-side by logout, account deletion, admin force-logout (all of a user's tokens), and
  "log out other devices" (all but the caller's own family)

### Provider Configuration (server-side, not stored per-user)
Each provider entry maps a list of email domains to an OIDC issuer + client credentials.
Multiple domains can map to the same provider; enterprise tenants are added by pointing their
corporate domain at the appropriate provider.

---

## API Surface

### Auth Service (`backend/auth`, port 8081 in dev)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/healthz` | Health check |
| GET | `/.well-known/jwks.json` | Public keys for offline JWT verification |
| GET | `/auth/resolve` | Check whether an email domain maps to a provider (used for inline form validation) |
| GET | `/auth/login?email={e}` | Resolve domain → provider, initiate OIDC, redirect |
| GET | `/auth/callback` | OIDC callback: validate, enroll or look up, issue JWT, redirect to frontend |
| POST | `/auth/email/start` | Non-OIDC email login: emails a verification code. Returns `{action}` = `oidc` (redirect instead), `existing`, or `new` (collect a name), plus `expires_in_seconds` when a code was sent. Globally rate-limited to 1 req / 5 s |
| POST | `/auth/email/verify` | Verify a code (and name, for new users); creates/looks up the user, issues JWT, sets cookies |
| POST | `/auth/welcome/consume` | One-use first login for an approved email applicant; 24-hour link from welcome mail, shared per-IP and global limits; 409 for an existing session, 400 for an unusable link |
| POST | `/auth/welcome/context` | Read the bound email for confirmation without consuming the link or creating a session; same per-IP/global limits and invalid-link response |
| POST | `/auth/refresh` | Exchange refresh token for new access token (rotates the refresh token) |
| POST | `/auth/logout` | Revoke refresh token, clear cookies |
| POST | `/auth/sessions/logout-others` | Revoke every refresh token for the caller except the current session's family (JWT required); 409 if the token predates the `fam` claim |
| GET | `/auth/me` | Return authenticated user info (UUID, email, linkedIdentities) |
| PUT | `/auth/me/language` | Record the UI language the app is being used in — body `{language}`, a BCP 47-ish tag. Only affects unprompted mail; the write is skipped when unchanged |
| GET | `/auth/transfer` | The caller's own branch-transfer request, or 204 when they have none. A refused one comes back too, until it expires |
| POST | `/auth/transfer` | Ask a branch to take the member in — body `{toBranchId, note?}`. 409 when one is already waiting, or when it names the branch they are already in |
| DELETE | `/auth/transfer` | Withdraw the caller's own transfer request, or clear a refused one |
| DELETE | `/auth/account` | Delete refresh tokens and the user record (JWT required) |
| POST | `/auth/link?email={e}` | Link an additional provider to the current account (JWT required) |
| DELETE | `/auth/link/{provider}` | Unlink a provider (JWT required; 409 if it is the last one) |
| GET | `/auth/org/branches` | **Unauthenticated.** Every branch with its federation's name, for the branch picker somebody registering chooses from and for the public organization pages (`/admin/organization`, `/admin/federations/:id`, `/admin/wsko`). No personal data of any kind |
| GET | `/auth/join/context` | What is known about somebody who has proved an address and has no account, authorized by the join ticket rather than a session. Carries their pending request, if they already have one |
| POST | `/auth/join/request` | Apply to a branch — body `{branchId, name, note?, language?}` or `{proposedBranch: {name, countryCode, city, directoryId?}, name, note?, language?}`; exactly one destination. Carries a global cap on top of the per-IP one: an admin's inbox is as much a quota as the relay is |
| POST | `/auth/join/withdraw` | Take back a pending application |
| GET | `/auth/admin/users` | List the users the caller may see, with their roles, linked identities, and an `oidc` flag |
| POST | `/auth/admin/users` | Add a member who never registered — body `{email, name, branchId, language?}`. Authority over the branch; 409 `account_exists` when the address is already in use anywhere, 404 for a branch the caller does not cover. Answers the created user plus `notified`, which says whether the message telling them got out. Globally rate-limited, like every endpoint here that sends mail |
| GET | `/auth/admin/users/{id}` | One user, so a page addressed by URL stands up without having arrived from the listing |
| PATCH | `/auth/admin/users/{id}` | Update a user's display name; 409 for OIDC users (their name comes from the provider) |
| PUT | `/auth/admin/users/{id}/roles` | Replace a user's roles — body `{roles: [...]}`; 403 for a grant beyond the caller's authority, 409 on removing your own `admin`/`wsko_admin` |
| PUT | `/auth/admin/users/{id}/branch` | Move a member to another branch on an admin's say-so — body `{branchId}`. Authority over **both** ends: a federation admin moves within their federation, a WSKO or global admin anywhere, a branch admin nowhere. 404 for a destination the caller does not cover, 409 for the branch they are already in. A pending transfer to that same branch is settled by it. A `branch_admin` role over the branch they leave is removed first, and the move stops if that fails. Answers `{notified}`: the member is emailed, and the admin told if that failed. The branch admins at both ends are told too — the one left behind that an administrator moved them, the one joined that it has a new member — leaving out the admin who made the move and the member themselves. Branch admins only: unlike a request, nothing waits on an answer, so a branch with no admin of its own has nobody to tell and the news does not climb to the federation or WSKO |
| POST | `/auth/admin/users/{id}/logout` | Force-logout a user: revoke all their refresh tokens. Their access token stays valid until it expires (≤ 1 h) |
| GET | `/auth/admin/org` | The organization tree as the caller may see it. Branches in no federation come back as their own group, headed WSKO. Each branch carries `memberCount`; it is left out, not zeroed, when the users store could not be counted, and the tree is served regardless |
| POST | `/auth/admin/federations` | Create a federation — body `{id, name}`, id an alpha-2 country code. WSKO authority |
| PATCH | `/auth/admin/federations/{id}` | Rename a federation |
| GET | `/auth/admin/federations/{id}/admins` | Who holds `federation_admin` for the federation: `[{id?, name, email}]`. Federation authority. `name` is empty for a role waiting for its holder's account; `id` is there only when the caller may open that user |
| GET | `/auth/admin/wsko/admins` | The same for `wsko_admin`. WSKO authority. Holders of `admin` alone are not listed: that is a role in the application, not in the organization |
| POST | `/auth/admin/branches` | Create a branch — body `{name, directoryId, federationId?}`, or `{name, countryCode, city, federationId?}` for a club the directory lacks. An omitted `federationId` means WSKO-attached, and needs WSKO authority |
| PATCH | `/auth/admin/branches/{id}` | Rename and/or move a branch. `name` and `federationId` are nullable, so "leave it alone" and "move it to WSKO" are different requests |
| GET | `/auth/admin/branches/{id}/members` | One branch and everybody in it. A branch the caller does not cover answers 404, exactly as one that does not exist |
| GET | `/auth/admin/requests` | Pending applications across every branch the caller covers |
| | | The notice to those admins goes out once per language rather than once per admin: a message can be in only one, and admins deciding the same request are as likely to reply to each other as to us |
| POST | `/auth/admin/requests/{email}/approve` | Admit the applicant. A club missing from the directory needs a body, `{branchId}`, `{directoryId}` or `{newBranch}`: the account is written first, the request deleted after |
| POST | `/auth/admin/requests/{email}/deny` | Decline, keeping the decision for 90 days so a re-application arrives with its history |
| GET | `/auth/admin/transfers` | Pending transfers **into** branches the caller covers. Transfers out are absent: the branch being left is told when it happens and has nothing to decide |
| POST | `/auth/admin/transfers/{id}/accept` | Move the member: `{id}` is their user id. The branch they leave is read fresh, so an admin who moved them meanwhile is the one told. Ends a `branch_admin` role over the branch they leave, as a move by an admin does |
| POST | `/auth/admin/transfers/{id}/reject` | Refuse, keeping the decision for 90 days |
| POST | `/auth/admin/push-audience` | Resolve a push audience (a list of `{kind, id}` organizational scopes) into `{all:true}` or `{userIds:[...]}`; called by the persistence service on behalf of a signed-in sender, authorized the same way as everything else in this table |
| GET | `/auth/admin/usage?days=N&bin=day\|week` | Usage statistics for the usage page: distinct people per day or week, overall and per branch id, plus window totals and the names of the branches mentioned. **Technical `admin` only** — the one endpoint here that checks the role itself rather than a scope (see below). `days` is 1–90, `bin` is `day` or `week`; anything else is 400. 503 where it is not configured, 502 when Azure refuses or fails. Read from Application Insights with the container's managed identity and cached for ten minutes; globally rate-limited on top of the per-IP limit |
| GET | `/auth/admin/usage/history?since=<RFC 3339>` | The long view: every usage-history entry recorded at or after `since` (all of them when absent), plus every branch's current name. **Technical `admin` only**, 503 where history is switched off. The cursor is inclusive; the page drops repeats by id. Entries are anonymous and never change, so the page caches them and asks only for newer ones |

The `/auth/admin/*` endpoints back the admin pages. Authorization is enforced per handler, and
every one of them asks whether the caller **covers the scope the action touches** rather than
merely whether they are an admin. A user outside the caller's scope is reported as 404 rather
than 403: the listing already hides them, and a 403 would confirm that an account exists in a
branch the caller has no business knowing about.

The exception is `GET /auth/admin/usage`. Telemetry is a fact about the software, not the
organization, so it sits with broadcasts and force-logout as a technical power: a WSKO admin covers
every branch and still does not see it. The query text is fixed in
`backend/auth/internal/usage`; the caller chooses a window and a bucket size and nothing reaches
KQL. It queries the Application Insights **component** rather than the workspace behind it, so the
auth service's identity — granted Monitoring Reader on that component alone
(`infrastructure/modules/app-insights-reader.bicep`) — reads the app's telemetry and never the
containers' logs. The response carries counts only; the pseudonyms they are counted over stay in
Azure. It is switched on in production only: staging passes no component to the auth app, which
then gets no managed identity at all and answers 503.

**Usage history** (`backend/auth/internal/store/history.go`) is what outlives telemetry's 30 days.
It is an append-only `usage_history` Cosmos container, partitioned by `/type`, holding two kinds
of entry, neither of which identifies anybody — no user id, no address, no pseudonym, only what
happened, in which branch, and when:

- **Events**, recorded by the auth service as they happen: `account_created` (applied or added by
  an admin), `account_deleted` (with how long the account existed, in coarse buckets),
  `transfer` (from, to, requested or moved by an admin) and `application` (submitted, approved,
  declined, withdrawn). Best-effort: a failed write is logged, and never undoes the thing it
  describes.
- **Weekly snapshots**, written by the `usage-snapshot` Container Apps job
  (`infrastructure/modules/usage-snapshot-job.bicep`, Mondays 07:00 UTC). It is the auth image run
  with `--job=usage-snapshot`. Each run stores every finished Monday-to-Sunday week not yet
  stored — distinct people overall and per branch, active hours, installed vs browser, builds, and
  members per branch — reading where it got to from the newest stored week. A week's id is
  deterministic (`week:2026-10-19`), so overlapping runs cannot store it twice. A week older than
  telemetry's retention can no longer be counted whole and is logged as lost instead.

Like the usage page, history is production-only: where usage statistics are off, nothing is
recorded and the endpoint answers 503.

Listing is a full scan for a global or WSKO admin and a `branchId` query otherwise, so it stays
affordable as branches grow. Setting roles writes the `roles` store, so the change takes effect
in a user's token on its next issue
(login or hourly refresh); `/auth/me` reads roles live, so the admin UI reflects it at once.

### Persistence Service (`backend/persistence`, port 8080 in dev)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/healthz` | Health check |
| GET | `/api/v1/document` | Fetch user's document (JWT required) |
| PUT | `/api/v1/document` | Store user's document (JWT required) |
| DELETE | `/api/v1/account` | Delete the user's app data document (JWT required) |
| GET | `/push/public-key` | VAPID public key for browser push subscription |
| POST | `/push/subscribe` | Upsert a push subscription, tagged with the caller (JWT required) |
| POST | `/push/unsubscribe` | Remove a push subscription by endpoint |
| POST | `/push/broadcast` | Send a notification to an audience of organizational scopes — resolved via the auth service (cookie session) or, for a `PUSH_ADMIN_TOKEN` bearer, `all` only |

The push endpoints are only registered when a VAPID key pair is configured.

---

## GDPR & Legal

We store personal data server-side (email, display name, provider identity), so GDPR applies
for EU residents.

### Data we hold per authenticated user
| Data | Where | Lawful basis |
|------|-------|-------------|
| Internal UUID | `users` container | Contract (account function) |
| Linked identities (`provider`, `sub`, provider email) | `users` container | Contract (account function) |
| Preferred email address | `users` container | Contract (account function) |
| Display name | `users` container | Contract (account function) |
| Login timestamps | `users` container | Legitimate interest (security) |
| Branch membership | `users` container | Contract (account function) |
| UI language | `users` container | Legitimate interest (writing to somebody in a language they read) |
| App data (grade, notes, ranks, flashcards, etc.) | `userdata` container | Contract (core service) |
| Refresh tokens | `refresh_tokens` container | Contract (session management) |
| First-login link hash, approved user id and email | `welcome_links` container | Contract (first sign-in after admission); one use, 24-hour TTL, revoked on logout/force-logout and removed on account deletion |
| Push subscriptions (endpoint + keys, optional user ID) | push container | Consent (user subscribes) |

### Data we hold on people who are not users
| Data | Where | Lawful basis | Retention |
|------|-------|-------------|-----------|
| Join request (email, name, free-text note, chosen branch, provider identity) | `joinrequests` | Consent (the applicant submits it) | Deleted on approval; expires 90 days after denial; withdrawable by the applicant at any time while pending |

An applicant is deliberately not a user: they exist in `joinrequests` and nowhere else until a
branch admits them. That is what keeps the `users` container free of accounts nobody approved, and
it is what makes the retention story a single sentence.

**A member added by an administrator is the one exception**, and a deliberate one: their name and
address sit in `users` before they have said anything to us. The lawful basis is the branch's
legitimate interest in enrolling its own members, and the safeguards are that the person is
**always** mailed the moment the account exists, that the message tells them how to delete it,
and that deleting it is the same "Delete my account" every other member has. The alternative —
holding them somewhere else until they first sign in — would be a second half-account with its
own retention rules, and would still be their name and address either way.

### Data a member holds about their own membership
| Data | Where | Lawful basis | Retention |
|------|-------|-------------|-----------|
| Branch transfer request (destination branch, free-text note) | `transfers` | Consent (the member submits it) | Deleted on acceptance; expires 90 days after refusal; withdrawable by the member at any time |

**Erasure needs no dedicated path for any of these.** An applicant can withdraw a pending request
themselves, a declined one expires on its own, and an approved one is superseded by the user record
— which "Delete my account" already erases. The same holds for a transfer.

**Who can see a member's data.** Administrators of a member's branch, of the federation above it,
and of the organization as a whole can read that member's name, address, linked identities and
roles; an administrator of any other branch cannot see them at all. One addition: those who
administer the same federation can see each other's names and addresses, even when one of them trains
in another federation. Nobody but the member can read their study data. This is enforced per request by `authz.Covers` rather than by what the UI offers
— see the scoped-role section above.

We do **not** collect passwords, payment data, location, or behavioural tracking.

### How user rights are implemented

GDPR requests span both services' data, and the **frontend coordinates the cascade** —
each service only ever deletes or exports its own data, so neither needs credentials to the
other's store. (An earlier design called for a dedicated GDPR service with access to both
stores; it proved unnecessary.)

**Right to erasure (Art. 17)** — "Delete my account" in Settings:
after a confirmation dialog, the frontend calls `DELETE /api/v1/account` (app document),
then `DELETE /auth/account` (refresh tokens, then user record), then clears local auth
state and returns the app to the login screen. Deletion is immediate and irreversible.

**Right to data portability (Art. 20)** — "Export my data" in Settings:
the frontend fetches `/auth/me` and `/api/v1/document` and bundles them client-side into a
single dated JSON download. No dedicated export endpoint exists or is needed.

**Right of access (Art. 15)** — covered by `/auth/me` (user record) + the data export.

Both controls are visible only when signed in.

### Legal pages
- **Privacy Policy** (`frontend/src/PrivacyPolicy.tsx`) — authenticated-user section covering
  data held, retention, user isolation, encryption posture, transfer policy, user rights,
  and the data controller's name and contact address (Art. 13)
- **Terms of Service** (`frontend/src/TermsOfServices.tsx`) — account creation, acceptable
  use, and termination; references the Privacy Policy

---

## Web Push Notifications

Standard Web Push (VAPID). The browser subscribes via the service worker using the key from
`GET /push/public-key`; subscriptions are stored server-side, tagged with the user ID when the
subscriber is signed in. `POST /push/broadcast` sends a payload (`title`, `body`, `url`) plus
an optional `audience` (a list of `{kind: "wsko"|"federation"|"branch", id?}` scopes) to
whoever that audience resolves to, and prunes dead subscriptions along the way. An omitted or
empty audience means everybody.

Broadcast is authorized two ways:
- a signed-in user holding any scoped admin role (web UI path) — the audience is forwarded with
  the caller's own session cookie to auth's `POST /auth/admin/push-audience`, which checks every
  entry against the caller's roles with the same `authz.Covers` rule every other admin action
  uses and answers either "everybody" or exactly the covered users. A branch admin can only ever
  reach their own branch; a federation or WSKO admin can narrow to any federation or branch they
  cover, or address everybody they cover at once
- the `PUSH_ADMIN_TOKEN` shared bearer token (scripts/CI path), restricted to the `wsko` (everybody)
  scope — a shared secret carries no identity, so it may only ever mean everybody, never something
  narrower. The production deploy workflow uses this to announce new app versions after a
  successful deploy

---

## Storage

Each service auto-selects its store at startup: **Cosmos DB** when a Cosmos endpoint is
configured, **file-based** otherwise — so local development is zero-config.

Cosmos layout (single shared throughput pool, free-tier eligible; services self-provision
database and containers on startup):

| Container | Service | Notes |
|-----------|---------|-------|
| `users` | auth | Point reads by UUID; indexing `consistent` including `/branchId` (which the scoped admin listing filters on) and excluding everything else, so the full `SELECT * FROM c` listing also works at near-zero write-time cost |
| `identity_index` | auth | O(1) provider→user lookup at login |
| `roles` | auth | Role assignments keyed by email. `consistent` indexing with all paths excluded: point reads answer "what may this person do?", and a scan answers the reverse, "who administers this branch?" |
| `organizations` | auth | Federations and branches. Read whole, once per process, into the in-memory tree |
| `joinrequests` | auth | Pending applications, keyed by address so one per address is structural. TTL enabled with no default: a pending request never expires, a declined one carries its own and leaves on its own |
| `transfers` | auth | Pending branch transfers, keyed by the member's user id so one pending transfer per member is structural. Same TTL arrangement as `joinrequests` |
| `refresh_tokens` | auth | `consistent` indexing (all paths excluded) for partition scans |
| `welcome_links` | auth | pk `/id` (credential hash), `/userId` indexed for deletion, 24-hour TTL; separate one-use credentials for approved email applicants |
| `userdata` | persistence | One app data document per user, split into a `meta` item plus one item per field, partitioned by `/userId` so a whole document is written in one transactional batch. Indexing `none` — every access is a point read driven by the field list in `meta` |
| push subscriptions | persistence | Browser push subscriptions |

**Provisioning skips containers that already exist** (409 ignored), so an indexing-policy change
never reaches a live environment by deploying code. `users` gaining `/branchId`, and `roles`
moving from `none` to `consistent`, must both be applied out-of-band before the code that depends
on them goes live. `none` does not make a query expensive — it refuses it.

---

## Frontend Integration

- `SyncProvider` in `frontend/src/persistence/schema.ts` is `"local" | "backend"`;
  `BackendSyncClient` (`frontend/src/sync/backend.ts`) is the only sync client, driving the
  debounce / three-way merge / conflict resolution in `SyncManager`
- The sync provider switches to `"backend"` automatically on login and reverts to `"local"`
  on logout — never selected by hand. It doubles as the gate: `"local"` means signed out, so
  `App` renders the login screen instead of the app
- Auth state travels in httpOnly cookies; `fetchWithRefresh` retries once after a silent
  `POST /auth/refresh` on 401
- The login screen is a small state machine: the user enters an email and submits; OIDC domains
  redirect, non-OIDC domains move to a code-entry step (with a name field only for new users),
  driven by the `/auth/email/start` three-way response
- Settings (authenticated): linked providers list with link/unlink, "Export my data",
  "Delete my account"
- On first backend login the sync manager finds no remote document and uploads local data
  automatically via the existing three-way merge path — no migration step needed
- Login page localisation always follows `navigator.languages` (the page appears before user
  identity, and thus language preference, is established)

---

## Deployment

### How a deploy is triggered
`.github/workflows/ci.yml` is the only workflow with a trigger. It runs the test
jobs on every push, and gates both deploys behind them with `needs:`:

| Branch pushed    | What runs                                                   |
|------------------|-------------------------------------------------------------|
| anything         | Go tests + frontend tests                                    |
| `deploy-staging` | tests, then `deploy-staging.yml` via `uses:`                 |
| `deploy`         | tests, then `deploy.yml` via `uses:`                         |

`deploy.yml` and `deploy-staging.yml` are reusable workflows (`on: workflow_call`)
holding the deploy steps; neither can be triggered on its own. `ci.yml`'s
`workflow_dispatch` deploys any branch on demand — pick the branch, set the
`deploy` input to `staging` or `production` — which is how a deploy change is
tried out before it reaches a deploy branch.

Two things this shape fixes, both worth not reintroducing:

- **A deploy uses the deploy workflow from the branch being deployed.** A local
  `uses: ./.github/workflows/...` path resolves against the run's own commit.
  The staging deploy used to hang off `workflow_run:`, and GitHub always
  executes those from the *default* branch's copy of the file — so an edited
  deploy step did nothing until merged to `main`, and on 2026-08-13 a staging
  deploy silently dropped a new `FEEDBACK_EMAIL` parameter for exactly that
  reason.
- **A red test stops production.** `deploy.yml` used to trigger on `push`
  itself, running alongside the test workflow rather than after it, so the
  environment that mattered most had the weaker gate — none at all.

### OIDC federated credentials
Azure login is workload identity federation, so the `AZURE_CLIENT_ID` app
registration must hold a federated credential matching the *subject* GitHub
mints for the run. The subject is the ref the run executes from — the `uses:`
call from `ci.yml` does not change that. **Three** credentials are needed, and
all three are live:

    subject                          serves                            credential name
    …:ref:refs/heads/deploy-staging  staging deploy                    github-ref-deploy-staging
    …:ref:refs/heads/deploy          prod deploy                       github-deploy-branch
    …:ref:refs/heads/main            a ci.yml dispatch from main       github-deploy-staging

Read that last column twice. The credential *named* `github-deploy-staging`
is the one carrying the `main` subject, and it has nothing to do with staging
any more. The name is left over from when staging deploys really did run as
`main`. Its real user was `renew-certs.yml`, a scheduled workflow (GitHub runs
those from the default branch, so it always presented `main`), which was
removed on 2026-12-13 together with the custom domains it issued certificates
for. What still presents `main` now is a `ci.yml` *Run workflow* dispatch from
`main` with a deploy target set; delete the credential if that should not be
possible, keep it otherwise.

Staging's deploy used to present `main` as well, because `workflow_run` also
ran in the default branch's context. The first staging deploy after the
`ci.yml` change failed on the difference:

    AADSTS700213: No matching federated identity record found for presented
    assertion subject 'repo:…:ref:refs/heads/deploy-staging'

The pre-existing credential named `github-deploy-staging` is the one carrying
the `main` subject, so adding the staging branch's credential needs a
different name (`github-ref-deploy-staging`) — do not repurpose it.

One consequence of keeping these branch-scoped: a `workflow_dispatch` deploy
from some *other* branch presents that branch's subject and fails the same
way until a credential exists for it. A flexible credential matching
`ref:refs/heads/*`, or subjects keyed on GitHub Environments
(`…:environment:staging`) instead of branches, would cover every branch at
once — deliberately not done, to keep Azure trust narrow.

### Production
Deploying production runs `.github/workflows/deploy.yml`:

1. **Backend images** — multi-stage Dockerfiles for auth and persistence, pushed to GHCR
2. **Infrastructure** — `infrastructure/main.bicep` (modules: Cosmos DB free tier, Container
   Apps environment, one container app per service) deployed via `az deployment group create`;
   Azure login uses OIDC workload identity federation (no stored Azure secret)
3. **Smoke test** — the services answer on their Azure hostnames
4. **Service proxy** — the proxy's code and an `origins.json` naming the two Azure hostnames
   (from the Bicep outputs) are copied to its DirectAdmin Node.js app on the web host
   (`~/nodeapps/prod-service-proxy`), which is restarted; see *Public URLs and the service
   proxy* below
5. **Frontend** — built with `VITE_AUTH_URL`/`VITE_API_URL` set to the site's own origin (also
   from the Bicep outputs), rsynced over SSH to the LiteSpeed web host, then checked through the
   site, proxy included (`/.well-known/jwks.json` 200, `/api/v1/document` 401)
6. **Announcement** — a push broadcast ("New version available") via `PUSH_ADMIN_TOKEN`;
   non-fatal if it fails

Scaling: both services run **min 0 / max 1 replica**, scaling on HTTP traffic. The ceiling of
one is not a cost measure but a correctness one for auth — OIDC pending state, verification
codes, the organization tree and the rate-limiter buckets are all held in-process, and a second
replica would not share them. The floor of zero means anything held in-process is also lost
whenever the app goes idle, which is why logs need somewhere to go (see *Logs* below). Secrets (signing
key, OIDC client secrets, VAPID keys, SMTP password) are injected via ACA secrets; the JWT signing
key arrives as a PEM string (`SERVICE_KEY_PEM`), no file volume needed.

`backend/auth/cmd/orgmigrate` seeds the organization tree and gives every existing user a
branch. It picks its store the way the services do — Cosmos when an endpoint and key are
configured, files otherwise — so the same binary seeds a local data directory and later migrates
production. It writes nothing without `--apply`, and is safe to run repeatedly: the branch is
matched by name within its federation (its id is a UUID, so a second run would otherwise mint a
duplicate and split the club in two), and a user who already has a branch is left alone.

### Public URLs and the service proxy
The services have no public hostnames of their own. Everything is one origin: the site
(`https://app.shorinjikempo.net`, staging `https://app-staging.shorinjikempo.net`) serves the
frontend, and its root `.htaccess` hands `/auth/*`, `/api/*`, `/push/*` and
`/.well-known/jwks.json` to a small Node.js reverse proxy (`proxy/`). The proxy runs as a
DirectAdmin (CloudLinux Node.js Selector) app mounted at `/svc` — app root
`~/nodeapps/prod-service-proxy`, staging `~/nodeapps/staging-service-proxy` — and forwards to
the container apps' own Azure hostnames (`sk-study-app-auth.<env>.azurecontainerapps.io`, …),
which carry Microsoft's certificate. It streams bodies, never follows redirects, rewrites
`Host`, and adds the rate-limit headers described under *Behind the service proxy*. The
compose stack runs the same proxy between nginx and the services.

Why: from 2026-12-10, Azure Container Apps stopped applying custom-domain bindings to publicly
trusted certificates (Let's Encrypt, ZeroSSL and Azure-managed alike;
[microsoft/azure-container-apps#1921](https://github.com/microsoft/azure-container-apps/issues/1921)).
The custom domains `auth.app.…` and `persistence.app.…` (and staging's), their certificates and
the `renew-certs.yml` workflow that issued them were removed on 2026-12-13. `NODE-PROXY.md`
holds the plan, the findings on the web host and what a return to custom domains would take.

What follows from it, all set by `servedThroughProxy` in the Bicep parameters:

| Setting | Value |
|---|---|
| `GOOGLE_REDIRECT_URI`, `MICROSOFT_REDIRECT_URI` | `<site>/auth/callback` — registered with Google and Microsoft (Web type in Entra) |
| `SERVICE_ISSUER` / persistence `AUTH_ISSUER_URL` | **unchanged**: `https://auth.app.shorinjikempo.net` (staging `https://auth.app-staging.shorinjikempo.net`), from `issuerUrl`. Only an identifier compared on both sides; nothing may fetch it, and keeping it kept tokens issued before the switch valid |
| persistence `AUTH_JWKS_URL`, `AUTH_SERVICE_URL` | auth's Azure hostname — server to server, not through the proxy. `AUTH_SERVICE_URL` is where persistence resolves push audiences; until 2026-12-18 it used the issuer, which broke sending notifications from the app once the issuer's host stopped serving |
| `SERVICE_FRONTEND_URL`, `SERVICE_COOKIE_DOMAIN` | unchanged. CSRF compares `Origin` with the former; CORS is unused now that nothing is cross-origin, but harmless |
| `SERVICE_PROXY_TOKEN` | the rate-limit secret, from the `SERVICE_PROXY_TOKEN` / `STAGING_SERVICE_PROXY_TOKEN` repository secrets, written to both the services and the proxy's `origins.json` (mode 600) |

Things to keep in mind on the web host:
- The site's `rsync --delete` excludes `/svc/`, which holds the Passenger `.htaccess`
  DirectAdmin created; deleting it takes the proxy off the site.
- The service worker must not answer the backend paths: `/auth/login` and `/auth/callback` are
  navigations, so `sw.ts` denylists `/auth/`, `/api/`, `/push/` and `/.well-known/`
  (`frontend/src/sw-navigation.ts`).
- The app is stopped after 300 s without requests and started on the next one; a deploy
  restarts it by touching `tmp/restart.txt`. Its stderr goes to `stderr.log` in the app root.

### Staging
Staging runs the same backend services as prod, deployed via
`infrastructure/main-staging.bicep` into its own resource group
(`sk-study-app-staging`) so an outage or bad deploy there can't touch prod.
It does **not** get its own Cosmos DB account — Azure allows only one
free-tier account per subscription, and prod already uses it — instead
`modules/cosmos-database.bicep` adds a second database (`shorinji-staging`)
to prod's existing account (`sk-study-app-db`, in the `sk-study-app`
resource group), deployed cross-resource-group from the staging template.
Prod's `shorinji` database and staging's `shorinji-staging` database share
the account's throughput budget (400 RU/s each, well under the free tier's
1000 RU/s cap) but hold completely separate documents.

Everything except the Cosmos account is environment-specific: staging has
its own Container Apps environment, its own JWT signing key
(`STAGING_SIGNING_KEY_PEM`, deliberately not shared with prod so a token
from one environment is never valid against the other), and its own service
proxy app on the web host (`~/nodeapps/staging-service-proxy`, serving
`https://app-staging.shorinjikempo.net`). SMTP, Google/Microsoft OAuth,
and VAPID/push credentials are reused from prod's — staging sends real
verification emails through the same relay, so treat staging sign-ins like
real ones.

One-time setup this doesn't automate:
- Create the `sk-study-app-staging` resource group.
- Grant the deploy principal (`AZURE_CLIENT_ID`) Contributor on
  `sk-study-app-staging`, plus write access to the `sk-study-app-db` Cosmos
  account (or the whole `sk-study-app` resource group) so it can create the
  `shorinji-staging` database and containers there.
- A federated credential on `AZURE_CLIENT_ID` with subject
  `repo:jorgensigvardsson/shorinji-kempo-study-app:ref:refs/heads/deploy-staging`.
  See "OIDC federated credentials" below — staging's used to name `main`, and
  the first deploy after the `ci.yml` change failed because of it.
- Register `https://app-staging.shorinjikempo.net/auth/callback` as an
  additional redirect URI on the existing Google and Microsoft OAuth
  clients.
- Create the Node.js app in DirectAdmin (*Setup Node.js App*): application
  root `nodeapps/staging-service-proxy` (relative to the home directory),
  URL `app-staging.shorinjikempo.net/svc`, startup file `proxy.js`, Node 24,
  production mode, no environment variables. The deploy fills the app root;
  until it exists the deploy only warns and skips the proxy.

Required repository configuration beyond what prod already had before staging existed:
- Variable `AZURE_RESOURCE_GROUP_STAGING` — the staging resource group name.
- Secret `STAGING_SIGNING_KEY_PEM` — a signing key generated the same way as
  prod's (`openssl genrsa 2048`), but a different key.
- Variables `DIRECTADMIN_SERVER` and `DIRECTADMIN_USERNAME`, and secret
  `DIRECTADMIN_LOGIN_KEY` — a scoped DirectAdmin Login Key, kept on purpose.
  Nothing reads them since `renew-certs.yml` (Let's Encrypt DNS-01 through
  DirectAdmin's API) was removed.
- Secret `STAGING_SERVICE_PROXY_TOKEN` — staging's rate-limit secret for the
  service proxy (prod's is `SERVICE_PROXY_TOKEN`); any random value,
  `openssl rand -hex 32 | gh secret set STAGING_SERVICE_PROXY_TOKEN`.

### Logs

Both environments send container stdout to their own Log Analytics workspace
(`sk-study-app-logs`, `sk-study-app-staging-logs`), created by
`infrastructure/modules/log-analytics.bicep` and named as the environment's
`appLogsConfiguration` destination.

This did not always exist. The environment previously named no destination at
all, deliberately, to avoid ingestion costs — and since both apps scale to zero
when idle, that meant every line the services wrote was discarded the moment the
container stopped. There was no way to investigate a production failure after the
fact, only to describe it.

Two tables arrive, and no more:

- `ContainerAppConsoleLogs_CL` — everything the services write to stdout: errors,
  admin decisions, and the startup lines each cold start produces.
- `ContainerAppSystemLogs_CL` — platform events for the app: scaling from zero,
  revision provisioning, image pulls, failed probes.

Per-request HTTP logs (`ContainerAppHTTPLogs`) are a separate opt-in via a
diagnostic setting and are **not** enabled. They would be dominated by scanner
traffic, and the request picture is already available for free — and for 93 days —
in the container app's `Requests` metric, split by `statusCode`. That metric is
what identified the rate limiting described under *What the per-IP limit is for*;
reach for it before reaching for logs when the question is "how often, and what
did the server answer".

The service proxy logs to `stderr.log` in its app root on the web host: one line at start
(which origins, and whether the rate-limit token is set) and one per failed request (upstream
5xx, 502, 504) — path only, never the query string.

Ingestion is the whole cost, and the services log events rather than requests, so
steady state is single-digit megabytes a month. Each workspace carries a daily cap
of 0.023 GB — Azure's lowest permitted value, about 23 MB — as a backstop against
a crash loop, not as the expected volume. Retention is 30 days, the minimum, which
is also the amount included in the ingestion price.

```bash
az monitor log-analytics query \
  --workspace "$(az monitor log-analytics workspace show -g sk-study-app -n sk-study-app-logs --query customerId -o tsv)" \
  --analytics-query "ContainerAppConsoleLogs_CL | where TimeGenerated > ago(2h) | order by TimeGenerated desc | project TimeGenerated, ContainerAppName_s, Log_s" \
  -o table
```

### Local development
`docker-compose up` starts the frontend (Vite), auth (`:8081`), and persistence (`:8080`)
with `air` hot-reload for the Go services, plus the service proxy (`node --watch`) between
the nginx front door and the two services, with a dev rate-limit token. Stores default to file-based unless Cosmos
environment variables are supplied; dev-only VAPID keys and a dev broadcast token are baked
into the compose file.

There is no telemetry to read locally, so compose sets `USAGE_DEMO=true` and the usage page is
served invented members of whatever branches the local organization holds
(`backend/auth/internal/usage/demo.go`), marked as invented on the page. It is refused whenever
Cosmos is configured, so it can never stand in for real numbers.

The long view needs history, which locally nothing has had time to write. `cmd/usageseed` invents
a year of it — weekly snapshots and the membership events behind them — for the local
organization's branches: `go run ./cmd/usageseed --data-dir ../../devdata/auth --apply` from
`backend/auth`. The snapshot job itself can be run against the demo too:
`docker compose exec auth go run . --job=usage-snapshot`.

## Registration club proposals and independent review

Directory records are registration choices, not organization nodes. Applicants may submit
`proposedBranch: {name, countryCode, city, directoryId?}` instead of `branchId` to the existing
rate-limited `POST /auth/join/request`. A manually entered club requires a town; a directory
selection may omit an unknown town. Inputs are bounded and country codes are validated.
Submission creates neither an account nor an organization.

**Nothing is ever created from what an applicant typed.** The service embeds its own copy of the
directory (`backend/auth/internal/clubdirectory`), looks every `directoryId` up in it, refuses
unknown ids and stores the directory's name, country and town rather than the ones sent. The copy
is generated: after editing `frontend/src/assets/club-directory.json`, run
`go generate ./internal/clubdirectory` from `backend/auth`. A test fails while the two differ.

Account approval is `POST /auth/admin/requests/{email}/approve`. For a directory club it needs no
body: it creates/reuses the selected club, creates the user and permits login immediately. A
typed-in club is listed with `clubUnresolved: true`, and approving it takes one of `{branchId}` (a
branch in the app), `{directoryId}` (a directory entry) or `{newBranch: {name, countryCode, city,
federationId}}` (a club the directory lacks, placed by the administrator); without one it answers
409 `club_unresolved`. New directory clubs carry
`reviewPending: true`, with no inferred federation. They are provisionally under
the root until a global/WSKO admin reviews their placement. The review is independent of
account access. A shared directory id reuses one club and one review. `proposedCorrection` is no
longer written, since proposals now carry the directory's own details; stored ones can still be
resolved.

`POST /auth/admin/branches` takes a `directoryId` as well, so a branch an administrator creates
is linked from the start: 400 `unknown_club` for an id the directory lacks, 409 `club_exists` when
a branch already stands for it. The name stays the administrator's to choose. For a club the
directory lacks, send `countryCode` and `city` instead.

**Clubs the directory lacks.** Both routes end in `createUnlistedBranch`. It needs authority over
the chosen federation (or WSKO), answers 409 `club_listed` if the app or the directory already has
a club by that name in that country, and needs no separate review. Every technical `admin` (not
`wsko_admin`) is mailed a ready-made entry for `club-directory.json`. **Its id is already the
branch's `directoryId`**, so adding the entry unchanged links the two. The mail is best-effort; a
failure is logged, as is the id. Creation carries a global rate limit, since it sends mail.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/auth/admin/club-reviews` | Pending new clubs and proposed corrections, including member counts. Root authority sees them; other admins get an empty list |
| POST | `/auth/admin/club-reviews/{id}/resolve` | Root authority only. `{newBranch: {name, countryCode, city, federationId}}` confirms/edits the existing club id; an explicit empty federation id chooses WSKO. `{branchId}` links it to an existing club |

Both endpoints inherit the shared `IPRateLimiter`, CSRF and session protections. Club
review sends no extra email. Its count is included in the existing admin queue badge.

A reviewed link keeps the original node/id with `mergedInto`, preserving old references.
`org.Tree` resolves aliases; `org.CanonicalUsers` resolves member reads, expands scoped
store queries and combines counts without rewriting users or personal documents. The one
permission function, `authz.Covers`, resolves retained branch aliases through the tree.
Directory aliases are published with canonical branches so registration shows each linked
source record only once. A source with branch-admin roles cannot be merged until the roles
are dealt with explicitly. Old nodes remain available for historical name lookup.

All metadata is optional; existing records keep their identity and do not require migration.
The master JSON remains a curated source and is never rewritten on account approval/review.
