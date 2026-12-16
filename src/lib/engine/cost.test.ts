import { describe, expect, it } from "vitest";
import { cacheHitRate, modelMonthlyCost, NO_LEVERS } from "./cost";
import { BIG, LONG, NO_STACK, line } from "./fixtures";

const CACHE_ONLY = { caching: true, batching: false };

describe("modelMonthlyCost", () => {
  it("prices a plain workload from per-token list prices", () => {
    // (1,000 × $10 + 500 × $30) / 1M = $0.025 per request × 1,000 requests
    expect(modelMonthlyCost(line(), BIG, 1_000, NO_LEVERS)).toBeCloseTo(25, 6);
  });

  it("applies cache reads and conservative cache writes to the repeated prefix", () => {
    const l = line({ requestsPerMonth: 86_400, inputTokens: 4_000, outputTokens: 100, cachedPrefixShare: 0.5 });
    // hit rate = 1 − 8,640 / 86,400 = 0.9
    expect(cacheHitRate(86_400)).toBeCloseTo(0.9, 6);
    // rest: (2,000 × 10 + 100 × 30)/1M = 0.023; prefix: 2,000 × (0.9 × 1 + 0.1 × 12.5)/1M = 0.0043
    expect(modelMonthlyCost(l, BIG, 86_400, CACHE_ONLY)).toBeCloseTo(86_400 * 0.0273, 6);
    expect(modelMonthlyCost(l, BIG, 86_400, NO_LEVERS)).toBeCloseTo(86_400 * 0.043, 6);
  });

  it("ignores caching when the prefix is below the provider minimum", () => {
    const l = line({ requestsPerMonth: 86_400, inputTokens: 2_000, cachedPrefixShare: 0.5 }); // 1,000-token prefix
    expect(modelMonthlyCost(l, BIG, 86_400, CACHE_ONLY)).toBe(modelMonthlyCost(l, BIG, 86_400, NO_LEVERS));
  });

  it("bills batched requests uncached when batch and caching don't stack", () => {
    const l = line({
      requestsPerMonth: 86_400,
      inputTokens: 2_000,
      outputTokens: 100,
      cachedPrefixShare: 1,
      batchableShare: 0.5,
    });
    // sync 43,200 req, hit = 0.8: 0.0001 + 2,000 × (0.8 × 0.1 + 0.2 × 1)/1M = 0.00066 → 28.512
    // batched 43,200 req uncached at 50%: 2,100/1M × 0.5 = 0.00105 → 45.36
    const cost = modelMonthlyCost(l, NO_STACK, 86_400, { caching: true, batching: true });
    expect(cost).toBeCloseTo(28.512 + 45.36, 6);
  });

  it("switches to long-context prices above the threshold", () => {
    const short = line({ inputTokens: 100_000, outputTokens: 1_000 });
    const long = line({ inputTokens: 150_000, outputTokens: 1_000 });
    expect(modelMonthlyCost(short, LONG, 1, NO_LEVERS)).toBeCloseTo(0.101, 6);
    expect(modelMonthlyCost(long, LONG, 1, NO_LEVERS)).toBeCloseTo((151_000 * 5) / 1e6, 6);
  });
});
