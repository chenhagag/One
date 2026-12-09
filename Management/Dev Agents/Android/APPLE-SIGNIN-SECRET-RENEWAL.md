# Sign in with Apple — Client Secret Renewal (iOS / Supabase)

> **Current secret expires: 2027-06-06. Renew around 2027-05-20.**
> After each renewal, update both dates here (new expiry = date printed by the script).

This file is safe to commit. It contains only public identifiers and file paths. **Never** put the `.p8` file,
its contents, or a generated secret (a long string starting with `eyJ`) in the repo, a doc, or a chat.

---

## 1. Why renewal is needed

One's "Continue with Apple" uses Supabase's Apple OAuth provider. Supabase authenticates to Apple with a
**client secret**: a JWT signed with our Apple private key. Apple accepts this JWT for **at most 6 months**,
so it has to be regenerated and re-entered in Supabase before it expires.

If it expires, **Apple sign-in fails for everyone** (the code exchange with Apple is rejected). Google and
Magic Link are not affected.

## 2. Renewing the secret vs. rotating the key

| | Routine secret renewal (every ~6 months) | Key rotation (only if the key is lost or compromised) |
|---|---|---|
| What changes | Only the JWT entered in Supabase | New private key + new Key ID, then a new JWT |
| Apple Developer portal | Nothing to do | Create a new key, later revoke the old one |
| App ID / Services ID / return URLs | Unchanged | Unchanged |
| Key ID `QDWKJGYC5Q` | Unchanged | Replaced |

A routine renewal uses the **existing** `.p8` key. It does not need a new App ID, Services ID or Key ID.

## 3. Identifiers (public)

| Name | Value |
|---|---|
| Team ID | `H3652VHKL4` |
| Primary App ID (bundle ID) | `io.joinone.app` |
| Services ID (= Supabase "Client IDs") | `io.joinone.app.web` |
| Sign in with Apple Key ID | `QDWKJGYC5Q` |
| Supabase auth domain | `auth.joinone.io` (custom domain for project `mzomxyoryhswqlrkuita`) |
| Return URLs registered on the Services ID | `https://auth.joinone.io/auth/v1/callback`, `https://mzomxyoryhswqlrkuita.supabase.co/auth/v1/callback` |

## 4. Files on Chen's Mac (outside the repo)

| File | Path |
|---|---|
| Private key | `~/one-apple-signin/AuthKey_QDWKJGYC5Q.p8` (folder `chmod 700`, file `chmod 600`) |
| Generator script (local copy) | `~/one-apple-signin/apple-client-secret.mjs` |
| Generator script (in Git, same code) | `frontend/ios/scripts/apple-client-secret.mjs` |

Keep a secure backup of the `.p8` in a password manager or another secure place outside the repo.
**Apple lets you download a key only once.** `*.p8` is in `.gitignore` as a safety net.

## 5. Renewal procedure

Run everything in **your own Terminal**, not through Claude, so the secret never shows in chat.

**Step 1: Generate the secret onto the clipboard**

```bash
export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh"; node ~/one-apple-signin/apple-client-secret.mjs | pbcopy
```

The secret goes only to the clipboard. Terminal shows one status line:

```
Secret copied. Team H3652VHKL4, Services ID io.joinone.app.web, Key QDWKJGYC5Q. Expires: YYYY-MM-DD
```

Write down the expiry date. If you see `Could not load the private key…`, nothing was generated (see section 6).

**Step 2: Replace the secret in Supabase**

1. Supabase dashboard → One project → **Authentication** → **Sign In / Providers** → **Apple**.
2. Leave **Enable Sign in with Apple** on and **Client IDs** = `io.joinone.app.web`.
3. Clear the **Secret Key (for OAuth)** field and paste with ⌘V. The value has exactly two dots.
4. Click **Save**.

**Step 3: Clear the clipboard**

```bash
pbcopy < /dev/null
```

**Step 4: Verify**

1. Optional public check: Supabase still sends Apple sign-in to Apple. Expect `302` and `client_id=io.joinone.app.web`:
   ```bash
   curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' "https://auth.joinone.io/auth/v1/authorize?provider=apple&redirect_to=io.joinone.app://auth/callback" | grep -o '^[0-9]*\|client_id=[^&]*'
   ```
   This does **not** prove the new secret is valid. Only a real sign-in does.
2. **Real test (required):** in the iOS app (production, or a staging build), sign out, then **Continue with Apple**
   → sign in → you return to the app signed in. Close the app fully, reopen it, and check you're still signed in.
   Use a test Apple ID or your own account, never a real user's.
3. If sign-in fails: check that the pasted value was complete and that the Key ID / Team ID in the script are right,
   then generate again.

**Step 5: Record it**

Update the dates at the top of this file and add a line to `Management/Dev Agents/Android/WORKLOG.md`.

## 6. If something is missing

**The generator script is missing** (`MODULE_NOT_FOUND`):

```bash
cp "<repo>/frontend/ios/scripts/apple-client-secret.mjs" ~/one-apple-signin/
```

Or run it straight from the repo, passing the key path:

```bash
node "<repo>/frontend/ios/scripts/apple-client-secret.mjs" ~/one-apple-signin/AuthKey_QDWKJGYC5Q.p8 | pbcopy
```

If the repo copy is lost too, any tool that produces this JWT works (Supabase's docs also offer a generator).
The JWT is ES256-signed with the `.p8`, max 6 months, with these fields:
- header: `{"alg":"ES256","kid":"QDWKJGYC5Q"}`
- payload: `{"iss":"H3652VHKL4","iat":<now>,"exp":<now + ≤15777000s>,"aud":"https://appleid.apple.com","sub":"io.joinone.app.web"}`

**The `.p8` key is missing**

1. Restore it from your secure backup into `~/one-apple-signin/` and `chmod 600` it. Then do the normal renewal.
2. No backup? Apple will not re-issue it. Rotate the key:
   1. Apple Developer → **Keys** → **+** → enable **Sign in with Apple** → Configure → Primary App ID `io.joinone.app` → download the new `.p8` once and note the new Key ID.
   2. Move it to `~/one-apple-signin/` and back it up.
   3. Generate with explicit arguments: `node ~/one-apple-signin/apple-client-secret.mjs ~/one-apple-signin/AuthKey_<NEW_ID>.p8 <NEW_ID> | pbcopy`
   4. Paste it into Supabase as in Step 2, then verify with a real sign-in.
   5. Only after that works, revoke the old key in Apple Developer. Revoking invalidates every secret signed with it.
      If Apple won't create a new key because of its key limit, revoke the old one first and update Supabase immediately.
      Apple sign-in is down in between.
   6. Update the Key ID in this file, in `KEY_ID` in `frontend/ios/scripts/apple-client-secret.mjs`, and in the local copy.

## 7. Related

- Code: `frontend/src/AuthScreen.tsx` (button: native iOS only), `frontend/src/App.tsx` (`appUrlOpen` deep-link handler), `frontend/src/AuthCallback.tsx`
- Before the production release, the backend must also revoke a user's Apple token when they delete their account (App Store 5.1.1(v)). That needs this key on the backend as an environment variable, never in Git.
