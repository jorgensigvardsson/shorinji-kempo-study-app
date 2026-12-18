import { useId, useState } from "react";
import { Button, Form } from "react-bootstrap";
import type { Translator } from "../i18n";
import type { ClubDetails } from "../club-details";
import type { AdminOrgFederation, BranchProposal, ClubApproval, PublicBranch } from "../sync/backend";
import ClubDetailsFields from "./ClubDetailsFields";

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
  const [details, setDetails] = useState<ClubDetails>({
    name: proposal.name, city: proposal.city, countryCode: proposal.countryCode, federationId: null,
  });
  const valid = mode === "existing" ? !!branchId : !!details.name.trim() && !!details.countryCode &&
    (!!details.city.trim() || !!proposal.directoryId) && details.federationId !== null;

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
        <ClubDetailsFields translator={translator} value={details} onChange={setDetails} federations={federations} />
      )}
      <Button size="sm" variant="primary" disabled={disabled || !valid} onClick={() => onApprove(
        mode === "existing" ? { branchId } : { newBranch: {
          name: details.name.trim(), city: details.city.trim(), countryCode: details.countryCode, federationId: details.federationId!,
        } },
      )}>{translator.translate("Spara klubbuppgifter")}</Button>
    </fieldset>
  );
}
