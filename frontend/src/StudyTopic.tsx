import { useContext, useEffect, useState, type ReactNode } from "react";
import { Navigate, useParams, useSearchParams } from "react-router-dom";
import { Button, Form } from "react-bootstrap";
import { noTranslate, TranslatorContext } from "./i18n";
import type { KihonNode, WordListEntry } from "./data";
import { useBrowserState } from "./browser-state";
import DisclosureChevron from "./components/DisclosureChevron";
import { showDisclosureFeedback } from "./components/disclosure-feedback";
import { filterKihonTree, filterStudySections, kihonRoots, studyMeanings, studyNodeId, studySectionId, studyWord } from "./study-content";
import { kihonIntroduction, studyMaterial, type StudySection } from "./study-material";
import { deepeningPath, studyTopicFor, type ReadingTopicKey } from "./study-topics";
import "./StudyTopic.css";
import JapaneseReading from "./JapaneseReading";
import VocabularyTable from "./components/VocabularyTable";
import "./KihonReadingList.css";

const isBoolean = (value: unknown): value is boolean => typeof value === "boolean";

export function StudyDisclosure({ stateKey, title, subtitle, children, defaultOpen = false, forced = false, id, headingLevel = 3, emphasis }: {
    stateKey: string; title: ReactNode; subtitle?: ReactNode; children: ReactNode;
    defaultOpen?: boolean; forced?: boolean; id?: string; headingLevel?: number | "none";
    emphasis?: "major" | "group" | "minor";
}) {
    const Heading = headingLevel === "none" ? "span" : headingLevel === 2 ? "h2" : headingLevel === 3 ? "h3" : headingLevel === 4 ? "h4" : headingLevel === 5 ? "h5" : "h6";
    const headingClass = headingLevel === "none" ? undefined : headingLevel === 2 || headingLevel === 3 ? "app-section-heading" : "study-subsection-heading";
    const [storedOpen, setStoredOpen] = useBrowserState(`study-open:${stateKey}`, defaultOpen, isBoolean);
    const [followLink, setFollowLink] = useState(forced);
    const open = followLink || storedOpen;
    return <details id={id} data-level={headingLevel} data-emphasis={emphasis} className={`study-disclosure${headingLevel === 2 ? " study-chapter" : headingLevel === "none" ? " study-introduction" : ""}`} open={open} onToggle={event => {
        if (event.target !== event.currentTarget) return;
        if (event.currentTarget.open === open) return;
        setFollowLink(false);
        setStoredOpen(event.currentTarget.open);
    }}>
        <summary onClick={event => {
            if (!event.defaultPrevented) showDisclosureFeedback(event.currentTarget);
        }}>
            <div><Heading className={headingClass} aria-level={typeof headingLevel === "number" && headingLevel > 6 ? headingLevel : undefined}>
                <span className="study-disclosure-title">{title}</span>
            </Heading>{subtitle && <div className="study-secondary">{subtitle}</div>}</div>
            <DisclosureChevron expanded={open} />
        </summary>
        <div className="study-disclosure-content">{children}</div>
    </details>;
}

function WordName({ word, initialCapital = false }: { word: WordListEntry; initialCapital?: boolean }) {
    const translator = useContext(TranslatorContext);
    const name = translator.isJapanese && word.kanji ? word.kanji : word.romaji ?? word.kanji ?? "";
    return <>
        <span className="study-term-name">{noTranslate(initialCapital ? name.charAt(0).toLocaleUpperCase() + name.slice(1) : name)}</span>
        {!translator.isJapanese && word.kanji && <span className="study-term-kanji">{noTranslate(word.kanji)}</span>}
    </>;
}

function StudyWords({ ids }: { ids: number[] }) {
    const translator = useContext(TranslatorContext);
    return <dl className="study-words">
        {ids.map(id => {
            const word = studyWord(id);
            return <div className="study-word" key={id} data-word-id={id}>
                <dt><WordName word={word} /></dt>
                <dd>{studyMeanings(word, translator).map(meaning => <p key={meaning}>{meaning}</p>)}</dd>
            </div>;
        })}
    </dl>;
}

