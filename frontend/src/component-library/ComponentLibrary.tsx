import { useEffect, useState, type ReactNode } from "react";
import { Button, Form } from "react-bootstrap";
import { Link, MemoryRouter, Route, Routes } from "react-router-dom";
import { noTranslate } from "../i18n";
import { applyTextSize, DefaultTextSize } from "../persistence/text-size";
import type { HokeiRankValue } from "../persistence/schema";
import CollapsibleCard from "../components/CollapsibleCard";
import CompletionMark from "../components/CompletionMark";
import InlineNoteEditor from "../components/InlineNoteEditor";
import Loading from "../components/Loading";
import RefreshState from "../components/RefreshState";
import StarRating from "../components/StarRating";
import { TheoryToolPage, TrainingToolPage } from "../components/ToolPage";
import { FocusChoicePicker } from "../components/TrainingPageControls";
import { setPreviewThemePreference } from "../persistence/theme";
import StudyContentExamples, { StudyInteractionComparison } from "./StudyContentExamples";

// This development guide is intentionally in Swedish (noTranslate). Components
// keep their normal Swedish translator context. There are no new app strings.
const sections = [
    ["typography", noTranslate("Text och rubriker")],
    ["controls", noTranslate("Knappar och formulär")],
    ["disclosures", noTranslate("Utfällbara avsnitt")],
    ["notes", noTranslate("Anteckningar")],
    ["progress", noTranslate("Självskattning och klarmarkering")],
    ["navigation", noTranslate("Sidram och tillbakaknapp")],
    ["feedback", noTranslate("Laddning och återkoppling")],
    ["study-content", noTranslate("Kihon och Hokei – jämförelse")],
    ["disclosure-comparison", noTranslate("Utfällning – beslutat beteende")],
] as const;

function ExampleSection({ id, title, description, children }: {
    id: string; title: string; description: string; children: ReactNode;
}) {
    return <section id={id} className="component-library-section" aria-labelledby={`${id}-title`}>
        <h2 id={`${id}-title`} className="app-view-heading">{title}</h2>
        <p className="text-body-secondary">{description}</p>
        <div className="component-library-examples">{children}</div>
    </section>;
}

function ControlsExample() {
    const [saved, setSaved] = useState(false);
    const [choice, setChoice] = useState("first");
    return <>
        <div className="d-flex flex-wrap gap-2 align-items-center">
            <Button onClick={() => setSaved(true)}>{noTranslate("Spara")}</Button>
            <Button variant="outline-secondary" onClick={() => setSaved(false)}>{noTranslate("Avbryt")}</Button>
            <Button variant="link" onClick={() => setSaved(false)}>{noTranslate("Försök igen")}</Button>
            <Button disabled>{noTranslate("Inaktiverad")}</Button>
        </div>
        <p role="status" className="small text-body-secondary mb-0">
            {saved ? noTranslate("Sparat i exemplet.") : noTranslate("Prova knapparna här.")}
        </p>
        <div className="settings-form-grid">
            <Form.Group controlId="example-name">
                <Form.Label>{noTranslate("Namn")}</Form.Label>
                <Form.Control placeholder={noTranslate("Skriv ett namn")} />
            </Form.Group>
            <Form.Group controlId="example-selection">
                <Form.Label>{noTranslate("Välj ett alternativ")}</Form.Label>
                <Form.Select defaultValue="first">
                    <option value="first">{noTranslate("Första alternativet")}</option>
                    <option value="second">{noTranslate("Andra alternativet")}</option>
                </Form.Select>
            </Form.Group>
        </div>
        <Form.Check id="example-checkbox" label={noTranslate("Kryssruta")} />
        <Form.Check id="example-switch" type="switch" label={noTranslate("Av och på")} />
        <div>
            <FocusChoicePicker title={noTranslate("Välj i en dialog")} value={choice} onChange={setChoice}
                choices={[
                    { value: "first", label: noTranslate("Första alternativet") },
                    { value: "second", label: noTranslate("Andra alternativet") },
                ]} />
        </div>
    </>;
}

function NotesExample({ initial, suffix }: { initial: string; suffix: string }) {
    const [note, setNote] = useState(initial);
    return <InlineNoteEditor value={note} onSave={setNote}
        addLabel={noTranslate(`Lägg till anteckning ${suffix}`)}
        editLabel={noTranslate(`Redigera anteckning ${suffix}`)}
        inputLabel={noTranslate(`Anteckning ${suffix}`)}
        placeholder={noTranslate("Skriv en egen anteckning…")}
        emptyLabel={noTranslate("Lägg till anteckning")}
        maxLength={2000} />;
}

