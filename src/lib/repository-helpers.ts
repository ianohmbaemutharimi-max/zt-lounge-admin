// ============================================================
// REPOSITORY HELPERS
// ============================================================
// Helper functions for payload sanitization, response filtering, and schema resolution

import { getResourceConfig } from "@/lib/resource-config";
import { mapToPublicContract } from "@/lib/contract/mapping";
import {
  IMMUTABLE_FIELDS,
  SENSITIVE_FIELDS,
  RESPONSE_ALLOWLISTS,
  WRITABLE_FIELDS,
} from "./repository-config";

// ============================================================
// TABLE NAME RESOLUTION
// ============================================================

export function resolveTableName(resource: string): string {
  const config = getResourceConfig(resource);
  return config?.table ?? resource;
}

// ============================================================
// PAYLOAD SANITIZATION
// ============================================================

export function sanitizePayload(
  table: string,
  payload: Record<string, any>,
  extraAllowed: string[] = []
): Record<string, any> {
  const allowed = [...(WRITABLE_FIELDS[table] ?? []), ...extraAllowed];
  const result: Record<string, any> = {};

  if (!allowed.length) {
    return result;
  }

  for (const key of allowed) {
    if (key in payload && payload[key] !== undefined) {
      result[key] = payload[key];
    }
  }

  return result;
}

// ============================================================
// SCHEMA-RESILIENT COLUMN RESOLUTION
// ============================================================
// Some optional columns (e.g. notifications.entity_type/entity_id) are part
// of the canonical contract but only exist once their migration is applied.
// When PostgREST reports an unknown column we remember it and PRUNE it for
// subsequent queries, so the app degrades gracefully to the pre-migration
// shape instead of returning 500 to the UI. Once the migration is applied the
// full canonical columns are returned again — the cache is per-process and
// re-derived on the next "does not exist" error.

const schemaIncomplete = new Map<string, Set<string>>();

function parseMissingColumn(message: string): string | null {
  const m = message.match(/column\s+.*?\.(\w+)\s+does not exist/);
  return m ? m[1] : null;
}

export function selectableColumns(table: string): string {
  const allowlist = RESPONSE_ALLOWLISTS[table];
  if (!allowlist) return "*";
  const missing = schemaIncomplete.get(table);
  if (!missing || missing.size === 0) return allowlist.join(",");
  const cols = allowlist.filter((col) => !missing.has(col));
  return cols.length > 0 ? cols.join(",") : "*";
}

export function noteMissingColumn(table: string, message: string): void {
  const col = parseMissingColumn(message);
  if (!col) return;
  const missing = schemaIncomplete.get(table) ?? new Set<string>();
  missing.add(col);
  schemaIncomplete.set(table, missing);
}

// ============================================================
// RESPONSE FILTERING
// ============================================================

export function filterResponse(table: string, row: Record<string, any> | null): Record<string, any> | null {
  if (!row) return null;

  const allowlist = RESPONSE_ALLOWLISTS[table];

  if (!allowlist) {
    const result: Record<string, any> = {};
    for (const [key, value] of Object.entries(row)) {
      if (!SENSITIVE_FIELDS.has(key) && !IMMUTABLE_FIELDS.has(key)) {
        result[key] = value;
      }
    }
    // Apply contract mapping after filtering
    return mapToPublicContract(table, result);
  }

  const result: Record<string, any> = {};
  for (const col of allowlist) {
    if (col in row) {
      result[col] = row[col];
    }
  }

  // Apply contract mapping after filtering (snake_case → camelCase)
  return mapToPublicContract(table, result);
}

export function filterResponseArray(table: string, rows: any[]): any[] {
  return rows.map((row) => filterResponse(table, row)).filter((row) => row !== null);
}
