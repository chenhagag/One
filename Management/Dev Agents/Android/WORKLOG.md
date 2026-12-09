# Mobile (Capacitor) Agent — Work Log

## Latest: 2026-12-03/08 — Sign in with Apple (staging)

### מה הוגדר
- **Apple Developer**: Services ID `io.joinone.app.web` (Primary App ID `io.joinone.app`, Team `H3652VHKL4`). Domains: `auth.joinone.io` + `mzomxyoryhswqlrkuita.supabase.co`. Return URLs: `https://auth.joinone.io/auth/v1/callback` + `https://mzomxyoryhswqlrkuita.supabase.co/auth/v1/callback`. Key ID `QDWKJGYC5Q` (Sign in with Apple)
- **Private key**: `~/one-apple-signin/AuthKey_QDWKJGYC5Q.p8` על ה-Mac של Chen (מחוץ לריפו, `chmod 600`) + גיבוי מאובטח אצל Chen. `*.p8` נוסף ל-`.gitignore`
- **Client secret**: נוצר מקומית ע"י Chen בטרמינל שלה (`apple-client-secret.mjs | pbcopy`), לא עבר בצ'אט. **פג 2027-06-06 → לחדש ~2027-05-20**. הליך מלא: `APPLE-SIGNIN-SECRET-RENEWAL.md`. Generator בגיט: `frontend/ios/scripts/apple-client-secret.mjs` (בלי מפתח/secret)
- **Supabase** (Auth → Providers → Apple): enabled, Client IDs = `io.joinone.app.web`, Secret Key הוזן ידנית ע"י Chen
- **אימות 2026-12-08** (רק ערכים ציבוריים): `auth.joinone.io/auth/v1/authorize?provider=apple` → 302 ל-`appleid.apple.com` עם `client_id=io.joinone.app.web`, `redirect_uri=https://auth.joinone.io/auth/v1/callback`, `scope=email name`; דף Apple נטען בלי `invalid_client`. (לפני ההגדרה: 400 "provider is not enabled")
- **ממצא**: Supabase שולח לספקים את ה-custom domain `auth.joinone.io` כ-redirect_uri, לכן הוא חייב להיות רשום ב-Services ID. שם הפרויקט הנכון: `mzomxyory`**hs**`wqlrkuita`

### Flow (iOS)
Supabase OAuth (PKCE) בתוך SFSafariViewController → Apple → `https://auth.joinone.io/auth/v1/callback` → `io.joinone.app://auth/callback?code=` → `appUrlOpen` (App.tsx) → AuthCallback → `/auth/exchange-code` → `/auth/sync`. אותו מסלול כמו Google. לא native ASAuthorization (דורש plugin + build חתום) — אפשר לעבור בעתיד; אז להוסיף `io.joinone.app` ל-Client IDs

### שינויי קוד (commit זה)
- `AuthScreen.tsx`: כפתור Apple רק ב-`isNativeApp() && ios` (קודם גם Safari ב-iOS)
- `App.tsx`: deep link עם `error` ובלי `code` → הודעה במסך הכניסה; ביטול (cancel) → חזרה שקטה (קודם: שקט תמיד)

### נבדק בהצלחה
- 2026-12-08: **Apple sign-in באתר staging** (Safari באייפון של Chen; הקוד שהיה פרוס אז עוד הציג Apple ב-Safari) — הצליח. Apple החזירה ל-One **private relay email** (Hide My Email) — הכתובת עצמה לא נרשמת כאן
- 2026-12-01: Google + Magic Link באפליקציה בסימולטור מול staging (חזרה לאפליקציה + session אחרי סגירה ופתיחה)
- הסימולטור (2026-12-08): אומת מתוך ה-bundle המותקן — `server.url` = `https://one-staging.up.railway.app`, ו-WebsiteData origin = one-staging בלבד

### טרם נבדק
- **Apple באפליקציית iOS הנייטיבית** — הסימולטור הסתבך; הבא: build חתום על אייפון פיזי מול staging (חזרה לאפליקציה, session אחרי סגירה/פתיחה, returning user, cancel). ב-2026-12-08 עדיין אין signing identity ב-Mac ואין מכשיר מחובר (צריך Apple ID ב-Xcode + Developer Mode)
- Google + Magic Link בווב אחרי שינוי מסך הכניסה (הקוד שלהם לא השתנה, אבל המסך משותף)
- הודעת השגיאה החדשה של deep link

