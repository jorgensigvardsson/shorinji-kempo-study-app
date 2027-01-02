# Shorinji Kempo Study App

A Progressive Web App (PWA) for Shorinji Kempo practitioners to study techniques, terminology, and grade curricula. Built with React 19, TypeScript, and Vite.

## Features

- **Public introduction** — the signed-out home page keeps the compact, centered sign-in layout, with a short highlight of the digitized Kamokuhyō below the logo. One “Sign in / create account” button serves both existing and new users. An initially collapsed “Read about what's in the app” section below the form explains grade-based techniques, videos, study tools, Embu and grading preparation. A “Create account” button at the end closes the introduction and takes the reader back to the email field, preserving anything already entered. Bookmarked app pages and verification/registration steps keep their focused sign-in flow. The introduction is available in all seven interface languages
- **Navigation shortcuts** — mobile tabs keep Start, Training, Theory and Search visible. Start, Training and Theory share the logo/name row. Training and Theory use a smaller gap below it; the start page keeps its quiet greeting above the heading. The start page's Customize link opens a dedicated shortcut selection page with the existing function list and stars. Choices save immediately per account in the current browser; existing choices and the three defaults are preserved
- **Search across the app** — find tools, techniques (including their variations), and translated dictionary meanings. Results appear after typing, with filters for functions, techniques and words; shortcut selection lives separately under Customize on the start page. Technique results open the existing card with the same personal notes and self-assessment
- **Remembered place** — weekly-plan week, dictionary and technique-list filters, and selected technique group survive leaving and returning. Shortcuts are saved per account in this browser; view filters last for the tab session, Back and Forward restore scroll positions within the current app session, and the selected week survives closing the browser. These navigation preferences are not synced
- **Training** — choose between a grade-based weekly plan and free practice, with app-style back navigation that preserves your place
- **Contextual training tools** — a discreet global grade selector and a Training mode that combines the focused Dojo presentation with keeping the screen awake
- **Weekly progress** — choose a week directly with the same picker used for grades, or step between weeks with compact arrows. Mark a training week as completed using the shared completion circle and retain its completion date across synced devices
- **Free practice** — focused areas for Kihon, Hokei, Tan'en/Sōtai, and Randori, with a saved and synchronized Embu draft plus a separate Kumi-embu training flow
- **Experimental Embu builder** — compose six sequences from one or more existing Hokei, with transitions and notes; drafts are intentionally local-only while the permanent data model is designed
- **Kenkei (technique groups)** — explore techniques organized by category under Theory → Further study; existing links and saved shortcuts still work
- **Grading** — shared Theory and Training tabs below the grade picker, accessible from both areas with the corresponding tab selected initially; grouped fundamentals and per-grade completion progress for large theory areas and fundamentals synced across devices
- **Theory** — five entrances for Further study, grading information, the word list, quiz, and flashcards. Further study has separate pages for Kihon, Kenkei (technique groups), Japanese and training language, ranks/roles/titles, etiquette/training routines, and philosophy/text terminology. The Kihon reader has three independently expandable chapters: Kihon, kōbō yōki (body parts and implements), and common Kihon techniques mentioned in Kamokuhyō. The first three levels within Kihon expand independently; deeper groups retain their hierarchy as ordinary headings so common techniques need no further unfolding. Shorter branches keep their existing controls. Headings use the normal text colour, with title-width gold underlines when open and a thicker mark for chapters and root groups. Soft neutral surfaces keep each technique or dictionary entry together across the whole Kihon page, including body tools and common techniques, without progressively narrowing indents. Several branches can stay open, and search links open the necessary ancestors of the matching item. It preserves the source hierarchy, explanations, aliases and notes; the other subjects group existing dictionary entries by their immutable word ids. Search finds subject headings and their content and opens the matching section. Reading preferences stay in the browser session and do not change synced study progress
- **Getting started and help** — a dismissible welcome for both new and existing users on the start page and permanent Help menu entry; explains name and grade settings, opting into push notifications for app updates, the Kamokuhyō source of Hokei and weekly-plan content, Dojo mode, and separate quiz and flashcard study tools. Dismissal is remembered for each account in the current browser without changing synced study data
- **Word List** — searchable dictionary of kanji, romaji, and technique terminology, with compact in-place lookup from selected or long-pressed text. Narrow screens show labelled fields so long romaji and meanings keep their own space
- **Quiz** — word-list, technique-group, foot-position and kamae quizzes, with grade-filtered technique questions, a streak counter and synced all-time high score. Two vocabulary themes, **Training commands and greetings** and **Body parts and striking surfaces**, each offer 20 romaji-to-meaning questions for every grade. Their words and two reviewed distractors per question are selected by immutable dictionary id in `practice-themes.ts`; each question has three choices, with no reverse or kanji-reading questions in these themes. Each thematic round asks every word once, shows the question number, ends with a correct-answer total once all its words have been asked, and restarts only through Practise again. Revealed answers earn no point; this round result does not add a persistent completion record. A Footwork quiz uses the existing nine footwork cards' word ids and explanations and ends after nine questions. The two 20-word themes are available as romaji-first flashcard decks and share the full dictionary's existing numeric learning marks. Foot position and Kamae use the same names as the Hokei cards. Mobile sessions fit the available viewport with answer controls kept above navigation; long question/answer content scrolls inside the card
- **Flashcards** — choose between terminology cards, a focused deck of nine footwork movements, Kamae, and grade-based Hokei cards whose backs show stance, execution, and synced personal notes (non-Japanese interface languages). Kamae uses all 17 positions from Byakuren and Giwa in `kihon.json`, with source explanations, families and aliases on the back. The attained grade selects the initial set: minarai/kyū starts with the six named in the kyū curriculum (including Byakuren/Kaisoku chūdan in its Kihon text), while dan starts with all 17; either selection remains available. This is a curriculum-based selection, not an official introduction-grade assignment. Selection stays per account, grade and browser session; synced learning marks use `kamae:<source id>` independently of dictionary and Hokei progress. Footwork cards show kanji/romaji on the front and the translated meaning on the back; they reuse existing dictionary word ids and share their learned marks with the full word deck. Mobile sessions fit one viewport, with long definitions and notes scrolling inside the card. The swipe guide disappears after the first successful swipe or arrow-key navigation and stays dismissed on that device; action labels appear while swiping, and Help retains the instructions. Cards can be turned with Enter or Space when focused
- **Technique lists** — a shared open layout in Hokei lists, technique groups, weekly plans, grading and Embu previews. Consecutive techniques share their boundary; the Hokei list starts directly with its first technique and uses compact closed rows. Standard mode has larger kanji with self-assessment beside the final Japanese word, while Dojo shares the same visual layout with named roles and practice-focused content. Expanded techniques have a subtle background and muted gold side marker; clicking the technique content closes them while controls, notes, dialogs and text selection remain independent. The grade stays visible in standard mode, with technique group and Kyohan references beside it when opened. Notes and videos use aligned icon/text columns at the bottom, with larger edit controls and a shared note/pencil hover highlight
- **Accounts** — sign in with an email code (or Google/Microsoft, when the address belongs to one); an account is required to use the app, and study data syncs automatically to the backend across devices
- **Grading celebration** — in Settings → About me, the “I passed my grading!” button below My grade confirms the next attained grade, saves it through the existing profile workflow and celebrates with two confetti showers, side bursts, sparkling stars and a bouncing trophy. Celebrate again replays the whole celebration without another grade change; reduced-motion preferences keep the congratulations still. Existing study progress is preserved.
- **Settings** — sections for profile, app preferences, personal data and troubleshooting. Fields retain labels above their controls. Under personal data, account/sign-in, restorable backups and account exports expand on request; the signed-in address and sign-out button stay visible. Reinstallation instructions remain directly visible. Backup and account export retain their separate purposes; deleting an account still requires confirmation
- **Organization** — every federation and branch, as a list or a tree, open to every member; each federation and WSKO has a page of its own. Admins rename federations, branches and members (pencil beside the name), add branches and federations, and open the members of the branches they cover — all on the page of the thing being changed rather than on the overview
- **Push notifications** — opt-in Web Push (e.g. new-version announcements) delivered even when the app is closed
- **In-app feedback** — send feedback straight from the menu; the backend emails it to the maintainer, no mail client required
- **Usage statistics** — a page for the technical admin showing how many people use the app per day or week, overall or grouped by branch or federation, read from Application Insights through the auth service (no credentials in the browser). An "over time" view adds the weeks before that: a weekly job keeps anonymous totals in Cosmos, alongside events for accounts created, deleted and moved and for membership applications. Locally it shows invented data, marked as such
- **Multilingual** — Swedish (default/fallback), English, Spanish, French, Finnish, Turkish, Japanese

