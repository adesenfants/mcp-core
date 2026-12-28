# mcp-core

A pluggable MCP router on Cloudflare Workers built for **bring-your-own-tools**. Start with a D1 registry, an authenticated `/marketplace` UI, and a 1-click deploy flow, then add your own Cloudflare Worker plugins—or import a custom JSON marketplace—without rewriting the router.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-core)

## Bring Your Own Tools

You do not have to wait for upstream maintainers to ship the exact tool you need. Any Worker that serves `/.well-known/mcp-plugin.json` can register with `mcp-core` using a Bearer token, expose its own MCP tools and web routes, and advertise a `schema_hash` plus `deployed_at` timestamp so the router notices when your code changes. You can also point `/marketplace` at your own `mcp-market-v1` JSON feed to bundle internal tools, team presets, or private forks.

## Why Next-Token Prediction Is Not Enough

Large language models are very good at guessing plausible wording, not at running exact systems. Tokenizers chop numbers, IDs, and words into pieces that do not line up with math or spelling, so a model can drop a carry, miss a letter inside a token, or invent a plausible-looking UUID.

Even when a model writes code or explains a plan, it has no durable memory of what actually ran five minutes ago or whether a teammate just changed an API field. For wiring diagrams, 3D parts, saw cuts, budgets, schedules, and shared notes, guessing the next word is a liability. `mcp-core` pushes that work out to small programs that compute, check, and store results directly.

## What You Get Out of the Box

- **1-click setup:** Creates the `mcp-core-registry` D1 database, runs `migrations/0001_registry.sql` and `migrations/0002_markets.sql`, and asks for `PLUGIN_REGISTER_TOKEN`.
- **Marketplace UI (`/marketplace`):** Sign in with `PLUGIN_REGISTER_TOKEN` (stored in an `HttpOnly` HMAC-signed cookie) to browse plugins, open 1-click deploy links, register deployed Worker URLs, and import custom feeds.
- **Drift checks:** Plugins send `X-Plugin-Deployed-At` and `X-Plugin-Schema-Hash` headers so `mcp-core` can refresh manifests in the background and bump `catalog_version`.
- **Directory & MCP tools:** `GET /registry/directory` and the `core_directory` / `core_catalog` tools report what is available and what is currently installed.
- **Extension guide:** See [`AGENTS.md`](./AGENTS.md) for the manifest format, custom market schema, and security rules.

## Quickstart

1. Click **Deploy to Cloudflare** above.
2. Enter a random `PLUGIN_REGISTER_TOKEN` (for example, `openssl rand -hex 24`).
3. Open `https://<your-core>.workers.dev/marketplace` and sign in with that token.
4. Deploy any plugin below, or add your own Worker URL under **Add Plugin** in the marketplace.

---

## Plugin Directory (19 Plugins)

Each plugin can run on its own or register with `mcp-core`.

### Stateless Compute, Engineering & Logic (13)