function SectionContent({ section, depth = 4, expandable = false, target = null }: {
    section: StudySection; depth?: number; expandable?: boolean; target?: string | null;
}) {
    const translator = useContext(TranslatorContext);
    const Heading = depth === 3 ? "h3" : depth === 4 ? "h4" : depth === 5 ? "h5" : "h6";
    return <>
        {section.key === "kana" && <JapaneseReading />}
        {section.paragraphs?.map(text => <p className="study-paragraph" key={text}>{translator.translate(text)}</p>)}
        {section.wordIds && <StudyWords ids={section.wordIds} />}
        {section.children?.map(child => expandable ? <StudyDisclosure
            key={child.key} stateKey={`movements:${child.key}`} id={studySectionId(child.key)}
            title={translator.translate(child.title)} headingLevel={depth} forced={containsSection(child, target)}
            subtitle={child.termId ? <WordName word={studyWord(child.termId)} /> : undefined}>
            <SectionContent section={child} depth={depth + 1} expandable target={target} />
        </StudyDisclosure> : <section className="study-subsection" id={studySectionId(child.key)} key={child.key}>
            <Heading className="study-subsection-heading">{translator.translate(child.title)}</Heading>
            {child.termId && <p className="study-secondary"><WordName word={studyWord(child.termId)} /></p>}
            <SectionContent section={child} depth={depth + 1} />
        </section>)}
    </>;
}

function containsSection(section: StudySection, key: string | null): boolean {
    return section.key === key || !!section.children?.some(child => containsSection(child, key));
}

function MaterialSections({ topic, target }: { topic: ReadingTopicKey; target: string | null }) {
    const translator = useContext(TranslatorContext);
    return <div className="study-sections" key={`${topic}:${target ?? ""}`}>
        {studyMaterial[topic].sections.map((section, index) => <StudyDisclosure
            key={`${section.key}:${target ?? ""}`} stateKey={`${topic}:${section.key}`}
            id={studySectionId(section.key)} title={translator.translate(section.title)}
            subtitle={section.subtitle ? translator.translate(section.subtitle) : section.termId ? <WordName word={studyWord(section.termId)} /> : undefined}
            defaultOpen={index === 0} forced={containsSection(section, target)}>
            <SectionContent section={section} target={target} />
        </StudyDisclosure>)}
    </div>;
}

function KihonName({ node }: { node: KihonNode | { name: string; kanji: string } }) {
    const translator = useContext(TranslatorContext);
    return <>
        <span className="study-term-name">{noTranslate(translator.isJapanese ? node.kanji : node.name)}</span>
        {!translator.isJapanese && <span className="study-term-kanji">{noTranslate(node.kanji)}</span>}
    </>;
}

function KihonAnnotations({ node }: { node: KihonNode }) {
    const translator = useContext(TranslatorContext);
    return <>
        {node.note && <p className="study-paragraph study-secondary">{translator.translate(node.note)}</p>}
        {node.alsoKnownAs && <p className="study-alias">{translator.translate("Även kallad")} <KihonName node={node.alsoKnownAs} /></p>}
    </>;
}

type KihonReadingBlock = { kind: "group"; node: KihonNode } | { kind: "techniques"; nodes: KihonNode[] };