## Tech stack

- React 19 + TypeScript + Vite
- React Router 7
- Bootstrap 5
- Vitest + Testing Library
- Playwright layout checks across every user-selectable text size
- PWA with service worker for offline use
- Go backend services for identity (OIDC + email verification codes) and data persistence — see [BACKEND.md](BACKEND.md)
- Plain SMTP for sending verification codes and notifications; see [BACKEND.md](BACKEND.md)

## Development

Everything runs in Docker, with the working tree mounted into each container so the
usual watchers still see your edits — Vite hot-reloads the app, air rebuilds and
restarts each Go service:

On Linux, add your user and group ids to the ignored `.env` file once. This keeps
files created by the development containers editable by your normal user:

```bash
LOCAL_UID=1000
LOCAL_GID=1000
```

Replace both values with the output of `id -u` and `id -g`. The defaults above suit
most Linux installations; Docker Desktop can use them unchanged.

```bash
docker compose up
```

Then open <https://localhost:5173>. One nginx container terminates TLS there and routes
by path to whichever service owns it — `/auth/*` to the auth service, `/api/*` and
`/push/*` to persistence, everything else to Vite — so the whole stack is one origin.
Nothing else is published: the three app services talk to each other by name on the
compose network. See `infrastructure/dev-proxy/nginx.conf`.

Production is arranged the same way: the backend paths go through a small Node.js
service proxy (`proxy/`) on the web host, so the deployed app is one origin as well. The
compose stack runs that same proxy as `service-proxy`, between nginx and the two
backends, so it is exercised locally too. Locally `VITE_AUTH_URL`/`VITE_API_URL` are
empty, which makes every call relative to the page; deployed builds set them to the
site's own origin. No browser request is cross-origin, here or deployed. The CSRF origin
check still runs, on every write.

The certificate is self-signed and committed (`localhost.pem`, `localhost.key`), so the
browser asks once per hostname and remembers. It secures nothing — see
`infrastructure/scripts/gen-dev-cert.sh`, which regenerates it.

TLS is not decoration here: the service worker, Web Push and the auth service's `Secure`
cookies all need a secure context, and `localhost` is only one for `localhost` — not for
the LAN names a phone would use.

The frontend's own toolchain still runs directly when you want it:

