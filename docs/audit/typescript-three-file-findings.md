# TypeScript Error Audit: Three-File Findings

**Date:** 2026-12-01
**Task:** Audit and fix 203 TypeScript errors across three specific files
**Branch:** migration/remove-drizzle

## Executive Summary

- **Total Errors:** 196 (actual count from tsc output)
- **Files Affected:** 3
- **Root Causes:** 2 distinct encoding/syntax issues

## Error Distribution

| File | Error Count | Root Cause |
|------|-------------|------------|
| `src/types/supabase.ts` | ~168 | Literal `\n` sequences instead of actual newlines (line 267) |
| `src/features/bookings/bookings-view.tsx` | ~29 | Unicode replacement character U+FFFD (�) in string literals |
| `tests/e2e/audit/image-audit.test.ts` | 0 | Already fixed (no errors found) |

## Detailed Findings

### 1. src/types/supabase.ts (Line 267)

**Issue:** Line 267 contains the literal two-character sequences `\n` (backslash followed by 'n') instead of actual newline characters. This creates a massive multi-line string literal that breaks TypeScript parsing.

**Example of corrupted line:**
```typescript
media_assets: {\n      Row: {\n        id: string\n        content_hash: string\n ...
```

**TypeScript Errors Generated:** ~168 errors starting at line 267, cascading through the rest of the file:
- TS1127: Invalid character
- TS1131: Property or signature expected
- TS1434: Unexpected keyword or identifier
- TS1109: Expression expected
- TS1128: Declaration or statement expected

**Fix Required:** Replace literal `\n` sequences with actual newlines and proper TypeScript object structure.

### 2. src/features/bookings/bookings-view.tsx (Multiple Lines)

**Issue:** Unicode replacement character U+FFFD (�) appears in string literals where em-dash or other characters should be. This causes unterminated string literal errors.

**Affected Lines:**
- Line 46: `return "�?"";` - should be em-dash `"—"`
- Line 214: `?? "�?""` - should be `?? "—"`
- Line 215: `?? "�?""` - should be `?? "—"`
- Line 225: `|| "�?""` - should be `|| "—"`
- Line 230: Contains literal `\n` and `\"` escape sequences
- Line 244: `: "�?""` - should be `: "—"`
- Line 291: `"Loading bookings�?�"` - should be `"Loading bookings…"`
- Line 314: `"Search bookings�?�"` - should be `"Search bookings…"`
- Line 341: `A�` - should be `•` or `@`
- Line 368: `|| "�?""` - should be `|| "—"`

**TypeScript Errors Generated:** ~29 errors:
- TS1002: Unterminated string literal
- TS1005: Expected punctuation (`;`, `,`, `}`)
- TS1127: Invalid character
- TS1128: Declaration or statement expected
- TS1136: Property assignment expected
- TS1381: Unexpected token

**Fix Required:** Replace all U+FFFD characters with appropriate Unicode characters (em-dash for missing values, ellipsis for loading text, bullet or @ for separators).

### 3. tests/e2e/audit/image-audit.test.ts

**Issue:** None found. File is clean and syntactically correct.

**Status:** ✅ No errors (0 errors)

## Root Cause Analysis

Both issues stem from encoding corruption, likely during:
1. Copy/paste operations from external sources
2. File encoding conversion issues
3. Text editor encoding mismatches

The literal `\n` sequences suggest content was treated as plain text rather than being interpreted as escape sequences during insertion.

## Remediation Plan

1. **Fix src/types/supabase.ts line 267:**
   - Replace literal `\n` with actual newlines
   - Restructure as proper TypeScript object definition
   - Verify all table definitions are properly formatted

2. **Fix src/features/bookings/bookings-view.tsx:**
   - Replace U+FFFD with em-dash (—) for missing value indicators
   - Replace U+FFFD with ellipsis (…) for loading text
   - Replace corrupted separator with bullet (•)
   - Fix line 230's literal escape sequences

3. **Verification:**
   - Run `npx tsc --noEmit` after fixes
   - Confirm 0 errors
   - Document before/after error counts

## Expected Outcome

After fixes: **0 TypeScript errors** (down from 196)