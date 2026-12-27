# Todo

Ideas and follow-up tasks to park without interrupting the current task.
Structural weaknesses in code that already works live in `TODO-TechnicalDebt.md`.

- [ ] **Kontrollera tecknen för akken uchi i Fördjupning → Kihon.** Ett misstänkt extratecken (`U+F076`) ligger före kanjin `握拳打` i `frontend/src/assets/kihon.json`. Jämför med yōgoshū-källan och kontrollera om samma extratecken finns på fler närliggande rubriker. Bevara befintliga id:n. Parkerat tills Malin vill ta upp det.

- [ ] **Jörgen: granska och testa engångsinloggningen från välkomstmejlet.** Implementerad på `feature/account-registration-flow`: mejlkodsanvändare öppnar välkomstlänken och väljer ”Fortsätt till appen” utan att behöva en ny kod. Granskningsunderlag och staging-test finns i [BACKEND.md](BACKEND.md#first-sign-in-after-approval).
  - Behåll verifieringen av mejladressen före ansökan och administratörens godkännande före tillgång. Utfärda inloggningslänken först när ansökan har godkänts, för just det godkända kontot.
  - Länken är personlig, kan användas en gång och gäller i 24 timmar från skapandet vid godkännandet. Den beror inte på den ursprungliga verifieringskodens tio minuter. Malin har godkänt detta upplägg.
  - Behåll vanlig mejlkodsinloggning som reservväg när länken har gått ut eller redan använts. Befintlig Google-/Microsoft-inloggning ska fungera som tidigare.
  - Granska säker hantering av länken, inklusive att automatiska länkförhandsvisningar och mejlskannrar inte förbrukar den innan personen klickar. Bevara begränsningarna för anrop och mejlutskick samt befintliga behörighetsregler.
  - Testa godkännande → välkomstmejl → inloggad app, även när mejlet öppnas i en annan webbläsare eller enhet. Kontrollera utgången/återanvänd länk och att befintlig inloggning fortfarande fungerar. Verifiera riktiga mejl och inloggning i staging före produktion.
  - Implementerad och automatiskt testad med Malins godkännande. Malin har beställt produktionsrelease. Håll punkten öppen tills Jörgen har granskat säkerhetsdelen och testat riktiga mejl och Cosmos.
- [x] Admins ska kunna flytta på medlemmar
- [ ] Gör vägen till en persons behörigheter tydligare för administratörer. Förslag: en synlig ”Behörigheter →”-länk vid personen i medlemslistan som öppnar personsidan direkt vid behörighetsavsnittet. Behåll befintliga behörighetsregler.
- [ ] Defaulta till "upp till och med nästa grad"
- [ ] Träning -> Embu -> Kumi-embu: texten säger "Bygg en egen embu eller träna en färdig sekvens". Borde vara en text som säger "Det här är din nästa graderingsembu".
- [ ] När ordlistan och sökfunktionen har uppdaterats efter Senseis granskning: lägg till i Kom igång-guiden att man kan trycka länge på ett ord för att få en förklaring från ordlistan.
- [x] I designgenomgångens slutpass: gemensam hovringsmarkering och synligt tangentbordsfokus för klickbara rubrikrader, bland annat på Hokei, i veckoplanen, Hjälp, Inställningar och klubbkatalogen. Genomfört och kontrollerat den 24 november; markeringen följer den klickbara ytan.
- [ ] Prova fysiskt bakåtsvep på en riktig mobil efter navigeringsgenomgången, bland annat Start → Hokei, Sök → teknik och Teori → Flashkort. De vanliga tillbakavägarna är redan kontrollerade.
- [ ] Se över hur kanji och romaji visas, särskilt på graderingssidorna: den extra källrubriken under gradvalet och japanska benämningar under exempelvis ”Hemarbete att lämna in”. Malin upplever att kanji försvinner i Dojo-läget medan romaji står kvar, vilket behöver granskas som en helhet. Utred separata val i Inställningar: ”Dölj kanji” och ”Dölj romaji”, deras samspel med Dojo-läget och hur de ska fungera när japanska är gränssnittsspråk. Bevara källtexter och teknikdata.

- [ ] **Jörgen / Yogoshu word-list structure:** Decide whether and how the app should preserve the source document's vocabulary hierarchy before Malin or Codex changes the word-list data.
  - Sensei wants the word list grouped under the headings used in Yogoshu, for example the main groups `tai gamae`, `sokui hō`, `umpo hō`, `tai sabaki`, `kōgi`, `bōgi`, and `shuhō`, with nested groups such as `fujinhō`, `byakuren hachi jin`, and `giwa kyū jin`.
  - The current `frontend/src/assets/word-list.json` is flat: its 547 entries contain only `id`, `kanji`, `romaji`, and `meanings`. The first imported version had 396 entries in roughly source-document order, but headings were omitted or flattened into ordinary entries; later additions were appended, and some terms visible in Malin's Yogoshu example are absent. Ordering alone is therefore not a safe taxonomy.
  - Choose whether categories and subcategories belong directly on each word, in a separate taxonomy/mapping file, or in another canonical source representation. Preserve every existing word `id`; they are synced identity and must never be renumbered or repurposed.
  - The Swedish federation's Kihon page corroborates the broad Kihon hierarchy, but the complete Yogoshu PDF is still needed to classify the whole vocabulary accurately. Ask Malin for the source PDF if it is not otherwise available.
  - After deciding the data model, define how the Word List UI should browse/filter the hierarchy and how uncategorized or app-added terms should appear. Do not infer the full classification from the current array order.
- [ ] Review other crowded pages one at a time and reduce unnecessary card styling
- [ ] define a softer and more fluid gradient treatment for cards; review it across card types before applying it globally
- [ ] Refine the new “Visar …” choice panel so it feels lighter: let it cover almost the whole screen, but leave enough of the page visible that it does not feel like a heavy full-screen takeover
- [ ] Add the shared grade picker to Randori next, using the same clear interaction and selection logic as the Hokei and Hokei-flashcard pages; then review other grade-filtered training pages and reuse it where it helps
- [ ] Apply the calmer full-card layout to the All hokei section after comparing it in Kamoku
- [ ] Allow users to fill in missing stance/action fields as personal overrides without modifying the canonical Kamokuhyo source data; include editing, clearing, persistence/sync, and a clear distinction between source content and personal additions
- [ ] Audit the app's global text-zoom layout on narrow screens; the current whole-page zoom can push the right edge of controls and cards beyond the viewport, including the Dojo-mode control in the weekly plan
- [ ] Add an option to show all techniques up to the user’s next grade, while keeping the focused weekly-plan view
- [ ] Review the proposed Free practice → Kihon lists with Sensei: starting-position groups, named uke/counter techniques, first-grade labels, and the separate kōbōgi/idō kōbōgi examples; correct the curated proposal without changing the canonical source data
- [ ] Fine-tune the Kihon page under Training: review whether more headings are needed and whether techniques currently listed farther down should instead be grouped under Kaisoku/Byakuren chūdan gamae or another appropriate starting position
- [ ] Define and audit what Dojo mode changes on every affected page—including weekly themes, repetition, kihon, hokei, randori, and embu/kumi-embu: increase text size, remove irrelevant information, preserve essential training instructions and controls, and hide secondary kanji/Japanese translations when the selected app language is not Japanese; when Japanese is the main language, keep Japanese as the primary card content
- [ ] **Senare: sparade quizresultat och mer spelkänsla.** Utforska en översikt som ”Klarat X av X quiz”, sparade resultat per quiz eller tema och hur streakar ska följas upp och sparas över tid. Bestäm tillsammans med Malin vad som räknas som avklarat och hur framstegen ska visas och synkas. Bygg vidare på befintlig sparning av bästa svarsstreak och lokal pågående streak; bevara befintliga framsteg. Idén är parkerad tills Malin vill ta upp den igen.
- [ ] Skapa fler quiz och flashkort från fördjupningsmaterialet. Fortsätt arbetet en annan dag och välj nästa teman tillsammans med Malin. Behåll ett enkelt upplägg och granska att quizfrågorna har ett entydigt rätt svar.
- [ ] Revisit possible additional quizzes later: attack, technique group, guess-the-technique from clues, grade, and variations. Do not build a defence-and-counter quiz until those source descriptions have been reviewed and are consistently clear enough to make reliable questions and answers.