```bash
cd frontend
npm install
npm test          # run tests
npm run build     # production build
npx playwright install --with-deps chromium  # one-time browser setup
npm run test:layout                          # responsive text-size matrix

```

The app requires an account, so `npm run dev` on its own stops at the login screen: it
has no backend, and the compose stack no longer publishes one for it to borrow. Use
`docker compose up`.

Placeholders use a separate shared theme color from entered text and labels. Both
light and dark tones retain at least 4.5:1 contrast on the theme's input surfaces.

### Shared UI components

Open <https://localhost:5173/component-library.html> with the Docker preview running.
The catalogue renders the app's existing components and styles, with light/dark
theme and all five text sizes available for inspection. It has its own Vite HTML
entry, requires no sign-in, and keeps demo changes in memory. It does not start the
app or sync, register a service worker, or save account data or preferences.
The ordinary `npm run build` only builds `index.html`; the catalogue is not part of
the deployed app or its menus. With Vite running directly, use the same path on
that server's origin.

Today's appearance and behavior are the baseline. Before changing a control, find
its existing uses, reuse the full interaction, and check its variants in context.
If differences require a design choice, show Malin the actual examples and ask
before choosing. Do not silently standardize spacing, labels, click targets,
navigation, keyboard behavior or saved state as part of extracting a component.

#### Approved disclosure behavior

Agreed with Malin on **2026-12-27**. This is the current design decision, not an
unresolved comparison. Use the live reference at
`/component-library.html#disclosure-comparison` when implementing similar controls.

- **Expandable section** (other Further study subjects, Help, Settings): the whole header row opens and
  closes its section; clicking ordinary body text leaves it open.
- **Hokei technique card**: the header opens and closes it; an ordinary content
  click can also close an open card. Keep notes, buttons, links, ratings and text
  selection usable without collapsing the card.
- **Shared feedback**: use `DisclosureChevron` for open/closed state and
  `showDisclosureFeedback` for a brief theme-colored press indication. Highlight
  only the header for a section and the card for a content-click technique card.
  Keyboard activation receives the same feedback; respect reduced motion.
- **Kihon reading**: all chapters are open, with contextual search. Use small fixed
  group headings, gold underlines and heading-only indents. Vocabulary entries
  show romaji, then kanji, with the explanation underneath. No disclosure arrows
  or press feedback belong on these fixed headings.

Preserve these two interaction variants when reusing components. Discuss any
change to this decision with Malin before changing it or spreading a different
pattern to other pages.

| Need | Existing building block | Current uses / guidance |
| --- | --- | --- |
| Colors, fonts and type hierarchy | `src/styles/bootstrap-theme.scss`, `src/index.css` | Reuse theme variables and `app-page-heading`, `app-view-heading`, `app-section-heading`, `app-eyebrow-heading`, `app-intro-copy`. Font families must use the composed stacks, including the Japanese layer. |
| Buttons, inputs, selects, switches, dialogs | React Bootstrap | Use the existing Bootstrap theme. Choose variants already used for the same action rather than adding per-page CSS. |
| Full-screen choice list | `components/TrainingPageControls.tsx`: `FocusChoicePicker` | Used for training choices. Supply choices and callbacks. `showOwnGrade` reads the real profile; keep it off in catalogue demos. |
| Page frame and back navigation | `components/ToolPage.tsx`, `components/BackButton.tsx` | Theory and training tools. Keep existing parent links and fallback destinations. Some training back actions change view state; do not replace them with a generic history action without comparing behavior. |
| Expandable card or section | `components/CollapsibleCard.tsx` | Hokei, Help, Settings, Clubs and grading sections. Existing caller classes provide context-specific styling. Preserve `inlineChevron`, `defaultOpen`, focus/history handling and content-click behavior where used. |
| Disclosure arrow | `components/DisclosureChevron.tsx` | Shared by cards, study sections, grading and other expanders. Decorative only; the surrounding control owns accessible name and expanded state. |
| Notes | `components/InlineNoteEditor.tsx` | Hokei and Kumi embu. The caller owns the value, save callback, labels and length limit. Never connect catalogue demos to the account store. |
| Self-assessment | `components/StarRating.tsx` | Hokei. Despite the historical name, this is the three-dot control. Preserve the existing labels, optional visible status, clear action and surrounding-card event handling. |
| Completion marker | `components/CompletionMark.tsx` | Weekly plan and grading. Decorative marker; the surrounding row/button owns the action and accessible completion state. |
| Rename next to a heading | `components/RenamePencil.tsx`, `components/InlineNameEditor.tsx` | Organization and member administration. Reuse both parts, including disabled/busy states and empty/unchanged-name validation. |
| Loading and refresh state | `components/Loading.tsx`, `components/RefreshState.tsx` | Service-backed pages. Use `Loading` for initial waits, `RefreshState` when previous data remains visible. Preserve delayed loading and service-start explanations. |
| Videos, flags and organization headings | `components/VideoLink.tsx`, `components/FederationFlag.tsx`, `components/FederationTitle.tsx` | Reuse domain components. Organization names are proper nouns and remain untranslated. |
| Overview context and study sessions | `components/OverviewContext.tsx`, `components/FlashcardDeck.tsx` | Existing greeting/navigation context and shared flashcard interaction. Keep these full patterns rather than recreating parts of them on a new screen. |

