# Build Log

## Day 1 — 2026-12-16
**Hours worked:** _TODO_
**Shipped today:** Read the brief end to end, listed every deliverable, and drafted a day-by-day plan.
**Learned:** _TODO_
**Stuck on:** _TODO_
**Tomorrow:** Scaffold the app, set up CI, deploy an empty shell, book customer conversations.

## Day 2 — 2026-12-17
**Hours worked:** _TODO_
**Shipped today:** Next.js 16 + TypeScript + Tailwind scaffold; Vitest; GitHub Actions CI (lint, type-check, test), green; public repo. Zod workload schema shared by the form, the LLM intake validator and the cost engine. Pricing for 23 models across 6 providers read from official pages → PRICING_SOURCES.md. Cost engine (pricing math + lever optimizer) with 17 engine/catalog tests, including the no-double-counting test.
**Learned:** Next 16 generates `LayoutProps`/`PageProps` types, so a bare `tsc` fails in CI; type-check now runs `next typegen` first. Pricing moved a lot from what I expected: OpenAI is on GPT-6.x, DeepSeek sells only two models and has off-peak pricing instead of a batch API, Groq's batch discount doesn't stack with caching, and Gemini 3.8 Flash doubles in price on 2027-01-01. _TODO: add your own_
**Stuck on:** _TODO_
**Tomorrow:** MODEL_TIERS.md with a benchmark source for every placement; workload form with state persisted across reloads.

<!-- Assumptions (brief says: no questions, write assumptions here) -->
## Assumptions
- Deadline taken as 2026-12-21 23:59 IST (from the invitation email), the earlier of the two readings.
- Users are assumed to use no caching or batching today (the brief says most teams don't); the baseline is list price.
- Cache hit rate: one cache write per 5-minute window all month, no credit for TTL refreshes. Understates caching savings on purpose.
- Routing split: an assumed share of "easy" requests per task type (classification 40%, chat/summarisation/RAG 30%, code 20%, agentic 10%), sent only to a small model from the same provider.
- Meterline's committed-capacity discount: a flat 20% applied to the optimized bill, shown separately from the headline savings.
- DeepSeek's "can wait 24h" lever uses its 50% off-peak pricing, because it has no batch API.
