/**
 * Team Invitations Service
 * 
 * Centralized service for managing team invitations:
 * - Token generation and hashing
 * - Email normalization
 * - Invitation creation and validation
 * - RBAC permission checks
 * - Expiration handling
 * 
 * This file re-exports from modular invitation files for backward compatibility.
 */

export * from "./invitations/index";