The catalogue includes the approved Kihon reader and real Hokei cards in separate
tabs, plus an interaction comparison for expandable reading sections, Help and
Hokei. These examples render the same components as the app. Kihon now shows all
seven canonical groups and both complementary chapters open, with small fixed
headings, gold underlines and heading-only indents of 1rem per source level.
Vocabulary entries put romaji before kanji and meanings underneath, without
repeated field labels; Japanese readers see the Japanese term as the primary name.
Neutral lines separate entries, including above the first entry, without doubling
at chapter transitions. Technique entries keep their full reading width.

`KihonReadingContent` supplies the real local search, result count and clear action.
It reuses the app's normalized search matching, preserves ancestor headings and
source order, and searches the complementary dictionary material too. Old group,
node and section links remain valid. Kihon data, dictionary ids, notes and progress
identities are unchanged. `VocabularyTable` supports this `terms` layout and the
existing Word List table; Word List's appearance, filtering and sorting stay intact.

Catalogue disclosure preferences use memory-only `BrowserStateStorage`; Hokei notes
and ratings use a development-only in-memory `AppDataStore`. Theme previews notify
real theme consumers without saving device preferences. Reset examples clears
temporary values. Account binding and sync never start. Add real examples when
changing reusable UI; catalogue CSS only arranges examples and must not patch
their appearance. Developer-guide copy is intentionally Swedish (`noTranslate`),
while the app components retain their normal translations.

Not every repeated interaction is already a shared component. `StudyDisclosure`
in `StudyTopic.tsx`, the introduction disclosure in `AppPresentation.tsx`, and the
expandable rows in `GradingTest.tsx`/`FreePractice.tsx` have different state,
deep-link or focus requirements. They are inventory candidates for later work;
this first step preserves them rather than assuming they are interchangeable.

Verify catalogue interactions, data isolation, keyboard use and responsive layout
with `npm run test:layout -- component-library.spec.ts`. The checks cover narrow
mobile and desktop in both themes, including maximum text size.

### Registration club directory

The public entry defaults to **Sign in**, with an underlined **Create account** link.
`?signup=1` opens the application flow directly, including on bookmarked app paths.
Applicants see three stages: confirm their email address, submit their application,
and wait for approval. Contextual instructions explain what happens next at each
stage. Names are collected only with the club details, after email-code verification;
Google/Microsoft can supply the initial name. Existing accounts still sign in directly,
and verified returning applicants see their pending request. A visitor who chose sign-in
but has no account can continue to an application without verifying twice.
After submission, the receipt identifies the email and club and explains how to sign
in once approved. Withdrawing immediately after submission requires a new verification,
because submission consumes the join ticket. The verification and rate limits are unchanged.

