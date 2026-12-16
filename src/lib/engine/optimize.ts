import type { ModelSpec } from "@/lib/catalog/types";
import {
  QUALITY_LABELS,
  TASK_TYPE_LABELS,
  type QualityRequirement,
  type TaskType,
  type Workload,
  type WorkloadLine,
} from "@/lib/workload";
import { lineMonthlyCost, NO_LEVERS, type Allocation, type LeverFlags } from "./cost";

/**
 * The recommendation engine. Deterministic: same workload + catalog → same report.
 *
 * Lever order (each lever is priced on the state the previous one left behind,
 * so the per-lever savings add up exactly to the total and nothing is counted twice):
 *   1. Downgrade: switch to the cheapest model that meets the quality bar.
 *      Done first because caching or batching a model you're about to drop saves nothing.
 *   2. Routing: if the chosen model isn't already small, send an assumed share of
 *      easy requests to the provider's small model.
 *   3. Caching: cache the repeated prefix, on whatever model(s) now serve the line.
 *   4. Batch: defer the share of traffic that can wait 24h.
 *   5. Meterline committed capacity: a flat 20% off what's left. Reported separately.
 * A lever that would cost money for this workload (e.g. cache writes at low volume) is skipped.
 */

/** 1 = frontier, 2 = strong / good enough, 3 = basic but usable. */
export type QualityTier = 1 | 2 | 3;
export type TierTable = Readonly<Record<string, Partial<Record<TaskType, QualityTier>>>>;

export interface Catalog {
  models: readonly ModelSpec[];
  tiers: TierTable;
}

export const MAX_TIER: Record<QualityRequirement, QualityTier> = {
  frontier: 1,
  "good-enough": 2,
  cheapest: 3,
};

/**
 * Assumed share of a line's requests that are "easy" enough for a small model.
 * Deliberately conservative; see ARCHITECTURE.md for the reasoning.
 */
export const ROUTING_EASY_SHARE: Record<TaskType, number> = {
  classification: 0.4,
  chat: 0.3,
  summarisation: 0.3,
  rag: 0.3,
  code: 0.2,
  agentic: 0.1,
};

export const METERLINE_DISCOUNT = 0.2;
export const HIGH_SAVINGS_THRESHOLD = 1_000;
export const LOW_SAVINGS_THRESHOLD = 50;

export interface LeverSavings {
  downgrade: number;
  routing: number;
  caching: number;
  batch: number;
}

export interface ModelOption {
  model: ModelSpec;
  tier: QualityTier;
  listMonthly: number;
  optimizedMonthly: number;
  tradeoff: string;
}

export interface LineResult {
  line: WorkloadLine;
  current: ModelSpec;
  currentTier: QualityTier | null;
  recommended: ModelSpec;
  routing: { to: ModelSpec; share: number } | null;
  levers: LeverFlags;
  currentMonthly: number;
  optimizedMonthly: number;
  savings: LeverSavings;
  options: ModelOption[];
  reason: string;
}

export type Verdict = "high" | "moderate" | "low";

export interface Report {
  lines: LineResult[];
  currentMonthly: number;
  optimizedMonthly: number;
  monthlySavings: number;
  annualSavings: number;
  byLever: LeverSavings;
  /** Extra monthly saving if the optimized bill ran on Meterline committed capacity. */
  meterlineMonthlySavings: number;
  verdict: Verdict;
}

type Line = WorkloadLine;

function tierOf(catalog: Catalog, modelId: string, task: TaskType): QualityTier | null {
  return catalog.tiers[modelId]?.[task] ?? null;
}

/** Switch caching, then batching, on only if each lowers the bill. */
function bestLevers(line: Line, alloc: readonly Allocation[]): { flags: LeverFlags; costs: number[] } {
  const base = lineMonthlyCost(line, alloc, NO_LEVERS);
  const withCache = lineMonthlyCost(line, alloc, { caching: true, batching: false });
  const caching = withCache < base;
  const afterCache = caching ? withCache : base;
  const withBatch = lineMonthlyCost(line, alloc, { caching, batching: true });
  const batching = withBatch < afterCache;
  return {
    flags: { caching, batching },
    costs: [base, afterCache, batching ? withBatch : afterCache],
  };
}

function optimizedSingle(line: Line, model: ModelSpec): number {
  return bestLevers(line, [{ model, share: 1 }]).costs[2];
}

function eligibleModels(catalog: Catalog, line: Line): ModelSpec[] {
  const max = MAX_TIER[line.quality];
  return catalog.models.filter((m) => {
    const t = tierOf(catalog, m.id, line.taskType);
    return t !== null && t <= max;
  });
}

function pickRoutingTarget(catalog: Catalog, line: Line, from: ModelSpec): ModelSpec | null {
  if (from.sizeClass === "small") return null;
  const fromList = lineMonthlyCost(line, [{ model: from, share: 1 }], NO_LEVERS);
  const candidates = catalog.models
    .filter(
      (m) =>
        m.provider === from.provider &&
        m.sizeClass === "small" &&
        tierOf(catalog, m.id, line.taskType) !== null,
    )
    .map((m) => ({ m, cost: lineMonthlyCost(line, [{ model: m, share: 1 }], NO_LEVERS) }))
    .filter((c) => c.cost < fromList)
    .sort((a, b) => a.cost - b.cost);
  return candidates[0]?.m ?? null;
}

const pct = (x: number) => `${Math.round(x * 100)}%`;