const assessmentLabels = {
    1: noTranslate("Behöver träna"),
    2: noTranslate("Övar"),
    3: noTranslate("Sitter"),
};

function AssessmentExample({ initial, showLabel = false }: { initial: HokeiRankValue | null; showLabel?: boolean }) {
    const [rank, setRank] = useState(initial);
    return <div className="d-flex justify-content-end">
        <StarRating value={rank} onChange={setRank}
            groupLabel={noTranslate("Självskattning")}
            emptyLabel={noTranslate("Ej bedömd")}
            getLabel={value => assessmentLabels[value]} showLabel={showLabel} />
    </div>;
}

function CompletionExample() {
    const [completed, setCompleted] = useState(false);
    return <div className="d-flex align-items-center flex-wrap gap-3">
        <span className="d-inline-flex align-items-center gap-2"><CompletionMark completed={false} />{noTranslate("Inte klar")}</span>
        <span className="d-inline-flex align-items-center gap-2"><CompletionMark completed />{noTranslate("Klar")}</span>
        <Button variant="outline-secondary" className="d-inline-flex align-items-center gap-2"
            aria-pressed={completed} onClick={() => setCompleted(value => !value)}>
            <CompletionMark completed={completed} />{noTranslate("Prova klarmarkering")}
        </Button>
    </div>;
}

function NavigationExample({ training = false }: { training?: boolean }) {
    const parent = training ? "/kamoku" : "/theory";
    const ToolPage = training ? TrainingToolPage : TheoryToolPage;
    return <MemoryRouter initialEntries={[parent, `${parent}/example`]} initialIndex={1}>
        <Routes>
            <Route path={parent} element={<Link to={`${parent}/example`}>{noTranslate("Öppna exemplet igen")}</Link>} />
            <Route path={`${parent}/example`} element={<ToolPage>
                <p className="mb-0">{noTranslate("Här börjar sidans innehåll.")}</p>
            </ToolPage>} />
        </Routes>
    </MemoryRouter>;
}

function RefreshExample() {
    const [failed, setFailed] = useState(true);
    return <div>
        {failed
            ? <RefreshState refreshing={false} failed onRetry={() => setFailed(false)} />
            : <>
                <p role="status">{noTranslate("Uppdateringen lyckades i exemplet.")}</p>
                <Button variant="outline-secondary" size="sm" onClick={() => setFailed(true)}>{noTranslate("Visa felet igen")}</Button>
            </>}
    </div>;
}

