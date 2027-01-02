import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Deepening from "./Deepening";
import StudyTopic from "./StudyTopic";
import { TheoryToolPage } from "./components/ToolPage";
import { TranslatorContext, TranslatorImplementation } from "./i18n";
import { studyTopics } from "./study-topics";
import { flattenStudySections, kihonIntroduction, studyMaterial } from "./study-material";
import { fixedOrganizationWordIds, kihonNodePath, kihonRoots, searchStudyContent, studyNodeId, studyWord } from "./study-content";
import type { KihonNode } from "./data";
import en from "./assets/translations.en.json";
import ja from "./assets/translations.ja.json";
import tr from "./assets/translations.tr.json";
import es from "./assets/translations.es.json";
import fr from "./assets/translations.fr.json";
import fi from "./assets/translations.fi.json";

const translations = { en, ja, tr, es, fr, fi };
const translator = new TranslatorImplementation(translations, "sv");
const flattenKihon = (nodes: KihonNode[]): KihonNode[] => nodes.flatMap(node => [node, ...flattenKihon(node.children ?? [])]);
function Probe() { const location = useLocation(); return <output data-testid="url">{location.pathname}{location.search}</output>; }
function mount(path: string) {
    return render(<MemoryRouter initialEntries={[path]}><Probe /><Routes>
        <Route path="/theory/deepening" element={<Deepening />} />
        <Route path="/theory/deepening/:topic" element={<StudyTopic />} />
        <Route path="/theory/groups" element={<div>Existing groups</div>} />
    </Routes></MemoryRouter>);
}
beforeEach(() => {
    sessionStorage.clear();
    vi.spyOn(Element.prototype, "scrollIntoView").mockImplementation(() => {});
});

describe("Further study navigation", () => {
    it("presents six distinct subjects and keeps the existing Technique groups URL", async () => {
        const user = userEvent.setup();
        mount("/theory/deepening");
        expect(screen.getAllByRole("button")).toHaveLength(6);
        for (const topic of studyTopics) expect(screen.getByRole("button", { name: new RegExp(topic.title) })).toBeTruthy();
        await user.click(screen.getByRole("button", { name: /Kenkei/ }));
        expect(screen.getByTestId("url").textContent).toBe("/theory/groups");
        expect(screen.getByText("Existing groups")).toBeTruthy();
    });

    it("opens an actual subject, and gives fresh deep links a parent in Further study", async () => {
        window.history.replaceState({ idx: 0 }, "");
        const user = userEvent.setup();
        render(<MemoryRouter initialEntries={["/theory/deepening/ranks"]}><Probe />
            <TheoryToolPage parent="/theory/deepening" parentLabel="Fördjupning"><div>Ranks</div></TheoryToolPage>
        </MemoryRouter>);
        expect(screen.getByRole("link", { name: "Fördjupning" }).getAttribute("href")).toBe("/theory/deepening");
        await user.click(screen.getByRole("button", { name: "Tillbaka" }));
        expect(screen.getByTestId("url").textContent).toBe("/theory/deepening");
        window.history.replaceState(null, "");
    });

    it("redirects an unknown subject to the overview", async () => {
        mount("/theory/deepening/unknown");
        expect(await screen.findByRole("heading", { name: "Fördjupning", level: 1 })).toBeTruthy();
    });
});

