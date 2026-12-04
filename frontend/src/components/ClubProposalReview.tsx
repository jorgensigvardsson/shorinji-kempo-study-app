import { useId, useMemo, useState } from "react";
import { Button, Form } from "react-bootstrap";
import type { Translator } from "../i18n";
import { countryOptions } from "../countries";
import type { AdminOrgFederation, BranchProposal, ClubApproval, PublicBranch } from "../sync/backend";

export default function ClubProposalReview({ proposal, branches, federations, translator, disabled, onApprove }: {
  proposal: BranchProposal;
  branches: PublicBranch[];
  federations: AdminOrgFederation[];
  translator: Translator;
  disabled: boolean;
  onApprove: (decision: ClubApproval) => void;
}) {
  const id = useId();
  const [mode, setMode] = useState("new");
  const [branchId, setBranchId] = useState("");
  const [name, setName] = useState(proposal.name);
  const [city, setCity] = useState(proposal.city);
  const [country, setCountry] = useState(proposal.countryCode);
  // Empty is a deliberate WSKO placement, so require a separate explicit choice.
  const [federation, setFederation] = useState<string | null>(null);
  const countries = useMemo(() => countryOptions(translator.currentLanguage), [translator.currentLanguage]);
  const valid = mode === "existing" ? !!branchId : !!name.trim() && !!country &&
    (!!city.trim() || !!proposal.directoryId) && federation !== null;

  return (
    <fieldset className="mt-3" disabled={disabled}>
      <legend className="h6">{translator.translate("Granska klubben")}</legend>
      <Form.Group controlId={`${id}-mode`} className="mb-2">
        <Form.Label>{translator.translate("Klubbval")}</Form.Label>
        <Form.Select value={mode} onChange={e => setMode(e.target.value)}>
          <option value="existing">{translator.translate("Koppla till en befintlig klubb")}</option>
          <option value="new">{translator.translate("Bekräfta eller justera uppgifter")}</option>
        </Form.Select>
      </Form.Group>
      {mode === "existing" ? (
        <Form.Group controlId={`${id}-branch`} className="mb-2">
          <Form.Label>{translator.translate("Klubb")}</Form.Label>
          <Form.Select value={branchId} onChange={e => setBranchId(e.target.value)}>
            <option value="">{translator.translate("Välj klubb")}…</option>
            {branches.map(b => <option key={b.id} value={b.id}>{b.name}{b.federationName ? ` · ${b.federationName}` : ""}</option>)}
          </Form.Select>
        </Form.Group>
      ) : (
        <>
          <Form.Group controlId={`${id}-name`} className="mb-2">
            <Form.Label>{translator.translate("Klubbens namn")}</Form.Label>
            <Form.Control value={name} onChange={e => setName(e.target.value)} maxLength={160} />
          </Form.Group>
          <Form.Group controlId={`${id}-country`} className="mb-2">
            <Form.Label>{translator.translate("Land")}</Form.Label>
            <Form.Select value={country} onChange={e => setCountry(e.target.value)}>
              {countries.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
            </Form.Select>
          </Form.Group>
          <Form.Group controlId={`${id}-city`} className="mb-2">
            <Form.Label>{translator.translate("Ort")}</Form.Label>
            <Form.Control value={city} onChange={e => setCity(e.target.value)} maxLength={160} />
          </Form.Group>
          <Form.Group controlId={`${id}-federation`} className="mb-2">
            <Form.Label>{translator.translate("Tillhörighet")}</Form.Label>
            <Form.Select value={federation ?? "unselected"} onChange={e => setFederation(e.target.value === "unselected" ? null : e.target.value)}>
              <option value="unselected">{translator.translate("Välj förbund eller WSKO")}…</option>
              {federations.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
              <option value="">WSKO</option>
            </Form.Select>
          </Form.Group>
        </>
      )}
      <Button size="sm" variant="primary" disabled={disabled || !valid} onClick={() => onApprove(
        mode === "existing" ? { branchId } : { newBranch: {
          name: name.trim(), city: city.trim(), countryCode: country, federationId: federation!,
        } },
      )}>{translator.translate("Spara klubbuppgifter")}</Button>
    </fieldset>
  );
}
