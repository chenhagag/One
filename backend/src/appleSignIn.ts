/**
 * Sign in with Apple — token storage + revocation on account deletion (App Store guideline 5.1.1(v)).
 *
 * Flow:
 *  1. When an Apple OAuth sign-in is exchanged server-side (/auth/exchange-code), Supabase returns the
 *     Apple refresh token as `provider_refresh_token`. We store it AES-256-GCM encrypted, keyed by the
 *     Supabase user id (the app DB is per environment; Supabase Auth is shared by staging + production).
 *  2. When the account is deleted (self or admin, via deleteAllUserData), we call Apple's
 *     POST https://appleid.apple.com/auth/revoke with that refresh token, then delete the stored row.
 *
 * Everything is a no-op unless ALL env vars below are set, so deploying this code changes nothing
 * until the environment is configured:
 *   APPLE_SIWA_TEAM_ID      e.g. H3652VHKL4
 *   APPLE_SIWA_KEY_ID       Sign in with Apple key id (e.g. QDWKJGYC5Q)
 *   APPLE_SIWA_CLIENT_ID    Services ID used by Supabase OAuth (io.joinone.app.web)
 *   APPLE_SIWA_PRIVATE_KEY  contents of the .p8 (PEM, literal "\n" allowed) or base64 of the .p8 file
 *   APPLE_TOKEN_ENC_KEY     32-byte key, base64 (e.g. `openssl rand -base64 32`)
 *
 * Never log token values or key material.
 */
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { queryAll as pgQueryAll, queryOne as pgQueryOne } from "./db.pg";

const APPLE_REVOKE_URL = "https://appleid.apple.com/auth/revoke";
const REVOKE_TIMEOUT_MS = 8000;

interface AppleConfig {
  teamId: string;
  keyId: string;
  clientId: string;
  privateKey: string;
  encKey: Buffer;
}

function loadConfig(): AppleConfig | null {
  const teamId = process.env.APPLE_SIWA_TEAM_ID?.trim();
  const keyId = process.env.APPLE_SIWA_KEY_ID?.trim();
  const clientId = process.env.APPLE_SIWA_CLIENT_ID?.trim();
  const rawKey = process.env.APPLE_SIWA_PRIVATE_KEY?.trim();
  const rawEnc = process.env.APPLE_TOKEN_ENC_KEY?.trim();
  if (!teamId || !keyId || !clientId || !rawKey || !rawEnc) return null;

  const privateKey = rawKey.includes("BEGIN")
    ? rawKey.replace(/\\n/g, "\n")
    : Buffer.from(rawKey, "base64").toString("utf8");
  const encKey = Buffer.from(rawEnc, "base64");
  if (encKey.length !== 32 || !privateKey.includes("BEGIN PRIVATE KEY")) {
    console.error("[apple] Config present but invalid (APPLE_TOKEN_ENC_KEY must be 32 bytes base64; private key must be a .p8 PEM)");
    return null;
  }
  return { teamId, keyId, clientId, privateKey, encKey };
}

export function isAppleRevocationConfigured(): boolean {
  return loadConfig() !== null;
}

// ── Encryption (AES-256-GCM): stored as base64(iv[12] | tag[16] | ciphertext) ──

export function encryptToken(plain: string, key: Buffer): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const ct = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), ct]).toString("base64");
}

export function decryptToken(stored: string, key: Buffer): string {
  const buf = Buffer.from(stored, "base64");
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, buf.subarray(0, 12));
  decipher.setAuthTag(buf.subarray(12, 28));
  return Buffer.concat([decipher.update(buf.subarray(28)), decipher.final()]).toString("utf8");
}

// ── Client secret (ES256 JWT, short-lived, generated per request) ──

export function createAppleClientSecret(cfg: Pick<AppleConfig, "teamId" | "keyId" | "clientId" | "privateKey">): string {
  const now = Math.floor(Date.now() / 1000);
  return jwt.sign(
    { iss: cfg.teamId, iat: now, exp: now + 300, aud: "https://appleid.apple.com", sub: cfg.clientId },
    cfg.privateKey,
    { algorithm: "ES256", keyid: cfg.keyId }
  );
}

// ── Capture at sign-in ──

/**
 * Store the Apple refresh token returned by Supabase's code exchange.
 * Only call for sign-ins the client reported as Apple; we additionally require the Supabase user to have an
 * Apple identity. Never throws.
 */
