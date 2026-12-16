import type { BatchPricing, ModelSpec } from "./types";

/**
 * Every price here must match PRICING_SOURCES.md. Checked on PRICES_CHECKED_ON.
 * When a provider's page didn't state a figure, we chose the conservative option and noted it there.
 */
export const PRICES_CHECKED_ON = "2026-12-17";

const URL = {
  openai: "https://developers.openai.com/api/docs/pricing",
  anthropic: "https://platform.claude.com/docs/en/about-claude/pricing",
  google: "https://aistudio.google.com/docs/pricing",
  mistral: "https://docs.mistral.ai/inference/pricing",
  deepseek: "https://api-docs.deepseek.com/quick_start/pricing",
  groq: "https://console.groq.com/docs/models",
} as const;

/** Batch tables on these pages show cached-input prices at 50% too, so the discounts stack. */
const HALF_PRICE_STACKING: BatchPricing = { multiplier: 0.5, cacheMultiplier: 0.5, kind: "batch-api" };
/** Batch is 50% off but the page doesn't say it stacks with caching: assume it doesn't. */
const HALF_PRICE_NO_CACHE: BatchPricing = { multiplier: 0.5, cacheMultiplier: null, kind: "batch-api" };

export const MODELS: readonly ModelSpec[] = [
  // ── OpenAI ────────────────────────────────────────────────────────────────
  {
    id: "openai/gpt-6.3-astra",
    provider: "openai",
    apiName: "gpt-6.3-astra",
    displayName: "GPT-6.3 Astra",
    sizeClass: "flagship",
    prices: { inputPerM: 8, outputPerM: 40, cacheReadPerM: 0.4, cacheWritePerM: 10 },
    longContext: {
      thresholdTokens: 272_000,
      prices: { inputPerM: 16, outputPerM: 60, cacheReadPerM: 0.8, cacheWritePerM: null },
    },
    batch: HALF_PRICE_STACKING,
    sourceUrl: URL.openai,
  },
  {
    id: "openai/gpt-6.2-sol",
    provider: "openai",
    apiName: "gpt-6.2-sol",
    displayName: "GPT-6.2 Sol",
    sizeClass: "mid",
    prices: { inputPerM: 2, outputPerM: 10, cacheReadPerM: 0.1, cacheWritePerM: 2.5 },
    batch: HALF_PRICE_STACKING,
    sourceUrl: URL.openai,
  },
  {
    id: "openai/gpt-6-luna",
    provider: "openai",
    apiName: "gpt-6-luna",
    displayName: "GPT-6 Luna",
    sizeClass: "small",
    prices: { inputPerM: 0.1, outputPerM: 0.5, cacheReadPerM: 0.01, cacheWritePerM: 0.125 },
    batch: HALF_PRICE_STACKING,
    sourceUrl: URL.openai,
  },
  {
    id: "openai/gpt-5.5",
    provider: "openai",
    apiName: "gpt-5.5",
    displayName: "GPT-5.5",
    sizeClass: "flagship",
    legacy: true,
    prices: { inputPerM: 5, outputPerM: 30, cacheReadPerM: 0.5, cacheWritePerM: null },
    batch: HALF_PRICE_STACKING,
    sourceUrl: URL.openai,
  },
  {
    id: "openai/gpt-5.4",
    provider: "openai",
    apiName: "gpt-5.4",
    displayName: "GPT-5.4",
    sizeClass: "mid",
    legacy: true,
    prices: { inputPerM: 2.5, outputPerM: 15, cacheReadPerM: 0.25, cacheWritePerM: null },
    batch: HALF_PRICE_STACKING,
    sourceUrl: URL.openai,
  },
  {
    id: "openai/gpt-5.4-mini",
    provider: "openai",
    apiName: "gpt-5.4-mini",
    displayName: "GPT-5.4 mini",
    sizeClass: "small",
    legacy: true,
    prices: { inputPerM: 0.75, outputPerM: 4.5, cacheReadPerM: 0.075, cacheWritePerM: null },
    batch: HALF_PRICE_STACKING,
    sourceUrl: URL.openai,
  },
  {
    id: "openai/gpt-5.4-nano",
    provider: "openai",
    apiName: "gpt-5.4-nano",
    displayName: "GPT-5.4 nano",
    sizeClass: "small",
    legacy: true,
    prices: { inputPerM: 0.2, outputPerM: 1.25, cacheReadPerM: 0.02, cacheWritePerM: null },
    batch: HALF_PRICE_STACKING,
    sourceUrl: URL.openai,
  },

  // ── Anthropic (5-minute cache writes) ─────────────────────────────────────
  {
    id: "anthropic/claude-opus-5-5",
    provider: "anthropic",
    apiName: "claude-opus-5-5",
    displayName: "Claude Opus 5.5",
    sizeClass: "flagship",
    prices: { inputPerM: 4, outputPerM: 20, cacheReadPerM: 0.2, cacheWritePerM: 5 },
    batch: HALF_PRICE_STACKING,
    sourceUrl: URL.anthropic,
  },
  {
    id: "anthropic/claude-sonnet-5-5",
    provider: "anthropic",
    apiName: "claude-sonnet-5-5",
    displayName: "Claude Sonnet 5.5",
    sizeClass: "mid",
    prices: { inputPerM: 2, outputPerM: 10, cacheReadPerM: 0.1, cacheWritePerM: 2.5 },
    batch: HALF_PRICE_STACKING,
    sourceUrl: URL.anthropic,
  },
  {
    id: "anthropic/claude-haiku-5-5",
    provider: "anthropic",
    apiName: "claude-haiku-5-5",
    displayName: "Claude Haiku 5.5",
    sizeClass: "small",
    prices: { inputPerM: 0.1, outputPerM: 0.5, cacheReadPerM: 0.01, cacheWritePerM: 0.125 },
    longContext: {
      thresholdTokens: 100_000,
      prices: { inputPerM: 0.5, outputPerM: 2.5, cacheReadPerM: 0.05, cacheWritePerM: 0.625 },
    },
    batch: HALF_PRICE_STACKING,
    sourceUrl: URL.anthropic,
  },

  // ── Google Gemini (standard paid tier) ────────────────────────────────────
  {
    id: "google/gemini-4-carbon",
    provider: "google",
    apiName: "gemini-4-carbon",
    displayName: "Gemini 4 Carbon",
    sizeClass: "flagship",
    prices: { inputPerM: 4, outputPerM: 20, cacheReadPerM: 0.2, cacheWritePerM: null },
    batch: HALF_PRICE_STACKING,
    sourceUrl: URL.google,
  },
  {
    id: "google/gemini-3.1-pro-preview",
    provider: "google",
    apiName: "gemini-3.1-pro-preview",
    displayName: "Gemini 3.1 Pro (preview)",
    sizeClass: "flagship",
    legacy: true,
    prices: { inputPerM: 2, outputPerM: 12, cacheReadPerM: 0.2, cacheWritePerM: null },
    longContext: {
      thresholdTokens: 200_000,
      prices: { inputPerM: 4, outputPerM: 18, cacheReadPerM: 0.4, cacheWritePerM: null },
    },
    cacheStoragePerMHour: 4.5,
    // Batch caching is listed "same as Standard": only input/output are discounted.
    batch: { multiplier: 0.5, cacheMultiplier: 1, kind: "batch-api" },
    sourceUrl: URL.google,
  },
  {
    id: "google/gemini-3.8-flash",
    provider: "google",
    apiName: "gemini-3.8-flash",
    displayName: "Gemini 3.8 Flash",
    sizeClass: "mid",
    // Price through 2026-12-31; the page lists $1.50 / $7.50 from 2027-01-01.
    prices: { inputPerM: 0.75, outputPerM: 3.75, cacheReadPerM: 0.075, cacheWritePerM: null },
    cacheStoragePerMHour: 0.5,
    batch: HALF_PRICE_STACKING,
    sourceUrl: URL.google,
  },
  {
    id: "google/gemini-3.5-flash-lite",
    provider: "google",
    apiName: "gemini-3.5-flash-lite",
    displayName: "Gemini 3.5 Flash-Lite",
    sizeClass: "small",
    prices: { inputPerM: 0.3, outputPerM: 2.5, cacheReadPerM: 0.03, cacheWritePerM: null },
    cacheStoragePerMHour: 1,
    batch: HALF_PRICE_STACKING,
    sourceUrl: URL.google,
  },
  {
    id: "google/gemini-3.1-flash-lite",
    provider: "google",
    apiName: "gemini-3.1-flash-lite",
    displayName: "Gemini 3.1 Flash-Lite",
    sizeClass: "small",
    legacy: true,
    prices: { inputPerM: 0.25, outputPerM: 1.5, cacheReadPerM: 0.025, cacheWritePerM: null },
    cacheStoragePerMHour: 1,
    batch: HALF_PRICE_STACKING,
    sourceUrl: URL.google,
  },

  // ── Mistral ───────────────────────────────────────────────────────────────
  {
    id: "mistral/mistral-large-4-0",
    provider: "mistral",
    apiName: "mistral-large-4-0",
    displayName: "Mistral Large 4",
    sizeClass: "flagship",
    prices: { inputPerM: 0.7, outputPerM: 2.1, cacheReadPerM: 0.07, cacheWritePerM: null },
    batch: HALF_PRICE_NO_CACHE,
    sourceUrl: URL.mistral,
  },
  {
    id: "mistral/mistral-small-2603",
    provider: "mistral",
    apiName: "mistral-small-2603",
    displayName: "Mistral Small 4",
    sizeClass: "mid",
    prices: { inputPerM: 0.15, outputPerM: 0.6, cacheReadPerM: null, cacheWritePerM: null },
    batch: HALF_PRICE_NO_CACHE,
    sourceUrl: URL.mistral,
  },
  {
    id: "mistral/ministral-3b-2512",
    provider: "mistral",
    apiName: "ministral-3b-2512",
    displayName: "Ministral 3 (3B)",
    sizeClass: "small",
    prices: { inputPerM: 0.1, outputPerM: 0.1, cacheReadPerM: null, cacheWritePerM: null },
    batch: HALF_PRICE_NO_CACHE,
    sourceUrl: URL.mistral,
  },

  // ── DeepSeek (peak prices; off-peak is 50% off, used as the "can wait" lever) ──
  {
    id: "deepseek/deepseek-v4-pro",
    provider: "deepseek",
    apiName: "deepseek-v4-pro",
    displayName: "DeepSeek V4 Pro",
    sizeClass: "flagship",
    prices: { inputPerM: 1.32, outputPerM: 3.96, cacheReadPerM: 0.044, cacheWritePerM: null },
    batch: { multiplier: 0.5, cacheMultiplier: 0.5, kind: "off-peak" },
    sourceUrl: URL.deepseek,
  },
  {
    id: "deepseek/deepseek-flash",
    provider: "deepseek",
    apiName: "deepseek-flash",
    displayName: "DeepSeek V4.1 Flash",
    sizeClass: "small",
    prices: { inputPerM: 0.3, outputPerM: 1.2, cacheReadPerM: 0.006, cacheWritePerM: null },
    batch: { multiplier: 0.5, cacheMultiplier: 0.5, kind: "off-peak" },
    sourceUrl: URL.deepseek,
  },

  // ── Groq: hosted open-weight models (no prompt caching price published) ───
  {
    id: "groq/openai/gpt-oss-120b",
    provider: "groq",
    apiName: "openai/gpt-oss-120b",
    displayName: "gpt-oss-120b on Groq",
    sizeClass: "flagship",
    prices: { inputPerM: 0.33, outputPerM: 0.71, cacheReadPerM: null, cacheWritePerM: null },
    batch: HALF_PRICE_NO_CACHE,
    sourceUrl: URL.groq,
  },
  {
    id: "groq/qwen/qwen3.8-27b",
    provider: "groq",
    apiName: "qwen/qwen3.8-27b",
    displayName: "Qwen3.8 27B on Groq (preview)",
    sizeClass: "mid",
    legacy: true,
    prices: { inputPerM: 0.8, outputPerM: 4, cacheReadPerM: null, cacheWritePerM: null },
    batch: null, // not on Groq's batch-eligible list
    sourceUrl: URL.groq,
  },
  {
    id: "groq/openai/gpt-oss-20b",
    provider: "groq",
    apiName: "openai/gpt-oss-20b",
    displayName: "gpt-oss-20b on Groq",
    sizeClass: "small",
    prices: { inputPerM: 0.17, outputPerM: 0.36, cacheReadPerM: null, cacheWritePerM: null },
    batch: HALF_PRICE_NO_CACHE,
    sourceUrl: URL.groq,
  },
];

const BY_ID = new Map(MODELS.map((m) => [m.id, m]));

export function getModel(id: string): ModelSpec | undefined {
  return BY_ID.get(id);
}
