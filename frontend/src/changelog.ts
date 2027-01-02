export interface ChangelogChange {
  emoji: string;
  // Internal maintenance notes shown only to the technical `admin` role.
  adminOnly?: boolean;
  sv: string;
  en: string;
  tr: string;
  ja: string;
  es: string;
  fr: string;
  fi: string;
}

export interface ChangelogEntry {
  timestamp: string;
  changes: ChangelogChange[];
}

// The entries live in changelog-entries.ts and are fetched on demand: they are the
// full release history in seven languages, and nothing about the first paint depends
// on them. What the app needs at startup is only whether there is something unseen,
// and that answer arrives a moment later without holding anything up.
const LAST_SEEN_KEY = "lastSeenVersion";

export interface ChangelogUpdate {
  version: string;
  changes: ChangelogChange[];
}

export const loadChangelog = () => import("./changelog-entries");

export function visibleChangelog(entries: ChangelogEntry[], technicalAdmin = false): ChangelogEntry[] {
  return entries.map(entry => ({
    ...entry,
    changes: entry.changes.filter(change => technicalAdmin || !change.adminOnly),
  })).filter(entry => entry.changes.length > 0);
}

export function changelogVersion(entries: ChangelogEntry[]): string {
  return entries.reduce((latest, entry) => entry.timestamp > latest ? entry.timestamp : latest, "");
}

// Null when the newest entry has already been seen on this device.
export async function unseenChangelog(technicalAdmin = false): Promise<ChangelogUpdate | null> {
  const { CHANGELOG } = await loadChangelog();
  const entries = visibleChangelog(CHANGELOG, technicalAdmin);
  const version = changelogVersion(entries);
  const lastSeen = localStorage.getItem(LAST_SEEN_KEY);
  if (!version || (lastSeen && lastSeen >= version)) return null;
  return { version, changes: entries[0].changes };
}

export function markChangelogSeen(version: string): void {
  const lastSeen = localStorage.getItem(LAST_SEEN_KEY);
  if (!lastSeen || version > lastSeen) localStorage.setItem(LAST_SEEN_KEY, version);
}
