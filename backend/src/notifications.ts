/**
 * Unified notification service — push (FCM) with email (Resend) fallback.
 *
 * Rule: if user has a valid FCM token + push enabled → push.
 *       If push fails (invalid token) → fallback to email for THAT message.
 *       If no token or push disabled → email (if email_updates enabled).
 *
 * Token ownership: based on authenticated user_id at registration time.
 * On account switch, the register endpoint re-assigns the token via upsert.
 */

import { initializeApp, cert, getApps, App } from "firebase-admin/app";
import { getMessaging, Messaging } from "firebase-admin/messaging";
import { Resend } from "resend";
import crypto from "crypto";
import {
  queryOne as pgQueryOne,
  queryAll as pgQueryAll,
} from "./db.pg";

// ── Unsubscribe token helpers ───────────────────────────────────
const UNSUB_SECRET = process.env.SUPABASE_JWT_SECRET || "one-unsubscribe-fallback-secret";

export function generateUnsubToken(userId: number): string {
  const hmac = crypto.createHmac("sha256", UNSUB_SECRET);
  hmac.update(`unsub-${userId}`);
  return `${userId}-${hmac.digest("hex").slice(0, 16)}`;
}

export function verifyUnsubToken(token: string): number | null {
  const dash = token.indexOf("-");
  if (dash < 1) return null;
  const userId = parseInt(token.slice(0, dash), 10);
  if (isNaN(userId)) return null;
  const expected = generateUnsubToken(userId);
  return token === expected ? userId : null;
}

export function getUnsubUrl(userId: number): string {
  const domain = process.env.STAGING_URL || "https://joinone.io";
  return `${domain}/api/unsubscribe?token=${generateUnsubToken(userId)}`;
}

// ── Firebase Admin init ──────────────────────────────────────────
let firebaseApp: App | null = null;
let messaging: Messaging | null = null;

function ensureFirebase(): boolean {
  if (messaging) return true;

  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!serviceAccountJson) {
    console.warn("[notifications] FIREBASE_SERVICE_ACCOUNT not set — push disabled");
    return false;
  }

  try {
    const serviceAccount = JSON.parse(serviceAccountJson);
    if (getApps().length === 0) {
      firebaseApp = initializeApp({
        credential: cert(serviceAccount),
      });
    } else {
      firebaseApp = getApps()[0];
    }
    messaging = getMessaging(firebaseApp);
    console.log("[notifications] Firebase Admin initialized");
    return true;
  } catch (err: any) {
    console.error("[notifications] Firebase init failed:", err.message);
    return false;
  }
}

// ── Resend email client ──────────────────────────────────────────
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export function buildEmailFooter(userId?: number): string {
  const unsubLink = userId ? `<p style="margin:4px 0 0"><a href="${getUnsubUrl(userId)}" style="color:#999;text-decoration:underline">לעדכון העדפות מיילים</a></p>` : "";
  return `<div dir="rtl" style="margin-top:32px;padding-top:16px;border-top:1px solid #e5e7eb;font-size:12px;color:#999;text-align:center;line-height:1.8">
<p style="margin:0">לא ניתן להשיב למייל זה.</p>
<p style="margin:4px 0 0">מוזמנים לפנות אלינו ב<a href="https://wa.me/972549037400" style="color:#25D366">וואטסאפ</a> או ב<a href="mailto:one-support@googlegroups.com" style="color:#7b5fa3">מייל התמיכה</a></p>
<div style="margin:12px 0 4px">
<a href="https://www.instagram.com/joinone.oneapp" style="margin:0 6px;display:inline-block"><img src="https://cdn-icons-png.flaticon.com/24/2111/2111463.png" alt="Instagram" style="width:24px;height:24px" /></a>
<a href="https://www.facebook.com/profile.php?id=61594271867980" style="margin:0 6px;display:inline-block"><img src="https://cdn-icons-png.flaticon.com/24/733/733547.png" alt="Facebook" style="width:24px;height:24px" /></a>
</div>
${unsubLink}
</div>`;
}

