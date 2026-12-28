// ============================================================================
// Authenticated Marketplace UI Renderer for mcp-core (v3.2.1)
// Self-contained, zero-build HTML/CSS/JS app served at GET /marketplace (and /).
// Uses HttpOnly HMAC-SHA256 session cookie derived from PLUGIN_REGISTER_TOKEN.
// ============================================================================

export function renderMarketplaceHtml({ authenticated, authConfigured, coreVersion, coreOrigin }) {
  const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>MCP Core Marketplace</title>
<style>
  :root{--bg:#0b1120;--panel:#111827;--card:#1e293b;--border:#334155;--text:#f8fafc;--muted:#94a3b8;--accent:#38bdf8;--ok:#34d399;--warn:#fbbf24;--err:#f87171;}
  *{box-sizing:border-box;}
  body{margin:0;font-family:system-ui,-apple-system,sans-serif;background:var(--bg);color:var(--text);min-height:100vh;}
  header{background:var(--panel);border-bottom:1px solid var(--border);padding:14px 20px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;}
  h1{margin:0;font-size:1.15rem;display:flex;align-items:center;gap:8px;}
  .ver{font-size:.75rem;padding:2px 8px;border-radius:99px;background:#1e293b;color:var(--accent);border:1px solid var(--border);}
  main{max-width:1180px;margin:0 auto;padding:20px;}
  .panel{background:var(--panel);border:1px solid var(--border);border-radius:12px;padding:16px;margin-bottom:16px;}
  .login-box{max-width:440px;margin:64px auto;background:var(--panel);border:1px solid var(--border);border-radius:14px;padding:24px;}
  .login-box h2{margin:0 0 8px;font-size:1.2rem;}
  .muted{color:var(--muted);font-size:.86rem;line-height:1.45;}
  input,select{background:#020617;color:var(--text);border:1px solid var(--border);border-radius:8px;padding:8px 11px;font-size:.88rem;}
  input:focus,select:focus{outline:none;border-color:var(--accent);}
  button,.btn{background:var(--accent);color:#0f172a;border:none;border-radius:8px;padding:8px 13px;font-size:.84rem;font-weight:700;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:6px;}
  button.sec,.btn.sec{background:#1e293b;color:var(--text);border:1px solid var(--border);}
  button.danger{background:#7f1d1d;color:#fecaca;}
  button:disabled{opacity:.5;cursor:not-allowed;}
  .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;}
  .spread{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;}
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(310px,1fr));gap:14px;}
  .card{background:var(--card);border:1px solid var(--border);border-radius:12px;padding:15px;display:flex;flex-direction:column;gap:8px;}
  .card h3{margin:0;font-size:1rem;}
  .badge{font-size:.72rem;font-weight:700;padding:2px 8px;border-radius:99px;display:inline-block;}
  .b-ok{background:#064e3b;color:var(--ok);}.b-muted{background:#0f172a;color:var(--muted);border:1px solid var(--border);}
  .b-cat{background:#0c4a6e;color:#7dd3fc;}.b-warn{background:#78350f;color:var(--warn);}
  .tags{display:flex;gap:5px;flex-wrap:wrap;}
  .tag{font-size:.72rem;font-family:ui-monospace,monospace;background:#0f172a;color:#cbd5e1;padding:2px 6px;border-radius:6px;border:1px solid #1e293b;}
  .card-foot{margin-top:auto;padding-top:8px;border-top:1px solid var(--border);display:flex;gap:8px;flex-wrap:wrap;align-items:center;}
  .flash{padding:10px 12px;border-radius:8px;margin-bottom:12px;font-size:.86rem;display:none;}
  .flash.ok{display:block;background:#064e3b;color:#d1fae5;border:1px solid var(--ok);}
  .flash.err{display:block;background:#7f1d1d;color:#fee2e2;border:1px solid var(--err);}
  .tabs{display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap;}
  .tab{background:#1e293b;color:var(--muted);border:1px solid var(--border);}
  .tab.active{background:var(--accent);color:#0f172a;border-color:var(--accent);}
  table{width:100%;border-collapse:collapse;font-size:.85rem;}
  th,td{padding:8px 10px;border-bottom:1px solid var(--border);text-align:left;}
  th{color:var(--muted);font-weight:600;}
  code{font-family:ui-monospace,monospace;font-size:.82rem;}
</style>
</head><body>
<header>
  <h1>MCP Core Marketplace <span class="ver">v${esc(coreVersion)}</span></h1>
  <div class="row">
    <a class="btn sec" href="/.well-known/mcp-catalog.json" target="_blank">Catalog JSON</a>
    ${authenticated ? '<button class="sec" id="logoutBtn">Sign Out</button>' : ''}
  </div>
</header>

<main>
  <div id="flash" class="flash"></div>

  ${!authConfigured ? `
    <div class="login-box">
      <h2>Setup Required</h2>
      <p class="muted"><code>PLUGIN_REGISTER_TOKEN</code> is not configured yet on this <code>mcp-core</code> Worker. Set it as a Cloudflare Worker secret, then reload this page.</p>
    </div>
  ` : !authenticated ? `
    <div class="login-box">
      <h2>Sign In to Marketplace</h2>
      <p class="muted">Enter your <code>PLUGIN_REGISTER_TOKEN</code> to browse plugins, connect deployed Workers, and import custom markets.</p>
      <form id="loginForm" style="display:flex;flex-direction:column;gap:10px;margin-top:14px;">
        <input id="tokenInput" type="password" placeholder="PLUGIN_REGISTER_TOKEN" required autocomplete="current-password" />
        <button type="submit">Unlock Marketplace</button>
      </form>
    </div>
    <script>
      document.getElementById("loginForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const flash = document.getElementById("flash");
        const token = document.getElementById("tokenInput").value.trim();
        const r = await fetch("/marketplace/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });
        if (r.ok) { location.reload(); }
        else {
          const d = await r.json().catch(() => ({}));
          flash.className = "flash err";
          flash.textContent = d.error || "Invalid token.";
        }
      });
    </script>
  ` : `
    <div class="tabs">
      <button class="tab active" data-tab="plugins">Plugins</button>
      <button class="tab" data-tab="markets">Markets (Import Custom)</button>
      <button class="tab" data-tab="connect">Connect Deployed Plugin</button>
    </div>

    <section id="tab-plugins">
      <div class="panel spread">
        <div class="row" style="flex:1;">
          <input id="searchBox" type="search" placeholder="Search plugins, tools, descriptions..." style="min-width:240px;flex:1;" />
          <select id="marketFilter"><option value="">All Markets</option></select>
          <select id="catFilter"><option value="">All Categories</option></select>
          <select id="statusFilter">
            <option value="">All Statuses</option>
            <option value="installed">Installed Only</option>
            <option value="available">Available Only</option>
          </select>
        </div>
        <button class="sec" id="refreshBtn">Refresh</button>
      </div>
      <div id="statsLine" class="muted" style="margin-bottom:12px;">Loading marketplace...</div>
      <div id="pluginGrid" class="grid"></div>
    </section>

    <section id="tab-markets" style="display:none;">
      <div class="panel">
        <h2 style="margin:0 0 8px;font-size:1.05rem;">Import Custom Marketplace Feed</h2>
        <p class="muted" style="margin:0 0 12px;">Add any <code>https://</code> JSON feed following <code>mcp-market-v1</code> (including another <code>mcp-core</code>'s <code>/registry/directory</code> URL).</p>
        <form id="importMarketForm" class="row">
          <input id="mktUrl" type="url" required placeholder="https://example.com/mcp-market.json" style="flex:2;min-width:260px;" />
          <input id="mktName" type="text" placeholder="Optional display name" style="flex:1;min-width:160px;" />
          <button type="submit">Import Market</button>
        </form>
      </div>
      <div class="panel">
        <h2 style="margin:0 0 10px;font-size:1.05rem;">Active Markets</h2>
        <table>
          <thead><tr><th>Market</th><th>Source</th><th>Plugins</th><th>Last Synced</th><th>Actions</th></tr></thead>
          <tbody id="marketsBody"></tbody>
        </table>
      </div>
    </section>

    <section id="tab-connect" style="display:none;">
      <div class="panel">
        <h2 style="margin:0 0 8px;font-size:1.05rem;">Connect a Deployed Plugin Worker</h2>
        <p class="muted" style="margin:0 0 12px;">After clicking <strong>Deploy to Cloudflare</strong> on any plugin, paste its Worker URL below to fetch <code>/.well-known/mcp-plugin.json</code> and register it with <code>${esc(coreOrigin)}</code>.</p>
        <form id="discoverForm" class="row">
          <input id="pluginUrl" type="url" required placeholder="https://mcp-plugin-circuit-sim.your-subdomain.workers.dev" style="flex:1;min-width:280px;" />
          <button type="submit">Discover &amp; Register</button>
        </form>
      </div>
      <div class="panel">
        <h2 style="margin:0 0 10px;font-size:1.05rem;">Installed Plugins in D1</h2>
        <table>
          <thead><tr><th>Plugin ID</th><th>Version</th><th>Deployed At</th><th>Base URL</th><th>Actions</th></tr></thead>
          <tbody id="installedBody"></tbody>
        </table>
      </div>
    </section>

    <script>
      let state = { markets: [], plugins: [], installed: [], categories: [] };
      const flash = document.getElementById("flash");
      function showFlash(msg, isErr = false) {
        flash.className = "flash " + (isErr ? "err" : "ok");
        flash.textContent = msg;
      }
      function esc(s = "") {
        return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
      }

      document.querySelectorAll(".tab").forEach((btn) => {
        btn.onclick = () => {
          document.querySelectorAll(".tab").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          ["plugins","markets","connect"].forEach((t) => {
            document.getElementById("tab-" + t).style.display = btn.dataset.tab === t ? "block" : "none";
          });
        };
      });

      async function loadState() {
        try {
          const r = await fetch("/marketplace/api/overview", { credentials: "same-origin" });
          if (r.status === 401) { location.reload(); return; }
          if (!r.ok) {
            const errTxt = await r.text().catch(() => "");
            throw new Error("HTTP " + r.status + (errTxt ? ": " + errTxt.slice(0, 140) : ""));
          }
          state = await r.json();
          populateFilters();
          renderPlugins();
          renderMarkets();
          renderInstalled();
        } catch (err) {
          document.getElementById("statsLine").textContent = "Failed to load marketplace.";
          showFlash("Load error: " + err.message, true);
        }
      }

      function populateFilters() {
        const mSel = document.getElementById("marketFilter");
        const curM = mSel.value;
        mSel.innerHTML = '<option value="">All Markets (' + state.markets.length + ')</option>' +
          state.markets.map((m) => '<option value="' + esc(m.market_id) + '">' + esc(m.name) + ' (' + m.plugin_count + ')</option>').join("");
        mSel.value = curM;

        const cSel = document.getElementById("catFilter");
        const curC = cSel.value;
        cSel.innerHTML = '<option value="">All Categories</option>' +
          state.categories.map((c) => '<option value="' + esc(c) + '">' + esc(c) + '</option>').join("");
        cSel.value = curC;
      }

      function renderPlugins() {
        const q = document.getElementById("searchBox").value.trim().toLowerCase();
        const mf = document.getElementById("marketFilter").value;
        const cf = document.getElementById("catFilter").value;
        const sf = document.getElementById("statusFilter").value;

        const filtered = state.plugins.filter((p) => {
          if (mf && p.market_id !== mf) return false;
          if (cf && p.category !== cf) return false;
          if (sf === "installed" && !p.installed) return false;
          if (sf === "available" && p.installed) return false;
          if (q) {
            const hay = (p.plugin_id + " " + p.name + " " + p.description + " " + (p.tools || []).join(" ")).toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        });

        document.getElementById("statsLine").textContent =
          "Showing " + filtered.length + " of " + state.plugins.length + " plugins across " + state.markets.length +
          " market(s) · " + state.installed.length + " installed · catalog v" + state.catalog_version;

        const grid = document.getElementById("pluginGrid");
        grid.innerHTML = filtered.map((p) => {
          const statusBadge = p.installed
            ? '<span class="badge b-ok">Installed v' + esc(p.installed_version) + '</span>'
            : '<span class="badge b-muted">Available</span>';
          const bindings = (p.bindings || []).map((b) => '<span class="tag">' + esc(b) + '</span>').join("");
          const tools = (p.tools || []).slice(0, 5).map((t) => '<span class="tag">' + esc(t) + '</span>').join("");
          return '<article class="card">' +
            '<div class="spread"><h3>' + esc(p.name) + '</h3>' + statusBadge + '</div>' +
            '<div class="tags"><span class="badge b-cat">' + esc(p.category) + '</span><span class="badge b-muted">' + esc(p.market_name) + '</span></div>' +
            '<p class="muted" style="margin:0;">' + esc(p.description) + '</p>' +
            (bindings ? '<div class="tags">' + bindings + '</div>' : '') +
            (tools ? '<div class="tags">' + tools + '</div>' : '') +
            '<div class="card-foot">' +
              (p.deploy_url ? '<a class="btn" href="' + esc(p.deploy_url) + '" target="_blank" rel="noopener">Deploy to Cloudflare</a>' : '') +
              (p.repo_url ? '<a class="btn sec" href="' + esc(p.repo_url) + '" target="_blank" rel="noopener">Repo</a>' : '') +
              (p.installed ? '<button class="danger" data-action="uninstall" data-id="' + esc(p.plugin_id) + '">Unregister</button>' : '') +
            '</div></article>';
        }).join("") || '<p class="muted">No plugins match the current filter.</p>';
      }

      function renderMarkets() {
        const body = document.getElementById("marketsBody");
        body.innerHTML = state.markets.map((m) => {
          const actions = m.builtin
            ? '<span class="muted">Built-in</span>'
            : '<button class="sec" data-action="sync-market" data-id="' + esc(m.market_id) + '">Sync</button> ' +
              '<button class="danger" data-action="delete-market" data-id="' + esc(m.market_id) + '">Remove</button>';
          return '<tr><td><strong>' + esc(m.name) + '</strong><br><span class="muted"><code>' + esc(m.market_id) + '</code></span></td>' +
            '<td><code>' + esc(m.url) + '</code>' + (m.last_error ? '<br><span class="badge b-warn">' + esc(m.last_error) + '</span>' : '') + '</td>' +
            '<td>' + m.plugin_count + '</td>' +
            '<td>' + esc(m.last_synced_at ? m.last_synced_at.slice(0, 19).replace("T", " ") + " UTC" : "bundled") + '</td>' +
            '<td>' + actions + '</td></tr>';
        }).join("");
      }

      function renderInstalled() {
        const body = document.getElementById("installedBody");
        body.innerHTML = state.installed.map((p) =>
          '<tr><td><code>' + esc(p.plugin_id) + '</code></td><td>v' + esc(p.version) + '</td>' +
          '<td><code>' + esc(p.deployed_at) + '</code></td><td><code>' + esc(p.base_url || p.binding_name || "-") + '</code></td>' +
          '<td><button class="danger" data-action="uninstall" data-id="' + esc(p.plugin_id) + '">Unregister</button></td></tr>'
        ).join("") || '<tr><td colspan="5" class="muted">No plugins registered yet.</td></tr>';
      }

      document.addEventListener("click", async (e) => {
        const btn = e.target.closest("button[data-action]");
        if (!btn) return;
        const action = btn.dataset.action, id = btn.dataset.id;
        if (action === "sync-market") {
          const r = await fetch("/registry/markets/" + encodeURIComponent(id) + "/sync", { method: "POST" });
          const d = await r.json().catch(() => ({}));
          showFlash(r.ok ? "Synced market '" + id + "' (" + (d.plugin_count ?? 0) + " plugins)." : (d.error || "Sync failed."), !r.ok);
          await loadState();
        } else if (action === "delete-market") {
          const r = await fetch("/registry/markets/" + encodeURIComponent(id), { method: "DELETE" });
          const d = await r.json().catch(() => ({}));
          showFlash(r.ok ? "Removed market '" + id + "'." : (d.error || "Remove failed."), !r.ok);
          await loadState();
        } else if (action === "uninstall") {
          const r = await fetch("/registry/plugins/" + encodeURIComponent(id), { method: "DELETE" });
          const d = await r.json().catch(() => ({}));
          showFlash(r.ok ? "Unregistered plugin '" + id + "' (catalog v" + d.catalog_version + ")." : (d.error || "Unregister failed."), !r.ok);
          await loadState();
        }
      });

      document.getElementById("importMarketForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const url = document.getElementById("mktUrl").value.trim();
        const name = document.getElementById("mktName").value.trim();
        const r = await fetch("/registry/markets", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url, ...(name ? { name } : {}) }),
        });
        const d = await r.json().catch(() => ({}));
        if (r.ok) {
          document.getElementById("mktUrl").value = "";
          document.getElementById("mktName").value = "";
          showFlash("Imported market '" + d.name + "' with " + d.plugin_count + " plugins.");
          await loadState();
        } else {
          showFlash(d.error || "Import failed.", true);
        }
      });

      document.getElementById("discoverForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const url = document.getElementById("pluginUrl").value.trim();
        const r = await fetch("/registry/discover", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url }),
        });
        const d = await r.json().catch(() => ({}));
        if (r.ok) {
          document.getElementById("pluginUrl").value = "";
          showFlash("Registered '" + d.plugin_id + "' v" + d.version + " (catalog v" + d.catalog_version + ").");
          await loadState();
        } else {
          showFlash(d.error || "Discovery failed.", true);
        }
      });

      const lo = document.getElementById("logoutBtn");
      if (lo) lo.onclick = async () => {
        await fetch("/marketplace/logout", { method: "POST" });
        location.reload();
      };
      ["searchBox","marketFilter","catFilter","statusFilter"].forEach((id) => {
        document.getElementById(id).addEventListener("input", renderPlugins);
        document.getElementById(id).addEventListener("change", renderPlugins);
      });
      document.getElementById("refreshBtn").onclick = loadState;
      loadState();
    </script>
  `}
</main>
</body></html>`;
}
