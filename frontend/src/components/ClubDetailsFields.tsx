import { useId, useMemo } from "react";
import { Form } from "react-bootstrap";
import type { Translator } from "../i18n";
import { countryOptions } from "../countries";
import type { AdminOrgFederation } from "../sync/backend";
import type { ClubDetails } from "../club-details";

// What an administrator states about a club in their own words: what it is
// called, where it is and, where that is theirs to say, what it belongs to.
export default function ClubDetailsFields({ translator, value, onChange, federations }: {
  translator: Translator;
  value: ClubDetails;
  onChange: (value: ClubDetails) => void;
  // Left out where the page already says which organization the club goes into.
  federations?: AdminOrgFederation[];
}) {
  const id = useId();
  const countries = useMemo(() => countryOptions(translator.currentLanguage), [translator.currentLanguage]);
  const set = (change: Partial<ClubDetails>) => onChange({ ...value, ...change });

  return (
    <>
      <Form.Group controlId={`${id}-name`} className="mb-2">
        <Form.Label>{translator.translate("Klubbens namn")}</Form.Label>
        <Form.Control value={value.name} onChange={e => set({ name: e.target.value })} maxLength={160} />
      </Form.Group>
      <Form.Group controlId={`${id}-country`} className="mb-2">
        <Form.Label>{translator.translate("Land")}</Form.Label>
        <Form.Select value={value.countryCode} onChange={e => set({ countryCode: e.target.value })}>
          {value.countryCode === "" && <option value="">{translator.translate("Välj land")}…</option>}
          {countries.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
        </Form.Select>
      </Form.Group>
      <Form.Group controlId={`${id}-city`} className="mb-2">
        <Form.Label>{translator.translate("Ort")}</Form.Label>
        <Form.Control value={value.city} onChange={e => set({ city: e.target.value })} maxLength={160} />
      </Form.Group>
      {federations !== undefined && (
        <Form.Group controlId={`${id}-federation`} className="mb-2">
          <Form.Label>{translator.translate("Tillhörighet")}</Form.Label>
          <Form.Select value={value.federationId ?? "unselected"}
            onChange={e => set({ federationId: e.target.value === "unselected" ? null : e.target.value })}>
            <option value="unselected">{translator.translate("Välj förbund eller WSKO")}…</option>
            {federations.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
            <option value="">WSKO</option>
          </Form.Select>
        </Form.Group>
      )}
    </>
  );
}