export default function ComponentLibrary({ onResetExamples }: { onResetExamples: () => void }) {
    const [theme, setTheme] = useState(() => window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const [textSize, setTextSize] = useState(DefaultTextSize);
    const [revision, setRevision] = useState(0);

    useEffect(() => {
        document.documentElement.dataset.bsTheme = theme;
        setPreviewThemePreference(theme as "light" | "dark");
    }, [theme]);
    useEffect(() => { applyTextSize(textSize); }, [textSize]);

    return <main className="component-library">
        <header className="app-content-header">
            <p className="app-eyebrow-heading mb-2">{noTranslate("Appens befintliga byggstenar")}</p>
            <h1 className="app-page-heading">{noTranslate("Komponentbibliotek")}</h1>
            <p className="app-intro-copy">{noTranslate("Samma komponenter som i appen, samlade så att vi kan prova och återanvända dem. Dagens utseende och beteende är utgångspunkten.")}</p>
        </header>

        <div className="component-library-toolbar">
            <Form.Group controlId="preview-theme">
                <Form.Label>{noTranslate("Tema")}</Form.Label>
                <Form.Select value={theme} onChange={event => setTheme(event.target.value)}>
                    <option value="light">{noTranslate("Ljust")}</option>
                    <option value="dark">{noTranslate("Mörkt")}</option>
                </Form.Select>
            </Form.Group>
            <Form.Group controlId="preview-text-size">
                <Form.Label>{noTranslate("Textstorlek")}</Form.Label>
                <Form.Select value={textSize} onChange={event => setTextSize(Number(event.target.value))}>
                    {[1, 1.1, 1.2, 1.3, 1.4].map(size => <option key={size} value={size}>{noTranslate(`${Math.round(size * 100)} %`)}</option>)}
                </Form.Select>
            </Form.Group>
            <Button variant="outline-secondary" onClick={() => { onResetExamples(); setRevision(value => value + 1); }}>{noTranslate("Återställ exemplen")}</Button>
        </div>
        <p className="small text-body-secondary">{noTranslate("Exemplen sparas inte i ditt konto. Anteckningar, självskattningar och provinställningar återställs när du laddar om sidan.")}</p>
        <nav className="component-library-index" aria-label={noTranslate("Bibliotekets innehåll")}>
            {[sections[8], sections[7], ...sections.slice(0, 7)].map(([id, title]) => <a key={id} href={`#${id}`}>{title}</a>)}
        </nav>

        <div key={revision}>
            <ExampleSection id="disclosure-comparison" title={sections[8][1]}
                description={noTranslate("Beslutat med Malin 2026-12-27: avsnitt öppnas och stängs via rubrikraden; Hokei-kort kan också stängas via brödtexten. Båda ger samma diskreta tryckmarkering. Detta är mönstret att återanvända. På smala skärmar visas exemplen under varandra.")}>
                <StudyInteractionComparison />
            </ExampleSection>
            <ExampleSection id="study-content" title={sections[7][1]}
                description={noTranslate("Här visas den godkända Kihon-sidan med sökning och allt innehåll öppet. Romaji står först, kanji bredvid och betydelsen under. Gula rubrikstreck och rubrikindrag visar grupperna. Samma vy används i appen.")}>
                <StudyContentExamples />
            </ExampleSection>
            <ExampleSection id="typography" title={sections[0][1]}
                description={noTranslate("Gemensamma rubrikstilar och typsnitt finns redan. Japanska tecken använder appens japanska typsnitt automatiskt.")}>
                <h2 className="app-page-heading">{noTranslate("Sidrubrik · 少林寺拳法")}</h2>
                <h3 className="app-view-heading">{noTranslate("Vyrubrik")}</h3>
                <h4 className="app-section-heading">{noTranslate("Avsnittsrubrik")}</h4>
                <p className="app-eyebrow-heading">{noTranslate("Liten överrubrik")}</p>
                <p className="mb-0">{noTranslate("Brödtext med chūdan gamae 中段構 och hiragana あいうえお.")}</p>
                <p className="text-body-secondary mb-0">{noTranslate("Förklarande text och kompletterande information.")}</p>
            </ExampleSection>

            <ExampleSection id="controls" title={sections[1][1]}
                description={noTranslate("Appen använder React Bootstrap med sitt gemensamma tema. Val i helskärmsdialog använder den befintliga FocusChoicePicker.")}>
                <ControlsExample />
            </ExampleSection>

            <ExampleSection id="disclosures" title={sections[2][1]}
                description={noTranslate("CollapsibleCard används redan på flera sidor. Här visas befintliga varianter från Hjälp och Inställningar med deras riktiga stilmallar.")}>
                <CollapsibleCard className="help-topic" inlineChevron header={<h3 className="app-section-heading">{noTranslate("Avsnitt som i Hjälp")}</h3>}>
                    <p>{noTranslate("Öppna och stäng med klick, Enter eller mellanslag när rubriken har fokus.")}</p>
                </CollapsibleCard>
                <CollapsibleCard className="settings-disclosure" inlineChevron defaultOpen header={<h3 className="app-section-heading">{noTranslate("Avsnitt som i Inställningar")}</h3>}>
                    <p className="mb-0">{noTranslate("Den här varianten börjar öppen. Samma komponent sköter pil, tangentbord och öppet läge.")}</p>
                </CollapsibleCard>
            </ExampleSection>

            <ExampleSection id="notes" title={sections[3][1]}
                description={noTranslate("InlineNoteEditor används i Hokei och Kumi embu. Prova både en tom och en befintlig anteckning.")}>
                <NotesExample initial="" suffix={noTranslate("i det tomma exemplet")} />
                <NotesExample initial={noTranslate("En provanteckning som du kan ändra eller ta bort här.")} suffix={noTranslate("i det ifyllda exemplet")} />
            </ExampleSection>

            <ExampleSection id="progress" title={sections[4][1]}
                description={noTranslate("StarRating är appens självskattning med tre prickar. CompletionMark visar om något är klart; knappen eller raden runt markeringen ansvarar för klicket.")}>
                <AssessmentExample initial={null} />
                <AssessmentExample initial={2} showLabel />
                <CompletionExample />
            </ExampleSection>

            <ExampleSection id="navigation" title={sections[5][1]}
                description={noTranslate("TheoryToolPage och TrainingToolPage delar BackButton. Navigeringen i de här exemplen stannar inne i exemplet.")}>
                <NavigationExample />
                <NavigationExample training />
            </ExampleSection>

            <ExampleSection id="feedback" title={sections[6][1]}
                description={noTranslate("Loading visar väntan. RefreshState används när tidigare hämtade uppgifter finns kvar under uppdatering eller efter ett fel.")}>
                <Loading fromService={false} />
                <RefreshState refreshing failed={false} onRetry={() => {}} />
                <RefreshExample />
            </ExampleSection>
        </div>
    </main>;
}
