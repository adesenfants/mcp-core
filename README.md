# mcp-core

Pluggable, auto-discoverable **Cloudflare Workers MCP Core Router** with a D1 plugin registry, deployment-timestamp (`deployed_at`) + SHA-256 `schema_hash` versioning, machine-readable plugin directory, and constant-time Bearer token registration auth.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-core)

## Features

- **1-Click Deploy:** Automatically provisions the `mcp-core-registry` D1 database, applies `migrations/0001_registry.sql`, and prompts for `PLUGIN_REGISTER_TOKEN`.
- **Auto-Discovery & Drift Detection:** Plugins expose `GET /.well-known/mcp-plugin.json` and stamp `X-Plugin-Deployed-At` + `X-Plugin-Schema-Hash` headers on responses. When a plugin is redeployed, `mcp-core` refreshes its manifest asynchronously and bumps `catalog_version`.
- **Machine-Readable Directory:** `GET /registry/directory` (and the `core_directory` MCP tool) lists all 19 official plugins, required bindings, 1-click deploy URLs, and live `installed` status against D1.
- **Zero-Config Routing:** Routes both MCP JSON-RPC (`POST /mcp`) and plugin web UIs (such as `/circuit/sim`, `/3d/view`, `/qr/view`, `/allowance/kiosk`) through a single endpoint.

## Quickstart (2 Minutes)

1. Click **Deploy to Cloudflare** above to deploy `mcp-core`.
2. When prompted for `PLUGIN_REGISTER_TOKEN`, paste a random secret (e.g., `openssl rand -hex 24`).
3. Visit `https://<your-core>.workers.dev/.well-known/mcp-catalog.json` to confirm `mcp-core` is live.
4. Click **Deploy to Cloudflare** on any plugin below, entering your `CORE_ROUTER_URL` and the same `PLUGIN_REGISTER_TOKEN` so it auto-registers on first request.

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
| `POST /mcp` | Public / Access | MCP JSON-RPC 2.0 (`initialize`, `tools/list`, `tools/call`, `core_catalog`, `core_directory`) |
| `GET /.well-known/mcp-catalog.json` | Public | Live `catalog_version`, `catalog_updated_at`, and registered plugins |
| `GET /registry/directory` | Public | Machine-readable JSON directory of all 19 official plugins + live `installed` status (`?category=` filter) |
| `GET /.well-known/mcp-directory.json` | Public | Alias for `GET /registry/directory` |
| `GET /health` | Public | Core version, `deployed_at`, and registry/directory summary |
| `POST /registry/register` | Bearer | Register or update a plugin manifest |
| `POST /registry/discover` | Bearer | Fetch `/.well-known/mcp-plugin.json` from `{ "url": "https://..." }` (or refresh all) |
| `DELETE /registry/plugins/:id` | Bearer | Unregister a plugin and bump `catalog_version` |
