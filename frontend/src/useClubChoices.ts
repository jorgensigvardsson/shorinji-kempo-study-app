import { useEffect, useState } from "react";
import { getSyncManager } from "./sync/manager";
import type { ClubChoice } from "./club-search";

// The app's branches and the club directory, as one searchable list. The
// directory is a large file that only a few admin tasks need, so it is fetched
// the first time one of them asks rather than with the page.
export function useClubChoices(needed: boolean): { choices: ClubChoice[] | null; failed: boolean } {
  const [choices, setChoices] = useState<ClubChoice[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!needed) return;
    let current = true;
    void (async () => {
      try {
        const [branches, directory] = await Promise.all([
          getSyncManager().listBranches(), import("./club-directory"),
        ]);
        if (current) setChoices(directory.clubChoices(branches));
      } catch {
        if (current) setFailed(true);
      }
    })();
    return () => { current = false; };
  }, [needed]);

  return { choices, failed };
}
