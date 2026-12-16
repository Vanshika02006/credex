import { describe, expect, it } from "vitest";
import { workloadLineSchema, workloadSchema, type WorkloadLine } from "./workload";

const valid: WorkloadLine = {
  label: "Support bot",
  modelId: "openai/gpt-5",
  requestsPerMonth: 40_000,
  inputTokens: 3_000,
  outputTokens: 400,
  taskType: "chat",
  quality: "good-enough",
  cachedPrefixShare: 0.7,
  batchableShare: 0,
};

describe("workloadLineSchema", () => {
  it("accepts a well-formed line", () => {
    expect(workloadLineSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects shares outside 0–1", () => {
    expect(workloadLineSchema.safeParse({ ...valid, cachedPrefixShare: 70 }).success).toBe(false);
    expect(workloadLineSchema.safeParse({ ...valid, batchableShare: -0.1 }).success).toBe(false);
  });

  it("rejects unknown task types and fractional request counts", () => {
    expect(workloadLineSchema.safeParse({ ...valid, taskType: "poetry" }).success).toBe(false);
    expect(workloadLineSchema.safeParse({ ...valid, requestsPerMonth: 10.5 }).success).toBe(false);
  });
});

describe("workloadSchema", () => {
  it("requires at least one line", () => {
    expect(workloadSchema.safeParse({ lines: [] }).success).toBe(false);
  });
});