### סביבות — חשוב לכל בדיקה
- **Supabase Auth משותף** ל-staging ול-production (project `mzomxyoryhswqlrkuita` דרך `auth.joinone.io`, אותו anon key ref בשני הבנדלים). כל כניסה בבדיקה יוצרת/משנה רשומה ב-`auth.users` שגם פרודקשן רואה — **לא לתאר בדיקות כמבודדות מפרודקשן**
- Hide My Email → משתמש auth חדש. אימייל אמיתי שכבר קיים ב-Supabase (למשל חשבון Google/אדמין) → Supabase עשוי לקשר את Apple לחשבון הקיים
- **DB אפליקטיבי נפרד**: 2026-12-08 `/api/cities` (קוד זהה ב-main וב-staging) מחזיר 68 ערים ב-staging מול 149 בפרודקשן → staging כותב ל-DB אחר. (staging חסר ערים — לבחור עיר קרובה בבדיקות)
- תיקיית scratchpad מתנקה — build products של סימולטור עלולים להיעלם, לבנות מחדש

### לפני פרודקשן
- Revoke לטוקן Apple במחיקת חשבון (App Store 5.1.1(v)) — לא קיים; דורש את המפתח כ-env var ב-backend, לא בגיט
- Private Email Relay: לרשום `noreply@joinone.io` (ומקור מיילי Supabase) ב-Apple Developer
- Hide My Email יוצר חשבון נפרד מחשבון Google קיים
- בדיקה באייפון פיזי → merge ל-main רק באישור → Archive

---

## 2026-11-30/12-01 — iOS app (Mac חדש)

### Status
- iOS project ב-`frontend/ios/` (commit `4a3ee11` נדחף ל-staging ונפרס 2026-12-01). Build לסימולטור עובר, האפליקציה עולה ומציגה כניסה (Google + Apple + email)
- Magic link נבדק ידנית בסימולטור ✅
- Google OAuth מול staging ✅ (2026-12-01, משתמשת בדיקה): חוזר לאפליקציה דרך `io.joinone.app://auth/callback` בלי כניסה נוספת, הדפדפן נסגר, session נשמר אחרי סגירה מלאה ופתיחה מחדש. (לפני התיקון, מול הפרונטנד הישן: נכנס רק בתוך SFSafariViewController)
- אימות deploy: AASA ב-staging מכיל `H3652VHKL4` ב-`application/json`; bundle `index-CfYWymEV.js` מכיל את ה-callback החדש
- git push מהטרמינל נכשל (`could not read Username for 'https://github.com'`) — אין credentials ב-Keychain/gh. Push דרך GitHub Desktop
- Build לבדיקת staging: `xcodebuild ... -derivedDataPath <scratchpad> CODE_SIGNING_ALLOWED=NO` אחרי עריכה זמנית של `server.url`; הקונפיג הוחזר ל-joinone.io (ה-build המותקן בסימולטור עדיין מצביע על staging)

### Native changes
- `AppDelegate.swift`: Firebase configure (רק אם `GoogleService-Info.plist` קיים — אחרת לא קורס), APNs→FCM token, push hooks, `SceneDelegate` שמעביר ל-`SceneDelegateProxy` של Capacitor
- `Info.plist`: UIApplicationSceneManifest, CFBundleURLTypes (`io.joinone.app`), NSCamera/NSPhotoLibrary usage
- `project.pbxproj`: `DEVELOPMENT_TEAM = H3652VHKL4`, `CODE_SIGN_ENTITLEMENTS`, SPM `firebase-ios-sdk` exactVersion 12.19.3 (FirebaseMessaging)
- `App.entitlements`: `aps-environment` development, associated domains `joinone.io`, applesignin
- לא שדרגנו ל-Capacitor 9 (יצא 2026-11-30)

