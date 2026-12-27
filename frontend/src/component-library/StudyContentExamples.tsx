import { useContext, useState } from "react";
import { Tab, Tabs } from "react-bootstrap";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { BrowserStateScope, BrowserStateStorage } from "../browser-state";
import { getHokeiMoments, type GradePlan } from "../data";
import { noTranslate, TranslatorContext } from "../i18n";
import StudyTopic, { StudyDisclosure } from "../StudyTopic";
import { HelpSection } from "../Help";
import { kihonIntroduction } from "../study-material";
import HokeiCard from "../components/HokeiCard";
import plans from "../assets/kamokuhyo.json";
import "../Theory.css";

function memoryStorage(initial: Record<string, string> = {}): Storage {
    const values = new Map(Object.entries(initial));
    return {
        get length() { return values.size; },
        clear: () => values.clear(),
        getItem: key => values.get(key) ?? null,
        key: index => [...values.keys()][index] ?? null,
        removeItem: key => { values.delete(key); },
        setItem: (key, value) => { values.set(String(key), String(value)); },
    };
}

function KihonExample() {
    return <MemoryRouter initialEntries={["/theory/deepening/movements"]}>
        <Routes><Route path="/theory/deepening/:topic" element={<StudyTopic />} /></Routes>
    </MemoryRouter>;
}

const sourceTechniques = (plans as GradePlan[]).flatMap(plan => plan.weeks
    .filter(week => week.type === "regular_week")
    .flatMap(week => getHokeiMoments(week).map(hokei => ({ hokei, grade: plan.grade }))));
const hokeiExamples = ["uchi uke zuki", "kote nuki"].map(name => {
    const source = sourceTechniques.find(item => item.hokei.hokei_name === name);
    if (!source) throw new Error(`Missing catalogue source technique: ${name}`);
    return source;
});

function HokeiExample() {
    return <div className="hokei-browse-list" role="list">
        {hokeiExamples.map(({ hokei, grade }, index) => <div className="hokei-browse-item" role="listitem" key={hokei.id}>
            <HokeiCard hokei={hokei} gradeName={grade} kamokuLayout showNotes showRating defaultOpen={index === 1} />
        </div>)}
    </div>;
}

export function StudyInteractionComparison() {
    const translator = useContext(TranslatorContext);
    const [storage] = useState(() => ({ session: memoryStorage(), permanent: memoryStorage() }));
    const { hokei, grade } = hokeiExamples[0];
    return <>
        <p className="mb-0">{noTranslate("Dessa exempel gäller utfällbara avsnitt på andra lässidor, Hjälp och Hokei. Öppna dem genom att klicka på rubrikraden. Avsnittets rubrikrad eller hela teknikkortet får en kort gul markering. Klicka sedan i vanlig brödtext: Läsavsnittet och Hjälp förblir öppna, medan Hokei-kortet stängs. Prova också anteckningar och textmarkering. Alla tre börjar stängda.")}</p>
        <div className="component-library-interaction-grid">
            <section className="component-library-interaction-example" aria-labelledby="compare-kihon-label">
                <header>
                    <h3 id="compare-kihon-label" className="app-eyebrow-heading">{noTranslate("1. Utfällbart avsnitt")}</h3>
                    <p className="small text-body-secondary mb-0">{noTranslate("Rubrikraden öppnar och stänger. Klick i brödtexten lämnar avsnittet öppet.")}</p>
                </header>
                <div className="study-topic study-movements">
                    <BrowserStateScope.Provider value="component-library-interaction">
                        <BrowserStateStorage.Provider value={storage}>
                            <StudyDisclosure stateKey="kihon:comparison" headingLevel={2}
                                title={noTranslate("Utfällbart läsavsnitt")} subtitle={noTranslate("Som i övriga Fördjupning")}>
                                <p className="study-paragraph">{translator.translate(kihonIntroduction[0])}</p>
                            </StudyDisclosure>
                        </BrowserStateStorage.Provider>
                    </BrowserStateScope.Provider>
                </div>
            </section>
            <section className="component-library-interaction-example" aria-labelledby="compare-help-label">
                <header>
                    <h3 id="compare-help-label" className="app-eyebrow-heading">{noTranslate("2. Hjälp")}</h3>
                    <p className="small text-body-secondary mb-0">{noTranslate("Rubrikraden öppnar och stänger. Klick i brödtexten lämnar avsnittet öppet.")}</p>
                </header>
                <HelpSection title={translator.translate("Hokei – din teknikträning")}>
                    <p>{translator.translate("Under Träning → Hokei hittar du tekniker från Kamokuhyō. Öppna en teknik för detaljer, egna anteckningar och självskattning.")}</p>
                    <p>{translator.translate("Anteckningar och självskattningar är privata och sparas automatiskt. De synkas mellan dina enheter när du är uppkopplad med samma konto.")}</p>
                </HelpSection>
            </section>
            <section className="component-library-interaction-example" aria-labelledby="compare-hokei-label">
                <header>
                    <h3 id="compare-hokei-label" className="app-eyebrow-heading">{noTranslate("3. Hokei")}</h3>
                    <p className="small text-body-secondary mb-0">{noTranslate("Även klick i brödtexten stänger kortet. Anteckningar och självskattning kan användas utan att kortet stängs.")}</p>
                </header>
                <HokeiCard hokei={hokei} gradeName={grade} kamokuLayout showNotes showRating />
            </section>
        </div>
    </>;
}

export default function StudyContentExamples() {
    return <>
        <p className="mb-0">{noTranslate("Första fliken visar den godkända Kihon-sidan med öppet innehåll och sökning. Samma komponenter används i appen. Hokei-korten finns i nästa flik.")}</p>
        <Tabs id="study-content-examples" defaultActiveKey="dictionary" variant="underline"
            className="component-library-comparison-tabs" mountOnEnter unmountOnExit>
            <Tab eventKey="dictionary" title={noTranslate("Kihon – läsvy")}>
                <KihonExample />
            </Tab>
            <Tab eventKey="hokei" title={noTranslate("Hokei – teknikkort")}>
                <HokeiExample />
            </Tab>
        </Tabs>
    </>;
}
