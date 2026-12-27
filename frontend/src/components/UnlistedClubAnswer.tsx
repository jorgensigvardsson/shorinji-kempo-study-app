import { useState } from "react";
import { Badge, Button, Spinner } from "react-bootstrap";
import type { Translator } from "../i18n";
import type { ClubChoice } from "../club-search";
import { completeDetails, trimmedDetails, type ClubDetails } from "../club-details";
import type { AdminOrgFederation, BranchProposal, ClubAnswer } from "../sync/backend";
import ClubDetailsFields from "./ClubDetailsFields";
import ClubDirectoryField from "./ClubDirectoryField";

const answerFor = (club: ClubChoice | null): ClubAnswer | null => {
  if (club?.branchId !== undefined) return { branchId: club.branchId };
  return club?.directoryId !== undefined ? { directoryId: club.directoryId } : null;
};

// For an application naming a club the directory does not have: which club is it?
// One that goes by another name, or a new one that the admin describes and places.
export default function UnlistedClubAnswer({ translator, proposal, choices, failed, federations, disabled, onAnswer }: {
  translator: Translator;
  proposal: BranchProposal;
  choices: ClubChoice[] | null;
  failed: boolean;
  federations: AdminOrgFederation[] | null; // null while they are being fetched
  disabled: boolean;
  // Null while the question is still open.
  onAnswer: (answer: ClubAnswer | null) => void;
}) {
  const [club, setClub] = useState<ClubChoice | null>(null);
  const [details, setDetails] = useState<ClubDetails | null>(null);

  const choose = (chosen: ClubChoice | null) => {
    setClub(chosen);
    onAnswer(answerFor(chosen));
  };
  const describe = (next: ClubDetails | null) => {
    setDetails(next);
    if (next === null) return onAnswer(answerFor(club));
    const { federationId, ...rest } = trimmedDetails(next);
    onAnswer(completeDetails(next) && federationId !== null ? { newBranch: { ...rest, federationId } } : null);
  };

  return (
    <div className="mt-3">
      <Badge bg="warning" text="dark">{translator.translate("Klubben finns inte i klubbregistret")}</Badge>
      {details !== null ? (
        <fieldset disabled={disabled}>
          <p className="small text-body-secondary mt-2">
            {translator.translate("Klubben skapas när du godkänner. De tekniska administratörerna får ett mejl om att klubbregistret behöver uppdateras.")}
          </p>
          {federations === null ? <Spinner size="sm" />
            : <ClubDetailsFields translator={translator} value={details} onChange={describe} federations={federations} />}
          <Button size="sm" variant="link" className="px-0" onClick={() => describe(null)}>
            {translator.translate("Tillbaka till klubbsökningen")}
          </Button>
        </fieldset>
      ) : (
        <>
          <p className="small text-body-secondary mt-2">
            {translator.translate("Sök först, klubben kan finnas under ett annat namn. Finns den inte kan du skapa den.")}
          </p>
          <ClubDirectoryField translator={translator} choices={choices} failed={failed} value={club} disabled={disabled}
            existingAllowed initialQuery={proposal.name} onChange={choose} />
          {club === null && (
            <Button size="sm" variant="outline-secondary" className="mt-3" disabled={disabled} onClick={() => describe({
              name: proposal.name, countryCode: proposal.countryCode, city: proposal.city, federationId: null,
            })}>
              {translator.translate("Skapa ny klubb")}
            </Button>
          )}
        </>
      )}
    </div>
  );
}