### Gotchas
- Xcode 27: אין Simulator.app, יש DeviceHub. אפשר `xcrun simctl install/launch/openurl/io screenshot`
- `xcodebuild ... -sdk iphonesimulator CODE_SIGNING_ALLOWED=NO build` לבדיקה בלי חתימה
- `ios/App/App/capacitor.config.json` מוחרג מגיט ונוצר ב-`npx cap sync ios` — לבדיקת staging לערוך זמנית ולהחזיר ל-joinone.io
- הפרונטנד נטען מ-`server.url`, אז שינויי JS נכנסים רק אחרי deploy. OAuth ב-iOS תלוי ב-`io.joinone.app://auth/callback` ב-Supabase Redirect URLs (אחרת חוזר בשקט ל-Site URL)

### Open (ידני)
- Apple Developer: Services ID (Sign in with Apple, domain `auth.joinone.io`, return URL מדף Apple ב-Supabase), key ל-Sign in with Apple, key ל-APNs
- Supabase: Apple provider (secret JWT פג כל 6 חודשים)
- Firebase: iOS app → `GoogleService-Info.plist` + העלאת APNs key (Team H3652VHKL4)
- אייקון אפליקציה, בדיקות על אייפון אמיתי, Archive + העלאה

---

## 2026-12-01 — iOS Capacitor Build + Staging Sync
> הערה (2026-12-08): בסעיף למטה הדומיין נכתב `mzomxyoryshwqlrkuita` — שגיאת כתיב. הנכון: `mzomxyoryhswqlrkuita`, ונוסף גם `auth.joinone.io` (ראו סעיף 2026-12-03/08).


### iOS build on Mac — in progress
- Claude on Mac built iOS Capacitor project — partially working on simulator
- Commit pushed to staging: `iOS app: Capacitor iOS platform, Sign in with Apple, native OAuth return, FCM push`
- Includes: Xcode project (SPM), Sign in with Apple, iOS OAuth redirect (`io.joinone.app://auth/callback`), FCM push via Firebase Messaging, native API base follows loaded origin
- Apple Developer Web Authentication configured: `mzomxyoryshwqlrkuita.supabase.co` as domain, callback URL set
- Next: test on real iPhone device, complete App Store Connect metadata, submit for review

---

## 2026-11-05 — iOS App Store Connect Setup

### Apple Developer — App registered
- Bundle ID: `io.joinone.app` (Explicit) — matches existing Capacitor config
- Capabilities enabled: Push Notifications, Associated Domains, Sign in with Apple
- Platform: iOS only
- SKU: `one-ios-001`

### App Store Connect — partial setup
- **Done:**
  - App created with Bundle ID `io.joinone.app`
  - Copyright: © 2026 One
  - Support URL: `https://joinone.io/support.html`
  - Support page created (`frontend/public/support.html`) — static HTML, deployed
- **Still needed before submission:**
  - Description (תיאור האפליקציה)
  - Keywords
  - Privacy Policy URL
  - Age Rating
  - Category (Social Networking / Lifestyle)
  - Price (Free)
  - Screenshots (have mobile-sized ones, need to match Apple specs)
  - App Store Banner (3840×1646px or 5244×2950px) — marketing image, do in Canva
  - Sign in with Apple — implement in code (Supabase + frontend)
  - Demo account for Apple reviewers
  - IPA build — requires Mac + Xcode

### Next steps (requires Mac with Xcode)
1. Install Xcode on borrowed Mac
2. `npx cap add ios` — add iOS platform to Capacitor
3. Build + configure signing in Xcode
4. Test on simulator / device
5. Upload IPA to App Store Connect
6. Complete remaining App Store listing fields
7. Submit for review

---

## 2026-10-15 — System Health Fixes + Adi Dashboard + Settings Crash

### Adi dashboard — filter pre-campaign users — DONE
- Adi started promoting on 2026-10-14, but `/barazany` URL existed before
- Users from June-July appeared in her dashboard incorrectly
- Added `campaignStart` param to `getMarketerDashboard()` — Adi's dashboard only counts users from 14.10+
- Fixed SQL ambiguous `created_at` in JOIN query (`campaignFilter` vs `campaignFilterU`)
- Files: `backend/src/index.ts` (`getMarketerDashboard`, `/api/adi-dashboard`)

### System health — filter Script errors — DONE
- 16 "Script error." from Safari (cross-origin noise) cluttered health dashboard
- Filtered from error list, added separate count line: "X שגיאות Script error. הוסתרו"
- Files: `backend/src/index.ts` (`/admin/system-health`), `frontend/src/AdminView.tsx`

