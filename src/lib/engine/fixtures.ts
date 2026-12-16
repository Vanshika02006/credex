import type { ModelSpec } from "@/lib/catalog/types";
import type { WorkloadLine } from "@/lib/workload";
import type { Catalog } from "./optimize";

/** Round-number test models so expected costs can be worked out by hand. */
export const BIG: ModelSpec = {
  id: "test/big",
  provider: "openai",
  apiName: "big",
  displayName: "Big",
  sizeClass: "flagship",
  prices: { inputPerM: 10, outputPerM: 30, cacheReadPerM: 1, cacheWritePerM: 12.5 },
  batch: { multiplier: 0.5, cacheMultiplier: 0.5, kind: "batch-api" },
  sourceUrl: "https://example.com",
};

export const MID: ModelSpec = {
  id: "test/mid",
  provider: "openai",
  apiName: "mid",
  displayName: "Mid",
  sizeClass: "mid",
  prices: { inputPerM: 2, outputPerM: 6, cacheReadPerM: 0.2, cacheWritePerM: 2.5 },
  batch: { multiplier: 0.5, cacheMultiplier: 0.5, kind: "batch-api" },
  sourceUrl: "https://example.com",
};

export const SMALL: ModelSpec = {
  id: "test/small",
  provider: "openai",
  apiName: "small",
  displayName: "Small",
  sizeClass: "small",
  prices: { inputPerM: 0.5, outputPerM: 1.5, cacheReadPerM: null, cacheWritePerM: null },
  batch: null,
  sourceUrl: "https://example.com",
};

/** Batch is 50% off but batched requests can't use the cache (Groq-style). */
export const NO_STACK: ModelSpec = {
  id: "test/no-stack",
  provider: "groq",
  apiName: "no-stack",
  displayName: "No-stack",
  sizeClass: "flagship",
  prices: { inputPerM: 1, outputPerM: 1, cacheReadPerM: 0.1, cacheWritePerM: null },
  batch: { multiplier: 0.5, cacheMultiplier: null, kind: "batch-api" },
  sourceUrl: "https://example.com",
};

export const LONG: ModelSpec = {
  id: "test/long",
  provider: "anthropic",
  apiName: "long",
  displayName: "Long",
  sizeClass: "small",
  prices: { inputPerM: 1, outputPerM: 1, cacheReadPerM: null, cacheWritePerM: null },
  longContext: {
    thresholdTokens: 100_000,
    prices: { inputPerM: 5, outputPerM: 5, cacheReadPerM: null, cacheWritePerM: null },
  },
  batch: null,
  sourceUrl: "https://example.com",
};

export const CATALOG: Catalog = {
  models: [BIG, MID, SMALL],
  tiers: {
    [BIG.id]: { chat: 1, classification: 1 },
    [MID.id]: { chat: 2, classification: 1 },
    [SMALL.id]: { chat: 3, classification: 2 },
  },
};

export function line(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    label: "Test line",
    modelId: BIG.id,
    requestsPerMonth: 1_000,
    inputTokens: 1_000,
    outputTokens: 500,
    taskType: "chat",
    quality: "good-enough",
    cachedPrefixShare: 0,
    batchableShare: 0,
    ...overrides,
  };
}
