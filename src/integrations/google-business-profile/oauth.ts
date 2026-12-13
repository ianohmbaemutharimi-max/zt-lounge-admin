/**
 * Google Business Profile OAuth 2.0 Module
 * 
 * Implements Authorization Code Flow (NOT client_credentials).
 * All credentials from environment variables (NO hard-coding).
 * Tokens stored in database (server-side only, encrypted at rest).
 * 
 * This file re-exports from modular OAuth files for backward compatibility.
 */

export * from './oauth/index';