### Consent bypass — user 320 logging — DONE
- User 320 (מאיה) sent 61 messages without accepting consent
- Root cause: clicked "בזוגיות?" link in AuthScreen → entryPoint changed to "couples" → skipped ConsentScreen
- Added warning log in `/new-chat/message` (not blocking — to avoid dead-end UX)
- Files: `backend/src/index.ts`

### Settings screen React crash — DONE
- `SettingsView` (standalone function) referenced `recommendations.has_native_app` from NewChat's scope
- Crash exposed after Vite rebuild changed minification/scope handling
- Fix: pass `hasNativeApp` as explicit prop
- Files: `frontend/src/NewChat.tsx`

### Observations from barazany wave
- 32+ new users in 48h, all from barazany (Adi), WW
- 0 native app installs from this wave (all browser)
- 4 stuck users (didn't complete profile) — not acted on

---

## 2026-10-13 — Launch Day Health Dashboard + Settings + Fixes

### Settings push toggle for all native app users — DONE
- Toggle visible for anyone with `has_native_app` (from `devices_seen`), not just current WebView
- From browser: shows hint "השינוי ייכנס לתוקף בפתיחה הבאה של האפליקציה"
- From native app: enabling also triggers `initPushNotifications()` (FCM registration)
- Backend: `/new-chat/status` returns `has_native_app` computed from `devices_seen`

### ProfileSetup validation UX fix — DONE
- User 312 (greatwave.blr) stuck 10 attempts on "נתוני פתיחה" — couldn't see error
- Added auto-scroll to notification card on validation error
- Added red border on the card when no channel selected
- Files: `frontend/src/ProfileSetup.tsx`

### IP attribution: subnet /24 matching — DONE
- CGNAT on mobile networks causes IP to vary by last octet between browser and app
- Changed `WHERE ip = $1` to `WHERE ip LIKE '152.233.13.%'` (first 3 octets)
- Verified: user 313 (Shani Zandberg) had IPs `152.233.13.165` (browser) vs `152.233.13.164` (app)
- Files: `backend/src/index.ts` (`resolveEntryPoint()`)

### System Health Dashboard — DONE
- אדמין → אנליטיקות → "בריאות מערכת"
- **Endpoint**: `GET /admin/system-health`
- **מה מוצג**:
  - פעילות כרגע (שעה אחרונה) — פעילות + בשיחה
  - משפך הרשמה 24ש — landing → registration → profile → consent → chat
  - משפך לפי מקור (forwomen/meme/barazany)
  - בריאות Push — native users vs FCM tokens vs push enabled, sent/failed
  - ערוצי התראות — push/email/whatsapp/ללא ערוץ
  - משתמשות תקועות — profile_complete=false אחרי 10+ דקות
  - תקועות בנתוני פתיחה — 3+ ניסיונות טעינה
  - שגיאות אחרונות מ-error_logs
- **אינדיקטורים**: אדום = דורש תשומת לב, ירוק = תקין
- **מדריך קריאה** בתחתית הדף
- **עדכון**: משפך לפי מכשיר (Android מודגש בצהוב, אדום אם תקוע)
- **עדכון**: push enabled מפורק ל-native (אמיתי) vs web-only (לא רלוונטי)

### Google Play download banner in web app — DONE
- באנר במסך הבית למשתמשות Android web: "One זמינה עכשיו ב-Google Play!" + לינק להורדה
- מופיע רק: Android UA + לא באפליקציה נטיבית + לא נסגר קודם
- כפתור X לסגירה (localStorage flag, לא מופיע שוב)
- טקסט בנשי תמיד (קהל יעד נשים)
- Files: `frontend/src/NewChat.tsx`

### Google Play email campaign — DONE (2026-10-14)
- מייל "One זמינה עכשיו כאפליקציה" נשלח ל-35 משתמשות WW Android עם פרופיל מלא
- לא כולל: couple testers, user 312 (greatwave), user 313 (shani zandberg)
- כולל: לוגו, כפתור הורדה מ-Google Play, הערה שאפשר להמשיך בדפדפן, פוטר עם לינקי תמיכה

### Google Play download button on landing page — DONE (by Chen)
- Android users see download button on landing page
- AuthScreen: "המשיכי בדפדפן" label for Android users alongside download option

### AAB v1.4.0 (versionCode 6) — built and ready

---

## 2026-10-11 — Google Play Approved + Push Permission Flow

### Google Play approved!
- App approved for production release
- Tester nudges disabled (testing period complete)

### Push notification permission prompt — DONE
- Custom One-branded prompt on home screen after first login (native app only)
- Flow: consent done → home screen → "נרצה לעדכן אותך כשיש התאמה חדשה או הודעה" → Yes/No
- Yes → triggers native Android permission dialog → FCM token registered → `push_notifications=true` in users table
- No → localStorage flag, prompt not shown again
- Uses `localStorage push_prompt_done_{userId}` to track
- **Backend**: `registerToken()` now also sets `push_notifications=true` on users table; `syncPermissionStatus()` syncs both `fcm_tokens` and `users.push_notifications`
- **Backend**: `/new-chat/status` now returns `push_notifications`, `email_updates`, `whatsapp_updates`

### "No notification channels" banner — DONE
- Shows on home screen when ALL notification channels are off (push + email + whatsapp)
- Yellow warning: "כדאי לבדוק את האפליקציה מדי פעם..."
- Links to Settings screen

### IP-based entry_point attribution for native app users — DONE
- When native app user registers without a specific entry_point, backend checks `page_views` for matching IP in last 48 hours
- Maps `landing_meme` → `meme`, `landing_barazany` → `barazany`, etc.
- Runs once at `/auth/sync` — once tagged, entry_point is permanent
- Covers: user visits landing page in browser → downloads app from same device → registers → correctly attributed
- Files changed: `backend/src/index.ts` (`resolveEntryPoint()` helper in `/auth/sync`)

### User bug fixes — DONE
- **Missing greeting on sidebar click**: greeting now added when entering new_chat from sidebar (was only from home button)
- **Enter sends message on mobile**: on mobile keyboards, Enter now adds a new line instead of sending. Send via button only. Desktop unchanged.
- Files changed: `frontend/src/NewChat.tsx`

### Fixed: CONTEXT.md outdated info
- `Capacitor.isNativePlatform()` DOES return true with server.url (Capacitor 8.4.0 injects androidBridge)
- Removed from "Known Issues"

---

## 2026-10-07 — Renamed Android → Mobile (Capacitor)
- Agent expanded to cover both Android (active) and iOS (future)
- Added iOS section: requirements, steps when Mac available, App Store review notes
- Shared vs platform-specific files documented

---

## 2026-10-03 — AAB v5 (1.3.0) Built for Resubmission
- Agent created with full build/signing/versioning info
- Bumped versionCode 4→5, versionName 1.2.0→1.3.0
- `cap sync android` — 5 plugins synced (app, browser, push-notifications, splash-screen, status-bar)
- `gradlew bundleRelease` — BUILD SUCCESSFUL, AAB at `frontend/android/app/build/outputs/bundle/release/app-release.aab` (39.7MB)
- **Next step**: upload to Google Play Console → Internal testing → Create new release
- Previous v1.2.0 rejected likely due to low tester activity + no version updates (not code issues)

---

## History (from general WORK_LOG)

### 2026-09-08 — AAB v3 (1.1.0) with server.url
- Switched from bundled frontend to `server.url: 'https://joinone.io'`
- Frontend updates deploy via Railway without new AAB
- OAuth (Google) working on real device
- CORS fix: `https://localhost` added to allowed origins
- 30 beta invite emails sent

### 2026-09-10 — AAB v4 (1.2.0)
- Bumped to versionCode 4, version 1.2.0
- Submitted to Google Play internal testing
- **Rejected** — needs new submission showing fixes

### 2026-08 — Capacitor Migration
- Migrated from TWA (bubblewrap) to Capacitor
- AAB v2 bundled July 8 frontend snapshot — all subsequent changes invisible
- Led to server.url approach in v3

### 2026-07 — Initial Setup
- Google Play Developer account verified ($25)
- TWA approach with bubblewrap CLI
- assetlinks.json configured for deep link verification
- release.keystore created (one-time, locked to Google Play)
