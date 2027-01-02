# Project Guidelines

## Code changes

- Don't make any code changes unless requested. Knowledge is king.

## Approved short presentation and communication

Use this approved Swedish short presentation as the reference when working on the
app's public presentation, emails, introductions and other communication:

> **Shorinji Kempo Studieapp – ditt digitala träningsstöd**
>
> Utforska tekniker genom materialet från Kamokuhyō, lägg till dina egna kommentarer, testa dina kunskaper och mycket mera.

- Use **Shorinji Kempo Studieapp** as the Swedish app name in public copy,
  emails and introductions. For translated copy, reuse the established localized
  names: **Shorinji Kempo Study App** (English), **App de Estudio de Shorinji Kempo**
  (Spanish), **App d'étude de Shorinji Kempo** (French), **Shorinji Kempo -opiskelusovellus** (Finnish), **Shorinji Kempo Çalışma Uygulaması**
  (Turkish), and **少林寺拳法学習アプリ** (Japanese).
- Reuse this wording when a short description is needed. It was deliberately
  chosen with Malin; do not automatically polish it or substitute a new slogan.
- For longer or context-specific texts, build on the same ideas and natural,
  concrete tone. The app is a digital training aid with more to offer than its
  Kamokuhyō material: personal comments, learning and knowledge practice matter too.
- Do not make training planning the central pitch. Malin's stated uses are
  techniques and comments when learning a new grade, and quizzes and flashcards
  before grading.
- Keep channel-specific next steps clear, without repeating the full pitch or
  adding generic promotional endings everywhere.
- The release note about the email wording changes is for technical
  administrators only (`adminOnly: true`). Other product news remains public.
- After editing email templates, reuse the saved mail preview tool: run
  `npm run mail:preview` from `frontend` in the checkout served by Docker, then
  open `https://localhost:5173/mail-preview.local/index.html`. See README.md for
  the Docker-only command. Regenerate the examples instead of rebuilding a
  separate viewer or sending real emails for layout checks.

## Commits and branches

- Don't commit unless requested.
- Don't create or switch branches unless explicitly requested.
- Do `git pull --rebase` when fetching changes from origin, unless it's impossible to do so. The `main` branch should
  be free of zig zig commits.

## Translations

Any user-visible string passed to `translator.translate()` must have a corresponding entry in each of the six language files: `frontend/src/assets/translations.ja.json`, `translations.en.json`, `translations.tr.json`, `translations.es.json`, `translations.fr.json` and `translations.fi.json`. Swedish is the fallback — no entry is needed there. Add new entries near thematically similar strings, not at the end of the file.

A long single word in a page heading can be wider than a phone. Headings hyphenate by the page's `lang` attribute, but not every browser can hyphenate every language, so put a soft hyphen (U+00AD) at the break point of such a word in the translation (`Approfon·dissement`). Search ignores soft hyphens. Use them in headings only.

In Finnish, never attach a case ending to a `{0}` placeholder: rephrase so that the inserted name, number or list stays in its basic form (`Poista pikavalinta: {0}`, `tekniikassa ”{0}”`).

Strings wrapped with `noTranslate()` (imported from `frontend/src/i18n.ts`) are intentionally fixed in an unspecified language and must never be passed to `translator.translate()` or added to the translation files. The function is an identity marker — its purpose is to signal that translation is explicitly unwanted.

## Ids in the source data

Some entries in the source JSON carry an `id`, and where they do, that id is what the
user's synced document stores their progress against. It already exists on other
people's devices, so it is identity — not a label, not a position, and not a
description of the entry.

The rule is the same wherever an `id` appears:

- Never renumber, rename or reuse one, including after an entry is removed.
- A new entry takes an id that has never been used before.
- Correcting the display text beside an id — a romaji spelling, a translation — is
  always fine and deliberately leaves the id alone.

Changing one loses nothing visibly, which is what makes it dangerous: the progress
saved against the old id is orphaned, the entry comes back blank, and nothing reports
it. Each has a baseline file recording what has been handed out, and a test that fails
when one changes:

| Source | Stores | Baseline | Test |
| --- | --- | --- | --- |
| `word-list.json` | flashcard "known" flags | `word-list-id-baseline.json` | `word-list.test.ts` |
| `grading-exam-information.json` | ticked grading items | `grading-completion-id-baseline.json` | `grading-completions.test.ts` |
| `kamokuhyo.json` | notes and self-assessments | `kamokuhyo-id-baseline.json` | `kamokuhyo.test.ts` |
| `kihon.json` | links to a technique from elsewhere in the app | `kihon-id-baseline.json` | `kihon.test.ts` |

All paths are under `frontend/src/assets/`. Word list ids are numbers, so a new word
takes `max(id) + 1` wherever in the file it is inserted. Grading ids are strings that
were frozen from the romaji they used to be derived from, so a few read as `item-1`
where the item has no term; those are historical, not a pattern to follow.

A hokei moment's id is its `hokei_name`, except where a name covers more than one
moment — eleven of them do — and there it carries the variation that tells them apart,
in square brackets: `tsuki nuki [soto]`. The brackets are not a style choice. An
earlier version of the app wrote note keys in exactly that form, and there are notes
in production stored under them, so matching it is what keeps those notes attached to
their techniques.

A kihon node's id is its `name` too, and eleven names are shared there as well. The
technique keeps the bare name, because it is what a link points at; every other holder
of the name carries its parent's name in brackets: `hiki ashi` is the technique,
`hiki ashi [umpohō]` the heading above it, and the table-level `tai gamae` (体構え, not
the pair stance 対構) is `tai gamae [kihon]`.

**A new moment whose name is already taken needs the same treatment.**
`kamokuhyo.test.ts` fails on a duplicate id, which is what catches it — a name shared
by two moments would otherwise be a note shared by two techniques, silently.

