// ============================================================================
// mcp-core (v3.1.0)
// Pluggable, auto-discoverable Cloudflare Workers MCP Core router with:
//   - D1 plugin registry (mcp_plugins + catalog_meta)
//   - Machine-readable plugin directory (GET /registry/directory)
//   - Deployment-timestamp (deployed_at) + SHA-256 schema_hash versioning
//   - Constant-time Bearer token auth on registration & discovery mutations
//   - Passive X-Plugin-Deployed-At drift detection & background refresh
// ============================================================================

import { DIRECTORY_VERSION, OFFICIAL_PLUGIN_DIRECTORY } from "./directory.js";

const BOOT_TIME = new Date().toISOString();

function getRouterInfo(env) {
  return {
    name: "mcp-core",
    version: env?.CORE_VERSION || "3.1.0",
    deployed_at: env?.CORE_DEPLOYED_AT || BOOT_TIME,
    protocol: "mcp-pluggable-v1",
  };
}

function jsonResp(obj, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(obj, null, 2), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...extraHeaders },
  });
}

function jsonRpc(id, body) {
  return new Response(JSON.stringify({ jsonrpc: "2.0", id, ...body }), {
    status: 200,
    headers: { "Content-Type": "application/json", "X-MCP-Core": "mcp-core" },
  });
}

function timingSafeEqual(a, b) {
  const enc = new TextEncoder();
  const ba = enc.encode(String(a || ""));
  const bb = enc.encode(String(b || ""));
  if (ba.length !== bb.length || ba.length === 0) return false;
  let diff = 0;
  for (let i = 0; i < ba.length; i++) diff |= ba[i] ^ bb[i];
  return diff === 0;
}

function requireRegisterAuth(request, env) {
  const expected = env?.PLUGIN_REGISTER_TOKEN;
  if (!expected || expected.startsWith("replace-with-")) {
    return jsonResp(
      { error: "PLUGIN_REGISTER_TOKEN is not configured on mcp-core. Set it as a Worker secret." },
      503
    );
  }
  const auth = request.headers.get("Authorization") || "";
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (!match || !timingSafeEqual(match[1].trim(), expected)) {
    return jsonResp({ error: "Unauthorized: valid Bearer PLUGIN_REGISTER_TOKEN required." }, 401);
  }
  return null;
}

function parseSemver(v) {
  const m = String(v || "0.0.0").match(/^(\d+)\.(\d+)\.(\d+)/);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : [0, 0, 0];
}

function semverGte(actual, minimum) {
  const a = parseSemver(actual);
  const b = parseSemver(minimum);
  for (let i = 0; i < 3; i++) {
    if (a[i] !== b[i]) return a[i] > b[i];
  }
  return true;
}

