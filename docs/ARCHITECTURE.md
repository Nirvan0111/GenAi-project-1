# AI-Powered Restaurant Recommendation Service
## Architecture Document

**Version:** 1.0  
**Date:** February 23, 2025  
**Stack:** Next.js (Frontend) | Node.js (Backend) | LLM Integration

---

## 1. Executive Summary

This document describes the architecture for an AI-powered restaurant recommendation service that filters and ranks restaurants from the Zomato dataset (Hugging Face: `ManikaSaini/zomato-restaurant-recommendation`) based on user preferences, then augments results with LLM-generated reasoning.

**Data Source:** [ManikaSaini/zomato-restaurant-recommendation](https://huggingface.co/datasets/ManikaSaini/zomato-restaurant-recommendation)  
- **Size:** ~51,717 rows | ~574 MB (raw) / ~152 MB (Parquet)  
- **Geography:** Bangalore-focused (30 cities in `listed_in(city)`)

---

## 2. Data Source Schema (Relevant Fields)

| Field | Type | Description | Maps to User Input |
|-------|------|--------------|-------------------|
| `name` | string | Restaurant name | Output |
| `url` | string | Zomato listing URL | Output |
| `address` | string | Full address | Output |
| `location` | string | Area/neighborhood (93 values) | **Location** |
| `listed_in(city)` | string | City (30 values) | **Location** |
| `cuisines` | string | Comma-separated cuisine types | **Cuisine Type** |
| `approx_cost(for two people)` | string | Price range (₹) | **Price Range** |
| `rate` | string | Rating (e.g., "4.1/5") | **Rating** |
| `votes` | int64 | Number of ratings | Ranking signal |
| `rest_type` | string | Restaurant type (93 values) | Optional filter |
| `online_order` | string | Yes/No | Optional filter |
| `book_table` | string | Yes/No | Optional filter |
| `dish_liked` | string | Popular dishes | LLM context |
| `reviews_list` | string | User reviews | LLM context |

---

## 3. System Overview

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           USER INTERFACE (Next.js)                               │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐ │
│  │ Price Range │  │  Location   │  │   Rating    │  │     Cuisine Type        │ │
│  │   Filter    │  │   Filter    │  │   Filter    │  │        Filter           │ │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └───────────┬─────────────┘ │
│         └────────────────┴────────────────┴────────────────────┘               │
│                                    │                                             │
│                                    ▼                                             │
│                         ┌─────────────────────┐                                  │
│                         │   Search / Submit   │                                  │
│                         └──────────┬──────────┘                                  │
└────────────────────────────────────┼─────────────────────────────────────────────┘
                                     │ HTTP/API
                                     ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                        BACKEND (Node.js / API Routes)                             │
│  ┌─────────────────────────────────────────────────────────────────────────────┐ │
│  │  Phase 2: Filter & Rank Service                                             │ │
│  │  • Parse user inputs → query constraints                                    │ │
│  │  • Filter dataset by price, location, rating, cuisine                       │ │
│  │  • Rank by votes, rating, relevance                                         │ │
│  └─────────────────────────────────────────────────────────────────────────────┘ │
│                                     │                                             │
│                                     ▼                                             │
│  ┌─────────────────────────────────────────────────────────────────────────────┐ │
│  │  Phase 3: LLM Reasoning Service (Groq)                                      │ │
│  │  • Build context from top-N candidates + user preferences                   │ │
│  │  • Call Groq LLM API for reasoning                                          │ │
│  │  • Parse structured reasoning per restaurant                                │ │
│  └─────────────────────────────────────────────────────────────────────────────┘ │
└────────────────────────────────────┬─────────────────────────────────────────────┘
                                     │
         ┌───────────────────────────┼───────────────────────────┐
         ▼                           ▼                           ▼
┌─────────────────┐      ┌─────────────────────┐      ┌─────────────────────┐
│  Phase 1:       │      │  LLM Provider API   │      │  Phase 4:            │
│  Data Layer     │      │  (Groq)             │      │  Response Assembly   │
│  • Hugging Face │      │                     │      │  • Merge ranked list │
│  • Local cache  │      │                     │      │  • Attach reasoning  │
│  • Search index │      │                     │      │  • Return to client  │
└─────────────────┘      └─────────────────────┘      └─────────────────────┘
```

---

## 4. End-to-End Data Flow Diagram

```
┌──────────┐     ┌──────────────────────────────────────────────────────────────────┐
│  USER    │     │                        DATA FLOW                                 │
└────┬─────┘     └──────────────────────────────────────────────────────────────────┘
     │
     │ 1. Submits filters: { priceRange, location, rating, cuisineType }
     ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│  NEXT.JS FRONTEND                                                               │
│  • Form validation                                                              │
│  • API call: POST /api/recommend                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
     │
     │ 2. Request payload
     ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│  NODE.JS API ROUTE (/api/recommend)                                              │
└─────────────────────────────────────────────────────────────────────────────────┘
     │
     │ 3. Fetch filtered dataset
     ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│  DATA LAYER (Phase 1)                                                            │
│  • Load from Hugging Face / local Parquet / in-memory cache                      │
│  • Return full or pre-filtered dataset                                           │
└─────────────────────────────────────────────────────────────────────────────────┘
     │
     │ 4. Raw restaurant records
     ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│  FILTER & RANK SERVICE (Phase 2)                                                 │
│  • Filter: price ∈ range, location match, rating ≥ min, cuisine contains type    │
│  • Rank: score = f(rating, votes, relevance)                                      │
│  • Select top-N (e.g., 10–20) for LLM processing                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
     │
     │ 5. Top-N ranked restaurants + user preferences
     ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│  LLM REASONING SERVICE (Phase 3)                                                 │
│  • Build prompt: user prefs + restaurant summaries (name, rating, cuisines,      │
│    dish_liked, approx_cost)                                                       │
│  • Call LLM API with structured output request (JSON)                            │
│  • Parse: [{ restaurant_id, reasoning }]                                         │
└─────────────────────────────────────────────────────────────────────────────────┘
     │
     │ 6. LLM API request
     ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│  EXTERNAL LLM (OpenAI / Anthropic / etc.)                                        │
└─────────────────────────────────────────────────────────────────────────────────┘
     │
     │ 7. LLM response (reasoning per restaurant)
     ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│  RESPONSE ASSEMBLY (Phase 4)                                                     │
│  • Merge: ranked restaurants + LLM reasoning                                     │
│  • Format: [{ name, address, rating, cost, url, reasoning }]                      │
└─────────────────────────────────────────────────────────────────────────────────┘
     │
     │ 8. Final JSON response
     ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│  NEXT.JS FRONTEND                                                                │
│  • Render ranked list with reasoning cards                                       │
│  • Display loading states, errors                                                │
└─────────────────────────────────────────────────────────────────────────────────┘
     │
     ▼
┌──────────┐
│  USER    │  Sees ranked recommendations with AI-generated "why this fits" text
└──────────┘
```

---

## 5. Phase Breakdown

### Phase 1: Data Ingestion & Storage Layer

**What it does:**
- Fetches the Zomato dataset from Hugging Face (or uses pre-downloaded Parquet)
- Normalizes schema (e.g., parse `rate` from "4.1/5" to numeric, parse `approx_cost` to numeric range)
- Exposes a queryable interface (in-memory, SQLite, or lightweight search index)

**Why it exists:**
- Hugging Face datasets are not queryable in real time at scale
- Normalization enables consistent filtering (e.g., "₹300–600" vs raw strings like "300", "400")
- Caching avoids repeated API calls and speeds up development

**Connects to Phase 2:**
- Phase 2 calls the Data Layer to get restaurant records, then applies user filters

**Key design decisions:**
- **Load strategy:** One-time load at startup vs lazy load on first request
- **Storage:** In-memory (simple, 51k rows feasible) vs SQLite (persistent, queryable) vs Elasticsearch/Meilisearch (full-text search)
- **Refresh:** Manual re-sync vs scheduled job to pull dataset updates

---

### Phase 2: Filter & Rank Service

**What it does:**
- Accepts user inputs: `{ priceRange, location, rating, cuisineType }`
- Maps inputs to dataset fields:
  - `priceRange` → `approx_cost(for two people)`
  - `location` → `location` or `listed_in(city)`
  - `rating` → `rate` (min threshold)
  - `cuisineType` → `cuisines` (substring or token match)
- Applies filters and computes a ranking score (e.g., weighted combination of rating, votes, match strength)
- Returns top-N candidates for LLM processing

**Why it exists:**
- LLMs are expensive and slow; sending 51k rows is impractical
- Pre-filtering ensures only relevant restaurants reach the LLM
- Deterministic ranking provides a stable, explainable baseline before LLM reasoning

**Connects to Phase 3:**
- Passes top-N restaurants + user preferences to the LLM service for reasoning generation

**Key design decisions:**
- **Fuzzy matching:** Exact match vs fuzzy (e.g., "North Indian" vs "North Indian, Mughlai")
- **Empty results:** Fallback to relaxed filters vs "no results" message
- **N value:** 10–20 balances LLM cost and user value

---

### Phase 3: LLM Reasoning Service (Groq)

**What it does:**
- Receives top-N restaurants and user preferences
- Builds a prompt containing:
  - User constraints (price, location, rating, cuisine)
  - Per-restaurant summary (name, rating, cuisines, popular dishes, cost)
- Calls the Groq LLM API with a structured output format (e.g., JSON array of `{ restaurant_id, reasoning }`)
- Parses and validates LLM response

**Why it exists:**
- Adds interpretable "why we recommend this" text
- Differentiates the product from a simple filter UI
- Leverages LLM ability to synthesize multiple signals (reviews, dishes, type) into natural language

**Connects to Phase 4:**
- Returns reasoning strings keyed by restaurant; Phase 4 merges with ranked list

**Key design decisions:**
- **Groq model choice:** Which Groq-hosted model to use (e.g., speed vs reasoning depth) — impacts latency and quality
- **Prompt design:** Few-shot examples vs zero-shot; length vs token cost on Groq
- **Fallback:** If Groq API fails or is rate-limited, return recommendations without reasoning vs retry/cache or optional secondary provider

---

### Phase 4: Response Assembly & API Contract

**What it does:**
- Merges ranked restaurant list with LLM reasoning
- Formats final response: `{ recommendations: [{ name, address, rating, cost, url, reasoning }] }`
- Handles partial failures (e.g., some reasoning missing)
- Returns consistent JSON to the frontend

**Why it exists:**
- Single contract for the frontend regardless of backend complexity
- Centralizes error handling and fallback behavior
- Enables future extensions (e.g., pagination, metadata)

**Connects to Frontend:**
- Next.js calls `/api/recommend` and renders the response

**Key design decisions:**
- **Pagination:** Return all top-N vs paginate (e.g., 10 per page)
- **Caching:** Cache full response per input hash for repeat queries

---

### Phase 5: Frontend (Next.js) & UI Page

**What it does:**
- Provides a dedicated recommendation UI page (e.g., `/recommendations`) for the project
- Renders filter form: price range, location dropdown, rating slider, cuisine type
- Submits to `/api/recommend`
- Displays loading state, error state, and success state
- Renders ranked list with cards: name, address, rating, cost, link, and Groq-generated reasoning
- Optionally includes a landing/overview section that explains how the Groq-powered recommendations work

**Why it exists:**
- User-facing interface for the recommendation pipeline, consolidated into a clear, discoverable page
- Demonstrates end-to-end flow from user inputs to Groq LLM-enhanced recommendations
- Server Components can optionally pre-fetch or stream for better UX

**Connects to Backend:**
- Consumes Phase 4 API response

**Key design decisions:**
- **SSR vs CSR:** Client-side for interactivity; optional SSR for SEO/landing and sharable recommendation URLs
- **Streaming:** Stream LLM response from Groq (if supported) for perceived speed and progressive rendering

---

## 6. Technology Stack Summary

| Layer | Technology | Purpose |
|-------|------------|---------|
| Frontend | Next.js 14+ (App Router) | UI, API routes, SSR/CSR |
| Backend | Node.js (Next.js API routes or standalone) | Filter, rank, LLM orchestration |
| Data | Hugging Face Datasets / Parquet | Source dataset |
| Cache/DB | In-memory or SQLite | Queryable restaurant store |
| LLM | OpenAI / Anthropic / Ollama | Reasoning generation |

---

## 7. Key Design Decisions & Tradeoffs

| Decision | Options | Tradeoff |
|----------|---------|----------|
| **Data loading** | In-memory vs SQLite vs search engine | In-memory: simple, fast, 51k rows OK. SQLite: persistent, SQL. Search engine: overkill for initial scope. |
| **Location matching** | Exact vs fuzzy | Exact: predictable. Fuzzy: better UX for typos/variants. |
| **LLM provider** | OpenAI vs Anthropic vs Ollama | OpenAI/Anthropic: quality, cost. Ollama: free, local, lower quality. |
| **Reasoning scope** | Per-restaurant vs batch | Per-restaurant: clearer, more tokens. Batch: cheaper, less granular. |
| **Caching** | None vs response cache | Cache: faster repeat queries, stale data. No cache: always fresh, slower. |
| **Error handling** | Fail fast vs degrade gracefully | Fail fast: simpler. Degrade: return results without reasoning if LLM fails. |
| **Dataset scope** | Bangalore-only vs expand | Current dataset is Bangalore-centric; expansion requires new data source. |

---

## 8. Non-Functional Considerations

- **Latency:** LLM calls add 2–10+ seconds; consider loading states and optional streaming
- **Cost:** LLM tokens scale with N and prompt size; monitor usage
- **Rate limits:** Hugging Face and LLM APIs may throttle; implement retries and backoff
- **Security:** Never expose API keys client-side; keep LLM calls server-side only

---

## 9. Suggested Implementation Order

1. **Phase 1** — Data ingestion, normalization, in-memory store
2. **Phase 2** — Filter & rank logic, unit tests with sample inputs
3. **Phase 5 (basic)** — Minimal Next.js form + display, mock API response
4. **Phase 4** — API route, wire Phase 2 output to response
5. **Phase 3** — LLM integration, prompt tuning
6. **Phase 5 (polish)** — Loading states, error handling, UX improvements

---

## 10. Appendix: Dataset Field Notes

- **`rate`:** String like "4.1/5" or "NEW" — requires parsing; handle missing/invalid
- **`approx_cost(for two people)`:** String like "300", "400" — may need range parsing (e.g., "300-400")
- **`cuisines`:** Comma-separated; "North Indian, Chinese" — use contains or split
- **`location` / `listed_in(city)`:** Categorical; consider dropdowns from distinct values
- **`reviews_list`:** Very long; use only for LLM context if needed, not for filtering