## Kihon data

`frontend/src/assets/kihon.json` is the kihon (stances, footwork, body movements, attacks,
defences) as a tree, taken from the yōgoshū. It is displayed in Further study → Kihon. Read
`KIHON.md` before building anything on it: it covers the shape, what each `kind` means,
how ids are formed, and how names, kanji and descriptions are meant to be displayed.

## Fonts: kanji, hiragana and katakana

Japanese text carries its own font, separate from the body and heading fonts. Nothing marks it up as Japanese — no class, no `<span>`, no script detection. It works purely through the order of the font stack: the Latin faces come first, the Japanese faces sit behind them, and the browser falls through per character for anything the Latin faces cannot draw. Japanese mixed into a Latin sentence is handled by the same mechanism, mid-word.

So writing Japanese text needs no special treatment at all — but **declaring `font-family` does**:

- Use the composed stacks: `var(--bs-body-font-family)` for body text, `var(--app-display-font)` for headings. Both already carry the Japanese layer.
- Never hand-roll a stack in a CSS rule (`font-family: Georgia, serif`). Any element styled that way loses the kanji font silently — Latin looks right, so it is easy to miss.
- Never put a generic keyword (`serif`, `sans-serif`) in front of the Japanese layer. A generic resolves to the OS default face, which on a CJK-capable system draws the kanji itself and cuts off everything listed after it. The generic belongs at the very end.

To add another Latin face to a stack, extend `--app-body-face`/`--app-display-face` in `frontend/src/index.css` rather than the composed variables. The layers, and which of them the experimental font picker overrides, are documented at the top of that file.

## Shared UI components and consistent design

- Before building or changing a UI control, inspect the existing components and
  where the same function appears elsewhere in the app. Reuse the established
  component and visual pattern wherever they fit.
- Start with the inventory and usage guidance under **Shared UI components** in
  `README.md` and the live examples at `/component-library.html` in Vite development.
  Today's appearance and behavior are the baseline. If existing uses differ in a
  way that requires a design decision, show Malin the concrete examples and ask
  before choosing a variant or changing their appearance or behavior.
- Follow the disclosure behavior approved with Malin on 2026-12-27 (documented
  under **Approved disclosure behavior** in `README.md`): expandable section headers toggle
  their section, while Hokei cards also close from ordinary content clicks.
  Preserve controls, notes and text selection. Both use the shared chevron and
  brief press feedback on their respective click surface, respecting reduced
  motion. These are deliberate variants; do not make their click targets identical
  without discussing a new decision with Malin. The live reference is
  `/component-library.html#disclosure-comparison`. Kihon is a separate approved
  reading view: all content stays open, with contextual search, gold group headings
  and romaji-first vocabulary entries. Do not reintroduce disclosures there.
- Reuse the complete interaction: its layout, labels, icons, click target,
  keyboard behavior, focus handling and states. Sharing just an icon or copying
  CSS is not enough when the repeated interaction belongs in one component.
- When a repeated app-specific pattern has no suitable shared component, prefer
  extracting it from the existing implementation and using that component at the
  relevant call sites. Preserve existing behavior and content; keep the scope small.
- Build on the existing React Bootstrap foundation, composed font stacks and
  shared colors and heading styles. Use deliberate component variants for real
  differences in context rather than independent per-screen designs.
- Treat the component library as a collection of the app's actual reusable
  components, with usage guidance and a visual overview rendered from those same
  components. Keep that overview current when components change.
- Keep catalogue demos separate from account data: use in-memory state, never
  start sync, and never write real notes, ratings, completion flags or preferences.
- Explain any proposed new visual pattern to Malin, including why the existing
  components do not cover the need. Check shared changes in their existing uses,
  including mobile, larger text, keyboard focus and light/dark themes as relevant.

## README.md

When something worth mentioning in `README.md` has happened, such as new build steps, tech stack changes, or features, note it there. Also use it to understand how deployments are done.

## frontend/src/changelog.ts

Add a changelog entry before committing changes visible to users. This is user-facing, so make it less technical. The development-only component library does not get a changelog entry: it is not visible to app users.

## Backend: rate limiting

Every backend HTTP endpoint in every service must be protected by a rate limiter. Use the `backend/shared/ratelimit` package (`IPRateLimiter`). No endpoint may be left unprotected. This is a hard requirement: the app runs on the developer's credit card.

## Organization and authorization

The app models Shorinji Kempo's structure: WSKO → national federations → branches. A member belongs
to exactly one branch, and a branch belongs to a federation **or** directly to WSKO — never both,
never neither. See `BACKEND.md` for the as-built API and role model.

**One function answers every organizational permission**: `authz.Covers(roles, scope, tree)` in
`backend/auth/internal/authz`. Seeing a user is authority over their branch; creating a branch is
authority over its federation; granting a role is authority over the scope that role confers — which
is why delegating downwards needs no rule of its own. Do not add a second place that decides who may
do what; extend the scope vocabulary instead.

One rule deliberately sits *beside* the covering test rather than inside it: `admin` and
`wsko_admin` both scope to the root, so granting or revoking `admin` additionally requires holding
it. It is a fact about that one role, not a new shape of authority.

**Organization names are never translated.** "Svenska Shorinji Kempoförbundet" is a proper noun: it
is stored once, in its own language, and displayed verbatim whatever language the reader is using.
Never pass one to `translator.translate()` and never add one to the translation files. The only
exception is the label **WSKO**, which is a constant in the frontend because WSKO is the root of the
tree rather than a stored record with a name of its own.

# MALIN.md
This file contains additional instructions for the developer Malin Sigvardsson (and only her). She is a novice developer and need extra instructions.
