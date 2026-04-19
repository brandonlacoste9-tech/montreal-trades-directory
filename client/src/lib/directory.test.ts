import { describe, expect, it } from "vitest";
import { directoryBusinesses } from "@/data/quebecTrades";
import { countBusinessesByCity, filterBusinesses, matchesTextFields } from "./directory";

describe("matchesTextFields", () => {
  it("matches bilingual descriptions and service content", () => {
    const business = directoryBusinesses.find((item) => item.slug === "pure-plomberie-inc");
    expect(business).toBeDefined();
    expect(matchesTextFields(business!, "west island")).toBe(true);
    expect(matchesTextFields(business!, "réparations")).toBe(true);
  });
});

describe("filterBusinesses", () => {
  it("filters by category, region, and location text", () => {
    const results = filterBusinesses(directoryBusinesses, {
      search: "",
      category: "construction",
      region: "West Island",
      city: "all",
      service: "bathrooms",
      location: "west island",
    });

    expect(results.some((item) => item.slug === "apex-reno-inc")).toBe(true);
    expect(results.every((item) => item.category === "construction")).toBe(true);
  });

  it("filters Quebec City electrical companies", () => {
    const results = filterBusinesses(directoryBusinesses, {
      search: "",
      category: "electrical",
      region: "Quebec City",
      city: "Quebec City",
      service: "",
      location: "quebec city",
    });

    expect(results.map((item) => item.slug)).toContain("optimum-electrique");
  });
});

describe("countBusinessesByCity", () => {
  it("counts businesses per city", () => {
    const counts = countBusinessesByCity(directoryBusinesses);
    expect(counts["Montreal"]).toBeGreaterThan(1);
    expect(counts["Quebec City"]).toBe(3);
  });
});