After approval, email-code applicants receive a personal first-login link in the
welcome email. It lasts 24 hours and opens `/welcome`, where **Continue to the app**
uses it once to create the usual persistent session. Merely opening the link does
not consume it. Expired/used links offer ordinary sign-in; Google/Microsoft and
administrator-created accounts keep their existing login paths. The implementation,
storage and Jörgen's staging review are described under **First sign-in after approval**
in [BACKEND.md](BACKEND.md#first-sign-in-after-approval).

Registration searches `frontend/src/assets/club-directory.json` by club name, town/region,
address and country names in the seven interface languages. Search ignores case and diacritics
and combines words in any order. The search uses an attached combobox with arrow-key
navigation and Enter to select; Escape, Tab or clicking outside closes the dropdown.
The directory is loaded only when entering registration;
its records are not added to the app-wide search or organization tree automatically.
Keep its source ids and provenance when extending it, and then run
`go generate ./internal/clubdirectory` from `backend/auth`: the auth service has its own copy to
check applications against, and a test fails while the two differ. Both need deploying. It is a
partial collection that includes
historical and independent groups, not a list of confirmed active WSKO branches.

Registration shows name, club search and an always-visible optional message to the administrator.
A selected club replaces the search field with its name and location plus an Edit action;
for a manually added club, Edit reopens its details and also offers switching clubs.
Adding a club is offered after a search with no matches; an explicitly searched country
is retained as the initial country in the new-club dialog. Privacy and language controls sit in the login page footer.
The submit button gains its accent when enabled.
An applicant can select a directory record or enter a missing club with a name, country
and town in a dialog that preserves their search and draft when closed. Confirming the dialog
selects the club; submitting the application is a separate step. An administrator approves
the person first, which opens the app with their chosen club. A club the applicant typed in is
never created from their words: the administrator links the application to a branch or a directory
entry, or creates and places the club themselves. Administrators creating a branch choose it from
the directory too, with the same way out. Creating a club the directory lacks mails every technical
administrator a ready-made entry: add it with its id unchanged, since the branch already carries
that id. A branch linked to an entry is found by that entry's name and address.
A new directory club gets a provisional
organization record and its own item under **Clubs to review**. Multiple approved people
from the same directory entry share that record and one review. Club-data review never
blocks an already approved person from using the app.

Global/WSKO admins can confirm/correct club details and federation/WSKO placement, or link
the provisional record to an existing club. Old organization ids remain as aliases; member
lookups, counts and authorization resolve them to the canonical club. No user id or personal
study document is rewritten. A merge with existing branch-admin roles is refused until those
roles have been reviewed, so club corrections cannot silently expand somebody's authority.
The curated master JSON is never rewritten by these actions.

With the Docker preview running, `cd frontend` and run `npm run test:registration` for the
registration browser tests. `REGISTRATION_BASE_URL` selects a preview on another port.
These tests mock authentication responses and create no real accounts or applications.

### Reviewing account emails

With the Docker preview running, generate the email examples from the same checkout
that the frontend is serving:

```bash
cd frontend
npm run mail:preview
```

This command requires Go locally. It renders the real verification-code, receipt, welcome, invitation
and declined-application templates in all seven languages, using invented data and
without sending mail. Open <https://localhost:5173/mail-preview.local/index.html>
to choose a message, language, mobile/desktop width, or simulated light/dark theme.
Each message can also be opened separately or read as plain text.
Choose **Välkommen med engångslänk** to inspect the new welcome variant. Its link
contains invented example data and cannot sign in to a real account.

Run the command again after changing a template and reload the review page. The
viewer and generator are versioned; their output in `frontend/mail-preview.local/`
is ignored by Git and is not included in the frontend production build.

For Docker-only generation, run from the repository root:

```bash
mkdir -p frontend/mail-preview.local
docker compose run --rm --no-deps -v ./frontend/mail-preview.local:/mail-preview auth go run ./cmd/mailpreview --out /mail-preview
```

The Docker command uses the configured `SERVICE_FRONTEND_URL` for example links.
The local command defaults to `https://localhost:5173`; override it with
`npm run mail:preview -- --frontend-url https://nuc-dev:5173` when needed.
Neither command starts another development server. HTML review in the browser
does not replace checking a particular email client's rendering when needed.

### Seeding a local account

The file-backed stores start empty, so a fresh checkout has nobody to sign in as and no
branch for the registration screen to offer. `backend/auth/cmd/devseed` resets the auth
service's data directory to the smallest usable organization — one federation, one branch,
and one global admin (`--email`, defaulting to the repo owner's address) training in it:

```bash
cd backend/auth && go run ./cmd/devseed --apply         # services run directly
docker compose exec auth go run ./cmd/devseed --apply    # or against the compose stack
```

Without `--apply` it reports what it would do and writes nothing. It always starts from
empty and refuses to run while `COSMOS_*` is set, so it can only ever touch a local
directory — never staging or production. Restart the auth service afterwards; it reads the
organization tree once at startup. Then sign in as the admin — with no SMTP relay the
verification code is printed to the auth log.

The usage statistics page has no telemetry to read locally, so the compose stack sets
`USAGE_DEMO=true` and the auth service invents members for every branch in the local
organization. Add branches through the federation links on the *Klubbar och förbund* page and they show up in the statistics
straight away. The demo is refused whenever `COSMOS_*` is set.

The page's "over time" view reads the usage history, which production accumulates week by
week. Locally, invent a year of it for the branches you have:

```bash
cd backend/auth && go run ./cmd/usageseed --data-dir ../../devdata/auth --apply
```

It refuses to run while `COSMOS_*` is set, and running it again adds only weeks that have
finished since.

### Driving the stack from a phone

The certificate covers `localhost`, `nuc-dev` and `192.168.0.6`, so the same stack can
be reached from another device on the LAN — which is the only way to exercise the PWA
install flow or Web Push on a real phone.

Set `DEV_HOST` in `.env` (default `localhost`) to the name that device will use:

```bash
DEV_HOST=nuc-dev
```

It picks the origin the auth service issues tokens for, redirects back to, and accepts
writes from — the CSRF check is an exact string match, so browsing to a name other than
`DEV_HOST` gets you a login screen that refuses every POST. To cover a name not listed
above, add it to `$sans` in `infrastructure/scripts/gen-dev-cert.sh`, re-run it, and
`docker compose restart proxy`.

Using Google or Microsoft sign-in as well means registering
`https://<DEV_HOST>:5173/auth/callback` as a redirect URI with that provider.

Compose reads Google/Microsoft OIDC credentials from a `.env` file in the repository root
(`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET`);
without them those providers stay disabled and every address falls back to an emailed code.
With no SMTP relay configured the auth service logs the code to stdout instead of sending it.
Pointing the dev server at the staging or production backend instead is not an option: their
CORS allowed origin is an exact match against `FRONTEND_URL`, so `localhost:5173` is rejected.

### Admin font picker

Active with `VITE_DEBUG=true` only in the local Vite development server. A deployed build
requires both `VITE_ENVIRONMENT=staging` and `VITE_ADMIN_FONT_PICKER=true`, and the
controls are then visible only to the technical `admin` role. The production workflow
hardcodes `VITE_ENVIRONMENT=production` and `VITE_ADMIN_FONT_PICKER=false`, and refuses
to build if that safeguard changes. Thus `VITE_DEBUG` can never enable the picker in a
production bundle. See `isFontPickerEnabled` in `frontend/src/google-fonts.ts`, the
single flag every integration point checks. When active, three font pickers appear in the floating toolbar
(bottom-left, normally only shown on grading/training-mode pages) — one for body text, one
for headings, one for kanji/hiragana/katakana, changed independently — that swap the app's
fonts live, per-device — useful for trying candidates without a rebuild. Each filters a
bundled snapshot of Google Fonts metadata (`frontend/src/assets/google-fonts.json`) by name,
category, and language, the same way fonts.google.com's own filters work, and loads the
chosen font from Google Fonts' key-free CSS endpoint. The choices are stored in plain
`localStorage`, not synced to the backend.

The kanji font applies to Japanese text everywhere, headings included, and needs no markup:
the font stacks list the Latin faces first and the Japanese ones behind them, so the browser
falls through per character for anything the Latin faces cannot draw — mid-sentence and
mid-word alike. "Default" now means Open Sans for body text, Lora for headings, and
Shippori Mincho for kanji/kana. The kanji picker starts filtered to the Japanese language
subset, since a font without kanji glyphs would appear to do nothing at all.
`frontend/src/index.css` documents how the layers fit together, and `AGENTS.md` covers what
this means when writing new CSS.

Loading a font reaches two Google origins — `fonts.googleapis.com` for the stylesheet and
`fonts.gstatic.com` for the font files it references. The default fonts use those origins
in every environment, so [`frontend/public/.htaccess`](frontend/public/.htaccess) allows
them in the deployed `Content-Security-Policy`. Local `npm run dev` sends no CSP.

The snapshot is static and only needs regenerating occasionally (font families rarely
change). To refresh it:

```bash
GOOGLE_FONTS_API_KEY=<key> npm run fonts:fetch   # from frontend/
```

Get a free key from [Google Cloud Console](https://console.cloud.google.com) (enable the
Fonts Developer API). The key is only used locally to regenerate the JSON file — it's never
written to disk, committed, or shipped in the app; loading a chosen font at runtime uses
Google's public, key-free stylesheet endpoint.

The picker is deliberately kept as a staging-only admin tool so future font experiments do
not require rebuilding it. It must not be enabled in production; keep the production
workflow guard, the environment checks in `google-fonts.ts`, and the technical-admin check
in `App.tsx` together.

## Translation workflow

To send a language section to an external translator who doesn't use git:

```bash
npm run translations:export -- ja   # exports translation-exports/ja.json + baseline
# send ja.json to translator, receive it back
npm run translations:import -- ja   # three-way merges into translations.ja.json
```

`translation-exports/` is gitignored. The baseline snapshot is kept alongside the working copy so that concurrent changes on your side are preserved during the merge. Conflicts are marked inline as `<<<CONFLICT OURS: … | THEIRS: …>>>` for manual resolution.

## Push notifications

Notifications use the standard [Web Push Protocol](https://web.dev/articles/push-notifications-overview) with VAPID — no third-party push service, no recurring cost. The browser's own push service (Chrome/FCM, Edge/WNS, Firefox/Mozilla, Safari/APNs) delivers the message; the persistence backend signs it with the VAPID private key.

**Pieces:**
- The service worker (`frontend/src/sw.ts`) handles the `push` and `notificationclick` events.
- The persistence service (`backend/persistence`) serves `GET /push/public-key`, stores subscriptions via `POST /push/subscribe` / `POST /push/unsubscribe`, and broadcasts via `POST /push/broadcast`. Subscribing requires a signed-in session, so every subscription is tied to a user; unsubscribing does not, so a device can always drop its own endpoint. Subscriptions the push service refuses for good (HTTP 403/404/410) are pruned automatically, and the persistence log says which service refused and why.
- Settings → *Anpassa appen → Notiser* lets the user opt in/out. On iOS the app must be added to the Home Screen first (Apple only allows Web Push for installed PWAs). The choice is remembered in `localStorage`, because the browser's subscription disappears with the service worker when a stuck install is reset; the app then subscribes again at the next signed-in start.

**Generate VAPID keys once** (stable forever — rotating them invalidates every existing subscription):
```bash
npx web-push generate-vapid-keys
```
Set the public key as the `VAPID_PUBLIC_KEY` repo *variable*, the private key as the `VAPID_PRIVATE_KEY` *secret*. Push endpoints stay disabled until both are present. The dev compose stack ships throwaway keys for `localhost`.

**Sending a broadcast** (e.g. announcing a new version). Three ways, all hit `POST /push/broadcast`:

- **Automatically on deploy** — the final step of the `deploy` workflow ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)) sends a "New version available" notification once the stack restart succeeds. It uses `PUSH_ADMIN_TOKEN`; if that secret is unset the step is skipped, and a failed broadcast only warns (it never fails an otherwise-successful deploy). Production only — staging deploys deliberately stay quiet.
- **From the app** — any signed-in admin reaches *Skicka notis* from the menu; who they may address depends on what they administer. A branch admin sees no picker at all and sends only to their own club; a federation or WSKO/technical admin can narrow to one federation, one or more branches, or (WSKO/technical only) everybody. The browser session cookie authorizes the call, and the server enforces the same scope again regardless of what the UI offered.
- **From a script/CI** — present the `PUSH_ADMIN_TOKEN` as a bearer token:
  ```bash
  curl -X POST https://app.shorinjikempo.net/push/broadcast \
    -H "Authorization: Bearer $PUSH_ADMIN_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"title":"New version available","body":"Open the app to update.","url":"/changelog"}'
  ```

### Roles

The auth service stamps a `role` claim onto each access token, read from a Cosmos `roles` container (provisioned automatically on startup) and refreshed on every login and token refresh. The claim is forwarded to the web app via `GET /auth/me` so the UI can show or hide admin-only controls. The persistence service trusts the same claim to authorize broadcasts.

Roles mirror the organization — WSKO over national federations over branches — and are scoped by suffix:

| Role | Authority |
|---|---|
| `admin` | Everything. The technical superuser |
| `wsko_admin` | The whole organization |
| `federation_admin:SE` | One federation and every branch in it |
| `branch_admin:<uuid>` | One branch |

Everything follows from one rule: **you may act on a scope you cover, and grant a role whose scope you cover.** So a federation admin can appoint branch admins inside their federation and cannot mint a global admin, without either being written down as a rule of its own. Roles are granted from the admin UI on that basis. One exception does not follow from scope: `admin` and `wsko_admin` both scope to the root, so granting or revoking `admin` requires holding `admin` — otherwise a WSKO admin could hand themselves the one power their own role withholds.

The first grant in a fresh environment has to be made by hand, since there is nobody to delegate from. Add an item to the `roles` container keyed by the (lowercased) email:
```json
{ "id": "someone@example.com", "roles": ["admin"] }
```
The change takes effect on their next login or hourly token refresh. Locally (file-store dev, no Cosmos), the same mapping lives in `backend/auth/data/roles/roles.json`: `{ "someone@example.com": ["admin"] }`.

An empty organization is equally unhelpful, so `backend/auth/cmd/orgmigrate` seeds one and gives every existing user a branch. It reports what it would do and writes nothing until passed `--apply`, and is safe to run more than once:

```bash
cd backend/auth
go run ./cmd/orgmigrate --data-dir ./data           # dry run
go run ./cmd/orgmigrate --data-dir ./data --apply
```

It chooses its store the way the services do, so the same command migrates Cosmos when `COSMOS_ENDPOINT` and `COSMOS_KEY` are set.

**Against a live environment, restart the auth service afterwards.** It holds the organization tree in an in-process cache that stays coherent by reloading it on every write the service's own API makes — a write from outside the running process (exactly what `orgmigrate` is) leaves that cache stale until the service restarts and loads the tree fresh from the store. On Azure Container Apps: `az containerapp revision restart --name <auth-app> --resource-group <rg> --revision <active-revision>`.

### Getting members in

Two ways, and they run in opposite directions:

- **They apply.** Somebody proves an email address, picks a club, and its admins get a mail asking them to decide. *Ansökningar* in the menu is where that decision is made.
- **An admin adds them.** *Klubbar och förbund → the club → Lägg till medlem* takes a name and an address and makes the account there and then. This is the one for the people an instructor already trains: nobody registers, nobody waits.

*Mer → Klubbar och förbund* (`/clubs`) brings the member's own branch and the organization
directory together. The member's branch appears first, with branch transfers available on
demand and pending requests always visible. Below it, federation rows expand to show their
branches; the list/tree preference and existing scoped administration links are preserved.
Member counts identify registered app users. The former `/branch` and `/admin/organization`
entry points redirect to `/clubs` so existing links continue to work.

Somebody added this way is always emailed that it happened, in the adding admin's language, with the branch named and a line saying they can sign in and delete the account if it was a mistake. The account sits waiting for its address until they first sign in — by code or through Google/Microsoft, whichever their domain uses — and that sign-in claims it. The page says whether the mail actually got out, because the account exists either way and only the admin can put that right. See [`BACKEND.md`](BACKEND.md) for the mechanism.

## Deployment

Everything runs from one workflow, [`.github/workflows/ci.yml`](.github/workflows/ci.yml). Every push runs the Go and frontend test jobs; a push to `deploy` then deploys production and a push to `deploy-staging` deploys staging, each as a `needs:`-gated job that calls [`deploy.yml`](.github/workflows/deploy.yml) or [`deploy-staging.yml`](.github/workflows/deploy-staging.yml). Those two files hold the deploy steps themselves and are never triggered on their own.

**A deploy always uses the deploy workflow from the branch being deployed.** Change a deploy step on a branch, push it, and that branch's version is what runs — no merge to `main` needed first. (This is why the deploys are `uses:` calls rather than the `workflow_run` trigger they started as: GitHub always runs a `workflow_run` workflow from the *default* branch's copy of the file, which once shipped a staging deploy silently missing a newly added parameter.)

