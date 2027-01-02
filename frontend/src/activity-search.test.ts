import { describe, expect, it } from "vitest";
import { searchScore } from "./activity-search";

describe("searchScore", () => {
  it("finds a title whose translation carries a soft hyphen", () => {
    expect(searchScore("tietosuojakäytäntö", "Tietosuoja\u00ADkäytäntö")).toBe(4);
    expect(searchScore("kaytanto", "Tietosuoja\u00ADkäytäntö")).toBe(2);
  });
});