describe("Kihon source presentation", () => {
    it("shows all three chapters and every technique without disclosures", () => {
        const { container } = mount("/theory/deepening/movements");
        expect(container.querySelectorAll("details")).toHaveLength(0);
        expect(screen.getByRole("heading", { level: 2, name: "Kihon" })).toBeTruthy();
        expect(screen.getByRole("heading", { level: 2, name: /Kōbō yōki/ })).toBeTruthy();
        expect(screen.getByRole("heading", { level: 2, name: "Vanliga kihontekniker" })).toBeTruthy();
        expect(container.querySelectorAll('[id^="study-node-"]:not([id$="-heading"])')).toHaveLength(flattenKihon(kihonRoots).length);
        expect(container.querySelectorAll(".vocabulary-entry").length).toBeGreaterThan(218);
        expect(screen.getByRole("searchbox", { name: "Sök i Kihon" })).toBeTruthy();
        expect(screen.getByText("Källa: Yōgoshū (utkast), s. 14, 16–27.")).toBeTruthy();
    });

    it("keeps Kamae families together and Fujinhō separate without hiding either", () => {
        mount("/theory/deepening/movements");
        const kamae = screen.getByRole("heading", { name: "Kamae" }).closest("section")!;
        expect(within(kamae).getByRole("heading", { name: /byakuren hachi jin/ })).toBeTruthy();
        expect(within(kamae).getByRole("heading", { name: /giwa kyū jin/ })).toBeTruthy();
        expect(within(kamae).queryByText("fujinhō")).toBeNull();
        expect(document.getElementById(studyNodeId("fujinhō"))?.querySelectorAll(".vocabulary-entry")).toHaveLength(3);
    });

    it.each(kihonRoots)("keeps every source technique under $name", root => {
        const { container } = mount(`/theory/deepening/movements?${new URLSearchParams({ group: root.id })}`);
        const displayed = new Map([...container.querySelectorAll('[id^="study-node-"]:not([id$="-heading"])')].map(element => [element.id, element]));
        for (const leaf of flattenKihon([root]).filter(node => node.kind === "technique")) {
            const row = displayed.get(studyNodeId(leaf.id));
            expect(row, leaf.id).toBeTruthy();
            expect(row?.textContent).toContain(leaf.name);
            expect(row?.textContent).toContain(leaf.description);
        }
    });

    it.each(kihonRoots)("preserves aliases, notes and footnotes in $name", root => {
        const { container } = mount(`/theory/deepening/movements?${new URLSearchParams({ group: root.id })}`);
        for (const node of flattenKihon([root])) {
            if (node.note) expect(container.textContent).toContain(node.note);
            if (node.footnote) expect(container.textContent).toContain(node.footnote);
            if (node.alsoKnownAs) expect(container.textContent).toContain(node.alsoKnownAs.name);
        }
    });

    it("keeps old technique and group links visible without opening controls", () => {
        const target = "jōdan choku zuki";
        const { container } = mount(`/theory/deepening/movements?${new URLSearchParams({ node: target })}`);
        const row = document.getElementById(studyNodeId(target))!;
        expect(row.classList.contains("study-target")).toBe(true);
        expect(row.closest("details")).toBeNull();
        expect(container.querySelectorAll('[id^="study-node-"]:not([id$="-heading"])')).toHaveLength(flattenKihon(kihonRoots).length);
    });

    it("filters accents and ancestor context, clears results, and retains source records", async () => {
        const user = userEvent.setup();
        const before = JSON.stringify(kihonRoots);
        const { container } = mount("/theory/deepening/movements");
        const search = screen.getByRole("searchbox", { name: "Sök i Kihon" });
        fireEvent.change(search, { target: { value: "byakuren gassho" } });
        expect(document.getElementById(studyNodeId("gasshō gamae"))?.textContent).toContain("gasshō gamae");
        expect(document.getElementById(studyNodeId("byakuren hachi jin"))).toBeTruthy();
        expect(container.querySelectorAll(".vocabulary-entry")).toHaveLength(1);
        expect(document.getElementById(studyNodeId("mae ukemi"))).toBeNull();
        fireEvent.change(search, { target: { value: "furiko zuki" } });
        expect(document.querySelector('[data-word-id="319"]')).toBeTruthy();
        fireEvent.change(search, { target: { value: "zzzz-no-match" } });
        expect(container.querySelectorAll(".vocabulary-entry")).toHaveLength(0);
        expect(screen.getByText(/^Inga träffar/)).toBeTruthy();
        await user.click(screen.getByRole("button", { name: "Rensa" }));
        expect(container.querySelectorAll('[id^="study-node-"]:not([id$="-heading"])')).toHaveLength(flattenKihon(kihonRoots).length);
        expect(JSON.stringify(kihonRoots)).toBe(before);
    });

    it("keeps nested body-tool links and every complementary chapter visible", () => {
        mount("/theory/deepening/movements?section=fist");
        for (const key of ["body-tools", "hands", "fist", "legs", "common-movements"]) {
            expect(document.getElementById(`study-section-${key}`)).toBeTruthy();
        }
        expect(screen.getByRole("heading", { name: "Knuten näve" })).toBeTruthy();
        expect(document.querySelector('[data-word-id="459"]')).toBeTruthy();
    });

    it("shows source kanji for Japanese readers without translating canonical names", () => {
        render(<TranslatorContext.Provider value={new TranslatorImplementation(translations, "ja")}>
            <MemoryRouter initialEntries={["/theory/deepening/movements?node=seitai+gamae"]}><Routes>
                <Route path="/theory/deepening/:topic" element={<StudyTopic />} />
            </Routes></MemoryRouter>
        </TranslatorContext.Provider>);
        expect(screen.getByText("布陣法")).toBeTruthy();
        expect(screen.getByText("正体構え")).toBeTruthy();
        expect(screen.queryByText("fujinhō")).toBeNull();
    });
});

