# mcp-core

Pluggable, auto-discoverable **Cloudflare Workers MCP Core Router** with a D1 plugin registry, built-in **authenticated UI Marketplace** (with custom market imports), deployment-timestamp (`deployed_at`) + SHA-256 `schema_hash` versioning, and constant-time Bearer/session auth.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-core)

## Why It Exists (Agent Accuracy Architecture)

Language models are next-token predictors—not exact arithmetic engines, spatial solvers, stateful ledgers, or live registries. Tokenization splits numbers and identifiers across arbitrary boundaries, context windows decay or contradict themselves, and unverified tool routing silently drifts when deployments change.

`mcp-core` treats tool execution as a **systems-engineering boundary**:
- **Schema & deployment drift control:** Tracks `version`, `deployed_at`, and `schema_hash` in D1 so agents never operate against stale tool contracts.
- **Deterministic offloading:** Pairs `mcp-core` with 19 focused `mcp-plugin-*` Workers that return exact MNA circuit diagnostics, AST calculus, Horn-clause proofs, CSG meshes, calibrated probabilities, and audited D1 state.
- **Progressive disclosure & auth:** Exposes a single authenticated `/marketplace` UI and `/registry/directory` index so humans and agents can discover, verify, and wire capabilities without monolithic redeployments.

## Features

- **1-Click Deploy:** Automatically provisions the `mcp-core-registry` D1 database, applies `migrations/0001_registry.sql` and `0002_markets.sql`, and prompts for `PLUGIN_REGISTER_TOKEN`.
- **Authenticated UI Marketplace (`/marketplace`):** Out-of-the-box browser UI unlocked with your `PLUGIN_REGISTER_TOKEN` (HMAC-signed `HttpOnly` session cookie) to browse plugins, launch 1-click deploys, connect deployed plugin URLs, and import custom `mcp-market-v1` JSON feeds.
- **Auto-Discovery & Drift Detection:** Plugins expose `GET /.well-known/mcp-plugin.json` and stamp `X-Plugin-Deployed-At` + `X-Plugin-Schema-Hash` headers. When a plugin is redeployed, `mcp-core` refreshes its manifest asynchronously and bumps `catalog_version`.
- **Machine-Readable Directory:** `GET /registry/directory` and the `core_directory` MCP tool expose all official and imported plugins with live `installed` status.
- **Contributor & Agent Guide:** See [`AGENTS.md`](./AGENTS.md) for wire protocols (`mcp-pluggable-v1`, `mcp-market-v1`), extension templates, and security rules.

## Quickstart (2 Minutes)

1. Click **Deploy to Cloudflare** above to deploy `mcp-core`.
2. When prompted for `PLUGIN_REGISTER_TOKEN`, paste a random secret (e.g., `openssl rand -hex 24`).
3. Open `https://<your-core>.workers.dev/marketplace` and sign in with `PLUGIN_REGISTER_TOKEN`.
4. Deploy any plugin from the Marketplace (or import your own market JSON URL), then register its Worker URL in the **Connect Deployed Plugin** tab.

---

## Plugin Directory (19 Plugins)

Every plugin works standalone or auto-registers with `mcp-core`.

### Stateless Compute, Engineering & Logic (13)