| Plugin | What It Does | Everyday Example | 1-Click Deploy |
| :--- | :--- | :--- | :---: |
| **[mcp-plugin-circuit-sim](https://github.com/mdesenfants/mcp-plugin-circuit-sim)** | Breadboard DC solver for MOSFETs, relays, flyback diodes, pots, and 3.3V GPIO | Checking whether a relay coil will fry a switch or brown out when a door lock fires | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-circuit-sim) |
| **[mcp-plugin-qr](https://github.com/mdesenfants/mcp-plugin-qr)** | QR generator for links, Wi-Fi, and vCards with SVG and PNG export | Printing a lobby Wi-Fi sign or business card that scans even with a logo in the middle | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-qr) |
| **[mcp-plugin-3d](https://github.com/mdesenfants/mcp-plugin-3d)** | Parametric 3D CSG builder in mm with a WebGL viewer and STL/OBJ export | Sizing a replacement spacer bushing and checking filament weight before printing | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-3d) |
| **[mcp-plugin-calc](https://github.com/mdesenfants/mcp-plugin-calc)** | Math expression check, unit conversion, recipe/ratio scaling, cron dates, hashes | Scaling a dough recipe, converting metric specs, or checking when a weekly report runs | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-calc) |
| **[mcp-plugin-math](https://github.com/mdesenfants/mcp-plugin-math)** | Derivatives, linear algebra, root/integral/ODE solvers, basic stats | Finding the slope of a cost curve or solving a system of budget equations | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-math) |
| **[mcp-plugin-prolog](https://github.com/mdesenfants/mcp-plugin-prolog)** | Logic rule engine with unification, cuts, lists, and proof traces | Checking "if A is certified for B and B is required on site C, who can sign off?" | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-prolog) |
| **[mcp-plugin-table](https://github.com/mdesenfants/mcp-plugin-table)** | CSV, Markdown, and JSON profiling, filters, pivots, and correlations | Spotting a weird invoice spike in a spreadsheet export or summarizing sales by region | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-table) |
| **[mcp-plugin-decision](https://github.com/mdesenfants/mcp-plugin-decision)** | Weighted scoring, TOPSIS, Pareto checks, AHP ratios, Monte Carlo runs | Stress-testing a bid when steel prices, crew hours, and crane delays all swing at once | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-decision) |
| **[mcp-plugin-markov](https://github.com/mdesenfants/mcp-plugin-markov)** | Markov chain steady states, simulations, fitting, and HMM decoding | Estimating how often a machine cycles between running, waiting, and needing service | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-markov) |
| **[mcp-plugin-logic](https://github.com/mdesenfants/mcp-plugin-logic)** | SAT checks, constraint solvers, state-machine checks, regex audits, schema diffs | Catching an impossible shift schedule or a dead-end state in an approval workflow | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-logic) |
| **[mcp-plugin-quant](https://github.com/mdesenfants/mcp-plugin-quant)** | Linear programming, 2-player games, Bayes updates, loans/runway, queues, A/B | Figuring out how many service techs to staff so wait times stay under ten minutes | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-quant) |
| **[mcp-plugin-maker](https://github.com/mdesenfants/mcp-plugin-maker)** | 1D/2D cut lists with SVG diagrams, wire drop, solar sizing, grades, heat/pipe math | Laying out plywood cuts with saw-blade thickness or checking voltage drop on a long cable run | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-maker) |
| **[mcp-plugin-data](https://github.com/mdesenfants/mcp-plugin-data)** | Shortest paths, time-series checks, text/JSON diffs, text stats, SQL queries | Finding the fastest route between stops or comparing two versions of a config file | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-data) |

### Stateful, AI & Dashboard Plugins (6)

| Plugin | What It Does | Everyday Example | 1-Click Deploy |
| :--- | :--- | :--- | :---: |
| **[mcp-plugin-allowance-kiosk](https://github.com/mdesenfants/mcp-plugin-allowance-kiosk)** | Plain monochrome allowance page with queued redemption requests and YAML export | Letting kids request a payout on a basic screen without changing balances until approved | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-allowance-kiosk) |
| **[mcp-plugin-sim](https://github.com/mdesenfants/mcp-plugin-sim)** | Dice odds, seeded generators, tokens/TOTP, project schedules, stock counts, forecast logs | Tracking spare parts stock, game-night rolls, or whether your confidence estimates match reality | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-sim) |
| **[mcp-plugin-oaf](https://github.com/mdesenfants/mcp-plugin-oaf)** | JSON sheet and entity-graph store with queries, patches, and link traversal | Tracking campaign characters, inventory, or rooms without overwriting unrelated stats | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-oaf) |
| **[mcp-plugin-memory](https://github.com/mdesenfants/mcp-plugin-memory)** | Searchable notes, lists, and linked facts with freshness tracking | Remembering which filter size a building uses and flagging notes that are a year old | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-memory) |
| **[mcp-plugin-plane](https://github.com/mdesenfants/mcp-plugin-plane)** | Plane issue facade with cached projects/states and an edit log | Updating ticket statuses safely and keeping a record of who changed what | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-plane) |
| **[mcp-plugin-judge](https://github.com/mdesenfants/mcp-plugin-judge)** | Structured triage, typed checks, pairwise ranking, reranking, and call counts | Sorting a messy inbox into "task," "note," or "ignore" and ranking proposals fairly | [![Deploy](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-plugin-judge) |

> Heavy workloads—like 3D boolean meshes in `mcp-plugin-3d` or 20,000-trial runs in `mcp-plugin-decision`—are more comfortable on a Workers Paid plan than the free CPU cap.

---

## Core Endpoints

| Endpoint | Auth | Purpose |
| :--- | :---: | :--- |
| `GET /` · `GET /marketplace` | Session Cookie | Marketplace UI for browsing, deploying, connecting, and importing feeds |
| `POST /marketplace/login` · `/logout` | Token / Cookie | Exchanges `PLUGIN_REGISTER_TOKEN` for an `HttpOnly` cookie |
| `POST /mcp` | Public / Access | MCP JSON-RPC 2.0 endpoint (`core_catalog`, `core_directory`, and plugin tools) |
| `GET /.well-known/mcp-catalog.json` | Public | Registered plugins and `catalog_version` |
| `GET /registry/directory` | Public | JSON plugin list (`?category=`, `?include_markets=true`) |
| `GET /POST /registry/markets` | Bearer / Session | List or import `mcp-market-v1` feeds (`https://` only) |
| `POST /registry/markets/:id/sync` | Bearer / Session | Refresh a custom market feed in D1 |
| `DELETE /registry/markets/:id` | Bearer / Session | Remove a custom market |
| `POST /registry/register` · `/discover` | Bearer / Session | Register a plugin manifest or fetch `/.well-known/mcp-plugin.json` |
| `DELETE /registry/plugins/:id` | Bearer / Session | Remove a registered plugin and bump `catalog_version` |
