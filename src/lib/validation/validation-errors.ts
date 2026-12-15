// ============================================================
// VALIDATION ERRORS
// ============================================================
// Error response helpers and types for HTTP responses and result-style errors

import { NextResponse } from "next/server";

// ============================================================
// ERROR RESPONSE HELPERS (NextResponse)
// ============================================================

export function validationError(message: string) {
  return NextResponse.json(
    {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message,
      },
    },
    { status: 400 }
  );
}

export function unauthorizedError(message: string = "Unauthorized") {
  return NextResponse.json(
    {
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message,
      },
    },
    { status: 401 }
  );
}

export function forbiddenError(message: string = "Forbidden") {
  return NextResponse.json(
    {
      success: false,
      error: {
        code: "FORBIDDEN",
        message,
      },
    },
    { status: 403 }
  );
}

export function notFoundError(message: string = "Resource not found") {
  return NextResponse.json(
    {
      success: false,
      error: {
        code: "NOT_FOUND",
        message,
      },
    },
    { status: 404 }
  );
}

export function conflictError(message: string) {
  return NextResponse.json(
    {
      success: false,
      error: {
        code: "CONFLICT",
        message,
      },
    },
    { status: 409 }
  );
}

export function internalError(message: string = "Internal server error") {
  return NextResponse.json(
    {
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message,
      },
    },
    { status: 500 }
  );
}

// ============================================================
// RESULT-STYLE ERROR TYPES
// ============================================================

export interface ResultError {
  readonly success: false;
  readonly error: Readonly<{
    code: string;
    message: string;
  }>;
}

export interface ResultSuccess<T = any> {
  readonly success: true;
  readonly data: T;
}

export type ActionResult<T = any> = ResultSuccess<T> | ResultError;

// ============================================================
// VALIDATION ERROR CLASS
// ============================================================

/**
 * Client-input validation failure raised by the repository/data layer.
 * Distinct from generic runtime failures so route handlers can map it to
 * HTTP 400 instead of 500, without exposing PostgreSQL internals.
 */
export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

// ============================================================
// RESULT-STYLE ERROR HELPERS
// ============================================================

export function validationErr(message: string): ResultError {
  return { success: false, error: { code: "VALIDATION_ERROR", message } };
}

export function conflictErr(message: string): ResultError {
  return { success: false, error: { code: "CONFLICT", message } };
}

export function internalErr(message: string): ResultError {
  return { success: false, error: { code: "INTERNAL_ERROR", message } };
}

export function notFoundErr(message: string): ResultError {
  return { success: false, error: { code: "NOT_FOUND", message } };
}

// ============================================================
// ERROR RESULT TO RESPONSE CONVERSION
// ============================================================

const ERROR_STATUS_CODES: Record<string, number> = {
  VALIDATION_ERROR: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_ERROR: 500,
};

/** Convert a ResultError into an HTTP NextResponse (for route handlers). */
export function errorResultToResponse(err: ResultError): NextResponse {
  const status = ERROR_STATUS_CODES[err.error.code] ?? 400;
  return NextResponse.json(
    { success: false, error: err.error },
    { status }
  );
}
