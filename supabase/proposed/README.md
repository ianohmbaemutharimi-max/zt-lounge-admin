# Proposed Schema Files

This directory contains schema files that are **UNVERIFIED** and should not be applied to the live database.

## Files

### 20261212_baseline_live_schema.sql
- **Status**: UNVERIFIED - DO NOT APPLY
- **Issue**: Does not match the live database (21 vs 43 tables, wrong views and functions)
- **Note**: This file was created based on incorrect assumptions about the live database state
- **Action**: Remove or quarantine until proper schema analysis can be performed

## Warning
Any files in this directory have not been verified against the live database and may contain incorrect or incomplete schema information. Always verify against the live database before applying any migrations.