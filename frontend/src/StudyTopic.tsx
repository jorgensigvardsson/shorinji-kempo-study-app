import { useContext, useEffect, useState, type ReactNode } from "react";
import { Navigate, useParams, useSearchParams } from "react-router-dom";
import { noTranslate, TranslatorContext } from "./i18n";
import type { KihonNode, WordListEntry } from "./data";
import { useBrowserState } from "./browser-state";
import DisclosureChevron from "./components/DisclosureChevron";
import { kihonNodePath, kihonRoots, studyMeanings, studyNodeId, studySectionId, studyWord } from "./study-content";
import { kihonIntroduction, studyMaterial, type StudySection } from "./study-material";
import { deepeningPath, studyTopicFor, type ReadingTopicKey } from "./study-topics";
import "./StudyTopic.css";
import JapaneseReading from "./JapaneseReading";

const isBoolean = (value: unknown): value is boolean => typeof value === "boolean";

function StudyDisclosure({ stateKey, title, subtitle, children, defaultOpen = false, forced = false, id, headingLevel = 3, emphasis }: {
    stateKey: string; title: ReactNode; subtitle?: ReactNode; children: ReactNode;
    defaultOpen?: boolean; forced?: boolean; id?: string; headingLevel?: number | "none";
    emphasis?: "major" | "group" | "minor";
}) {
    const Heading = headingLevel === "none" ? "span" : headingLevel === 2 ? "h2" : headingLevel === 3 ? "h3" : headingLevel === 4 ? "h4" : headingLevel === 5 ? "h5" : "h6";
    const headingClass = headingLevel === "none" ? undefined : headingLevel === 2 ? "app-view-heading" : headingLevel === 3 ? "app-section-heading" : "study-subsection-heading";
    const [storedOpen, setStoredOpen] = useBrowserState(`study-open:${stateKey}`, defaultOpen, isBoolean);
    const [followLink, setFollowLink] = useState(forced);
    const open = followLink || storedOpen;
    return <details id={id} data-level={headingLevel} data-emphasis={emphasis} className={`study-disclosure${headingLevel === 2 ? " study-chapter" : headingLevel === "none" ? " study-introduction" : ""}`} open={open} onToggle={event => {
        if (event.target !== event.currentTarget) return;
        if (event.currentTarget.open === open) return;
        setFollowLink(false);
        setStoredOpen(event.currentTarget.open);
    }}>
        <summary>
            <div><Heading className={headingClass} aria-level={typeof headingLevel === "number" && headingLevel > 6 ? headingLevel : undefined}>
                {emphasis === "minor" && <span className="study-disclosure-dot" aria-hidden="true" />}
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
        <span>{noTranslate(initialCapital ? name.charAt(0).toLocaleUpperCase() + name.slice(1) : name)}</span>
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
    const followsKihon = topic === "movements";
    return <div className={`study-sections${followsKihon ? " study-complementary-sections" : ""}`} key={`${topic}:${target ?? ""}`}>
        {studyMaterial[topic].sections.map((section, index) => <StudyDisclosure
            key={`${section.key}:${target ?? ""}`} stateKey={`${topic}:${section.key}`}
            id={studySectionId(section.key)} title={followsKihon && section.key === "body-tools" && section.termId
                ? <WordName word={studyWord(section.termId)} initialCapital /> : translator.translate(section.title)}
            subtitle={section.subtitle ? translator.translate(section.subtitle) : section.termId ? <WordName word={studyWord(section.termId)} /> : undefined}
            headingLevel={followsKihon ? 2 : 3}
            defaultOpen={topic !== "movements" && index === 0} forced={containsSection(section, target)}>
            <SectionContent section={section} depth={followsKihon ? 3 : 4} expandable={followsKihon} target={target} />
        </StudyDisclosure>)}
    </div>;
}

