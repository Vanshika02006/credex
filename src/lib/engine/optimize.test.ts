import { describe, expect, it } from "vitest";
import { modelMonthlyCost, NO_LEVERS } from "./cost";
import { BIG, CATALOG, MID, SMALL, line } from "./fixtures";
import { optimizeLine, optimizeWorkload, ROUTING_EASY_SHARE } from "./optimize";

const busy = line({
  requestsPerMonth: 86_400,
  inputTokens: 4_000,
  outputTokens: 100,
  cachedPrefixShare: 0.5,
  batchableShare: 0.5,
});

describe("optimizeLine", () => {
  it("never double-counts: lever savings sum exactly to current minus optimized", () => {
    const r = optimizeLine(busy, CATALOG);
    const { downgrade, routing, caching, batch } = r.savings;
    expect(downgrade + routing + caching + batch).toBeCloseTo(r.currentMonthly - r.optimizedMonthly, 6);
    for (const v of [downgrade, routing, caching, batch]) expect(v).toBeGreaterThanOrEqual(0);
  });

  it("credits caching on the recommended model, not the one being replaced", () => {
    const r = optimizeLine({ ...busy, batchableShare: 0 }, CATALOG);
    expect(r.recommended.id).toBe(MID.id);
    const cachingOnBig =
      modelMonthlyCost(busy, BIG, busy.requestsPerMonth, NO_LEVERS) -
      modelMonthlyCost(busy, BIG, busy.requestsPerMonth, { caching: true, batching: false });
    // Naively adding BIG's caching savings to the downgrade would overstate the total.
    expect(r.savings.caching).toBeLessThan(cachingOnBig);
    expect(r.currentMonthly - r.optimizedMonthly).toBeLessThan(r.savings.downgrade + cachingOnBig);
  });

  it("never recommends a model below the user's quality bar", () => {
    const r = optimizeLine({ ...busy, quality: "frontier" }, CATALOG);
    expect(r.recommended.id).toBe(BIG.id);
    expect(r.options.every((o) => o.tier === 1)).toBe(true);
    expect(r.savings.downgrade).toBe(0);
  });

  it("routes the assumed easy share to the small model when it can't downgrade", () => {
    const r = optimizeLine({ ...busy, quality: "frontier" }, CATALOG);
    expect(r.routing?.to.id).toBe(SMALL.id);
    expect(r.routing?.share).toBe(ROUTING_EASY_SHARE.chat);
    expect(r.savings.routing).toBeGreaterThan(0);
  });

  it("doesn't route when the recommended model is already small", () => {
    const r = optimizeLine({ ...busy, quality: "cheapest" }, CATALOG);
    expect(r.recommended.id).toBe(SMALL.id);
    expect(r.routing).toBeNull();
  });

  it("skips caching when cache writes would cost more than they save", () => {
    // 1,000 requests/month: every request is a cache write at 1.25× input price.
    const r = optimizeLine(line({ quality: "frontier", inputTokens: 4_000, cachedPrefixShare: 0.9 }), CATALOG);
    expect(r.levers.caching).toBe(false);
    expect(r.savings.caching).toBe(0);
  });

  it("throws on an unknown model", () => {
    expect(() => optimizeLine(line({ modelId: "nope/nope" }), CATALOG)).toThrow(/Unknown model/);
  });
});

describe("optimizeWorkload", () => {
  it("totals lines, annualises savings and prices Meterline's 20% separately", () => {
    const report = optimizeWorkload({ lines: [busy, { ...busy, taskType: "classification" }] }, CATALOG);
    const lineSum = report.lines.reduce((s, l) => s + l.currentMonthly - l.optimizedMonthly, 0);
    expect(report.monthlySavings).toBeCloseTo(lineSum, 6);
    expect(report.annualSavings).toBeCloseTo(report.monthlySavings * 12, 6);
    expect(report.meterlineMonthlySavings).toBeCloseTo(report.optimizedMonthly * 0.2, 6);
    expect(report.verdict).toBe("high");
  });

  it("reports an honest low verdict when there's little to save", () => {
    const tiny = line({ modelId: SMALL.id, quality: "cheapest", requestsPerMonth: 100 });
    const report = optimizeWorkload({ lines: [tiny] }, CATALOG);
    expect(report.monthlySavings).toBe(0);
    expect(report.verdict).toBe("low");
    expect(report.lines[0].reason).toMatch(/already the cheapest/);
  });
});