// ── Types ────────────────────────────────────────────────────────
export interface NotifyPayload {
  title: string;
  body: string;
  event_type: string;
  data?: Record<string, string>;   // deep link data for the app
  emailHtml?: string;              // custom email HTML (optional override)
}

export interface NotifyResult {
  channel: "push" | "email" | "none";
  success: boolean;
  error?: string;
}

// ── Core: send notification to a user ────────────────────────────
export async function notifyUser(
  userId: number,
  payload: NotifyPayload
): Promise<NotifyResult> {
  // Block ALL notifications in non-production and staging environments
  if (process.env.NODE_ENV !== "production" || process.env.STAGING_URL) {
    console.log(`[notifications] BLOCKED (non-prod or staging) user=${userId} event=${payload.event_type}`);
    return { channel: "none", success: false, error: "blocked_non_production" };
  }

  // 1. Load user preferences
  const user = await pgQueryOne<{
    email: string | null;
    push_notifications: boolean;
    email_updates: boolean;
    first_name: string | null;
    whatsapp_updates: boolean;
    whatsapp_phone: string | null;
    self_frozen: boolean | null;
    user_status: string | null;
  }>(
    "SELECT email, push_notifications, email_updates, first_name, whatsapp_updates, whatsapp_phone, self_frozen, user_status FROM users WHERE id = $1",
    [userId]
  );

  if (!user) {
    return logAndReturn(userId, payload, "none", false, "user_not_found");
  }

  // Block all notifications for frozen users (self-frozen or admin-frozen)
  if (user.self_frozen || user.user_status === "frozen") {
    console.log(`[notifications] BLOCKED (frozen) user=${userId} event=${payload.event_type}`);
    return { channel: "none", success: false, error: "user_frozen" };
  }

  // 2. Try push if enabled
  if (user.push_notifications !== false) {
    const tokens = await pgQueryAll<{ id: number; token: string }>(
      "SELECT id, token FROM fcm_tokens WHERE user_id = $1 AND permission_status = 'granted'",
      [userId]
    );

    if (tokens.length > 0 && ensureFirebase()) {
      const pushResult = await sendPush(userId, tokens, payload);
      if (pushResult.success) {
        return pushResult;
      }
      // Push failed for ALL tokens — fall through to email
      console.log(`[notifications] Push failed for user ${userId}, falling back to email`);
    }
  }

  // 3. Fallback to email
  if (user.email_updates !== false && user.email) {
    return sendEmail(userId, user.email, payload);
  }

  // 4. No channel available
  const noChannelResult = await logAndReturn(userId, payload, "none", false, "no_channel_available");

  // 5. WhatsApp admin alert — for WhatsApp-only users with real (non-nudge) notifications,
  //    send admin email so Chen can forward manually
  if (user.whatsapp_updates && user.whatsapp_phone) {
    const REAL_EVENT_TYPES = ["new_message", "match_card_sent", "sent_for_rating", "admin_question", "admin_message", "system_question"];
    if (REAL_EVENT_TYPES.includes(payload.event_type)) {
      sendWhatsAppAdminAlert(userId, user.first_name, user.whatsapp_phone, payload).catch(err => {
        console.error(`[notifications] WhatsApp admin alert catch for user ${userId}:`, err?.message || err);
      });
    }
  }

  return noChannelResult;
}