To try a deploy from a branch that isn't a deploy branch, use **Actions → CI → Run workflow**, pick the branch, and set *Deploy this branch once the tests pass* to `staging` or `production`. Tests still gate it. The button itself only appears once `ci.yml` exists on `main` — GitHub reads the trigger list from the default branch — but the run uses the selected branch's own workflow files. Note that deploying a branch to `production` this way ships it to real users; there is nothing but the choice in that menu stopping it.

The backend is built into container images and deployed to Azure Container Apps. The frontend is built with Vite on the runner and `rsync`ed over SSH to the production web host, which runs LiteSpeed and serves the files statically from `~/domains/app.shorinjikempo.net/public_html`. The upload runs in three passes so that an installed app never sees a half-deployed build: first the fingerprinted chunks in `assets/`, added beside the previous builds' chunks without deleting anything; then everything else except `sw.js` and `version.json`, as a full synchronisation (`--delete-after`) so files removed from the build are removed from the web root; and last `sw.js` and `version.json`, the two files that tell installed apps a new build exists. Old chunks stay for a week after the last deploy that shipped them and are pruned after that, so a phone midway through installing the previous build can still finish. `.well-known/` and `cgi-bin/` are excluded so host-managed content survives.

Server rules for the frontend live in [`frontend/public/.htaccess`](frontend/public/.htaccess) — SPA routing, security headers, and cache policy. Unknown paths fall through to `index.html` for client-side routing, except under `/assets/`, where a missing file must stay a real 404: the service worker would otherwise precache the app shell under a chunk's name. The deploy checks that it does. Vite copies `public/` into `dist/`, so the file ships with the build and lands in the web root automatically.

