/**
 * SERVER-ONLY WhatsApp Cloud API configuration.
 *
 * Required env vars:
 *   WHATSAPP_ACCESS_TOKEN   — long-lived WhatsApp Cloud API access token
 *   WHATSAPP_PHONE_NUMBER_ID — the phone number ID from Meta Business
 *   WHATSAPP_VERIFY_TOKEN   — your chosen webhook verification token
 *   WHATSAPP_REDIRECT_URI   — not used for webhook (reserved for future OAuth)
 *
 * WhatsApp Business API does NOT use OAuth. You create an app in Meta
 * Developer Console, add the WhatsApp product, and use a permanent access
 * token. Webhook verification uses a token you choose.
 *
 * No secret value is ever logged or returned by this module.
 */

export interface WhatsAppConfig {
  accessToken: string;
  phoneNumberId: string;
  verifyToken: string;
}

export const WHATSAPP_ENV_VARS = [
  "WHATSAPP_ACCESS_TOKEN",
  "WHATSAPP_PHONE_NUMBER_ID",
  "WHATSAPP_VERIFY_TOKEN",
] as const;

const PLACEHOLDER_PATTERN = /^(|env_.*PLACEHOLDER|<[^>]*>|changeme|your[-_].*)$/i;

function readEnv(name: string): string {
  const value = process.env[name];
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (PLACEHOLDER_PATTERN.test(trimmed)) return "";
  return trimmed;
}

export function getWhatsAppConfig(): WhatsAppConfig | null {
  const accessToken = readEnv("WHATSAPP_ACCESS_TOKEN");
  const phoneNumberId = readEnv("WHATSAPP_PHONE_NUMBER_ID");
  const verifyToken = readEnv("WHATSAPP_VERIFY_TOKEN");
  if (!accessToken || !phoneNumberId || !verifyToken) return null;
  return { accessToken, phoneNumberId, verifyToken };
}

export function isWhatsAppConfigured(): boolean {
  return getWhatsAppConfig() !== null;
}

export const WHATSAPP_API_BASE = "https://graph.facebook.com/v18.0";