| Plugin | What It Does | Bindings / Optional Env | 1-Click Deploy |
| :--- | :--- | :--- | :---: |
| **[mcp-plugin-circuit-sim](https://github.com/mdesenfants/mcp-plugin-circuit-sim)** | Interactive DC breadboard MNA simulator (MOSFETs, 3.3V/5V SPDT relays, flyback diodes, pots, 3.3V GPIO) | None | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-circuit-sim) |
| **[mcp-plugin-qr](https://github.com/mdesenfants/mcp-plugin-qr)** | Pure-JS decorative QR generator (URL, Wi-Fi, vCard) with 6 themes & SVG/PNG viewer | None | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-qr) |
| **[mcp-plugin-3d](https://github.com/mdesenfants/mcp-plugin-3d)** | Parametric 3D CSG modeler (mm) with WebGL orbit viewer & binary `.stl`/`.obj` export | None | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-3d) |
| **[mcp-plugin-calc](https://github.com/mdesenfants/mcp-plugin-calc)** | Safe math evaluator, unit converter, recipe/shop ratio scaler, date/cron, UUID/token/SHA hash | None | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-calc) |
| **[mcp-plugin-math](https://github.com/mdesenfants/mcp-plugin-math)** | Symbolic calculus, linear algebra (`rref`/`det`/`inv`/`solve`/`eigen`), roots/integrals/ODEs, stats/OLS | None | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-math) |
| **[mcp-plugin-prolog](https://github.com/mdesenfants/mcp-plugin-prolog)** | First-order Horn-clause Prolog engine (`query`, `validate`, SLD `trace`) with built-in stdlib | None | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-prolog) |
| **[mcp-plugin-table](https://github.com/mdesenfants/mcp-plugin-table)** | Single-table CSV/Markdown/JSON profiling, outlier flags, filtering, pivoting, Pearson correlation | None | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-table) |
| **[mcp-plugin-decision](https://github.com/mdesenfants/mcp-plugin-decision)** | Weighted Sum + TOPSIS + Pareto + sensitivity, AHP consistency (`CR <= 0.10`), 20k-trial Monte Carlo | None | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-decision) |
| **[mcp-plugin-markov](https://github.com/mdesenfants/mcp-plugin-markov)** | DTMC analysis (stationary, absorbing, SCC), simulation, MLE fitting, HMM (Viterbi/Forward/Posterior) | None | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-markov) |
| **[mcp-plugin-logic](https://github.com/mdesenfants/mcp-plugin-logic)** | Boolean SAT/truth tables/equiv, finite-domain CSP, FSM verifier, RegExp ReDoS audit, JSON Schema diff | None | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-logic) |
| **[mcp-plugin-quant](https://github.com/mdesenfants/mcp-plugin-quant)** | Simplex LP + shadow prices, 2-player game theory/Nash, Bayes updates, NPV/IRR/runway, M/M/c queue, A/B | None | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-quant) |
| **[mcp-plugin-maker](https://github.com/mdesenfants/mcp-plugin-maker)** | Kerf-aware 1D/2D cut-lists (+ SVG viewer), Ohm/AWG/solar circuits, Haversine/grade geo, heatsink/Peltier/BTU/pipe | Optional `CIRCUIT_SIM_URL` | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-maker) |
| **[mcp-plugin-data](https://github.com/mdesenfants/mcp-plugin-data)** | Graphs (Dijkstra/toposort/PageRank/SCC/MST), time-series/FFT, text/JSON diff & merge3, TF-IDF, SQL sandbox | None | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-data) |

### Stateful, AI & Dashboard Plugins (6)

| Plugin | What It Does | Bindings / Secrets | 1-Click Deploy |
| :--- | :--- | :--- | :---: |
| **[mcp-plugin-allowance-kiosk](https://github.com/mdesenfants/mcp-plugin-allowance-kiosk)** | Monochrome, zero-JS Kindle e-ink allowance dashboard, queued redemption requests & YAML export | D1 | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-allowance-kiosk) |
| **[mcp-plugin-sim](https://github.com/mdesenfants/mcp-plugin-sim)** | Crypto dice & probabilities, seeded procgen, JWT/HMAC/CRC32/TOTP, WBS CPM/PERT, clamped inventory, ADR Brier journal | D1 | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-sim) |
| **[mcp-plugin-oaf](https://github.com/mdesenfants/mcp-plugin-oaf)** | Onions-and-Flagons (OAF) engine-agnostic JSON RPG character sheet & world-entity graph store with JQL & atomic patches | D1 | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-oaf) |
| **[mcp-plugin-memory](https://github.com/mdesenfants/mcp-plugin-memory)** | Semantic shared notes, lists, and free-association link graph with freshness decay | D1, Vectorize (768-dim cosine), Workers AI (+ optional `JUDGE_URL`) | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-memory) |
| **[mcp-plugin-plane](https://github.com/mdesenfants/mcp-plugin-plane)** | Edge MCP facade for Plane REST API v1 with D1 project/state cache & mutation audit log | D1 + Plane API secrets (+ optional `JUDGE_URL`) | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-plane) |
| **[mcp-plugin-judge](https://github.com/mdesenfants/mcp-plugin-judge)** | Workers AI calibrated judgment, inbox triage, swap-debiased Condorcet/beatpath ranking, cross-encoder reranking & telemetry | D1, Workers AI | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-judge) |

> **CPU & Plan Note:** All plugins deploy on Cloudflare Workers. Heavy compute operations (`mcp-plugin-3d` CSG booleans or 20,000-trial `mcp-plugin-decision` Monte Carlo runs) benefit from the Workers Paid plan (`$5/mo`) to avoid the free tier's `10 ms` CPU limit.

---

## Core Endpoints

| Endpoint | Auth | Purpose |
| :--- | :---: | :--- |
| `GET /` · `GET /marketplace` | Session Cookie | Authenticated UI Marketplace (browse, deploy, connect, import markets) |
| `POST /marketplace/login` · `/logout` | Token / Cookie | Exchanges `PLUGIN_REGISTER_TOKEN` for an HMAC-SHA256 `HttpOnly` cookie |
| `POST /mcp` | Public / Access | MCP JSON-RPC 2.0 (`initialize`, `tools/list`, `tools/call`, `core_catalog`, `core_directory`) |
| `GET /.well-known/mcp-catalog.json` | Public | Live `catalog_version`, `catalog_updated_at`, and registered plugins |
| `GET /registry/directory` | Public | Machine-readable JSON directory (`?category=`, `?include_markets=true`) |
| `GET /POST /registry/markets` | Bearer / Session | List or import custom `mcp-market-v1` JSON feeds (SSRF-guarded `https://` only) |
| `POST /registry/markets/:id/sync` | Bearer / Session | Re-fetch and update a custom market feed in D1 |
| `DELETE /registry/markets/:id` | Bearer / Session | Remove a custom market |
| `POST /registry/register` · `/discover` | Bearer / Session | Register a plugin manifest or discover from `https://<plugin>/.well-known/mcp-plugin.json` |
| `DELETE /registry/plugins/:id` | Bearer / Session | Unregister a plugin and bump `catalog_version` |
