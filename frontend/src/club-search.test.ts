import { describe, expect, it } from "vitest";
import directory from "./assets/club-directory.json";
import { clubChoices } from "./club-directory";
import { searchClubs } from "./club-search";
import { countryOptions } from "./countries";

const choices = clubChoices([]);

describe("registration club search", () => {
  it("finds every Swedish entry by country name in all interface languages", () => {
    const swedish = directory.clubs.filter(c => c.country_code === "SE").map(c => c.id).sort();
    for (const [language, query] of [["sv", "sverige"], ["en", "SWEDEN"], ["tr", "İsveç"], ["es", "Suecia"], ["fr", "Suède"], ["fi", "Ruotsi"], ["ja", "スウェーデン"]]) {
      expect(searchClubs(choices, query, language).map(c => c.directoryId).sort()).toEqual(swedish);
    }
  });

  it("combines country, partial name and address regardless of accents or word order", () => {
    expect(searchClubs(choices, "sverige göte", "sv").map(c => c.name)).toEqual(["Goteborg"]);
    expect(searchClubs(choices, "brinellvägen sweden", "sv").map(c => c.name)).toEqual(["Stockholm Ostra"]);
    expect(searchClubs(choices, "SVErige östRA stockholm", "sv").map(c => c.name)).toEqual(["Stockholm Ostra"]);
  });

  it("shows no unfiltered list and gives no unrelated results", () => {
    expect(searchClubs(choices, " ", "sv")).toEqual([]);
    expect(searchClubs(choices, "sverige nonexistent-club", "sv")).toEqual([]);
  });

  it("keeps existing branch identity and replaces only explicitly linked directory entries", () => {
    const bromma = directory.clubs.find(c => c.name === "Bromma")!;
    const merged = clubChoices([{ id: "existing-identity", name: "Bromma", countryCode: "SE", directoryId: bromma.id }]);
    const result = searchClubs(merged, "sverige bromma", "sv");
    expect(result).toHaveLength(1);
    expect(result[0].branchId).toBe("existing-identity");
  });

  // Linking a branch hides its directory entry, which must not take away the
  // spellings people find it by.
  it("finds a linked branch by its directory entry's name and address", () => {
    const entry = directory.clubs.find(c => c.name === "Goteborg")!;
    for (const link of [{ directoryId: entry.id }, { directoryAliases: [entry.id] }]) {
      const linked = clubChoices([{ id: "b-goteborg", name: "Göteborg", federationId: "SE", ...link }]);
      for (const query of ["gothenburg", "goteborg", "Landerigatan"]) {
        expect(searchClubs(linked, query, "en").map(c => c.branchId)).toEqual(["b-goteborg"]);
      }
    }
  });

  it("offers countries that have no clubs in the directory yet", () => {
    expect(countryOptions("sv").find(c => c.code === "NO")?.name).toBe("Norge");
  });

  it("retains distinct source identities", () => {
    expect(new Set(directory.clubs.map(c => c.id)).size).toBe(directory.clubs.length);
  });
});
