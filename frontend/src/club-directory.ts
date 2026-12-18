import directory from "./assets/club-directory.json";
import type { PublicBranch } from "./sync/backend";
import type { ClubChoice } from "./club-search";

// Preserve the master file verbatim. Registration uses only names and location;
// contact people, phone numbers and emails have no role in this picker.
const clubs: ClubChoice[] = directory.clubs.map(club => ({
  key: `directory:${club.id}`, name: club.name, countryCode: club.country_code,
  city: "city" in club && typeof club.city === "string" ? club.city : "",
  region: "region" in club && typeof club.region === "string" ? club.region : "",
  address: club.address ?? "", directoryId: club.id,
}));

const byId = new Map(clubs.map(c => [c.directoryId, c]));

const linkedIds = (b: PublicBranch): string[] =>
  [b.directoryId, ...(b.directoryAliases ?? [])].filter((id): id is string => !!id);

export function clubChoices(branches: PublicBranch[]): ClubChoice[] {
  const linked = new Set<string | undefined>(branches.flatMap(linkedIds));
  return [
    ...branches.map(b => ({
      key: `branch:${b.id}`, name: b.name, branchId: b.id,
      countryCode: b.countryCode || b.federationId?.split("-")[0] || "",
      city: b.city ?? "", region: "", address: "", federationName: b.federationName,
      // Linking hides the directory entry, so what it was found by moves here.
      alsoKnownAs: linkedIds(b).map(id => byId.get(id)).filter(c => c !== undefined)
        .map(c => [c.name, c.city, c.region, c.address].join(" ")).join(" "),
    })),
    ...clubs.filter(c => !linked.has(c.directoryId)),
  ].sort((a, b) => a.name.localeCompare(b.name) || a.key.localeCompare(b.key));
}