The workflow writes `.env.production` from repository secrets/vars before building, since `.env.*` files are gitignored.

The backend services are not reached through hostnames of their own. Since 2026-12-10 Azure Container Apps can no longer bind publicly trusted certificates to custom domains, so `/auth/*`, `/api/*`, `/push/*` and `/.well-known/jwks.json` on the site's own origin are handed by `.htaccess` to a Node.js service proxy (`proxy/`), which runs as a DirectAdmin Node.js app (`~/nodeapps/prod-service-proxy`, mounted at `/svc`; staging: `~/nodeapps/staging-service-proxy`) and forwards to the Container Apps' Azure hostnames. The deploy writes the proxy's code and an `origins.json` with those hostnames (taken from the Bicep outputs) into the app root and restarts it; the site's `rsync --delete` excludes `/svc/`. The frontend's `VITE_AUTH_URL`/`VITE_API_URL` are the site's origin, also from the Bicep outputs. See [`NODE-PROXY.md`](NODE-PROXY.md) for the design and the host's findings.

The proxy does no rate limiting of its own; the backends do it. Because every proxied request arrives from the web host, the proxy tells them the client's address in `X-Service-Proxy-Client`, together with a shared secret in `X-Service-Proxy-Token`. A backend uses that address only when the secret matches, and otherwise limits by the connection as before.

