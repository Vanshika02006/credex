# Tests

All tests use [Vitest](https://vitest.dev) and run in CI on every push to `main` ([.github/workflows/ci.yml](.github/workflows/ci.yml)).

```bash
npm install
npm test            # run once
npm run test:watch  # watch mode
```

Cost-engine tests use round-number fixture models ([src/lib/engine/fixtures.ts](src/lib/engine/fixtures.ts)) so every expected figure can be checked by hand; the arithmetic is written in each test's comments.

## Cost engine: pricing math — `src/lib/engine/cost.test.ts`

| Test | Covers |
|---|---|
| prices a plain workload from per-token list prices | Baseline monthly cost = requests × (input × price + output × price) / 1M |
| applies cache reads and conservative cache writes to the repeated prefix | Cache hit-rate model (one write per 5-min window) and read/write prices |
| ignores caching when the prefix is below the provider minimum | No caching credit for prefixes under 1,024 tokens |
| bills batched requests uncached when batch and caching don't stack | Groq-style rule: deferred traffic gets 50% off but loses the cache |
| switches to long-context prices above the threshold | Long-context price sheets (e.g. Haiku 5.5 over 100K tokens) |

## Cost engine: recommendations — `src/lib/engine/optimize.test.ts`

| Test | Covers |
|---|---|
| **never double-counts: lever savings sum exactly to current minus optimized** | Downgrade + routing + caching + batch = total saving, each ≥ 0 |
| credits caching on the recommended model, not the one being replaced | Caching savings are computed after the downgrade |
| never recommends a model below the user's quality bar | "Must stay frontier" only ever yields tier-1 models and options |
| routes the assumed easy share to the small model when it can't downgrade | Routing lever and its assumed split |
| doesn't route when the recommended model is already small | No routing to yourself |
| skips caching when cache writes would cost more than they save | Low-volume workloads don't get negative "savings" |
| throws on an unknown model | Bad model ids fail loudly |
| totals lines, annualises savings and prices Meterline's 20% separately | Report totals, ×12 annual, Meterline discount kept out of the headline |
| reports an honest low verdict when there's little to save | Under-$50 verdict and "already the cheapest" reason |

## Data integrity — `src/lib/catalog/models.test.ts`

| Test | Covers |
|---|---|
| has unique ids built from provider and API name | Catalog ids are stable and unique |
| covers all six providers with at least two current models each | Brief's provider coverage requirement |
| has sane, sourced prices | Every model has an https source, positive prices, cache read < input |

## Schema validation — `src/lib/workload.test.ts`

| Test | Covers |
|---|---|
| accepts a well-formed line | Happy path |
| rejects shares outside 0–1 | Catches "70" meant as 70% (a common LLM mistake) |
| rejects unknown task types and fractional request counts | Enum and integer checks |
| requires at least one line | Empty workloads rejected |

_LLM-output validation tests (intake parsing and fallback) are added with the intake feature._
