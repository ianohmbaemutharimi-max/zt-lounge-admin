// ============================================================
// VALIDATION RULES
// ============================================================
// Validation functions for resources, fields, operators, and data formats

import {
  ADMIN_RESOURCES,
  DEDICATED_ROUTE_ONLY_RESOURCES,
  ORDERABLE_COLUMNS,
  SEARCHABLE_FIELDS,
  FILTERABLE_FIELDS,
  FILTER_OPERATORS,
  SORT_DIRECTIONS,
  CONSTRAINT_MESSAGES,
  UNIQUE_MESSAGES,
} from "./validation-config";

// ============================================================
// RESOURCE VALIDATION
// ============================================================

export function validateResource(resource: string): boolean {
  return ADMIN_RESOURCES.has(resource);
}

/** True when a generic admin route must refuse this resource (fail closed). */
export function isDedicatedRouteOnlyResource(resource: string): boolean {
  return DEDICATED_ROUTE_ONLY_RESOURCES.has(resource);
}

// ============================================================
// FIELD VALIDATION
// ============================================================

export function validateOrderBy(resource: string, column: string): boolean {
  const allowed = ORDERABLE_COLUMNS[resource];
  if (!allowed) return false;
  return allowed.includes(column);
}

export function validateSearchField(resource: string, field: string): boolean {
  const allowed = SEARCHABLE_FIELDS[resource];
  if (!allowed) return false;
  return allowed.includes(field);
}

export function validateFilterField(resource: string, field: string): boolean {
  const allowed = FILTERABLE_FIELDS[resource];
  if (!allowed) return false;
  return allowed.includes(field);
}

// ============================================================
// OPERATOR VALIDATION
// ============================================================

export function validateFilterOperator(operator: string): boolean {
  return FILTER_OPERATORS.has(operator);
}

export function validateSortDirection(direction: string): boolean {
  return SORT_DIRECTIONS.has(direction.toLowerCase());
}

// ============================================================
// FORMAT VALIDATION
// ============================================================

export function validateUUID(id: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}

/**
 * Validate a record ID. Accepts UUIDs (most tables) and integer strings
 * (e.g. business_settings.id is SMALLINT/SERIAL in the live schema).
 */
export function validateRecordId(id: string): boolean {
  if (validateUUID(id)) return true;
  return /^[0-9]+$/.test(id);
}

export function validatePagination(page: number, limit: number, offset: number): { page: number; limit: number; offset: number } {
  const validatedPage = Math.max(1, Math.floor(page));
  const validatedLimit = Math.min(100, Math.max(1, Math.floor(limit)));
  const validatedOffset = Math.max(0, Math.floor(offset));

  return {
    page: validatedPage,
    limit: validatedLimit,
    offset: validatedOffset,
  };
}

export function validateSearchTerm(term: string): { valid: boolean; truncated?: string } {
  if (term.length > 200) {
    return { valid: false };
  }
  return { valid: true, truncated: term.slice(0, 200) };
}

// ============================================================
// CONSTRAINT MESSAGE TRANSLATION
// ============================================================

/** Translate a Postgres 23514 message into a safe client-facing message. */
export function constraintValidationMessage(pgMessage: string): string {
  const match = pgMessage.match(/check constraint "([^"]+)"/i);
  if (match && CONSTRAINT_MESSAGES[match[1]]) {
    return CONSTRAINT_MESSAGES[match[1]];
  }
  return "One or more fields failed validation. Please check your input.";
}

/** Translate a Postgres 23505 message into a safe client-facing message. */
export function uniqueConstraintMessage(pgMessage: string): string {
  const match = pgMessage.match(/unique constraint "([^"]+)"/i);
  if (match && UNIQUE_MESSAGES[match[1]]) {
    return UNIQUE_MESSAGES[match[1]];
  }
  return "This record already exists. Please use different details.";
}