describe("Study material and search", () => {
    it("uses existing word identities, unique section anchors, and complete translations", () => {
        const keys = [...studyTopics.flatMap(topic => [topic.title, topic.description]), ...kihonIntroduction, "japanska förbundet",
            "Kihon – grunderna", "Grunder", "Läs mer om Kihon", "Fler uppslagsavsnitt", "Välj område inom Kihon"];
        const referenced = new Set<number>();
        for (const material of Object.values(studyMaterial)) {
            const sections = flattenStudySections(material.sections);
            expect(new Set(sections.map(section => section.key)).size).toBe(sections.length);
            for (const section of sections) {
                keys.push(section.title, ...(section.subtitle ? [section.subtitle] : []), ...(section.paragraphs ?? []));
                const references = [...(section.termId ? [section.termId] : []), ...(section.wordIds ?? [])];
                for (const id of references) {
                    referenced.add(id);
                    const word = studyWord(id);
                    if (!fixedOrganizationWordIds.has(id)) keys.push(...(word.meanings ?? []));
                }
            }
        }
        // The 396 terms in the original Yōgoshū dictionary import all have a
        // home in the reading subjects; adding headings must not hide one.
        expect(Array.from({ length: 396 }, (_, index) => index + 1).filter(id => !referenced.has(id))).toEqual([]);
        for (const language of Object.values(translations)) {
            const translated = new Set(Object.keys(language).map(key => key.toLowerCase()));
            for (const key of keys) expect(translated.has(key.toLowerCase()), key).toBe(true);
        }
    });

    it.each(["language", "ranks", "etiquette", "philosophy"])("fills %s from existing source entries", topic => {
        const { container } = mount(`/theory/deepening/${topic}`);
        expect(container.querySelectorAll("[data-word-id]").length).toBeGreaterThan(20);
        expect(screen.getByText(/Källa: Yōgoshū/)).toBeTruthy();
    });

    it("makes commands, monk ranks and nested Kihon branches directly findable", () => {
        const ranks = searchStudyContent("shōdōshi", translator);
        expect(ranks.get("/theory/deepening/ranks")?.path).toContain("section=sokai");
        const movements = searchStudyContent("byakuren gassho", translator);
        expect(movements.get("/theory/deepening/movements")?.path).toContain("node=gassh%C5%8D+gamae");
        expect(searchStudyContent("kamae gassho", translator).get("/theory/deepening/movements")?.path).toContain("node=gassh%C5%8D+gamae");
        expect(kihonNodePath("gasshō gamae").map(node => node.id)).toEqual(["tai gamae [kihon]", "byakuren hachi jin", "gasshō gamae"]);
        expect(searchStudyContent("hajime", translator).get("/theory/deepening/language")?.path).toContain("section=commands");
        expect(searchStudyContent("gassho taishin", translator).has("/theory/deepening/movements")).toBe(false);
    });

    it("opens the matching source section from a search link", () => {
        mount("/theory/deepening/ranks?section=sokai");
        const heading = screen.getByRole("heading", { name: "Munkgrader" });
        const section = heading.closest("details")!;
        expect(section.open).toBe(true);
        expect(within(section).getByText("shōdōshi")).toBeTruthy();
    });

    it("finds the complementary chapters on their restored page", () => {
        expect(searchStudyContent("furiko zuki", translator).get("/theory/deepening/movements")?.path).toContain("section=common-movements");
        expect(searchStudyContent("kōbō yōki", translator).get("/theory/deepening/movements")?.path).toContain("section=body-tools");
    });

    it.each([
        { section: "common-movements", title: /Vanliga kihontekniker/, topic: "common-movements", wordId: 319 },
        { section: "body-tools", title: /Kōbō yōki/, topic: "body-tools", wordId: 844 },
        { section: "fist", title: /Kōbō yōki/, topic: "body-tools", wordId: 459 },
    ])("redirects the temporary page link for $section to the restored section", async ({ section, title, topic, wordId }) => {
        mount(`/theory/deepening/${topic}?section=${section}`);
        expect(await screen.findByRole("heading", { level: 1, name: "Kihon" })).toBeTruthy();
        expect(screen.getByRole("heading", { name: title })).toBeTruthy();
        expect(screen.getByTestId("url").textContent).toContain(`/theory/deepening/movements?section=${section}`);
        expect(document.querySelector(`[data-word-id="${wordId}"]`)).toBeTruthy();
    });
});