function reasonFor(r: Omit<LineResult, "reason" | "options">, catalog: Catalog): string {
  const task = TASK_TYPE_LABELS[r.line.taskType].toLowerCase();
  const quality = QUALITY_LABELS[r.line.quality].toLowerCase();
  if (r.recommended.id !== r.current.id) {
    const tier = tierOf(catalog, r.recommended.id, r.line.taskType);
    const cut = 1 - r.optimizedMonthly / r.currentMonthly;
    return `${r.recommended.displayName} is rated tier ${tier} for ${task}, which meets "${quality}", and the line costs ${pct(cut)} less on it.`;
  }
  if (r.routing) {
    return `No cheaper model meets "${quality}" for ${task}, so we route an assumed ${pct(r.routing.share)} of easy requests to ${r.routing.to.displayName}.`;
  }
  if (r.levers.caching || r.levers.batching) {
    const used = [r.levers.caching && "prompt caching", r.levers.batching && "batch pricing"]
      .filter(Boolean)
      .join(" and ");
    return `${r.current.displayName} is already the cheapest model that meets your bar; the savings come from ${used}.`;
  }
  return `${r.current.displayName} is already the cheapest option that meets your bar for ${task}. Nothing to change here.`;
}

function tradeoffFor(option: ModelSpec, current: ModelSpec, tier: QualityTier): string {
  const tierText = tier === 1 ? "Frontier quality" : tier === 2 ? "Strong quality" : "Basic quality";
  if (option.id === current.id) return `${tierText}; no migration needed.`;
  const sameProvider = option.provider === current.provider;
  return `${tierText}; ${sameProvider ? "same provider, so a one-line model swap" : "new provider: new API key and prompt re-testing"}.`;
}

export function optimizeLine(line: Line, catalog: Catalog): LineResult {
  const current = catalog.models.find((m) => m.id === line.modelId);
  if (!current) throw new Error(`Unknown model: ${line.modelId}`);

  const currentOnly: Allocation[] = [{ model: current, share: 1 }];
  const s0 = lineMonthlyCost(line, currentOnly, NO_LEVERS);
  const currentOptimized = optimizedSingle(line, current);

  // 1. Downgrade: cheapest eligible model after its own caching/batch, never pricier at list.
  const ranked = eligibleModels(catalog, line)
    .map((m) => ({
      model: m,
      list: lineMonthlyCost(line, [{ model: m, share: 1 }], NO_LEVERS),
      optimized: optimizedSingle(line, m),
    }))
    .sort((a, b) => a.optimized - b.optimized);

  const best = ranked.find((c) => c.model.id !== current.id && c.list <= s0);
  const recommended = best && best.optimized < currentOptimized - 0.005 ? best.model : current;
  const s1 = lineMonthlyCost(line, [{ model: recommended, share: 1 }], NO_LEVERS);

  // 2. Routing.
  let alloc: Allocation[] = [{ model: recommended, share: 1 }];
  let routing: LineResult["routing"] = null;
  const target = pickRoutingTarget(catalog, line, recommended);
  if (target) {
    const share = ROUTING_EASY_SHARE[line.taskType];
    const routed: Allocation[] = [
      { model: recommended, share: 1 - share },
      { model: target, share },
    ];
    // Keep routing only if it still wins once caching/batch are applied to both shapes.
    if (bestLevers(line, routed).costs[2] < bestLevers(line, alloc).costs[2]) {
      alloc = routed;
      routing = { to: target, share };
    }
  }

  // 3 + 4. Caching then batch on the final allocation.
  const { flags, costs } = bestLevers(line, alloc);
  const [s2, s3, s4] = costs;

  const partial = {
    line,
    current,
    currentTier: tierOf(catalog, current.id, line.taskType),
    recommended,
    routing,
    levers: flags,
    currentMonthly: s0,
    optimizedMonthly: s4,
    savings: { downgrade: s0 - s1, routing: s1 - s2, caching: s2 - s3, batch: s3 - s4 },
  };

  const options: ModelOption[] = ranked.slice(0, 3).map((c) => {
    const tier = tierOf(catalog, c.model.id, line.taskType) as QualityTier;
    return {
      model: c.model,
      tier,
      listMonthly: c.list,
      optimizedMonthly: c.optimized,
      tradeoff: tradeoffFor(c.model, current, tier),
    };
  });

  return { ...partial, options, reason: reasonFor(partial, catalog) };
}

export function optimizeWorkload(workload: Workload, catalog: Catalog): Report {
  const lines = workload.lines.map((l) => optimizeLine(l, catalog));
  const sum = (f: (r: LineResult) => number) => lines.reduce((s, r) => s + f(r), 0);

  const currentMonthly = sum((r) => r.currentMonthly);
  const optimizedMonthly = sum((r) => r.optimizedMonthly);
  const monthlySavings = currentMonthly - optimizedMonthly;

  const verdict: Verdict =
    monthlySavings >= HIGH_SAVINGS_THRESHOLD
      ? "high"
      : monthlySavings < LOW_SAVINGS_THRESHOLD
        ? "low"
        : "moderate";

  return {
    lines,
    currentMonthly,
    optimizedMonthly,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    byLever: {
      downgrade: sum((r) => r.savings.downgrade),
      routing: sum((r) => r.savings.routing),
      caching: sum((r) => r.savings.caching),
      batch: sum((r) => r.savings.batch),
    },
    meterlineMonthlySavings: optimizedMonthly * METERLINE_DISCOUNT,
    verdict,
  };
}
