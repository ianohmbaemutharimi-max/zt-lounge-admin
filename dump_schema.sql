-- Database Schema Dump for zt-lounge-admin
-- Date: 2026-12-12
-- Project: jczwilrysvnhcjzjztbi

-- This script connects to the remote Supabase database and dumps the public schema
-- Use with: psql $SUPABASE_DB_URL -f dump_schema.sql > schema_dump.sql

\set ON_ERROR_STOP on

-- Connect to the database
\connect postgres://postgres:jczwilrysvnhcjzjztbi-db-user@aws-0-us-west-1.pooler.supabase.com:6543/postgres?pgbouncer=true

-- Set output format
\a
\t
\o c:\Users\ADMIN\Desktop\zt-lounge-system\zt-lounge-admin\supabase\migrations\20261212_baseline_live_schema.sql

-- Dump all tables
SELECT 'CREATE TABLE IF NOT EXISTS ' || schemaname || '.' || tablename || ' (' AS create_statement
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY tablename;

-- Dump table structures
SELECT 
  'CREATE TABLE IF NOT EXISTS ' || schemaname || '.' || tablename || ' (' AS create_statement,
  string_agg(
    column_name || ' ' || data_type || 
    CASE 
      WHEN character_maximum_length IS NOT NULL THEN '(' || character_maximum_length || ')'
      WHEN numeric_precision IS NOT NULL AND numeric_scale IS NOT NULL THEN '(' || numeric_precision || ',' || numeric_scale || ')'
      WHEN numeric_precision IS NOT NULL THEN '(' || numeric_precision || ')'
      ELSE ''
    END || 
    CASE 
      WHEN is_nullable = 'NO' THEN ' NOT NULL'
      WHEN is_nullable = 'YES' THEN ' NULL'
      ELSE ''
    END,
    ', '
  ) AS columns
FROM information_schema.columns
WHERE schemaname = 'public'
GROUP BY schemaname, tablename
ORDER BY tablename;

-- Dump all indexes
SELECT 
  'CREATE INDEX ' || indexname || ' ON ' || schemaname || '.' || tablename || ' (' || 
  string_agg(attname, ', ') || ');' AS index_statement
FROM pg_index
JOIN pg_class ON pg_index.indexrelid = pg_class.oid
JOIN pg_namespace ON pg_namespace.oid = pg_class.relnamespace
JOIN pg_attribute ON pg_attribute.attrelid = pg_class.oid AND pg_attribute.attnum = ANY(pg_index.indkey)
WHERE pg_namespace.nspname = 'public'
GROUP BY schemaname, tablename, indexname
ORDER BY tablename, indexname;

-- Dump all views
SELECT 
  'CREATE OR REPLACE VIEW ' || schemaname || '.' || viewname || ' AS ' || definition || ';' AS view_statement
FROM information_schema.views
WHERE schemaname = 'public';

-- Dump all functions
SELECT 
  'CREATE OR REPLACE FUNCTION ' || routine_schema || '.' || routine_name || ' (' || 
    string_agg(
      parameter_name || ' ' || data_type || 
      CASE 
        WHEN character_maximum_length IS NOT NULL THEN '(' || character_maximum_length || ')'
        WHEN numeric_precision IS NOT NULL AND numeric_scale IS NOT NULL THEN '(' || numeric_precision || ',' || numeric_scale || ')'
        WHEN numeric_precision IS NOT NULL THEN '(' || numeric_precision || ')'
        ELSE ''
      END,
      ', '
    ) || ') ' || 
    CASE 
      WHEN dtd_identifier = 'RETURNS TABLE' THEN 'RETURNS TABLE (' || 
        string_agg(column_name || ' ' || data_type, ', ') || ')'
      WHEN dtd_identifier LIKE 'RETURNS %' THEN 'RETURNS ' || substring(dtd_identifier, 9)
      ELSE ''
    END || 
    CASE 
      WHEN is_immutable THEN ' IMMUTABLE'
      WHEN is_stable THEN ' STABLE'
      WHEN is_volatile THEN ' VOLATILE'
      ELSE ''
    END || 
    CASE 
      WHEN security_type = 'DEFINER' THEN ' SECURITY DEFINER'
      WHEN security_type = 'INVOKER' THEN ' SECURITY INVOKER'
      ELSE ''
    END || 
    CASE 
      WHEN language <> 'sql' THEN ' LANGUAGE ' || language
      ELSE ''
    END || 
    CASE 
      WHEN external_language IS NOT NULL THEN ' EXTERNAL SECURITY DEFINER'
      ELSE ''
    END || 
    CASE 
      WHEN external_language IS NOT NULL THEN ' SET ' || external_language || ' '
      ELSE ''
    END || 
    CASE 
      WHEN routine_definition IS NOT NULL THEN ' AS $$' || routine_definition || '$$'
      ELSE ''
    END || ';' AS function_statement
FROM information_schema.routines
LEFT JOIN information_schema.parameters ON information_schema.routines.specific_name = information_schema.parameters.specific_name
WHERE routine_schema = 'public'
GROUP BY routine_schema, routine_name, dtd_identifier, is_immutable, is_stable, is_volatile, security_type, language, external_language, routine_definition
ORDER BY routine_name;

-- Dump all policies
SELECT 
  'CREATE POLICY ' || policyname || ' ON ' || tablename || ' FOR ' || cmd || ' TO ' || rolname || 
  CASE 
    WHEN permissive = 'PERMISSIVE' THEN ' WITH CHECK'
    WHEN permissive = 'RESTRICTIVE' THEN ' WITHOUT CHECK'
    ELSE ''
  END || 
  CASE 
    WHEN roles IS NOT NULL THEN ' USING (' || roles || ')'
    ELSE ''
  END || 
  CASE 
    WHEN roles IS NOT NULL THEN ' WITH CHECK (' || roles || ')'
    ELSE ''
  END || ';' AS policy_statement
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- Dump all triggers
SELECT 
  'CREATE TRIGGER ' || triggername || ' ' || 
  CASE 
    WHEN tgenabled = 'O' THEN 'OR REPLACE '
    ELSE ''
  END || 
  CASE 
    WHEN tgconstraint IS NOT NULL THEN 'AFTER '
    WHEN tgtype::text LIKE 'BEFORE%' THEN 'BEFORE '
    WHEN tgtype::text LIKE 'INSTEAD OF%' THEN 'INSTEAD OF '
    ELSE ''
  END || 
  string_agg(event, ', ') || ' ON ' || tablename || ' FOR EACH ROW EXECUTE FUNCTION ' || 
  CASE 
    WHEN tgconstrproc IS NOT NULL THEN pg_get_functiondef(tgconstrproc)
    ELSE pg_get_functiondef(tgrelid)
  END || ';' AS trigger_statement
FROM pg_trigger
JOIN pg_class ON pg_trigger.tgrelid = pg_class.oid
JOIN pg_namespace ON pg_namespace.oid = pg_class.relnamespace
JOIN pg_proc ON pg_trigger.tgfoid = pg_proc.oid
WHERE pg_namespace.nspname = 'public'
GROUP BY triggername, tgenabled, tgconstraint, tgtype, tablename, tgconstrproc, tgrelid
ORDER BY tablename, triggername;

-- Close output
\o

-- Disconnect
\q