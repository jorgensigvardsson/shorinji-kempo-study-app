import { render, screen, waitFor, within } from "@testing-library/react";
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

const translations = { en, ja, tr };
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
        await user.click(screen.getByRole("button", { name: /Teknikgrupper/ }));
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
    it("starts with three independently collapsed chapters and visible subtitles", () => {
        const { container } = mount("/theory/deepening/movements");
        const chapters = [...container.querySelectorAll<HTMLDetailsElement>(".study-chapter")];
        expect(chapters).toHaveLength(3);
        expect(chapters.map(chapter => chapter.querySelector("summary h2")?.textContent)).toEqual([
            "Kihon", "Kōbō yōki攻防用器", "Vanliga kihontekniker",
        ]);
        expect(chapters.every(chapter => !chapter.open)).toBe(true);
        expect(chapters[0].querySelector("summary .study-secondary")?.textContent).toBe("Grunder");
        expect(chapters[1].querySelector("summary")?.textContent).toContain("Verktyg (delar på kroppen) som används vid attack och försvar");
        expect(chapters[2].querySelector("summary")?.textContent).toContain("(som listas i Kamokuhyō men inte finns med under rubriken Kihon)");
        expect(screen.queryByRole("combobox")).toBeNull();
        expect(screen.getByText("Källa: Yōgoshū (utkast), s. 14, 16–27.")).toBeTruthy();
    });

    it("keeps Kamae families together and Fujinhō in its own expandable branch", () => {
        mount("/theory/deepening/movements?node=gassh%C5%8D+gamae");
        const kamae = screen.getByRole("heading", { name: "Kamae" }).closest("details")!;
        expect(kamae.open).toBe(true);
        expect(within(kamae).getByRole("heading", { level: 5, name: /byakuren hachi jin/ })).toBeTruthy();
        expect(within(kamae).getByRole("heading", { level: 5, name: /giwa kyū jin/ })).toBeTruthy();
        expect(within(kamae).queryByText("fujinhō")).toBeNull();
        const positions = document.getElementById(studyNodeId("fujinhō"))!;
        expect(positions.querySelectorAll(".study-leaf")).toHaveLength(3);
        expect(positions.querySelector("details")?.open).toBe(false);
    });

    it.each(kihonRoots)("keeps every source technique under $name", root => {
        const { container } = mount(`/theory/deepening/movements?${new URLSearchParams({ group: root.id })}`);
        const displayed = new Map([...container.querySelectorAll('[id^="study-node-"]')].map(element => [element.id, element]));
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

    it("opens every ancestor of a deep-linked technique and lets the reader close it", async () => {
        const user = userEvent.setup();
        const target = "jōdan choku zuki";
        mount(`/theory/deepening/movements?${new URLSearchParams({ node: target })}`);
        const leaf = document.getElementById(studyNodeId(target))!;
        let parent = leaf.closest("details");
        let count = 0;
        while (parent) {
            expect(parent.open).toBe(true);
            count++;
            parent = parent.parentElement?.closest("details") ?? null;
        }
        // Three Kihon disclosures plus the top-level Kihon chapter.
        expect(count).toBe(4);
        for (const id of ["tsuki waza", "chokusen [tsuki waza]", "choku zuki"]) {
            const group = document.getElementById(studyNodeId(id))!;
            expect(group.querySelector(":scope > details")).toBeNull();
            expect(group.querySelector(":scope > section > h6")).toBeTruthy();
        }
        const nearest = leaf.closest("details")!;
        await user.click(nearest.querySelector("summary")!);
        await waitFor(() => expect(nearest.open).toBe(false));
        expect(nearest.parentElement?.closest("details")?.open).toBe(true);
    });

    it("reveals the common straight punch after three Kihon choices and keeps every other root usable", async () => {
        const user = userEvent.setup();
        const { container } = mount("/theory/deepening/movements");
        await user.click(document.querySelector("#study-kihon-title > summary")!);
        for (const id of ["kōgi", "te no waza", "tsuki te"]) {
            await user.click(document.getElementById(studyNodeId(id))!.querySelector(":scope > details > summary")!);
        }
        const leaf = document.getElementById(studyNodeId("jōdan choku zuki"))!;
        expect(within(leaf).getByText("jōdan choku zuki")).toBeTruthy();
        for (const row of container.querySelectorAll(".study-leaf")) {
            let count = 0;
            let ancestor = row.closest("details");
            while (ancestor) {
                count++;
                ancestor = ancestor.parentElement?.closest("details") ?? null;
            }
            expect(count).toBeLessThanOrEqual(4);
        }
        const changed = [...container.querySelectorAll(".study-static-group")];
        expect(changed).toHaveLength(15);
        for (const root of kihonRoots.filter(root => root.id !== "kōgi")) {
            const group = document.getElementById(studyNodeId(root.id))!;
            expect(group.querySelector(":scope > details")).toBeTruthy();
            expect(group.querySelector(".study-static-group")).toBeNull();
        }
    });

    it("gives Fujinhō and Kamae the same level styling", () => {
        mount("/theory/deepening/movements?group=tai+gamae+%5Bkihon%5D");
        const fujinho = document.getElementById(studyNodeId("fujinhō"))!.querySelector("details")!;
        const kamae = screen.getByRole("heading", { name: "Kamae" }).closest("details")!;
        expect(fujinho.dataset.emphasis).toBe("group");
        expect(kamae.dataset.emphasis).toBe(fujinho.dataset.emphasis);
    });

    it("keeps several branches open independently and remembers them on returning", async () => {
        const user = userEvent.setup();
        const first = mount("/theory/deepening/movements");
        const chapter = document.getElementById("study-kihon-title") as HTMLDetailsElement;
        const tai = document.getElementById(studyNodeId("tai gamae [kihon]"))!.querySelector("details")!;
        const bogi = document.getElementById(studyNodeId("bōgi"))!.querySelector("details")!;
        await user.click(chapter.querySelector("summary")!);
        await user.click(tai.querySelector("summary")!);
        await user.click(bogi.querySelector("summary")!);
        await waitFor(() => expect([chapter.open, tai.open, bogi.open]).toEqual([true, true, true]));
        await user.click(tai.querySelector("summary")!);
        await waitFor(() => expect([chapter.open, tai.open, bogi.open]).toEqual([true, false, true]));
        first.unmount();
        mount("/theory/deepening/movements");
        expect((document.getElementById("study-kihon-title") as HTMLDetailsElement).open).toBe(true);
        expect(document.getElementById(studyNodeId("bōgi"))!.querySelector("details")?.open).toBe(true);
        expect(document.getElementById(studyNodeId("tai gamae [kihon]"))!.querySelector("details")?.open).toBe(false);
    });

    it("keeps old group links usable while leaving other groups available", () => {
        mount("/theory/deepening/movements?group=b%C5%8Dgi");
        expect((document.getElementById("study-kihon-title") as HTMLDetailsElement).open).toBe(true);
        for (const root of kihonRoots) {
            const details = document.getElementById(studyNodeId(root.id))!.querySelector("details")!;
            expect(details.open).toBe(root.id === "bōgi");
        }
    });

    it("opens nested body-tool headings from old links without opening unrelated branches", () => {
        mount("/theory/deepening/movements?section=fist");
        for (const key of ["body-tools", "hands", "fist"]) {
            expect((document.getElementById(`study-section-${key}`) as HTMLDetailsElement).open).toBe(true);
        }
        expect((document.getElementById("study-section-legs") as HTMLDetailsElement).open).toBe(false);
        expect(screen.getByRole("heading", { name: "Knuten näve" })).toBeTruthy();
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