// ── Admin-specific: send push only (no silent fallback to email) ─
export async function sendPushOnly(
  userId: number,
  payload: NotifyPayload
): Promise<NotifyResult> {
  // Block ALL notifications in non-production and staging environments
  if (process.env.NODE_ENV !== "production" || process.env.STAGING_URL) {
    console.log(`[notifications] BLOCKED (non-prod or staging) user=${userId} event=${payload.event_type}`);
    return { channel: "none", success: false, error: "blocked_non_production" };
  }

  // Block all notifications for frozen users
  const frozenCheck = await pgQueryOne<{ self_frozen: boolean | null; user_status: string | null }>(
    "SELECT self_frozen, user_status FROM users WHERE id = $1", [userId]
  );
  if (frozenCheck?.self_frozen || frozenCheck?.user_status === "frozen") {
    console.log(`[notifications] BLOCKED (frozen) user=${userId} event=${payload.event_type}`);
    return { channel: "none", success: false, error: "user_frozen" };
  }

  const tokens = await pgQueryAll<{ id: number; token: string }>(
    "SELECT id, token FROM fcm_tokens WHERE user_id = $1 AND permission_status = 'granted'",
    [userId]
  );

  if (tokens.length === 0) {
    return logAndReturn(userId, payload, "none", false, "no_fcm_tokens");
  }

  if (!ensureFirebase()) {
    return logAndReturn(userId, payload, "none", false, "firebase_not_configured");
  }

  return sendPush(userId, tokens, payload);
}

// ── Push via FCM ─────────────────────────────────────────────────
async function sendPush(
  userId: number,
  tokens: Array<{ id: number; token: string }>,
  payload: NotifyPayload
): Promise<NotifyResult> {
  const tokenStrings = tokens.map((t) => t.token);

  try {
    const response = await messaging!.sendEachForMulticast({
      tokens: tokenStrings,
      notification: {
        title: payload.title,
        body: payload.body,
      },
      data: payload.data || {},
      android: {
        priority: "high",
      },
      // iOS (delivered by FCM through APNs): play the default sound like Android does
      apns: {
        payload: { aps: { sound: "default" } },
      },
    });

    // Handle per-token results
    const invalidTokens: string[] = [];
    let anySuccess = false;

    response.responses.forEach((resp, idx) => {
      if (resp.success) {
        anySuccess = true;
      } else {
        const errorCode = resp.error?.code;
        // These codes mean the token is permanently invalid
        if (
          errorCode === "messaging/invalid-registration-token" ||
          errorCode === "messaging/registration-token-not-registered"
        ) {
          invalidTokens.push(tokenStrings[idx]);
        } else {
          // Transient error — don't delete token
          console.warn(
            `[notifications] FCM transient error for user ${userId}:`,
            errorCode,
            resp.error?.message
          );
        }
      }
    });

    // Clean up permanently invalid tokens
    if (invalidTokens.length > 0) {
      await pgQueryAll(
        "DELETE FROM fcm_tokens WHERE token = ANY($1::text[])",
        [invalidTokens]
      );
      console.log(
        `[notifications] Removed ${invalidTokens.length} invalid tokens for user ${userId}`
      );
    }

    // Update last_used_at for valid tokens
    if (anySuccess) {
      await pgQueryAll(
        "UPDATE fcm_tokens SET last_used_at = NOW() WHERE user_id = $1 AND permission_status = 'granted'",
        [userId]
      );
    }

    if (anySuccess) {
      return logAndReturn(userId, payload, "push", true);
    }

    // All tokens failed
    return logAndReturn(userId, payload, "push", false, "all_tokens_failed");
  } catch (err: any) {
    console.error(`[notifications] FCM send error for user ${userId}:`, err.message);
    return logAndReturn(userId, payload, "push", false, err.message);
  }
}

