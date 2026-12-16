# Pricing Sources

Every price used by the cost engine ([src/lib/catalog/models.ts](src/lib/catalog/models.ts)), with the official page it was read from. All prices are USD per 1M tokens, standard (non-priority) tier, short-context unless stated.

## OpenAI
- gpt-6.3-astra: input $8.00 / output $40.00 per 1M tokens for prompts ≤ 272K (over 272K: $16.00 / $60.00) — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- gpt-6.2-sol: input $2.00 / output $10.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- gpt-6-luna: input $0.10 / output $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- gpt-5.5 (legacy): input $5.00 / output $30.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- gpt-5.4 (legacy): input $2.50 / output $15.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- gpt-5.4-mini (legacy): input $0.75 / output $4.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- gpt-5.4-nano (legacy): input $0.20 / output $1.25 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- Prompt caching: write $10.00 / read $0.40 (astra), write $2.50 / read $0.10 (sol), write $0.125 / read $0.01 (luna); GPT-5.x: no write price listed / read $0.50, $0.25, $0.075, $0.02 — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- Batch API: 50% off input, output and cached input (batch table) — https://developers.openai.com/api/docs/pricing — checked 2026-12-17

## Anthropic
- Claude Opus 5.5 (`claude-opus-5-5`): input $4.00 / output $20.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
- Claude Sonnet 5.5 (`claude-sonnet-5-5`): input $2.00 / output $10.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
- Claude Haiku 5.5 (`claude-haiku-5-5`): input $0.10 / output $0.50 per 1M tokens for prompts ≤ 100K (over 100K: $0.50 / $2.50) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
- Prompt caching (5-minute writes): write $5.00 / read $0.20 (Opus), write $2.50 / read $0.10 (Sonnet), write $0.125 / read $0.01 (Haiku ≤ 100K; $0.625 / $0.05 over 100K) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
- Batch API: 50% off input and output — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17

## Google Gemini
- gemini-4-carbon: input $4.00 / output $20.00 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-17
- gemini-3.1-pro-preview (legacy/preview): input $2.00 / output $12.00 per 1M tokens for prompts ≤ 200K (over 200K: $4.00 / $18.00) — https://aistudio.google.com/docs/pricing — checked 2026-12-17
- gemini-3.8-flash: input $0.75 / output $3.75 per 1M tokens **through 2026-12-31** (page lists $1.50 / $7.50 from 2027-01-01) — https://aistudio.google.com/docs/pricing — checked 2026-12-17
- gemini-3.5-flash-lite: input $0.30 / output $2.50 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-17
- gemini-3.1-flash-lite (legacy): input $0.25 / output $1.50 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-17
- Context caching: no write surcharge / read $0.20 (Carbon), $0.20 (3.1 Pro ≤ 200K), $0.075 (3.8 Flash), $0.03 (3.5 Flash-Lite), $0.025 (3.1 Flash-Lite); storage $4.50 (3.1 Pro), $0.50 (3.8 Flash), $1.00 (Flash-Lite) per 1M tokens per hour — https://aistudio.google.com/docs/pricing — checked 2026-12-17
- Batch mode: 50% off input and output; batch caching 50% off except 3.1 Pro ("same as Standard") — https://aistudio.google.com/docs/pricing — checked 2026-12-17

## Mistral
- Mistral Large 4 (`mistral-large-4-0`): input $0.70 / output $2.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-17
- Mistral Small 4 (`mistral-small-2603`): input $0.15 / output $0.60 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-17
- Ministral 3 3B (`ministral-3b-2512`): input $0.10 / output $0.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-17
- Prompt caching: no write price listed / read $0.07 (Large 4 only; none listed for Small 4 or Ministral) — https://docs.mistral.ai/inference/pricing — checked 2026-12-17
- Batch: "reduces the price by 50%" — https://mistral.ai/pricing — checked 2026-12-17

## DeepSeek
- deepseek-v4-pro: input $1.32 (cache miss) / output $3.96 per 1M tokens, peak — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-17
- deepseek-flash (served by DeepSeek-V4.1-Flash-1214): input $0.30 (cache miss) / output $1.20 per 1M tokens, peak — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-17
- Prompt caching (automatic): no write surcharge / read $0.044 (V4 Pro), $0.006 (Flash), peak — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-17
- Off-peak: "Off-peak rates are half of the peak rates" (all components) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-17

## Groq (hosted open-weight models)
- openai/gpt-oss-120b: input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-17
- qwen/qwen3.8-27b (preview): input $0.80 / output $4.00 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-17
- openai/gpt-oss-20b: input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-17
- Prompt caching: no price published, so not modelled — https://console.groq.com/docs/models — checked 2026-12-17
- Batch API: "50% cost discount compared to synchronous API pricing"; "does not stack with prompt caching discounts" — https://console.groq.com/docs/batch — checked 2026-12-17

## Judgment calls

| Where | What the page said | What the engine does | Why |
|---|---|---|---|
| OpenAI GPT-6.x | Lists "30m write" and "12h write" columns without defining them | Uses the 30m write price as the cache-write price | Higher than plain input, so it can only understate caching savings |
| Anthropic | Batch and caching both listed | Assumes they stack (50% off cache prices too) | Anthropic documents the discounts as combinable |
| Gemini 3.8 Flash | Price doubles on 2027-01-01 | Uses the current (2026) price | Accurate for the submission week; flagged on the results page as a known change |
| Mistral | Batch discount stated generally, not per model; no cache+batch statement | 50% batch; batched requests billed uncached | Conservative when the page is silent |
| DeepSeek | No batch API; off-peak is 50% off | Uses **peak** prices as list; the "can wait 24h" share runs off-peak | Deferrable traffic can be scheduled off-peak, the same lever as batching |
| DeepSeek | Only two models offered | Flagship = V4 Pro, smallest = V4.1 Flash; no mid tier | The provider doesn't sell a third model |
| Groq | No public price for Llama 3.x ("Contact sales"); Llama 4 not listed | Uses gpt-oss (open-weight) and Qwen instead | Brief asks for an open-weight model on a hosted provider; these have public prices |
| All | Minimum cacheable prefix varies by model | Applies a single 1,024-token minimum | Common floor across providers; shorter prefixes get no caching credit |
| All | Long-context tiers | Modelled where the page gives full figures (astra, Haiku 5.5, 3.1 Pro) | Others listed no long-context rates on the page read |
| Not included | Claude Fable 5.2, Mythos 5.2 (limited availability); Mistral Medium 3.5 (deprecated 2026-10-31) | Not in the catalog | Limited availability or being retired |
