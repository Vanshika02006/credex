import { z } from "zod";

/**
 * The workload model shared by the manual form, the LLM intake validator,
 * and the cost engine. Keep this the single source of truth.
 */

export const TASK_TYPES = [
  "chat",
  "classification",
  "summarisation",
  "code",
  "rag",
  "agentic",
] as const;
export type TaskType = (typeof TASK_TYPES)[number];

export const TASK_TYPE_LABELS: Record<TaskType, string> = {
  chat: "Chat",
  classification: "Classification / extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "RAG / Q&A",
  agentic: "Agentic / multi-step",
};

export const QUALITY_REQUIREMENTS = ["frontier", "good-enough", "cheapest"] as const;
export type QualityRequirement = (typeof QUALITY_REQUIREMENTS)[number];

export const QUALITY_LABELS: Record<QualityRequirement, string> = {
  frontier: "Must stay frontier",
  "good-enough": "Good enough is fine",
  cheapest: "Cheapest that works",
};

/** Upper bounds keep absurd inputs (and LLM hallucinations) out of the engine. */
export const LIMITS = {
  maxLines: 10,
  maxRequestsPerMonth: 10_000_000_000,
  maxTokensPerRequest: 2_000_000,
  maxLabelLength: 80,
} as const;

const share = z.number().min(0).max(1);

export const workloadLineSchema = z.object({
  label: z.string().trim().min(1).max(LIMITS.maxLabelLength),
  modelId: z.string().min(1),
  requestsPerMonth: z.number().int().min(1).max(LIMITS.maxRequestsPerMonth),
  inputTokens: z.number().int().min(1).max(LIMITS.maxTokensPerRequest),
  outputTokens: z.number().int().min(1).max(LIMITS.maxTokensPerRequest),
  taskType: z.enum(TASK_TYPES),
  quality: z.enum(QUALITY_REQUIREMENTS),
  /** Fraction (0–1) of input tokens that are a repeated prefix (system prompt, shared context). */
  cachedPrefixShare: share,
  /** Fraction (0–1) of requests that can tolerate up to 24h latency. */
  batchableShare: share,
});
export type WorkloadLine = z.infer<typeof workloadLineSchema>;

export const workloadSchema = z.object({
  lines: z.array(workloadLineSchema).min(1).max(LIMITS.maxLines),
});
export type Workload = z.infer<typeof workloadSchema>;
