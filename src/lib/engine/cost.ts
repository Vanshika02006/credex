import type { ModelSpec, PriceSheet } from "@/lib/catalog/types";
import type { WorkloadLine } from "@/lib/workload";

/**
 * Pure pricing math. No recommendations here: given a model, a request count
 * and which levers are switched on, return the monthly bill.
 */

/** 30 days × 24 h × 12 five-minute windows: worst-case number of cache writes per month. */
export const CACHE_WINDOWS_PER_MONTH = 8_640;
/** Most providers won't cache prefixes shorter than ~1,024 tokens. */
export const MIN_CACHEABLE_PREFIX_TOKENS = 1_024;
export const HOURS_PER_MONTH = 730;

export interface LeverFlags {
  caching: boolean;
  batching: boolean;
}

export const NO_LEVERS: LeverFlags = { caching: false, batching: false };

export type CostInput = Pick<
  WorkloadLine,
  "inputTokens" | "outputTokens" | "cachedPrefixShare" | "batchableShare"
>;

/** A share of a line's requests served by one model (routing splits a line across two). */
export interface Allocation {
  model: ModelSpec;
  share: number;
}

const PER_M = 1_000_000;

function sheetFor(model: ModelSpec, inputTokens: number): PriceSheet {
  const long = model.longContext;
  return long && inputTokens > long.thresholdTokens ? long.prices : model.prices;
}

export function cacheablePrefixTokens(line: CostInput): number {
  return line.inputTokens * line.cachedPrefixShare;
}

/**
 * Share of cache-using requests that hit the cache. Conservative: we assume one cache
 * write per five-minute window all month (no credit for TTL refresh on hits), so
 * low-volume workloads see mostly writes.
 */
export function cacheHitRate(cacheUsingRequests: number): number {
  if (cacheUsingRequests <= 0) return 0;
  return 1 - Math.min(1, CACHE_WINDOWS_PER_MONTH / cacheUsingRequests);
}

/** Monthly USD cost of `requests` requests of this line on one model. */
export function modelMonthlyCost(
  line: CostInput,
  model: ModelSpec,
  requests: number,
  flags: LeverFlags,
): number {
  if (requests <= 0) return 0;

  const p = sheetFor(model, line.inputTokens);
  const prefix = cacheablePrefixTokens(line);
  const caching =
    flags.caching && p.cacheReadPerM !== null && prefix >= MIN_CACHEABLE_PREFIX_TOKENS;

  const batch = flags.batching ? model.batch : null;
  const batchedRequests = batch ? requests * line.batchableShare : 0;
  const syncRequests = requests - batchedRequests;
  const batchedCanCache = caching && batch !== null && batch.cacheMultiplier !== null;

  const uncachedPerRequest =
    (line.inputTokens * p.inputPerM + line.outputTokens * p.outputPerM) / PER_M;

  if (!caching) {
    return syncRequests * uncachedPerRequest + batchedRequests * uncachedPerRequest * (batch?.multiplier ?? 1);
  }

  const cacheUsing = syncRequests + (batchedCanCache ? batchedRequests : 0);
  const hit = cacheHitRate(cacheUsing);
  const readPerM = p.cacheReadPerM as number;
  const writePerM = p.cacheWritePerM ?? p.inputPerM;

  const restPerRequest =
    ((line.inputTokens - prefix) * p.inputPerM + line.outputTokens * p.outputPerM) / PER_M;
  const prefixPerRequest = (prefix * (hit * readPerM + (1 - hit) * writePerM)) / PER_M;

  let total = syncRequests * (restPerRequest + prefixPerRequest);
  if (batch && batchedRequests > 0) {
    total += batchedCanCache
      ? batchedRequests *
        (restPerRequest * batch.multiplier + prefixPerRequest * (batch.cacheMultiplier as number))
      : batchedRequests * uncachedPerRequest * batch.multiplier;
  }

  if (model.cacheStoragePerMHour) {
    // One cached prefix kept alive all month.
    total += (prefix / PER_M) * model.cacheStoragePerMHour * HOURS_PER_MONTH;
  }
  return total;
}

/** Monthly cost of a whole line, possibly split across models by routing. */
export function lineMonthlyCost(
  line: CostInput & Pick<WorkloadLine, "requestsPerMonth">,
  allocations: readonly Allocation[],
  flags: LeverFlags,
): number {
  return allocations.reduce(
    (sum, a) => sum + modelMonthlyCost(line, a.model, line.requestsPerMonth * a.share, flags),
    0,
  );
}
