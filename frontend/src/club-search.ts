import { COUNTRY_CODES, countryName } from "./countries";
import type { BranchProposal } from "./sync/backend";

export interface ClubChoice {
  key: string;
  name: string;
  countryCode: string;
  city: string;
  address: string;
  region: string;
  branchId?: string;
  directoryId?: string;
  federationName?: string;
  // What else it can be found by, without being shown: the directory entry a
  // branch is linked to keeps answering to its own name and address.
  alsoKnownAs?: string;
}

export const normalizeClubSearch = (text: string): string => text.normalize("NFKD")
  .replace(/\p{M}/gu, "").toLowerCase().replace(/ı/g, "i")
  .replace(/[^\p{L}\p{N}]+/gu, " ").trim();

const indexes = new WeakMap<ClubChoice[], Map<string, string[]>>();

export function searchClubs(choices: ClubChoice[], query: string, language: string): ClubChoice[] {
  const words = normalizeClubSearch(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  let byLanguage = indexes.get(choices);
  if (!byLanguage) { byLanguage = new Map(); indexes.set(choices, byLanguage); }
  let index = byLanguage.get(language);
  if (!index) {
    const languages = [...new Set([language, "sv", "en", "ja", "tr", "es", "fr", "fi"])];
    index = choices.map(club => normalizeClubSearch([
      club.name, club.city, club.region, club.address, club.federationName, club.alsoKnownAs,
      club.countryCode, ...(club.countryCode ? languages.map(lang => countryName(club.countryCode, lang)) : []),
    ].filter(Boolean).join(" ")));
    byLanguage.set(language, index);
  }
  return choices.filter((_, i) => words.every(word => index[i].includes(word)));
}

export function proposalFor(club: ClubChoice): BranchProposal {
  return { name: club.name, countryCode: club.countryCode, city: club.city, directoryId: club.directoryId };
}

// Retain an explicit country even when the rest of the query has no matches.
export function countryInClubSearch(query: string, language: string): string {
  const text = ` ${normalizeClubSearch(query)} `;
  const words = query.split(/\s+/);
  const languages = [...new Set([language, "sv", "en", "ja", "tr", "es", "fr", "fi"])];
  const codes = COUNTRY_CODES.filter(code => words.includes(code) || languages.some(lang =>
    text.includes(` ${normalizeClubSearch(countryName(code, lang))} `)));
  return codes.length === 1 ? codes[0] : "";
}
