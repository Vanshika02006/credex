import { describe, expect, it } from "vitest";
import { MODELS } from "./models";
import { PROVIDERS } from "./types";

describe("model catalog", () => {
  it("has unique ids built from provider and API name", () => {
    const ids = MODELS.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const m of MODELS) expect(m.id).toBe(`${m.provider}/${m.apiName}`);
  });

  it("covers all six providers with at least two current models each", () => {
    for (const p of PROVIDERS) {
      expect(MODELS.filter((m) => m.provider === p && !m.legacy).length).toBeGreaterThanOrEqual(2);
    }
  });

  it("has sane, sourced prices", () => {
    for (const m of MODELS) {
      expect(m.sourceUrl).toMatch(/^https:\/\//);
      expect(m.prices.inputPerM).toBeGreaterThan(0);
      expect(m.prices.outputPerM).toBeGreaterThan(0);
      if (m.prices.cacheReadPerM !== null) expect(m.prices.cacheReadPerM).toBeLessThan(m.prices.inputPerM);
    }
  });
});