function KihonName({ node }: { node: KihonNode | { name: string; kanji: string } }) {
    const translator = useContext(TranslatorContext);
    return <>
        <span>{noTranslate(translator.isJapanese ? node.kanji : node.name)}</span>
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

interface KihonTreeProps {
    nodes: KihonNode[];
    depth?: number;
    target: string | null;
    targetPath: KihonNode[];
    group: string | null;
}

function KihonChildren({ nodes, depth = 3, target, targetPath, group }: KihonTreeProps) {
    const translator = useContext(TranslatorContext);
    const followsTarget = (node: KihonNode) => node.id === group || targetPath.some(ancestor => ancestor.id === node.id);
    return <ul className="study-tree">
        {nodes.map(node => {
            const children = node.children ?? [];
            const kamaeFamilies = node.id === "tai gamae [kihon]"
                ? children.filter(child => child.id === "byakuren hachi jin" || child.id === "giwa kyū jin") : [];
            const content = children.length ? <>
                <KihonAnnotations node={node} />
                <KihonChildren nodes={children.filter(child => !kamaeFamilies.includes(child))}
                    depth={depth + 1} target={target} targetPath={targetPath} group={group} />
                {kamaeFamilies.length > 0 && <StudyDisclosure stateKey="kihon:kamae" headingLevel={depth + 1}
                    title={noTranslate("Kamae")} subtitle={translator.translate("Kroppsställningar")}
                    emphasis="group" forced={kamaeFamilies.some(followsTarget)}>
                    <KihonChildren nodes={kamaeFamilies} depth={depth + 2} target={target} targetPath={targetPath} group={group} />
                </StudyDisclosure>}
                {node.footnote && <p className="study-paragraph study-secondary">{translator.translate(node.footnote)}</p>}
            </> : null;
            return <li key={node.id} id={studyNodeId(node.id)} data-tree-level={depth - 2} data-kind={node.kind}
                className={children.length ? "study-branch" : "study-leaf"}>
                {children.length ? depth <= 5 ? <StudyDisclosure stateKey={`kihon:${node.id}`} headingLevel={depth}
                    title={<KihonName node={node} />} subtitle={node.description ? translator.translate(node.description) : undefined}
                    emphasis={depth === 3 ? "major" : depth === 4 ? "group" : "minor"}
                    forced={followsTarget(node)}>
                    {content}
                </StudyDisclosure> : <section className="study-static-group">
                    <h6 className="study-static-heading" aria-level={depth}>
                        <KihonName node={node} />
                    </h6>
                    {node.description && <p className="study-secondary">{translator.translate(node.description)}</p>}
                    {content}
                </section> : <>
                    <div className={`study-word${node.id === target ? " study-target" : ""}`}>
                        <div className="study-term"><KihonName node={node} /></div>
                        <div>{node.description && <p>{translator.translate(node.description)}</p>}<KihonAnnotations node={node} /></div>
                    </div>
                    {node.footnote && <p className="study-paragraph study-secondary">{translator.translate(node.footnote)}</p>}
                </>}
            </li>;
        })}
    </ul>;
}

function KihonStudy() {
    const translator = useContext(TranslatorContext);
    const [params] = useSearchParams();
    const target = params.get("node");
    const targetPath = target ? kihonNodePath(target) : [];
    const group = params.get("group");
    return <section className="study-kihon" aria-label={translator.translate("Kihon – grunderna")}>
        <StudyDisclosure key={`${group ?? ""}:${target ?? ""}`} stateKey="kihon:chapter" id="study-kihon-title"
            title={translator.translate("Kihon")} subtitle={translator.translate("Grunder")} headingLevel={2}
            forced={targetPath.length > 0 || kihonRoots.some(root => root.id === group)}>
            <p className="study-paragraph">{translator.translate(kihonIntroduction[0])}</p>
            <StudyDisclosure stateKey="kihon-introduction" title={translator.translate("Läs mer om Kihon")} headingLevel="none">
                <ul className="study-root-list">{kihonRoots.slice(0, 6).map(root => <li key={root.id}>
                    <KihonName node={root} />{root.description && <> – {translator.translate(root.description)}</>}
                </li>)}</ul>
                {kihonIntroduction.slice(1).map(text => <p className="study-paragraph" key={text}>{translator.translate(text)}</p>)}
            </StudyDisclosure>
            <KihonChildren nodes={kihonRoots} target={target} targetPath={targetPath} group={group} />
        </StudyDisclosure>
    </section>;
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
    return <div className="study-topic">
        <header className="theory-page-header" id={studySectionId(topic.key)}>
            <h1 className="app-page-heading">{translator.translate(topic.title)}</h1>
            <p className="app-intro-copy">{translator.translate(topic.description)}</p>
        </header>
        {topic.key === "movements" && <KihonStudy />}
        <MaterialSections topic={topic.key} target={section} />
        <p className="study-source">{translator.translate("Källa: Yōgoshū (utkast), s. {0}.", { params: [material.pages] })}</p>
    </div>;
}