export async function captureAppleRefreshToken(
  tokenResponse: { access_token?: string; provider_refresh_token?: string; user?: any },
  providerHint: string | undefined
): Promise<void> {
  try {
    if (providerHint !== "apple") return;
    const cfg = loadConfig();
    const hasRefresh = !!tokenResponse.provider_refresh_token;
    // Token came directly from Supabase over TLS in our own server-side request, so decoding is sufficient here.
    const claims: any = tokenResponse.access_token ? jwt.decode(tokenResponse.access_token) : null;
    const uid: string | undefined = claims?.sub;
    const providers: string[] = claims?.app_metadata?.providers || tokenResponse.user?.app_metadata?.providers || [];
    console.log(`[apple] exchange: provider_refresh_token present=${hasRefresh} has_apple_identity=${providers.includes("apple")} configured=${!!cfg}`);
    if (!cfg || !hasRefresh || !uid || !providers.includes("apple")) return;

    await pgQueryAll(
      `INSERT INTO apple_signin_tokens (supabase_uid, refresh_token_enc, updated_at)
       VALUES ($1, $2, NOW())
       ON CONFLICT (supabase_uid) DO UPDATE SET refresh_token_enc = EXCLUDED.refresh_token_enc, updated_at = NOW()`,
      [uid, encryptToken(tokenResponse.provider_refresh_token!, cfg.encKey)]
    );
    console.log(`[apple] refresh token stored for supabase_uid=${uid}`);
  } catch (err: any) {
    console.error("[apple] capture failed:", err?.message || err);
  }
}

// ── Revoke at deletion ──

export type AppleRevokeResult =
  | { status: "not_configured" }
  | { status: "no_token" }
  | { status: "revoked" }
  | { status: "failed"; step?: "validate" | "revoke"; httpStatus?: number; error?: string };

const APPLE_TOKEN_URL = "https://appleid.apple.com/auth/token";

async function postForm(url: string, params: Record<string, string>): Promise<{ status: number; ok: boolean; text: string }> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), REVOKE_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(params).toString(),
      signal: ctrl.signal,
    });
    // Only the status and Apple's error code are ever logged; the body of a successful token call is discarded.
    const text = res.ok ? "" : (await res.text().catch(() => "")).slice(0, 200);
    return { status: res.status, ok: res.ok, text };
  } finally {
    clearTimeout(timer);
  }
}

/** Revoke the stored Apple token for this Supabase user and delete the stored row. Never throws. */
export async function revokeAppleForSupabaseUid(supabaseUid: string | null | undefined): Promise<AppleRevokeResult> {
  try {
    if (!supabaseUid) return { status: "no_token" };
    const cfg = loadConfig();
    if (!cfg) return { status: "not_configured" };

    const row = await pgQueryOne<{ refresh_token_enc: string }>(
      "SELECT refresh_token_enc FROM apple_signin_tokens WHERE supabase_uid = $1",
      [supabaseUid]
    );
    if (!row) return { status: "no_token" };

    const clientSecret = createAppleClientSecret(cfg);
    const refreshToken = decryptToken(row.refresh_token_enc, cfg.encKey);

    // 1. Validate first: Apple's revoke endpoint answers 200 even for unknown clients/tokens, so its status alone
    //    proves nothing. A refresh-token call fails clearly with invalid_client (our config) or invalid_grant
    //    (token already revoked/expired).
    const check = await postForm(APPLE_TOKEN_URL, {
      client_id: cfg.clientId,
      client_secret: clientSecret,
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    });
    if (!check.ok) {
      // Note: Apple answers invalid_grant both for a revoked/expired token AND for a wrong client_id, so we can't
      // tell them apart here. Keep the stored row (keyed by supabase_uid, not tied to the users row) so the
      // revocation can be retried after checking the configuration.
      return { status: "failed", step: "validate", httpStatus: check.status, error: check.text };
    }

    // 2. Revoke (invalidates the user's Apple authorization for this Services ID — shared by staging + production)
    const revoke = await postForm(APPLE_REVOKE_URL, {
      client_id: cfg.clientId,
      client_secret: clientSecret,
      token: refreshToken,
      token_type_hint: "refresh_token",
    });
    if (revoke.ok) {
      await pgQueryAll("DELETE FROM apple_signin_tokens WHERE supabase_uid = $1", [supabaseUid]);
      return { status: "revoked" };
    }
    return { status: "failed", step: "revoke", httpStatus: revoke.status, error: revoke.text };
  } catch (err: any) {
    return { status: "failed", error: err?.name === "AbortError" ? "timeout" : (err?.message || String(err)) };
  }
}
