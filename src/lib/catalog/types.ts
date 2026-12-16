export const PROVIDERS = ["openai", "anthropic", "google", "mistral", "deepseek", "groq"] as const;
export type ProviderId = (typeof PROVIDERS)[number];

export const PROVIDER_LABELS: Record<ProviderId, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google Gemini",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  groq: "Groq (open-weight)",
};

export type SizeClass = "flagship" | "mid" | "small";

/** All prices are USD per 1M tokens. */
export interface PriceSheet {
  inputPerM: number;
  outputPerM: number;
  /** Price of a cached-prefix read. null = the provider offers no prompt caching for this model. */
  cacheReadPerM: number | null;
  /** Price of writing the prefix into the cache. null = no surcharge (writes billed as normal input). */
  cacheWritePerM: number | null;
}

export interface BatchPricing {
  /** Multiplier applied to normal input/output prices for deferred traffic (0.5 = 50% off). */
  multiplier: number;
  /**
   * Multiplier applied to cache read/write prices for deferred traffic.
   * null = deferred requests cannot use the cache and are billed uncached (e.g. Groq).
   */
  cacheMultiplier: number | null;
  /** "batch-api" = a 24h batch endpoint; "off-peak" = time-of-day pricing (DeepSeek). */
  kind: "batch-api" | "off-peak";
}

export interface ModelSpec {
  /** Stable id used across the app: `${provider}/${apiName}`. */
  id: string;
  provider: ProviderId;
  apiName: string;
  displayName: string;
  sizeClass: SizeClass;
  /** Older or preview model: selectable as "what I run today", still eligible for recommendations. */
  legacy?: boolean;
  prices: PriceSheet;
  /** Higher price sheet for requests whose prompt exceeds a threshold. */
  longContext?: { thresholdTokens: number; prices: PriceSheet };
  /** Explicit-cache storage, USD per 1M tokens per hour (Gemini). */
  cacheStoragePerMHour?: number;
  batch: BatchPricing | null;
  /** Official page each figure was read from; mirrored in PRICING_SOURCES.md. */
  sourceUrl: string;
}
