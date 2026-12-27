import { useContext, type ReactNode } from "react";
import { TranslatorContext } from "../i18n";
import "../WordList.css";
import "./VocabularyTable.css";

export interface VocabularyRow {
    id: string | number;
    anchorId?: string;
    className?: string;
    wordId?: number;
    kanji?: string;
    romaji?: string;
    meanings: ReactNode;
}

// Shared source rows support the existing dictionary table and an opt-in
// romaji-first reading list. The dictionary keeps its current default layout.
export default function VocabularyTable({ rows, label, layout = "table" }: {
    rows: VocabularyRow[]; label?: string; layout?: "table" | "terms";
}) {
    const translator = useContext(TranslatorContext);
    if (layout === "terms") return <dl className="vocabulary-entries" aria-label={label}>
        {rows.map(row => <div className={`vocabulary-entry${row.className ? ` ${row.className}` : ""}`} key={row.id} id={row.anchorId} data-word-id={row.wordId}>
            <dt>
                {translator.isJapanese
                    ? <span className="vocabulary-entry-name">{row.kanji || row.romaji}</span>
                    : <>{row.romaji && <span className="vocabulary-entry-name">{row.romaji}</span>}
                        {row.kanji && <span className="vocabulary-entry-kanji">{row.kanji}</span>}</>}
            </dt>
            <dd>{row.meanings}</dd>
        </div>)}
    </dl>;
    const kanjiLabel = translator.translate("Kanji");
    const romajiLabel = translator.translate("Romaji");
    const meaningLabel = translator.translate("Betydelse");
    return <div className="wordlist-table-wrapper mt-2">
        <table className="table table-sm mb-0 wordlist-table" aria-label={label}>
            <thead>
                <tr>
                    <th>{kanjiLabel}</th>
                    <th>{romajiLabel}</th>
                    <th>{meaningLabel}</th>
                </tr>
            </thead>
            <tbody>
                {rows.map(row => <tr key={row.id} id={row.anchorId}>
                    <td className="top-align-cell" data-label={kanjiLabel}>{row.kanji}</td>
                    <td className="top-align-cell" data-label={romajiLabel}>{row.romaji}</td>
                    <td className="top-align-cell" data-label={meaningLabel}>{row.meanings}</td>
                </tr>)}
            </tbody>
        </table>
    </div>;
}
