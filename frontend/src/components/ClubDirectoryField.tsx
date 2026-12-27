import { useId, useMemo, useState } from "react";
import { Button, Form, Spinner } from "react-bootstrap";
import type { Translator } from "../i18n";
import { countryName } from "../countries";
import { searchClubs, type ClubChoice } from "../club-search";
import "./RegistrationClubPicker.css";

// Enough to recognise the right club in, few enough to read. Anything further
// down is better reached by typing another word.
const SHOWN = 8;

// Lets an administrator point at a club: one the app already has, or one in the
// club directory. What to do about a club that is in neither is the caller's to
// offer, below the search, so that looking comes before creating.
export default function ClubDirectoryField({
  translator, choices, failed, value, onChange, disabled, initialQuery = "", existingAllowed, autoFocus = false,
}: {
  translator: Translator;
  choices: ClubChoice[] | null; // null while they are being fetched
  failed: boolean;
  value: ClubChoice | null;
  onChange: (club: ClubChoice | null) => void;
  disabled: boolean;
  initialQuery?: string;
  // Whether a club already in the app is an answer, or only worth pointing out.
  existingAllowed: boolean;
  autoFocus?: boolean;
}) {
  const id = useId();
  const [query, setQuery] = useState(initialQuery);
  const language = translator.currentLanguage;
  const matches = useMemo(() => searchClubs(choices ?? [], query, language), [choices, query, language]);

  const place = (club: ClubChoice) => [club.city || club.region,
    club.countryCode ? countryName(club.countryCode, language) : club.federationName,
  ].filter(Boolean).join(" · ");

  if (failed) {
    return <p className="text-danger mb-0">{translator.translate("Kunde inte hämta klubbarna. Försök igen.")}</p>;
  }
  if (choices === null) return <Spinner size="sm" />;

  if (value !== null) {
    return (
      <div className="club-picker-selection d-flex align-items-start gap-3">
        <div className="flex-grow-1">
          <div className="fw-semibold club-picker-name">{value.name}</div>
          <div className="small text-body-secondary">{place(value)}</div>
        </div>
        <Button size="sm" variant="outline-secondary" disabled={disabled} onClick={() => onChange(null)}
          aria-label={translator.translate("Byt klubb")}>
          {translator.translate("Ändra")}
        </Button>
      </div>
    );
  }

  return (
    <div>
      <Form.Group controlId={id}>
        <Form.Label>{translator.translate("Sök klubb")}</Form.Label>
        <Form.Control type="search" size="sm" autoComplete="off" autoFocus={autoFocus} value={query} disabled={disabled}
          placeholder={translator.translate("Land, ort eller klubbnamn")}
          onChange={e => setQuery(e.target.value)} />
      </Form.Group>
      {query.trim() !== "" && (
        <>
          <div className="small text-body-secondary py-2" role="status">
            {matches.length > 0
              ? translator.translate("{0} klubbar hittades", { params: [String(matches.length)] })
              : translator.translate("Ingen klubb hittades. Prova en annan sökning.")}
          </div>
          {matches.slice(0, SHOWN).map(club => (
            <button key={club.key} type="button" className="club-picker-option"
              disabled={disabled || (!existingAllowed && club.branchId !== undefined)} onClick={() => onChange(club)}>
              <span className="fw-semibold club-picker-name">{club.name}</span>
              <span className="small text-body-secondary">{place(club)}</span>
              {club.branchId !== undefined && (
                <span className="small text-body-secondary">{translator.translate("Finns redan i appen")}</span>
              )}
            </button>
          ))}
        </>
      )}
    </div>
  );
}
