import { useMemo, useState } from "react";
import { Button, Form, Spinner } from "react-bootstrap";
import type { Translator } from "../i18n";
import type { ClubChoice } from "../club-search";
import { completeDetails, trimmedDetails, type ClubDetails } from "../club-details";
import type { NewBranchClub } from "../sync/backend";
import { useClubChoices } from "../useClubChoices";
import ClubDetailsFields from "./ClubDetailsFields";
import ClubDirectoryField from "./ClubDirectoryField";

interface Props {
  translator: Translator;
  busy: boolean;
  // Narrows the search to one country, for a federation's own page.
  countryCode?: string;
  onCreate: (name: string, club: NewBranchClub) => void;
  onCancel: () => void;
}

// The form for adding a branch, wherever one can be added: inside a federation,
// or directly under WSKO. Where it goes is the caller's to know; this asks which
// club in the directory it is, and what to call it. The link is what keeps
// somebody who later applies to the same club from being given a second copy. A
// club the directory lacks can still be described by hand, and the server then
// asks for the directory to be updated.
const NewBranchForm = ({ translator, busy, countryCode, onCreate, onCancel }: Props) => {
  const { choices, failed } = useClubChoices(true);
  const offered = useMemo(() => choices === null || countryCode === undefined ? choices
    : choices.filter(c => c.countryCode === countryCode), [choices, countryCode]);
  const [club, setClub] = useState<ClubChoice | null>(null);
  const [name, setName] = useState("");
  // Set while a club outside the directory is being described. Its placement is
  // the page's, so it counts as chosen.
  const [details, setDetails] = useState<ClubDetails | null>(null);

  const choose = (chosen: ClubChoice | null) => {
    setClub(chosen);
    setName(chosen?.name ?? "");
  };
  const ready = details !== null ? completeDetails(details) : club?.directoryId !== undefined && name.trim() !== "";
  const submit = () => {
    if (!ready || busy) return;
    if (details !== null) {
      const { name: typed, countryCode: country, city } = trimmedDetails(details);
      onCreate(typed, { countryCode: country, city });
    } else if (club?.directoryId !== undefined) {
      onCreate(name.trim(), { directoryId: club.directoryId });
    }
  };

  return (
    <div className="d-flex flex-column gap-3">
      {details !== null ? (
        <fieldset disabled={busy}>
          <p className="small text-body-secondary">
            {translator.translate("Klubben skapas direkt. De tekniska administratörerna får ett mejl om att klubbregistret behöver uppdateras.")}
          </p>
          <ClubDetailsFields translator={translator} value={details} onChange={setDetails} />
          <Button size="sm" variant="link" className="px-0" onClick={() => setDetails(null)}>
            {translator.translate("Tillbaka till klubbsökningen")}
          </Button>
        </fieldset>
      ) : (
        <>
          <ClubDirectoryField translator={translator} choices={offered} failed={failed} value={club} onChange={choose}
            disabled={busy} existingAllowed={false} autoFocus />
          {club !== null ? (
            <Form.Control
              size="sm"
              autoFocus
              maxLength={160}
              value={name}
              disabled={busy}
              placeholder={translator.translate("Klubbens namn")}
              aria-label={translator.translate("Klubbens namn")}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter") submit(); }}
            />
          ) : (
            <Button size="sm" variant="link" className="px-0 align-self-start" disabled={busy}
              onClick={() => setDetails({ name: "", countryCode: countryCode ?? "", city: "", federationId: "" })}>
              {translator.translate("Klubben finns inte i registret")}
            </Button>
          )}
        </>
      )}
      <div className="d-flex gap-2 justify-content-end">
        <Button size="sm" variant="primary" disabled={busy || !ready} onClick={submit}>
          {busy ? <Spinner size="sm" /> : translator.translate("Lägg till")}
        </Button>
        <Button size="sm" variant="outline-secondary" disabled={busy} onClick={onCancel}>
          {translator.translate("Avbryt")}
        </Button>
      </div>
    </div>
  );
};

export default NewBranchForm;
