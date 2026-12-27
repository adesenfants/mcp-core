# mcp-core

Pluggable, auto-discoverable **Cloudflare Workers MCP Core Router** with a D1 plugin registry, deployment-timestamp (`deployed_at`) + SHA-256 `schema_hash` versioning, and constant-time Bearer token registration auth.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/mdesenfants/mcp-core)

## Features

- **1-Click Deploy:** Automatically provisions the `mcp-core-registry` D1 database, applies `migrations/0001_registry.sql`, and prompts for `PLUGIN_REGISTER_TOKEN`.
- **Auto-Discovery & Drift Detection:** Plugins expose `GET /.well-known/mcp-plugin.json` and stamp `X-Plugin-Deployed-At` + `X-Plugin-Schema-Hash` headers on responses. When a plugin is redeployed, `mcp-core` refreshes its manifest asynchronously and bumps `catalog_version`.
- **Zero-Config Routing:** Routes both MCP JSON-RPC (`POST /mcp`) and plugin web UIs (such as `/circuit/sim`) through a single endpoint.

## Quickstart (2 Minutes)

1. Click **Deploy to Cloudflare** above.
2. When prompted for `PLUGIN_REGISTER_TOKEN`, paste a random secret (e.g., `openssl rand -hex 24`).
3. Visit `https://<your-worker>.workers.dev/.well-known/mcp-catalog.json` to confirm `mcp-core` is live.
4. Deploy your first 1-click plugin—such as [mcp-plugin-circuit-sim](https://github.com/mdesenfants/mcp-plugin-circuit-sim)—using your Core URL and the same `PLUGIN_REGISTER_TOKEN`.

## Endpoints

| Endpoint | Auth | Purpose |
| :--- | :---: | :--- |
| `POST /mcp` | Public / Access | MCP JSON-RPC 2.0 (`initialize`, `tools/list`, `tools/call`) |
| `GET /.well-known/mcp-catalog.json` | Public | Live `catalog_version`, `catalog_updated_at`, and registered plugins |
| `GET /health` | Public | Core version, `deployed_at`, and registry summary |
| `POST /registry/register` | Bearer | Register or update a plugin manifest |
| `POST /registry/discover` | Bearer | Fetch `/.well-known/mcp-plugin.json` from `{ "url": "https://..." }` (or refresh all) |
| `DELETE /registry/plugins/:id` | Bearer | Unregister a plugin and bump `catalog_version` |