// A static reading variant. The canonical source nodes and their order are reused;
// consecutive techniques share the vocabulary component's romaji-first list.
export function KihonReadingList({ nodes, depth = 0, tableLabel, target }: {
    nodes: KihonNode[]; depth?: number; tableLabel?: string; target?: string | null;
}) {
    const translator = useContext(TranslatorContext);
    const blocks: KihonReadingBlock[] = [];
    for (const node of nodes) {
        if (node.children?.length) blocks.push({ kind: "group", node });
        else {
            const previous = blocks[blocks.length - 1];
            if (previous?.kind === "techniques") previous.nodes.push(node);
            else blocks.push({ kind: "techniques", nodes: [node] });
        }
    }
    const Heading = depth === 0 ? "h3" : depth === 1 ? "h4" : depth === 2 ? "h5" : "h6";
    return <div className="kihon-reading-list">
        {blocks.map(block => {
            if (block.kind === "techniques") return <VocabularyTable key={block.nodes[0].id} label={tableLabel} layout="terms"
                rows={block.nodes.map(node => ({
                    id: node.id,
                    anchorId: studyNodeId(node.id),
                    className: node.id === target ? "study-target" : undefined,
                    kanji: noTranslate(node.kanji),
                    romaji: noTranslate(node.name),
                    meanings: <div className="kihon-reading-meaning">
                        {node.description && <p>{translator.translate(node.description)}</p>}
                        <KihonAnnotations node={node} />
                        {node.footnote && <p className="study-secondary">{translator.translate(node.footnote)}</p>}
                    </div>,
                }))} />;
            const node = block.node;
            const kamaeFamilies = node.id === "tai gamae [kihon]"
                ? (node.children ?? []).filter(child => ["byakuren hachi jin", "giwa kyū jin"].includes(child.id)) : [];
            return <section className="kihon-reading-group" data-depth={depth} key={node.id}
                id={studyNodeId(node.id)} aria-labelledby={`${studyNodeId(node.id)}-heading`}>
                <header>
                    <Heading id={`${studyNodeId(node.id)}-heading`} className="app-section-heading" aria-level={depth + 3}>
                        <KihonName node={node} />
                    </Heading>
                    {node.description && <p className="kihon-reading-description">{translator.translate(node.description)}</p>}
                    <KihonAnnotations node={node} />
                </header>
                <KihonReadingList nodes={node.children!.filter(child => !kamaeFamilies.includes(child))} depth={depth + 1}
                    tableLabel={noTranslate(translator.isJapanese ? node.kanji : node.name)} target={target} />
                {kamaeFamilies.length > 0 && <section className="kihon-reading-group" data-depth={depth + 1}>
                    <header>
                        <h4 className="app-section-heading"><span className="study-term-name">{noTranslate("Kamae")}</span></h4>
                        <p className="kihon-reading-description">{translator.translate("Kroppsställningar")}</p>
                    </header>
                    <KihonReadingList nodes={kamaeFamilies} depth={depth + 2} target={target} />
                </section>}
                {node.footnote && <p className="study-paragraph study-secondary">{translator.translate(node.footnote)}</p>}
            </section>;
        })}
    </div>;
}

function countKihonTechniques(nodes: KihonNode[]): number {
    return nodes.reduce((count, node) => count + (node.children?.length
        ? countKihonTechniques(node.children) : node.kind === "technique" ? 1 : 0), 0);
}

function countStudyWords(sections: StudySection[]): number {
    return sections.reduce((count, section) => count + (section.wordIds?.length ?? 0)
        + countStudyWords(section.children ?? []), 0);
}

function ReadingStudySections({ sections, depth = 0 }: { sections: StudySection[]; depth?: number }) {
    const translator = useContext(TranslatorContext);
    const Heading = depth === 0 ? "h2" : depth === 1 ? "h3" : depth === 2 ? "h4" : depth === 3 ? "h5" : "h6";
    return <div className="kihon-reading-list">
        {sections.map(section => <section key={section.key} id={studySectionId(section.key)}
            className="kihon-reading-group" data-depth={depth}>
            <header>
                <Heading className="app-section-heading" aria-level={depth + 2}>
                    {section.key === "body-tools" && section.termId
                        ? <WordName word={studyWord(section.termId)} initialCapital />
                        : <span className="study-term-name">{translator.translate(section.title)}</span>}
                </Heading>
                {section.subtitle && <p className="kihon-reading-description">{translator.translate(section.subtitle)}</p>}
                {section.termId && section.key !== "body-tools" && <p className="kihon-reading-description"><WordName word={studyWord(section.termId)} /></p>}
            </header>
            {section.paragraphs?.map(text => <p className="study-paragraph" key={text}>{translator.translate(text)}</p>)}
            {section.wordIds && section.wordIds.length > 0 && <VocabularyTable layout="terms"
                label={translator.translate(section.title)} rows={section.wordIds.map(id => {
                    const word = studyWord(id);
                    return { id, wordId: id, romaji: noTranslate(word.romaji ?? ""), kanji: noTranslate(word.kanji ?? ""),
                        meanings: <div className="kihon-reading-meaning">{studyMeanings(word, translator).map(meaning => <p key={meaning}>{meaning}</p>)}</div> };
                })} />}
            {section.children && <ReadingStudySections sections={section.children} depth={depth + 1} />}
        </section>)}
    </div>;
}

