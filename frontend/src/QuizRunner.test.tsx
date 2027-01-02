import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { TranslatorContext, TranslatorImplementation } from "./i18n";
import { buildWordListCandidates, type QuizPool } from "./quiz-logic";
import QuizRunner from "./QuizRunner";
import type { WordListEntry } from "./data";
import wordList from "./assets/word-list.json";
import fr from "./assets/translations.fr.json";

it("asks for the romaji of a meaning in the reader's language", () => {
  const candidates = buildWordListCandidates(wordList as WordListEntry[], false)
    .filter(candidate => candidate.questionArgs[0] === "bekännelse");
  expect(candidates).toHaveLength(1);
  const pool: QuizPool = {
    candidates,
    domainOptions: new Map([[candidates[0].domain, [candidates[0].correctAnswer, "yoko hiji ate", "dai kentō uchi"]]]),
  };

  render(<TranslatorContext.Provider value={new TranslatorImplementation({ fr }, "fr")}>
    <QuizRunner title="Quiz" quizPool={pool} />
  </TranslatorContext.Provider>);

  expect(screen.getAllByRole("heading", { level: 2 })[0].textContent).toBe("Quel romaji correspond à «\u00a0confession\u00a0»\u00a0?");
});
