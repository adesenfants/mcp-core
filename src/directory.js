// ============================================================================
// Official Plugin Directory for mcp-core
// Machine-readable catalog of all 19 official 1-click Cloudflare Worker plugins.
// ============================================================================

const DEPLOY_BASE = "https://deploy.workers.cloudflare.com/?url=";

function entry(plugin_id, repo_name, category, name, description, { bindings = [], optional_env = [], http_prefixes = [], tools = [] } = {}) {
  const repo_url = `https://github.com/mdesenfants/${repo_name}`;
  return {
    plugin_id,
    repo: `mdesenfants/${repo_name}`,
    name,
    category,
    description,
    repo_url,
    deploy_url: `${DEPLOY_BASE}${repo_url}`,
    manifest_path: "/.well-known/mcp-plugin.json",
    bindings,
    optional_env,
    http_prefixes,
    tools,
  };
}

export const DIRECTORY_VERSION = "1.0.0";

export const OFFICIAL_PLUGIN_DIRECTORY = [
  // Stateless Compute, Engineering & Logic (13)
  entry("circuit-sim", "mcp-plugin-circuit-sim", "engineering", "DC Breadboard Simulator",
    "Interactive low-voltage DC breadboard MNA simulator (MOSFETs, 3.3V/5V SPDT relays, flyback diodes, potentiometers, 3.3V GPIO).",
    { http_prefixes: ["/circuit"], tools: ["circuit_simulate"] }),
  entry("qr", "mcp-plugin-qr", "utilities", "Decorative QR Code Generator",
    "Pure-JS decorative QR generator (URL, Wi-Fi, vCard) with 6 themes and interactive SVG/PNG viewer.",
    { http_prefixes: ["/qr"], tools: ["qr_generate", "qr_wifi", "qr_vcard"] }),
  entry("model3d", "mcp-plugin-3d", "engineering", "Parametric 3D CSG Modeler",
    "Pure-JS BSP CSG 3D modeler (mm) with WebGL orbit viewer, filament estimates, and binary .stl/.obj export.",
    { http_prefixes: ["/3d"], tools: ["model3d_build", "model3d_measure", "model3d_presets"] }),
  entry("calc", "mcp-plugin-calc", "utilities", "Calculator, Units, Scale, Dates & IDs",
    "Safe math evaluator, unit converter, recipe/shop ratio scaler, date/cron calculator, and Web Crypto UUID/token/SHA hash.",
    { http_prefixes: ["/calc"], tools: ["calc_eval", "calc_convert", "calc_scale", "calc_date", "calc_id_hash"] }),
  entry("math", "mcp-plugin-math", "math", "Symbolic Calculus, Linear Algebra, Solvers & Stats",
    "Symbolic differentiation/simplification, linear algebra (rref/det/inv/solve/eigen), roots/integrals/ODEs, and stats/OLS.",
    { http_prefixes: ["/math"], tools: ["math_symbolic", "math_linalg", "math_solve", "math_stats"] }),
  entry("prolog", "mcp-plugin-prolog", "logic", "First-Order Prolog Logic Engine",
    "Horn-clause Prolog interpreter with SLD resolution, unification, cut (!), arithmetic, stdlib, and proof tracing.",
    { http_prefixes: ["/prolog"], tools: ["prolog_query", "prolog_validate", "prolog_trace"] }),
  entry("table", "mcp-plugin-table", "data", "Tabular Profile, Query, Pivot & Correlate",
    "Single-table CSV/Markdown/JSON profiling, IQR/z-score outlier flags, filtering, grouping, pivoting, and Pearson correlation.",
    { http_prefixes: ["/table"], tools: ["table_profile", "table_query", "table_pivot", "table_correlate"] }),
  entry("decision", "mcp-plugin-decision", "quant", "Decision Matrix, AHP & Monte Carlo",
    "Weighted Sum + TOPSIS + Pareto + weight-flip sensitivity, AHP consistency (CR <= 0.10), and 20k-trial Monte Carlo.",
    { http_prefixes: ["/decision"], tools: ["decision_matrix", "decision_ahp", "decision_montecarlo"] }),
  entry("markov", "mcp-plugin-markov", "quant", "Markov Chain & HMM Suite",
    "DTMC analysis (stationary, absorbing, SCC), trajectory simulation, MLE fitting, and HMM (Viterbi/Forward/Posterior).",
    { http_prefixes: ["/markov"], tools: ["markov_analyze", "markov_simulate", "markov_fit", "markov_hmm"] }),
  entry("logic", "mcp-plugin-logic", "logic", "Formal Verification (SAT, CSP, FSM, Regex, Schema)",
    "Boolean SAT/truth tables/equivalence, finite-domain CSP, FSM verifier, RegExp ReDoS auditor, and JSON Schema validator/diff.",
    { http_prefixes: ["/logic"], tools: ["logic_sat", "logic_cp", "logic_fsm", "logic_regex", "logic_schema"] }),
  entry("quant", "mcp-plugin-quant", "quant", "Quant Lab (LP, Game, Bayes, Finance, Queue, A/B)",
    "Two-phase Simplex LP + shadow prices, 2-player game theory/Nash, Bayesian updating, NPV/IRR/runway, M/M/c queue, A/B tests.",
    { http_prefixes: ["/quant"], tools: ["quant_lp", "quant_game", "quant_bayes", "quant_finance", "quant_queue", "quant_ab"] }),
  entry("maker", "mcp-plugin-maker", "engineering", "Maker Lab (Cut-List SVG, Circuits, Geo, Thermo)",
    "Kerf-aware 1D/2D cut-lists (+ SVG viewer), Ohm/AWG/solar circuits, Haversine/grade geo, heatsink/Peltier/BTU/pipe drop.",
    { optional_env: ["CIRCUIT_SIM_URL"], http_prefixes: ["/maker"], tools: ["maker_cutlist", "maker_circuit", "maker_geo", "maker_thermo"] }),
  entry("data", "mcp-plugin-data", "data", "Data Lab (Graphs, Time-Series, Diff, Text, SQL)",
    "Weighted graphs (Dijkstra/toposort/PageRank/SCC/MST), time-series/FFT, text/JSON diff & merge3, TF-IDF, in-memory SQL.",
    { http_prefixes: ["/data"], tools: ["data_graph", "data_timeseries", "data_diff", "data_text", "data_sql"] }),

  // Stateful, AI & Dashboard Plugins (6)
  entry("allowance-kiosk", "mcp-plugin-allowance-kiosk", "dashboard", "Kindle E-Ink Allowance Kiosk",
    "Monochrome, zero-JS Kindle e-ink allowance dashboard backed by D1 with queued redemption requests and YAML export.",
    { bindings: ["d1:OAF_DB"], http_prefixes: ["/allowance"], tools: [] }),
  entry("sim", "mcp-plugin-sim", "stateful", "Sim Lab (Dice, Procgen, Crypto, WBS, Inventory, ADR)",
    "Crypto dice & probabilities, seeded procgen, JWT/HMAC/CRC32/TOTP, D1 WBS CPM/PERT, clamped inventory, ADR Brier journal.",
    { bindings: ["d1:SIM_DB"], http_prefixes: ["/sim"], tools: ["sim_dice", "sim_procgen", "sim_crypto", "sim_wbs", "sim_inventory", "sim_adr"] }),
  entry("oaf", "mcp-plugin-oaf", "stateful", "Onions-and-Flagons (OAF) RPG Entity & Graph Store",
    "Engine-agnostic JSON character sheet & world-entity graph store in D1 with JQL querying, atomic patches, and BFS traversal.",
    { bindings: ["d1:OAF_DB"], http_prefixes: ["/oaf"], tools: ["oaf_upsert", "oaf_get", "oaf_patch", "oaf_jql", "oaf_link", "oaf_graph"] }),
  entry("memory", "mcp-plugin-memory", "ai", "Semantic Shared Memory",
    "Shared notes, lists, and free-association link graph backed by D1, Vectorize (768-dim cosine), and Workers AI with freshness decay.",
    { bindings: ["d1:MEMORY_DB", "vectorize:MEMORY_VEC", "ai:AI"], optional_env: ["JUDGE_URL"], http_prefixes: ["/memory"], tools: ["memory_upsert", "memory_patch", "memory_search", "memory_link"] }),
  entry("plane", "mcp-plugin-plane", "integrations", "Plane Task & Issue Facade",
    "Edge MCP facade for Plane REST API v1 with D1 project/state caching, audit logging, and optional cross-encoder issue reranking.",
    { bindings: ["d1:PLANE_DB"], optional_env: ["PLANE_BASE_URL", "PLANE_WORKSPACE_SLUG", "PLANE_API_KEY", "CF_ACCESS_CLIENT_ID", "CF_ACCESS_CLIENT_SECRET", "JUDGE_URL"], http_prefixes: ["/plane"], tools: ["plane_query", "plane_issue", "plane_config"] }),
  entry("judge", "mcp-plugin-judge", "ai", "AI Judge, Triage, Beatpath Ranker & Rerank",
    "Workers AI calibrated judgment, inbox triage, swap-debiased Condorcet/beatpath list ranking, cross-encoder reranking & D1 telemetry.",
    { bindings: ["d1:CLEF_DB", "ai:AI"], http_prefixes: ["/judge"], tools: ["judge_evaluate", "judge_triage", "judge_rank"] }),
];