Required repository secrets:
- `SSH_PRIVATE_KEY` — private key for the deploy user; its public half belongs in that user's `~/.ssh/authorized_keys` on the web host
- `VAPID_PRIVATE_KEY` — Web Push VAPID private key (paired with the `VAPID_PUBLIC_KEY` variable)
- `PUSH_ADMIN_TOKEN` — bearer token authorizing `POST /push/broadcast` (leave unset to disable broadcasts)
- `SMTP_PASSWORD` — password for the mail relay that sends sign-in codes (leave unset to log codes instead of mailing them)
- `SERVICE_PROXY_TOKEN` (staging: `STAGING_SERVICE_PROXY_TOKEN`) — the secret the service proxy and the backends share, so the backends rate-limit each client behind the proxy rather than the proxy as a whole. Any random value: `openssl rand -hex 32 | gh secret set SERVICE_PROXY_TOKEN`. Unset, the deploy warns and every proxied request shares one rate-limit bucket.

Required repository variables (these are *variables*, not secrets — they are not sensitive, and leaving them unmasked keeps deploy logs readable):
- `SSH_HOST` (`hostname:port`, e.g. `prime4.inleed.net:2020`), `SSH_USER` — deploy target. The port is mandatory; the workflow splits the value on the colon and there is no default.
- `FRONTEND_URL` — the production origin, no trailing slash. Becomes the backend's CORS allowed origin, which is compared to the browser's `Origin` header by exact string match.

Optional repository variables (with sensible defaults):
- `VAPID_PUBLIC_KEY` — Web Push VAPID public key; `VAPID_SUBJECT` — `mailto:` or site URL for the VAPID claim. Push endpoints stay disabled until the public/private key pair is set.
- `SMTP_HOST`, `SMTP_USERNAME`, `SMTP_FROM` — mail relay for email (code) sign-in, paired with the `SMTP_PASSWORD` secret. `SMTP_FROM` may carry a display name: `Shorinji Kempo <noreply@example.com>`. With `SMTP_HOST` or `SMTP_FROM` unset the auth service logs codes to stdout instead of sending them.
- `SMTP_PORT` (default `587`) and `SMTP_TLS` (default `starttls`) — use `465`/`implicit` for SMTPS. `starttls` refuses to deliver over an unencrypted connection rather than falling back to one.
- `FEEDBACK_EMAIL` — comma-separated recipient(s) for in-app feedback submissions (`POST /auth/feedback`, sent via the same SMTP relay); leave unset to disable the feedback form
- `VITE_DEBUG` (default `false`)

The usage statistics page is production's alone, and needs no secret or variable. The production auth container app has a system-assigned managed identity, and the deployment grants it Monitoring Reader on the Application Insights component alone ([`app-insights-reader.bicep`](infrastructure/modules/app-insights-reader.bicep)). That grant is a role assignment, so the deploy principal must be allowed to create one — production's has Role Based Access Control Administrator on its resource group. Right after the first deploy the page may answer "could not read" for a few minutes while the assignment propagates. Staging deploys without it: no identity, no grant, and the page says statistics are not switched on. The weekly `usage-snapshot` Container Apps job is production-only too, and gets the same read-only grant for its own identity.

`VITE_AUTH_URL` and `VITE_API_URL` are not something you set either: the workflow takes them from the Bicep deployment's outputs, which are the site's own origin since the backends are served through the service proxy.

`VITE_APP_VERSION` is not something you set — the workflow writes it automatically as the deployed commit SHA (the same one used to tag the backend images), so it's not listed above. It's included with feedback submissions purely as triage context.

## Deployment staging
Deployments may be done to the staging environment. Same rules apply for the staging environment as for the production environment. The differences: push to the branch `deploy-staging`, and the site syncs to `~/domains/app-staging.shorinjikempo.net/public_html` on the same host.

Staging also deploys its own auth and persistence services, into a separate Azure resource group, so backend sign-in and sync can be tested there too. It shares prod's Cosmos DB account rather than provisioning a second one — see [BACKEND.md](BACKEND.md#staging) for the full setup, including the one-time Azure configuration it doesn't automate.

A staging deploy sends no "New version available" push. Staging is redeployed often, sometimes repeatedly while chasing one problem, and those notifications land on the phones of the very people testing it. Delivery can still be exercised on staging by calling `POST /push/broadcast` by hand with `PUSH_ADMIN_TOKEN`, or from Settings as an admin.

The staging build sets `VITE_ENVIRONMENT=staging`, which shows a small "Staging environment" label fixed to the bottom-left corner of every screen — a quick visual cue that staging and prod would otherwise not have, since they're built from the same code.
