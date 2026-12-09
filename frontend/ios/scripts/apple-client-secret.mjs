// Sign in with Apple client secret (ES256 JWT) for Supabase → Authentication → Providers → Apple → "Secret Key (for OAuth)".
// Full procedure: Management/Dev Agents/Android/APPLE-SIGNIN-SECRET-RENEWAL.md
// Contains no key or secret: it reads the .p8 from your Mac at run time (default path below, or pass a path as the 1st argument).
// Usage (your own Terminal):  node apple-client-secret.mjs [path/to/AuthKey_XXXX.p8] | pbcopy
// stdout = the secret only (pipe it to pbcopy). stderr = the expiry date. The private key is never printed.
// Apple allows a maximum of 6 months; this uses 180 days. Run again before it expires.
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { createPrivateKey, sign } from "node:crypto";

const KEY_PATH = join(homedir(), "one-apple-signin", "AuthKey_QDWKJGYC5Q.p8");
const KEY_ID = "QDWKJGYC5Q";
const TEAM_ID = "H3652VHKL4";
const SERVICES_ID = "io.joinone.app.web";

// Optional overrides (for testing only): node apple-client-secret.mjs <p8> <keyId> <teamId> <servicesId>
const [p8Path = KEY_PATH, keyId = KEY_ID, teamId = TEAM_ID, servicesId = SERVICES_ID] = process.argv.slice(2);

let key;
try {
  key = createPrivateKey(readFileSync(p8Path));
} catch (e) {
  console.error(`Could not load the private key at ${p8Path}: ${e.code || e.message}`);
  process.exit(1);
}

const b64url = (b) => Buffer.from(b).toString("base64url");
const now = Math.floor(Date.now() / 1000);
const exp = now + 180 * 24 * 3600;
const header = b64url(JSON.stringify({ alg: "ES256", kid: keyId }));
const payload = b64url(JSON.stringify({ iss: teamId, iat: now, exp, aud: "https://appleid.apple.com", sub: servicesId }));
const sig = sign("sha256", Buffer.from(`${header}.${payload}`), { key, dsaEncoding: "ieee-p1363" });

process.stdout.write(`${header}.${payload}.${b64url(sig)}\n`);
console.error(`Secret copied. Team ${teamId}, Services ID ${servicesId}, Key ${keyId}. Expires: ${new Date(exp * 1000).toISOString().slice(0, 10)}`);
