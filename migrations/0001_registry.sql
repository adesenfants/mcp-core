-- D1 Plugin Registry & Catalog Versioning Schema for mcp-core

CREATE TABLE IF NOT EXISTS mcp_plugins (
  plugin_id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  version TEXT NOT NULL,
  deployed_at TEXT NOT NULL,
  min_core_version TEXT NOT NULL DEFAULT '3.0.0',
  schema_hash TEXT NOT NULL,
  transport TEXT NOT NULL DEFAULT 'https',
  binding_name TEXT,
  base_url TEXT,
  mcp_endpoint TEXT NOT NULL DEFAULT '/mcp',
  http_prefixes TEXT NOT NULL DEFAULT '[]',
  tool_prefixes TEXT NOT NULL DEFAULT '[]',
  tools_json TEXT NOT NULL DEFAULT '[]',
  health_endpoint TEXT,
  status TEXT NOT NULL DEFAULT 'healthy',
  last_seen_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS catalog_meta (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  catalog_version INTEGER NOT NULL DEFAULT 1,
  catalog_updated_at TEXT NOT NULL
);

INSERT OR IGNORE INTO catalog_meta (id, catalog_version, catalog_updated_at)
VALUES (1, 1, '1970-01-01T00:00:00.000Z');
