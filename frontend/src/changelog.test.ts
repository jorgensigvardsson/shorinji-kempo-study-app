import { beforeEach, describe, expect, it, vi } from "vitest";
import { markChangelogSeen, unseenChangelog, visibleChangelog } from "./changelog";
import { isTechnicalAdmin } from "./roles";

vi.mock("./changelog-entries", () => ({
  CHANGELOG: [
    { timestamp: "2026-12-06T19:16:42.000Z", changes: [{ emoji: "✉️", adminOnly: true, sv: "Internal mail update" }] },
    { timestamp: "2026-12-06T16:43:06.000Z", changes: [{ emoji: "📖", sv: "Public update" }] },
  ],
}));

beforeEach(() => localStorage.clear());

describe("changelog audiences", () => {
  it.each([[], ["wsko_admin"], ["federation_admin:SE"], ["branch_admin:example"]])(
    "shows no internal note or notification to roles %j", async (...roles) => {
      markChangelogSeen("2026-12-06T16:43:06.000Z");
      expect(await unseenChangelog(isTechnicalAdmin(roles))).toBeNull();
    },
  );

  it("notifies technical administrators of the internal update", async () => {
    markChangelogSeen("2026-12-06T16:43:06.000Z");
    const update = await unseenChangelog(isTechnicalAdmin(["admin"]));
    expect(update?.changes[0].sv).toBe("Internal mail update");
  });

  it("keeps public history and filters individual notes without mutating their source", () => {
    const entries = [{ timestamp: "2026-12-06", changes: [
      { emoji: "📖", sv: "Public", en: "Public", tr: "Public", ja: "Public", es: "Public", fr: "Public", fi: "Public" },
      { emoji: "✉️", adminOnly: true, sv: "Internal", en: "Internal", tr: "Internal", ja: "Internal", es: "Internal", fr: "Internal", fi: "Internal" },
    ] }];
    expect(visibleChangelog(entries)[0].changes.map(change => change.sv)).toEqual(["Public"]);
    expect(visibleChangelog(entries, true)[0].changes).toHaveLength(2);
    expect(entries[0].changes).toHaveLength(2);
    expect(visibleChangelog([{ ...entries[0], changes: [entries[0].changes[1]] }])).toEqual([]);
  });

  it("does not replay older public news when switching from a technical administrator", async () => {
    markChangelogSeen("2026-12-06T19:16:42.000Z");
    markChangelogSeen("2026-12-06T16:43:06.000Z");
    expect(await unseenChangelog(false)).toBeNull();
    expect(await unseenChangelog(true)).toBeNull();
  });
});