export function KihonReadingContent({ target }: { target?: string | null }) {
    const translator = useContext(TranslatorContext);
    const [query, setQuery] = useState("");
    const searching = query.trim().length > 0;
    const allSections = studyMaterial.movements.sections;
    const nodes = filterKihonTree(query, translator);
    const sections = filterStudySections(query, translator, allSections);
    const count = countKihonTechniques(nodes) + countStudyWords(sections);
    const total = countKihonTechniques(kihonRoots) + countStudyWords(allSections);
    return <>
        <Form.Group controlId="kihon-search" className="mb-2">
            <Form.Label>{translator.translate("Sök i Kihon")}</Form.Label>
            <div className="d-flex gap-2">
                <Form.Control type="search" value={query} onChange={event => setQuery(event.target.value)}
                    placeholder={translator.translate("Romaji, kanji eller förklaring")}
                    aria-describedby="kihon-search-help" autoComplete="off" />
                <Button variant="outline-secondary" disabled={!query} onClick={() => setQuery("")}>
                    {translator.translate("Rensa")}
                </Button>
            </div>
            <Form.Text id="kihon-search-help">{translator.translate("Grupprubrikerna finns kvar vid träffarna. Sök på en grupp för att visa hela gruppen.")}</Form.Text>
        </Form.Group>
        <p role="status" className="small text-body-secondary">{translator.translate("Visar {0} av {1} poster.", { params: [String(count), String(total)] })}</p>
        {nodes.length > 0 && <section className="kihon-reading-chapter" id="study-kihon-title" aria-label={translator.translate("Kihon – grunderna")}>
            <h2 className="app-section-heading">{translator.translate("Kihon")}</h2>
            <p className="kihon-reading-description">{translator.translate("Grunder")}</p>
            {!searching && kihonIntroduction.map(text => <p className="study-paragraph" key={text}>{translator.translate(text)}</p>)}
            <KihonReadingList nodes={nodes} target={target} />
        </section>}
        <ReadingStudySections sections={sections} />
        {nodes.length === 0 && sections.length === 0 && <p>{translator.translate("Inga träffar. Prova ett annat sökord eller välj Rensa för att visa allt.")}</p>}
    </>;
}

export default function StudyTopic() {
    const { topic: key } = useParams();
    const topic = studyTopicFor(key);
    const translator = useContext(TranslatorContext);
    const [params] = useSearchParams();
    const target = params.get("node");
    const section = params.get("section");
    const group = params.get("group");
    useEffect(() => {
        if (!target && !section && !group) return;
        const frame = requestAnimationFrame(() => {
            const id = target ? studyNodeId(target) : section ? studySectionId(section) : studyNodeId(group!);
            document.getElementById(id)?.scrollIntoView({ block: "start", behavior: "instant" });
        });
        return () => cancelAnimationFrame(frame);
    }, [key, target, section, group]);
    if (key === "common-movements" || key === "body-tools") {
        const next = new URLSearchParams(params);
        next.set("section", section ?? key);
        return <Navigate to={`${deepeningPath}/movements?${next}`} replace />;
    }
    if (!topic || topic.key === "groups") return <Navigate to={deepeningPath} replace />;
    const material = studyMaterial[topic.key];
    return <div className={`study-topic${topic.key === "movements" ? " study-movements" : ""}`}>
        <header className="theory-page-header" id={studySectionId(topic.key)}>
            <h1 className="app-page-heading">{translator.translate(topic.title)}</h1>
            <p className="app-intro-copy">{translator.translate(topic.description)}</p>
        </header>
        {topic.key === "movements"
            ? <KihonReadingContent key={`${target ?? ""}:${section ?? ""}:${group ?? ""}`} target={target} />
            : <MaterialSections topic={topic.key} target={section} />}
        <p className="study-source">{translator.translate("Källa: Yōgoshū (utkast), s. {0}.", { params: [material.pages] })}</p>
    </div>;
}