async function computeSchemaHash(manifest) {
  const canon = JSON.stringify({
    plugin_id: manifest.plugin_id,
    version: manifest.version,
    http_prefixes: manifest.http_prefixes || [],
    tools: manifest.tools || [],
    health_endpoint: manifest.health_endpoint || null,
  });
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(canon));
  return "sha256:" + [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function getCatalogMeta(env) {
  const row = await env.REGISTRY_DB.prepare(
    "SELECT catalog_version, catalog_updated_at FROM catalog_meta WHERE id = 1"
  ).first();
  return row || { catalog_version: 1, catalog_updated_at: BOOT_TIME };
}

async function listPlugins(env) {
  const res = await env.REGISTRY_DB.prepare("SELECT * FROM mcp_plugins ORDER BY plugin_id ASC").all();
  return (res.results || []).map((r) => ({
    plugin_id: r.plugin_id,
    name: r.name,
    version: r.version,
    deployed_at: r.deployed_at,
    min_core_version: r.min_core_version,
    schema_hash: r.schema_hash,
    transport: r.transport,
    binding_name: r.binding_name,
    base_url: r.base_url,
    mcp_endpoint: r.mcp_endpoint || "/mcp",
    http_prefixes: JSON.parse(r.http_prefixes || "[]"),
    tool_prefixes: JSON.parse(r.tool_prefixes || "[]"),
    tools: JSON.parse(r.tools_json || "[]"),
    health_endpoint: r.health_endpoint,
    status: r.status,
    last_seen_at: r.last_seen_at,
    updated_at: r.updated_at,
  }));
}

async function buildDirectoryPayload(env, categoryFilter = null) {
  const installed = await listPlugins(env);
  const byId = new Map(installed.map((p) => [p.plugin_id, p]));
  const cat = categoryFilter ? String(categoryFilter).trim().toLowerCase() : null;
  const plugins = OFFICIAL_PLUGIN_DIRECTORY
    .filter((p) => !cat || p.category === cat)
    .map((p) => {
      const live = byId.get(p.plugin_id);
      return {
        ...p,
        installed: Boolean(live),
        installed_version: live?.version || null,
        installed_deployed_at: live?.deployed_at || null,
        installed_status: live?.status || null,
      };
    });
  return {
    directory_version: DIRECTORY_VERSION,
    core_repo: "https://github.com/mdesenfants/mcp-core",
    total_plugins: plugins.length,
    installed_count: plugins.filter((p) => p.installed).length,
    categories: [...new Set(OFFICIAL_PLUGIN_DIRECTORY.map((p) => p.category))].sort(),
    plugins,
  };
}

async function upsertPlugin(env, manifest) {
  const coreVer = getRouterInfo(env).version;
  const minCore = String(manifest.min_core_version || "3.0.0");
  if (!semverGte(coreVer, minCore)) {
    throw new Error(`Plugin '${manifest.plugin_id}' requires mcp-core >= ${minCore} (current: ${coreVer}).`);
  }

  const transport = manifest.transport || "https";
  let baseUrl = manifest.base_url ? String(manifest.base_url).replace(/\/+$/, "") : null;
  if (transport === "https" && (!baseUrl || !/^https:\/\/[^/\s]+/i.test(baseUrl))) {
    throw new Error("HTTPS plugins must provide a valid https:// base_url.");
  }

  const now = new Date().toISOString();
  const schemaHash = String(manifest.schema_hash || (await computeSchemaHash(manifest)));
  const existing = await env.REGISTRY_DB.prepare(
    "SELECT version, deployed_at, schema_hash, base_url FROM mcp_plugins WHERE plugin_id = ?"
  ).bind(manifest.plugin_id).first();

  const changed = !existing
    || existing.version !== String(manifest.version)
    || existing.deployed_at !== String(manifest.deployed_at)
    || existing.schema_hash !== schemaHash
    || existing.base_url !== baseUrl;

  await env.REGISTRY_DB.prepare(`
    INSERT INTO mcp_plugins (
      plugin_id, name, version, deployed_at, min_core_version, schema_hash,
      transport, binding_name, base_url, mcp_endpoint, http_prefixes, tool_prefixes,
      tools_json, health_endpoint, status, last_seen_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'healthy', ?, ?)
    ON CONFLICT(plugin_id) DO UPDATE SET
      name = excluded.name,
      version = excluded.version,
      deployed_at = excluded.deployed_at,
      min_core_version = excluded.min_core_version,
      schema_hash = excluded.schema_hash,
      transport = excluded.transport,
      binding_name = excluded.binding_name,
      base_url = excluded.base_url,
      mcp_endpoint = excluded.mcp_endpoint,
      http_prefixes = excluded.http_prefixes,
      tool_prefixes = excluded.tool_prefixes,
      tools_json = excluded.tools_json,
      health_endpoint = excluded.health_endpoint,
      status = 'healthy',
      last_seen_at = excluded.last_seen_at,
      updated_at = CASE WHEN ? THEN excluded.updated_at ELSE mcp_plugins.updated_at END
  `).bind(
    String(manifest.plugin_id),
    String(manifest.name || manifest.plugin_id),
    String(manifest.version),
    String(manifest.deployed_at),
    minCore,
    schemaHash,
    transport,
    manifest.binding_name || null,
    baseUrl,
    String(manifest.mcp_endpoint || "/mcp"),
    JSON.stringify(Array.isArray(manifest.http_prefixes) ? manifest.http_prefixes : []),
    JSON.stringify(Array.isArray(manifest.tool_prefixes) ? manifest.tool_prefixes : []),
    JSON.stringify(Array.isArray(manifest.tools) ? manifest.tools : []),
    manifest.health_endpoint || null,
    now,
    now,
    changed ? 1 : 0
  ).run();

  if (changed) {
    await env.REGISTRY_DB.prepare(
      "UPDATE catalog_meta SET catalog_version = catalog_version + 1, catalog_updated_at = ? WHERE id = 1"
    ).bind(now).run();
  }
  const meta = await getCatalogMeta(env);
  return { changed, plugin_id: manifest.plugin_id, version: manifest.version, deployed_at: manifest.deployed_at, catalog_version: meta.catalog_version };
}

async function discoverHttpsPlugin(env, rawUrl) {
  const base = String(rawUrl || "").replace(/\/+$/, "");
  if (!/^https:\/\/[^/\s]+/i.test(base)) throw new Error("Provide a valid https:// plugin URL.");
  const resp = await fetch(base + "/.well-known/mcp-plugin.json");
  if (!resp.ok) throw new Error(`Discovery failed (${resp.status}) at ${base}/.well-known/mcp-plugin.json`);
  const manifest = await resp.json();
  if (!manifest?.plugin_id || !manifest?.version || !manifest?.deployed_at) {
    throw new Error("Plugin manifest missing required fields (plugin_id, version, deployed_at).");
  }
  return upsertPlugin(env, { ...manifest, transport: "https", base_url: base });
}

async function checkPassiveDrift(env, plugin, resp) {
  if (!resp || !plugin?.base_url) return;
  const deployedAt = resp.headers.get("X-Plugin-Deployed-At");
  const schemaHash = resp.headers.get("X-Plugin-Schema-Hash");
  if (!deployedAt && !schemaHash) return;
  try {
    if ((deployedAt && deployedAt !== plugin.deployed_at) || (schemaHash && schemaHash !== plugin.schema_hash)) {
      await discoverHttpsPlugin(env, plugin.base_url);
    } else {
      await env.REGISTRY_DB.prepare(
        "UPDATE mcp_plugins SET last_seen_at = ? WHERE plugin_id = ?"
      ).bind(new Date().toISOString(), plugin.plugin_id).run();
    }
  } catch {}
}

const CORE_TOOLS = [
  {
    name: "core_catalog",
    description: "Inspect mcp-core version, catalog_version, and all auto-discovered plugins currently registered in D1 with their semver, deployed_at timestamps, and schema hashes.",
    annotations: { title: "Inspect MCP Core Plugin Catalog", readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "core_directory",
    description: "Browse the official machine-readable directory of all 19 1-click mcp-plugin-* repositories (with repo URLs, Deploy to Cloudflare links, required bindings, and whether each plugin is installed on this Core).",
    annotations: { title: "Browse Official MCP Plugin Directory", readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      properties: {
        category: { type: "string", description: "Optional filter: engineering, utilities, math, logic, data, quant, dashboard, stateful, ai, integrations." },
      },
    },
  },
];

async function handleMcpPost(request, env, ctx) {
  const publicOrigin = new URL(request.url).origin;
  let rpc;
  try { rpc = await request.json(); } catch {
    return jsonRpc(null, { error: { code: -32700, message: "Invalid JSON-RPC payload" } });
  }
  const { id, method, params } = rpc;

  if (method && method.startsWith("notifications/")) return new Response(null, { status: 202 });
  if (method === "ping") return jsonRpc(id, { result: {} });

  if (method === "initialize") {
    const meta = await getCatalogMeta(env);
    return jsonRpc(id, {
      result: {
        protocolVersion: params?.protocolVersion || "2025-03-26",
        capabilities: { tools: { listChanged: true } },
        serverInfo: { ...getRouterInfo(env), catalog_version: meta.catalog_version },
        instructions: "mcp-core routes MCP tools and HTTP UIs across registered Cloudflare Worker plugins. Call core_catalog to inspect installed plugins or core_directory to browse available 1-click plugins.",
      },
    });
  }

  if (method === "tools/list") {
    const plugins = await listPlugins(env);
    const tools = [...CORE_TOOLS];
    for (const p of plugins) {
      if (p.status !== "healthy") continue;
      for (const t of p.tools) {
        if (t && typeof t === "object" && t.name) tools.push(t);
      }
    }
    return jsonRpc(id, { result: { tools } });
  }

  if (method === "tools/call") {
    const toolName = params?.name || "";
    if (toolName === "core_catalog") {
      const [meta, plugins] = await Promise.all([getCatalogMeta(env), listPlugins(env)]);
      return jsonRpc(id, {
        result: {
          content: [{
            type: "text",
            text: JSON.stringify({ router: getRouterInfo(env), ...meta, plugins }, null, 2),
          }],
        },
      });
    }
    if (toolName === "core_directory") {
      const payload = await buildDirectoryPayload(env, params?.arguments?.category);
      return jsonRpc(id, {
        result: { content: [{ type: "text", text: JSON.stringify(payload, null, 2) }] },
      });
    }

    const plugins = await listPlugins(env);
    const owner = plugins.find(
      (p) => p.status === "healthy" && (
        p.tools.some((t) => (typeof t === "object" ? t.name === toolName : t === toolName)) ||
        p.tool_prefixes.some((pre) => toolName.startsWith(pre))
      )
    );
    if (!owner) {
      return jsonRpc(id, { error: { code: -32601, message: "Unknown tool: " + toolName } });
    }

    const targetUrl = owner.base_url + (owner.mcp_endpoint || "/mcp");
    const resp = await fetch(targetUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Forwarded-Origin": publicOrigin },
      body: JSON.stringify(rpc),
    });
    if (ctx?.waitUntil) ctx.waitUntil(checkPassiveDrift(env, owner, resp));
    return new Response(resp.body, {
      status: resp.status,
      headers: { "Content-Type": "application/json", "X-MCP-Plugin": owner.plugin_id },
    });
  }

  return jsonRpc(id, { error: { code: -32601, message: "Unsupported method: " + method } });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const { pathname } = url;

    if (pathname === "/health" || pathname === "/edge/health") {
      const [meta, plugins] = await Promise.all([getCatalogMeta(env), listPlugins(env)]);
      return jsonResp({
        status: "ok",
        router: getRouterInfo(env),
        catalog_version: meta.catalog_version,
        catalog_updated_at: meta.catalog_updated_at,
        registered_plugins: plugins.length,
        available_directory_plugins: OFFICIAL_PLUGIN_DIRECTORY.length,
        auth_configured: Boolean(env?.PLUGIN_REGISTER_TOKEN && !env.PLUGIN_REGISTER_TOKEN.startsWith("replace-with-")),
        endpoints: {
          mcp: url.origin + "/mcp",
          catalog: url.origin + "/.well-known/mcp-catalog.json",
          directory: url.origin + "/registry/directory",
          register: url.origin + "/registry/register",
          discover: url.origin + "/registry/discover",
        },
      });
    }

    if (pathname === "/.well-known/mcp-catalog.json" || pathname === "/registry/catalog") {
      const [meta, plugins] = await Promise.all([getCatalogMeta(env), listPlugins(env)]);
      return jsonResp({
        router: getRouterInfo(env),
        catalog_version: meta.catalog_version,
        catalog_updated_at: meta.catalog_updated_at,
        registered_plugins: plugins.length,
        plugins,
      });
    }

    if (pathname === "/registry/directory" || pathname === "/.well-known/mcp-directory.json") {
      const payload = await buildDirectoryPayload(env, url.searchParams.get("category"));
      return jsonResp(payload);
    }

    if (pathname === "/registry/register" && request.method === "POST") {
      const authErr = requireRegisterAuth(request, env);
      if (authErr) return authErr;
      try {
        const body = await request.json();
        if (!body?.plugin_id || !body?.version || !body?.deployed_at) {
          return jsonResp({ error: "plugin_id, version, and deployed_at are required." }, 400);
        }
        const res = await upsertPlugin(env, body);
        return jsonResp({ status: "registered", ...res });
      } catch (err) {
        return jsonResp({ error: err.message }, 400);
      }
    }

    if (pathname === "/registry/discover" && request.method === "POST") {
      const authErr = requireRegisterAuth(request, env);
      if (authErr) return authErr;
      try {
        const body = await request.json().catch(() => ({}));
        if (body?.url) {
          const res = await discoverHttpsPlugin(env, body.url);
          return jsonResp({ status: "discovered", ...res });
        }
        const plugins = await listPlugins(env);
        const results = [];
        for (const p of plugins) {
          if (p.base_url) {
            try { results.push(await discoverHttpsPlugin(env, p.base_url)); }
            catch (e) { results.push({ plugin_id: p.plugin_id, error: e.message }); }
          }
        }
        const meta = await getCatalogMeta(env);
        return jsonResp({ status: "refreshed", catalog_version: meta.catalog_version, results });
      } catch (err) {
        return jsonResp({ error: err.message }, 400);
      }
    }

    if (pathname.startsWith("/registry/plugins/") && request.method === "DELETE") {
      const authErr = requireRegisterAuth(request, env);
      if (authErr) return authErr;
      const pluginId = decodeURIComponent(pathname.slice("/registry/plugins/".length)).trim();
      if (!pluginId) return jsonResp({ error: "Missing plugin_id." }, 400);
      const now = new Date().toISOString();
      await env.REGISTRY_DB.batch([
        env.REGISTRY_DB.prepare("DELETE FROM mcp_plugins WHERE plugin_id = ?").bind(pluginId),
        env.REGISTRY_DB.prepare("UPDATE catalog_meta SET catalog_version = catalog_version + 1, catalog_updated_at = ? WHERE id = 1").bind(now),
      ]);
      const meta = await getCatalogMeta(env);
      return jsonResp({ status: "deleted", plugin_id: pluginId, catalog_version: meta.catalog_version });
    }

    if (pathname === "/mcp" || pathname === "/edge/mcp") {
      if (request.method === "POST") return handleMcpPost(request, env, ctx);
      return new Response("Method Not Allowed", { status: 405 });
    }

    const plugins = await listPlugins(env);
    for (const p of plugins) {
      if (p.status !== "healthy" || !p.base_url) continue;
      if (p.http_prefixes.some((pre) => pathname === pre || pathname.startsWith(pre.endsWith("/") ? pre : pre + "/"))) {
        const target = new URL(pathname + url.search, p.base_url);
        const headers = new Headers(request.headers);
        headers.set("X-Forwarded-Origin", url.origin);
        const resp = await fetch(new Request(target.toString(), { method: request.method, headers, body: request.body }));
        if (ctx?.waitUntil) ctx.waitUntil(checkPassiveDrift(env, p, resp));
        return resp;
      }
    }

    return jsonResp({ error: "Not Found", catalog: url.origin + "/.well-known/mcp-catalog.json", directory: url.origin + "/registry/directory" }, 404);
  },
};