// ── Email via Resend ─────────────────────────────────────────────
async function sendEmail(
  userId: number,
  email: string,
  payload: NotifyPayload
): Promise<NotifyResult> {
  if (!resend) {
    return logAndReturn(userId, payload, "email", false, "resend_not_configured");
  }

  // Block fake/test email domains
  const domain = email.split("@")[1]?.toLowerCase();
  if (domain === "test.com") {
    return logAndReturn(userId, payload, "email", false, "blocked_test_domain");
  }

  const html =
    payload.emailHtml ||
    buildNotificationEmail(payload.title, payload.body, userId);

  try {
    const unsubUrl = getUnsubUrl(userId);
    const { error } = await resend.emails.send({
      from: "One <noreply@joinone.io>",
      to: email,
      subject: payload.title,
      html,
      headers: {
        "List-Unsubscribe": `<${unsubUrl}>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
    });

    if (error) {
      console.error(`[notifications] Email failed for user ${userId}:`, error);
      return logAndReturn(userId, payload, "email", false, JSON.stringify(error));
    }

    return logAndReturn(userId, payload, "email", true);
  } catch (err: any) {
    console.error(`[notifications] Email error for user ${userId}:`, err.message);
    return logAndReturn(userId, payload, "email", false, err.message);
  }
}

// ── Email template builder ───────────────────────────────────────
function buildNotificationEmail(title: string, body: string, userId?: number): string {
  return `<div dir="rtl" style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 500px; margin: 0 auto; padding: 32px 24px; text-align: center;">
  <img src="https://joinone.io/appLogo.png" alt="One" style="height: 44px; margin-bottom: 24px; display: block; margin-left: auto; margin-right: auto;" />
  <h2 style="font-size: 20px; color: #1a1a2e; margin: 0 0 12px;">${title}</h2>
  <p style="font-size: 15px; color: #444; line-height: 1.6; margin: 0 0 24px;">${body}</p>
  <a href="https://joinone.io" style="display:inline-block;background-color:#7b5fa3;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:bold">פתח את One</a>
</div>` + buildEmailFooter(userId);
}

// ── Log + return helper ──────────────────────────────────────────
async function logAndReturn(
  userId: number,
  payload: NotifyPayload,
  channel: "push" | "email" | "none",
  success: boolean,
  error?: string
): Promise<NotifyResult> {
  try {
    await pgQueryAll(
      `INSERT INTO notification_log (user_id, channel, event_type, title, body, success, error)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [userId, channel, payload.event_type, payload.title, payload.body, success, error || null]
    );
  } catch (logErr: any) {
    console.error("[notifications] Failed to log notification:", logErr.message);
  }

  const tag = success ? "OK" : "FAIL";
  console.log(
    `[notifications] ${tag} user=${userId} channel=${channel} event=${payload.event_type}${error ? ` error=${error}` : ""}`
  );

  return { channel, success, error };
}

// ── Token management ─────────────────────────────────────────────

/**
 * Register or update an FCM token for a user.
 * Uses upsert on token — if same token exists for a different user (account switch),
 * it reassigns the token to the new user.
 */
export async function registerToken(
  userId: number,
  token: string,
  platform: string = "android",
  permissionStatus: string = "granted"
): Promise<void> {
  await pgQueryAll(
    `INSERT INTO fcm_tokens (user_id, token, platform, permission_status, last_used_at)
     VALUES ($1, $2, $3, $4, NOW())
     ON CONFLICT (token) DO UPDATE SET
       user_id = EXCLUDED.user_id,
       platform = EXCLUDED.platform,
       permission_status = EXCLUDED.permission_status,
       last_used_at = NOW()`,
    [userId, token, platform, permissionStatus]
  );
  // When permission is granted, also enable push_notifications on users table
  if (permissionStatus === "granted") {
    await pgQueryAll("UPDATE users SET push_notifications = TRUE WHERE id = $1", [userId]);
  }
  console.log(`[notifications] Token registered for user ${userId} (${platform})`);
}

/**
 * Remove a specific FCM token (on logout).
 */
export async function unregisterToken(token: string): Promise<void> {
  await pgQueryAll("DELETE FROM fcm_tokens WHERE token = $1", [token]);
}

/**
 * Sync a device's notification permission (called on app resume / when a request is refused).
 *
 * With `token` (current app): only THAT device's token is updated, so a device that was never asked or has
 * notifications off doesn't switch push off for the user's other devices. users.push_notifications becomes
 * TRUE on grant, and FALSE only when no granted device is left — so notifyUser falls back to email
 * exactly when no device can actually show the notification.
 *
 * Without `token` (old cached frontend): previous behaviour — all of the user's tokens.
 */
export async function syncPermissionStatus(
  userId: number,
  permissionStatus: string,
  token?: string
): Promise<void> {
  if (token) {
    await pgQueryAll(
      "UPDATE fcm_tokens SET permission_status = $1 WHERE user_id = $2 AND token = $3",
      [permissionStatus, userId, token]
    );
    if (permissionStatus === "granted") {
      await pgQueryAll("UPDATE users SET push_notifications = TRUE WHERE id = $1", [userId]);
    } else {
      await pgQueryAll(
        `UPDATE users SET push_notifications = FALSE
         WHERE id = $1
           AND NOT EXISTS (SELECT 1 FROM fcm_tokens WHERE user_id = $1 AND permission_status = 'granted')`,
        [userId]
      );
    }
    return;
  }

  await pgQueryAll(
    "UPDATE fcm_tokens SET permission_status = $1 WHERE user_id = $2",
    [permissionStatus, userId]
  );
  // Sync push_notifications preference on users table
  const pushEnabled = permissionStatus === "granted";
  await pgQueryAll("UPDATE users SET push_notifications = $1 WHERE id = $2", [pushEnabled, userId]);
}

/**
 * Check if a user has any active push tokens.
 */
export async function hasPushTokens(userId: number): Promise<boolean> {
  const row = await pgQueryOne<{ count: string }>(
    "SELECT COUNT(*) AS count FROM fcm_tokens WHERE user_id = $1 AND permission_status = 'granted'",
    [userId]
  );
  return row ? parseInt(row.count, 10) > 0 : false;
}

// ── Trigger helpers ──────────────────────────────────────────────

/** Check if ANY nudge was sent to this user today (global cross-system cooldown) */
export async function wasAnyNudgeSentToday(userId: number): Promise<boolean> {
  const row = await pgQueryOne<{ id: number }>(
    `SELECT id FROM notification_log
     WHERE user_id = $1 AND success = TRUE
       AND sent_at > NOW() - INTERVAL '20 hours'
       AND (
         event_type LIKE 'nudge_%' OR event_type = 'welcome'
         OR event_type LIKE 'photo_request_%' OR event_type = 'photo_blind_question'
         OR event_type LIKE 'system_question_reminder_%' OR event_type LIKE 'admin_question_reminder_%'
         OR event_type LIKE 'rating_reminder_%'
       )
     LIMIT 1`,
    [userId]
  );
  return !!row;
}

/** Check if a notification was sent recently (throttle) */
async function wasRecentlySent(userId: number, eventType: string, minutes: number): Promise<boolean> {
  const row = await pgQueryOne<{ id: number }>(
    `SELECT id FROM notification_log
     WHERE user_id = $1 AND event_type = $2 AND success = TRUE
       AND sent_at > NOW() - INTERVAL '1 minute' * $3
     LIMIT 1`,
    [userId, eventType, minutes]
  );
  return !!row;
}

/** Helper to load user name + gender for gendered emails */
async function getUserInfo(userId: number): Promise<{ first_name: string; gender: string; email: string; looking_for_gender: string | null } | null> {
  return pgQueryOne<{ first_name: string; gender: string; email: string; looking_for_gender: string | null }>(
    "SELECT first_name, gender, email, looking_for_gender FROM users WHERE id = $1",
    [userId]
  );
}

function gn(gender: string | null, m: string, f: string): string {
  return gender === "man" ? m : f;
}

// ── Trigger: Match card sent ─────────────────────────────────────

export async function notifyMatchCardSent(userId: number, partnerName: string): Promise<void> {
  const user = await getUserInfo(userId);
  if (!user) return;
  const g = (m: string, f: string) => gn(user.gender, m, f);
  const lookingFor = user.looking_for_gender === "woman" ? "מישהי" : user.looking_for_gender === "man" ? "מישהו" : "מישהו/י";

  await notifyUser(userId, {
    title: "🎉 יש לך התאמה חדשה!",
    body: "כרטיס ההתאמה שלך מחכה לך ב-One",
    event_type: "match_card_sent",
    emailHtml: buildRichEmail(
      `🎉 מצאנו ${g("לך", "לך")} התאמה!`,
      `<p>היי ${user.first_name},</p>
       <p>אחרי ניתוח מעמיק של הפרופיל ${g("שלך", "שלך")} ושל כל המשתמשים במאגר, מצאנו ${lookingFor} שנראה שיש ביניכם חיבור מעניין ושווה בדיקה.</p>
       <p>כרטיס ההתאמה האישי ${g("שלך", "שלך")} מוכן ומחכה ${g("לך", "לך")} במערכת — ${g("מוזמן", "מוזמנת")} להיכנס ולראות למה חשבנו שכדאי שתכירו.</p>
       <p style="font-size:13px;color:#888">ב-One מעדיפים איכות על מהירות — וזו ההתאמה הכי מדויקת שמצאנו ${g("עבורך", "עבורך")}.</p>`,
      "לצפייה בהתאמה",
      userId
    ),
  });
}

// ── Trigger: New direct message ──────────────────────────────────

export async function notifyNewMessage(recipientId: number, senderName: string): Promise<void> {
  // Throttle: max 1 notification per 5 minutes per recipient
  if (await wasRecentlySent(recipientId, "new_message", 5)) return;

  const user = await getUserInfo(recipientId);
  if (!user) return;
  const g = (m: string, f: string) => gn(user.gender, m, f);

  await notifyUser(recipientId, {
    title: `הודעה חדשה מ${senderName}`,
    body: `קיבלת הודעה חדשה מההתאמה שלך`,
    event_type: "new_message",
    emailHtml: buildRichEmail(
      `הודעה חדשה מ${senderName}`,
      `<p>היי ${user.first_name},</p>
       <p>${senderName} ${g("שלח לך", "שלחה לך")} הודעה חדשה ב-One.</p>
       <p>${g("כנס", "כנסי")} למערכת כדי לקרוא ולהשיב.</p>`,
      g("כנס", "כנסי") + " לקרוא",
      recipientId
    ),
  });
}

// ── Trigger: Match stalled by admin ──────────────────────────────

export async function notifyMatchStalled(userId: number): Promise<void> {
  const user = await getUserInfo(userId);
  if (!user) return;
  const g = (m: string, f: string) => gn(user.gender, m, f);

  await notifyUser(userId, {
    title: "עדכון לגבי ההתאמה שלך",
    body: `ההתאמה שלך הוקפאה. ${g("חזרת", "חזרת")} למאגר`,
    event_type: "match_stalled",
    emailHtml: buildRichEmail(
      "עדכון לגבי ההתאמה שלך",
      `<p>היי ${user.first_name},</p>
       <p>ההתאמה שלך הוקפאה על ידי המערכת כי זוהתה כלא פעילה.</p>
       <p>${g("חזרת", "חזרת")} כעת למאגר, ואנחנו ממשיכים לחפש ${g("עבורך", "עבורך")} את החיבור הנכון.</p>
       <p>אם ${g("תרצה", "תרצי")} לחדש את הקשר — אפשר להמשיך לשוחח דרך "התאמות קודמות".</p>`,
      "כניסה למערכת",
      userId
    ),
  });
}

// ── Trigger: Message from stalled match ─────────────────────────

export async function notifyStalledMatchMessage(recipientId: number, senderName: string): Promise<void> {
  if (await wasRecentlySent(recipientId, "stalled_match_message", 5)) return;

  const user = await getUserInfo(recipientId);
  if (!user) return;
  const g = (m: string, f: string) => gn(user.gender, m, f);

  await notifyUser(recipientId, {
    title: `הודעה מהתאמה קודמת — ${senderName}`,
    body: `${senderName} ${g("שלח", "שלחה")} לך הודעה`,
    event_type: "stalled_match_message",
    emailHtml: buildRichEmail(
      `הודעה מהתאמה קודמת — ${senderName}`,
      `<p>היי ${user.first_name},</p>
       <p>${senderName} ${g("שלח לך", "שלחה לך")} הודעה בצ׳אט של התאמה קודמת.</p>
       <p>אפשר להיכנס למערכת ולראות את ההודעה דרך "התאמות קודמות".</p>`,
      "לצפייה בהודעה",
      recipientId
    ),
  });
}

// ── Trigger: Sent for rating ─────────────────────────────────────

export async function notifySentForRating(userId: number): Promise<void> {
  const user = await getUserInfo(userId);
  if (!user) return;
  const g = (m: string, f: string) => gn(user.gender, m, f);

  await notifyUser(userId, {
    title: "✨ יש לנו כיוון ראשוני להתאמה עבורך",
    body: g("כנס", "כנסי") + " לראות ולהגיד מה דעתך",
    event_type: "sent_for_rating",
    emailHtml: buildRichEmail(
      "✨ יש לנו כיוון ראשוני להתאמה עבורך",
      `<p>היי ${user.first_name},</p>
       <p>נמצא כיוון שנראה לנו מעניין — ${g("כנס", "כנסי")} לראות ולהגיד מה דעתך.</p>`,
      g("כנס", "כנסי") + " לראות",
      userId
    ),
  });
}

// ── Trigger: Admin message / question ────────────────────────────

export async function notifyAdminMessage(userId: number, messageType: string, messageText: string, matchLinked = false): Promise<void> {
  const user = await getUserInfo(userId);
  if (!user) return;
  const g = (m: string, f: string) => gn(user.gender, m, f);

  const isQuestion = messageType === "question";
  const title = isQuestion ? "שאלה מ-One" : "הודעה מ-One";
  const pushBody = isQuestion
    ? "יש לנו שאלה קצרה — " + g("כנס", "כנסי") + " לענות"
    : g("כנס", "כנסי") + " לקרוא את ההודעה";

  const matchIntro = matchLinked
    ? `<p>אנחנו בודקות פוטנציאל של התאמה עבורך, ויש לנו שאלה קצרה שתעזור לנו לדייק אותה.</p>`
    : "";

  await notifyUser(userId, {
    title,
    body: pushBody,
    event_type: isQuestion ? "admin_question" : "admin_message",
    emailHtml: buildRichEmail(
      title,
      `<p>היי ${user.first_name},</p>
       ${matchIntro}
       <p>${messageText}</p>`,
      isQuestion ? g("כנס", "כנסי") + " לענות" : g("דבר", "דברי") + " איתי על זה",
      userId
    ),
  });
}

// ── Trigger: System question created ────────────────────────────

export async function notifySystemQuestion(userId: number, questionText: string, matchLinked = false): Promise<void> {
  const user = await getUserInfo(userId);
  if (!user) return;
  const g = (m: string, f: string) => gn(user.gender, m, f);

  const title = "שאלה מ-One";
  const pushBody = "יש לנו שאלה קצרה — " + g("כנס", "כנסי") + " לענות";

  const matchIntro = matchLinked
    ? `<p>אנחנו בודקות פוטנציאל של התאמה עבורך, ויש לנו שאלה קצרה שתעזור לנו לדייק אותה.</p>`
    : "";

  await notifyUser(userId, {
    title,
    body: pushBody,
    event_type: "system_question",
    emailHtml: buildRichEmail(
      title,
      `<p>היי ${user.first_name},</p>
       ${matchIntro}
       <p>${questionText}</p>`,
      g("כנס", "כנסי") + " לענות",
      userId
    ),
  });
}

// ── WhatsApp admin alert (temporary) ────────────────────────────
// Sends admin email when a WhatsApp-only user should receive a real notification
const WHATSAPP_ADMIN_EMAIL = "chen.hagag@gmail.com";

async function sendWhatsAppAdminAlert(
  userId: number,
  firstName: string | null,
  phone: string,
  payload: NotifyPayload
): Promise<void> {
  // Log to DB so we can debug whether this function is even called
  await pgQueryAll(
    `INSERT INTO error_logs (source, message, user_id, route) VALUES ($1, $2, $3, $4)`,
    ["wa-admin-alert", `Attempting alert: ${payload.event_type}, resend=${!!resend}`, userId, "sendWhatsAppAdminAlert"]
  ).catch(() => {});

  if (!resend) return;

  const waLink = `https://wa.me/${phone.replace(/^0/, "972").replace(/[^0-9]/g, "")}`;

  try {
    const { error } = await resend.emails.send({
      from: "One <noreply@joinone.io>",
      to: WHATSAPP_ADMIN_EMAIL,
      subject: `📱 WA: ${firstName || "?"} (#${userId}) — ${payload.event_type}`,
      html: `<div dir="rtl" style="font-family:sans-serif;max-width:500px;margin:0 auto;padding:24px;line-height:1.8">
        <h3 style="margin:0 0 12px">התראת וואטסאפ — ${firstName || "?"} (#${userId})</h3>
        <p><strong>סוג:</strong> ${payload.event_type}</p>
        <p><strong>כותרת:</strong> ${payload.title}</p>
        <p><strong>תוכן:</strong> ${payload.body}</p>
        <p><strong>טלפון:</strong> <a href="${waLink}">${phone}</a></p>
        <div style="margin-top:16px">
          <a href="${waLink}" style="display:inline-block;background:#25D366;color:#fff;text-decoration:none;padding:10px 20px;border-radius:8px;font-weight:bold">פתח וואטסאפ</a>
        </div>
      </div>`,
    });
    if (error) {
      await pgQueryAll(
        `INSERT INTO error_logs (source, message, user_id, route) VALUES ($1, $2, $3, $4)`,
        ["wa-admin-alert", `Resend error: ${JSON.stringify(error)}`, userId, "sendWhatsAppAdminAlert"]
      ).catch(() => {});
    } else {
      await pgQueryAll(
        `INSERT INTO error_logs (source, message, user_id, route) VALUES ($1, $2, $3, $4)`,
        ["wa-admin-alert", `SUCCESS: sent to ${WHATSAPP_ADMIN_EMAIL}`, userId, "sendWhatsAppAdminAlert"]
      ).catch(() => {});
    }
    console.log(`[notifications] WhatsApp admin alert sent for user ${userId}`);
  } catch (err: any) {
    await pgQueryAll(
      `INSERT INTO error_logs (source, message, user_id, route) VALUES ($1, $2, $3, $4)`,
      ["wa-admin-alert", `Exception: ${err.message}`, userId, "sendWhatsAppAdminAlert"]
    ).catch(() => {});
    console.error(`[notifications] WhatsApp admin alert failed for user ${userId}:`, err.message);
  }
}

// ── Rich email builder (with CTA button) ─────────────────────────
export function buildRichEmail(title: string, bodyHtml: string, ctaText: string, userId?: number): string {
  return `<div dir="rtl" style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 500px; margin: 0 auto; padding: 32px 24px; color: #1a1a2e; line-height: 1.8;">
  <img src="https://joinone.io/appLogo.png" alt="One" style="height: 44px; margin-bottom: 24px; display: block; margin-left: auto; margin-right: auto;" />
  <h2 style="font-size: 20px; margin: 0 0 16px;">${title}</h2>
  <div style="font-size: 15px;">${bodyHtml}</div>
  <div style="text-align: center; margin: 28px 0;">
    <a href="https://joinone.io" style="display:inline-block;background-color:#7b5fa3;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:bold;font-size:15px">${ctaText}</a>
  </div>
  <p style="font-size: 12px; color: #999; text-align: center;">One</p>
</div>` + buildEmailFooter(userId);
}
