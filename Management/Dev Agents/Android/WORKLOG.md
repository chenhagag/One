# Mobile (Capacitor) Agent — Work Log

## Latest: 2026-12-31 — App Store אושרה + באנרי הורדה לאייפון

**סיכום**: אפליקציית iOS אושרה ב-App Store (`id6831169126`). נוספו באנרי הורדה לאייפון במקביל לבאנרי Google Play הקיימים.

### ✅ App Store live
- לינק: `https://apps.apple.com/il/app/one-היכרויות-לנשים/id6831169126`
- כפתור הורדה פעיל בדף הנחיתה (דף הצטרפות + header כל הדפים)

### ✅ באנרי App Store באפליקציה (staging + production)
- `NewChat.tsx` - 3 באנרים מקבילים ל-Google Play הקיימים:
  - מסך הבית: באנר dismissible "One זמינה גם ב-App Store!" (localStorage `appstore_banner_dismissed_<userId>`)
  - פוטר: לינק "זמינה גם ב-App Store" עם אייקון Apple
  - הגדרות: כרטיס "האפליקציה שלנו" עם כפתור App Store
- כולם מזהים iPhone/iPad לפי user agent, לא מוצגים באפליקציה הנייטיבית

---

## Session: 2026-12-23/29 — בדיקת push token באייפון + App Store: build 4 ב-Waiting for Review

**סיכום**: מחזור ה-push token באייפון עבר מקצה לקצה בפרודקשן. builds 1–3 נדחו ב-processing עם ITMS-90129 (bundle name / display name תפוס). build 4, עם השם "One - forwomen" מתחת לאייקון, עבר processing, הוגש ל-App Store review ב-2026-12-24, וסטטוסו **Waiting for Review**.

### ⏭️ איפה עצרנו (2026-12-29, סוף סשן) — להמשך בסשן חדש
- **App Store**: build 4 (1.0) ב-Waiting for Review. Apple ביקשה מידע לפי Guideline 2.1 (מטרה וקהל, גישה/הדגמה, שירותי צד ג', אזורים, תוכן מוסדר, תשלומים) + סרטון ממכשיר פיזי. **עדיין לא נענה**. הסרטון — בנפרד, אחר כך
- **Git — מצב מפוצל, לטפל בזהירות לפני כל push**:
  - מקומית `staging` = `8cce7a6`, ↑4 מול GitHub: `2a8aa60` (build 3), `d871219` (build 4 — **תואם בדיוק לארכיון שהוגש**), `490ab24` (docs), `8cce7a6` (keystore redaction). **לא נדחפו** — ה-source של build 4 עדיין לא מגובה ב-GitHub
  - GitHub `staging` = `f03d121` ו-`main` = `209b026` (↓1 בכל ענף): commit מה-Dell, 2026-12-28 — "App Store review: password login for test account" (`AuthScreen.tsx` + `backend/src/index.ts` + docs). נדחף ל-`main` → **כבר בפרודקשן**. לא נבדק כאן
  - **צפוי conflict ב-`WORK_LOG.md`** (סביב שורה 25): ה-commit מה-Dell החליף את בלוק הסטטוס של 12-23/24 בסקשן ישן יותר (12-01/08). ב-merge לשמור את שני הצדדים. הקבצים האחרים לא חופפים
  - הצעה: לסנכרן מקומית את `staging` עם `origin/staging` (merge, לא rebase — ה-4 commits לא פורסמו, אבל merge פשוט יותר), לפתור את `WORK_LOG.md`, ואז push ל-`staging` בלבד. **לא לגעת ב-`main` בזמן ה-review** (push ל-main = deploy לפרודקשן)
  - `main` מקומי = `38eb364` (ישן, ↓1, לא משנה כלום)
  - נשארים מקומית: `AGENTS.md` (untracked — מכיל שורת גישת admin ושמות DB hosts, לא להעלות כמו שהוא), `stash@{0}` ישן, ענף `backup/staging-pre-sanitize` (לא לדחוף; למחוק כשלא צריך)
  - הארכיונים ב-`~/Library/Developer/Xcode/Archives/` קיימים רק ב-Mac הזה — לגבות ידנית
- **build 4 ↔ פרודקשן (אומת 2026-12-24)**: הארכיון מצביע ל-`https://joinone.io` (`cleartext:false`). קוד ה-backend/web זהה בין `main` ל-`staging` (לפני ה-commit מה-Dell). השינויים ב-iOS לא משפיעים על Railway (ה-build בונה רק `frontend` ו-`backend`). `/health`, דף הבית, AASA (applinks + webcredentials ל-`H3652VHKL4.io.joinone.app`), `/api/auth/exchange-code` (400 על בקשה ריקה), `privacy.html`, `delete-account.html` — תקינים. **אין צורך ב-deploy** בשביל ה-review
- **בדיקת מוכנות ל-App Review (קוד, לקריאה בלבד)**:
  - קהל: בקוד אין הגבלה לנשים שמחפשות נשים (מגדר man/woman, מחפש/ת man/woman/both, מסלולי `main`/`forwomen`). **צריך החלטה** מה לכתוב ל-Apple
  - התאמות, כרטיס וצ'אט ידניים (pool + שליחה ע"י admin) → בודק חדש לא יראה אותם. צריך **demo account עם התאמה מוכנה** (משתמשי בדיקה בלבד). ה-password login מה-Dell כנראה נועד לזה — לבדוק
  - Sign in with Apple לחשבון חדש לגמרי ב-build 4 — לא נבדק
  - מחיקת חשבון: קיימת באפליקציה (Settings) + דף web. **Apple revoke לא פעיל** (5 משתני env חסרים ב-Railway; הוספה מאתחלת את הפרודקשן) — החלטה
  - שירותים שנמצאו בקוד: OpenAI, Supabase, Firebase FCM → APNs, Resend, Google/Apple OAuth, Railway. אין SDK תשלומים/StoreKit. מילים כמו "מנוי"/"₪" ב-`App.tsx`/`AuthCallback.tsx` — ההקשר לא נבדק (נחסם ע"י privacy plugin, לא נעקף)
  - אזורים: אין חסימה גאוגרפית, אבל מיקום לפי 9 אזורים בישראל וממשק עברי בלבד
  - הטענה "תובנות אחרי השלמת שיחה" — חלקית: AI נותן תובנה אחת בסגירה; מסך התובנות המלא נכתב ידנית
  - לא אומת: בעלות על לוגו/עיצובים, התמונות ב-`frontend/public/demo/`, מדינות זמינות ב-ASC, הגבלת הרשמה ב-`auth.ts` (נחסם)
  - טיוטת Review Notes באנגלית הוכנה בסשן (עם placeholders לקהל, demo account ובעלות) — לא נשמרה בריפו; לנסח מחדש אחרי ההחלטות
- **לבדיקה ידנית / החלטה**: קהל יעד; מדינות; demo account + התאמה; בדיקת Apple sign-up חדש; Apple revoke לפני/אחרי review; תמונות demo; סרטון

### בדיקת push באייפון (פרודקשן, חשבון בדיקה) — נצפה
- נבדק במכשיר iPhone פיזי, מול `push-status` ב-admin. ערכי token לא הוצגו
- Baseline, לפני כניסה: push מופעל בחשבון, אין מכשירים רשומים
- (1) כניסה ב-Google → נוספה שורת `ios` אחת, `granted`. לא הופיעו דיאלוג הרשאה או הודעת שגיאה
- (2) sign-out → השורה נמחקה מהשרת, בלי הודעת שגיאה
- (3) כניסה חוזרת ב-Google בלי לסגור את האפליקציה (אושר מפורשות) → נוספה שורת `ios` חדשה, `granted`. הקוד מראה ש-Google OAuth ב-iOS לא טוען מחדש את ה-WebView (`Browser.open` + deep link), כך שזה בדק בפועל re-registration באותה session (התיקון של `0622567`)
- (4) התראת בדיקה אחת דרך הכפתור "שלח התראה" ב-admin (push עם email fallback; אין ב-UI אפשרות push-only) → ה-admin הראה "נשלח — פוש", הבאנר הגיע כשהאפליקציה ברקע, והקשה פתחה את האפליקציה
- הערות: פערים במספור השורות = sequence גלובלי, לא ממצא. לפעמים יש שתי קריאות רישום אחרי כניסה (`App.tsx` + `NewChat.tsx`) — תקין, נשארת שורה אחת
- Android: לא נבדק בסשן הזה (נבדק קודם). לא נבדקו: התראה ב-foreground, התראות עם ניווט למסך

### שינויים ב-iOS
- `TARGETED_DEVICE_FAMILY` "1,2" → `1` (iPhone בלבד; iPad בהמשך)
- `App/PrivacyInfo.xcprivacy` חדש: `NSPrivacyTracking=false`, tracking domains ריק, `NSPrivacyAccessedAPITypes` ריק (קוד האפליקציה ו-5 הפלאגינים לא משתמשים ב-required-reason APIs). נרשם ב-Resources. בלי `NSPrivacyCollectedDataTypes` — ממתין להחלטות
- `CURRENT_PROJECT_VERSION` 1 → 2
- `Info.plist`: `CFBundleName` `$(PRODUCT_NAME)` → `One`. `CFBundleDisplayName` נשאר `One`. נוסו מקומית ולא נבחרו: "One - היכרויות לנשים" (נחתך בסימולטור והסדר העברי-אנגלי השתבש) ו-"One לנשים"
- לא שונו: bundle ID, `PRODUCT_NAME`/target `App`, `ITSAppUsesNonExemptEncryption` (לא קיים)

### Builds
- נבנו רק מחבילות cached, בלי provisioning updates, חתומים לפיתוח. החתימה להפצה נעשתה ב-Xcode Organizer
- build 1 (`CFBundleDisplayName`=One, `CFBundleName`=App) → הועלה, נדחה עם ITMS-90129
- build 2 (One/One) → הועלה, נדחה שוב עם ITMS-90129. Apple לא מציינת איזה שם או רכיב מתנגש
- build 3 (`CFBundleDisplayName`=One, `CFBundleName`=One - forwomen) → נדחה שוב עם ITMS-90129. מכאן ש-`CFBundleName` לא היה הגורם
- build 4 (`CFBundleDisplayName`=`CFBundleName`=One - forwomen, 14 תווים, מוצג במלואו בסימולטור) → **עבר processing בלי ITMS-90129** והוגש ל-review. מסקנה (לא אושרה ע"י Apple): הגורם היה display name "One". שם האפליקציה ב-App Store לא שונה
- אין שמות מקומיים ואין nested bundles חשודים (רק `Cordova.framework` מגדיר display name, "Cordova"). ההנחה ש-"One" עצמו תפוס — לא מוכחת
- כל build ב-commit משלו: ה-commits של iOS תואמים בדיוק ל-builds 1–4
- הצעד הבא: לחכות לתוצאת ה-review של build 4. אם רוצים לחזור ל-"One" — רק דרך Apple Developer Support

### הצפנה (export compliance)
- בדיקה סטטית של build 4: אין ספריית crypto מוטמעת (OpenSSL/BoringSSL וכו'); השימושים היחידים הם של מערכת ההפעלה — `CC_SHA1` (FirebaseInstallations, hashing), `SecTrustEvaluateWithError` (GoogleUtilities, TLS), `CC_SHA256` (Capacitor AppUUID, hashing). קוד האפליקציה והפלאגינים — בלי crypto
- הראיות תומכות ב-"None of the algorithms mentioned above". התשובה ב-ASC ניתנה ע"י בעלת החשבון. הנוסח המדויק של Apple לא אומת (הדפים נטענו חלקית)

### פתוח (follow-up אחרי ההגשה)
- תוצאת ה-review של build 4
- App Privacy: פורסמו 14 סוגים, בלי tracking. פערים לבדיקה: Device ID לא מוצהר (push token מקושר למשתמש), Performance Data בלי ראיה לאיסוף, Sensitive Info מסומן לשיווק, CustomerSupport, עיר כ-CoarseLocation. בדיקת הקישור של `/log-error` ו-`page_views` למשתמש נחסמה ע"י privacy plugin — לא נעקפה
- Age rating: Age Assurance=Yes מול גיל מוצהר בלבד (≥18) — ספק. UGC=No גבולי
- Apple revoke: הקוד בפרודקשן (`a140f9e`), לא פעיל — חסרים 5 משתני `APPLE_SIWA_*`/`APPLE_TOKEN_ENC_KEY` ב-Railway, ואחריהם בדיקה ב-staging עם Apple ID נפרד. פער: ה-fallback ב-`/auth/exchange-code` לא שומר token — תיקון לא בוצע (החומר נחסם)
- סיכון 4.2 (האפליקציה טוענת את `joinone.io`) — לציין פיצ'רים native ב-review notes. demo account, צילומים, URLs — לא נבדקו
- Android keystore redaction — טיפול נפרד

## Latest: 2026-12-03/14 — Sign in with Apple + Push iOS + Push prompt fix (production)

### ⏭️ איפה עצרנו (2026-12-14 ערב) — להמשך
- **פרודקשן**: `main` = `38eb364` (נפרס, אומת): `a140f9e` (iOS + Apple + AASA) + `08e04d9`/`38eb364` (תיקון push prompt + sign-out). Chen: "נראה תקין"
- **staging**: GitHub = `2313d02`; מקומית `0622567` (↑1) — **לא נדחף**. לדחוף מ-GitHub Desktop (staging → Push origin ↑1)
- **אייפון (iPhone 11 — UDID ב-Xcode → Window → Devices, לא בריפו הציבורי)**: מותקן build פרודקשן (`joinone.io`, אייקון 78%, Firebase). "Allow Notifications" הופעל מחדש ע"י Chen. נתוני origin של staging נשארו בקונטיינר (לא בשימוש)
- **בדיקה שטרם תועדה**: sign-in → `ios` token חדש ב-`push-status`; sign-out → נמחק מהשרת בלי "החיבור שלך פג תוקף"; sign-in שוב בלי לסגור → token חדש; אותו דבר ב-Android. רק אחרי זה לסמן את תיקון `0622567` כמאומת
- **לא committed (מקומי)**: worklogs + CHANGES-QUEUE; redaction של keystore (`CONTEXT.md` שורת Password + שורה ב-`WORK_LOG.md`) — נפרד, לא לערבב
- **Rollback לתיקון ה-push**: Railway → Deployments → deployment של `a140f9e` → Rollback, או `git revert 38eb364 08e04d9` ב-main
- **stash ישן**: `stash@{0}: ios-apple-signin-wip` — תוכנו כבר הוחל, אפשר למחוק באישור

### Push prompt fix (2026-12-14) — staging `2313d02` + `0622567`, פרודקשן `08e04d9` + `38eb364`
- **הבאג**: ה-prompt "נרצה לעדכן אותך כשיש..." הבהב ~שנייה ונעלם (Android + iOS) — הוחלט לפי `recommendations.push_notifications` שעוד לא נטען ברינדור הראשון, ו-`push_prompt_done` נשמר רק בלחיצה על כפתור
- **התיקון**: לפי הרשאת המכשיר (`checkPermissions`): `prompt` → ה-prompt של One נשאר עד בחירה, ורק "כן" מפעיל את דיאלוג מערכת ההפעלה (`App.tsx` אחרי התחברות משתמש ב-`registerPushIfGranted()` שלא שואל); `granted` → רישום שקט; `denied` (+ Android 13 `prompt-with-rationale`) → באנר כתום קבוע "🔕 ההתראות של One כבויות במכשיר הזה" — iOS: כפתור `app-settings:` (אומת בקוד Capacitor: `UIApplication.shared.open`), Android: הוראות כתובות (פתיחת הגדרות דורשת plugin נייטיב + build חדש). בדיקה מחדש בחזרה לאפליקציה (`appStateChange`)
- listeners של push נרשמים פעם אחת ולפני `register()`
- **backend**: `/push/sync-permission` עם `token` → מעדכן רק את ה-token של המכשיר; `push_notifications=FALSE` רק כשאין אף מכשיר `granted` (קודם מכשיר אחד כיבה push לכל המכשירים). בלי token → התנהגות ישנה
- **`0622567`**: sign-out ממתין (עד 3 שנ', מיידי בווב) ל-`/push/unregister` לפני ניקוי ה-session — קודם הבקשה יצאה בלי auth, קיבלה 401 (וגם "session-expired" מיותר) והשרת השאיר את ה-token; ואיפוס `listenersAdded` אחרי `removeAllListeners` (רגרסיה מ-`2313d02`: token חדש לא דווח אחרי sign-in חוזר)
- **נבדק ב-staging (אייפון, build staging, אחרי מחיקה = "never asked")**: ה-prompt מופיע ונשאר; "כן" → דיאלוג; Don't Allow → באנר כתום. נמצא שכיבוי חלקי בהגדרות iOS (בלי "Allow Notifications") עדיין מדווח `granted` → אין באנר (מגבלת iOS/Capacitor)
- **לא נבדק ב-staging (חוסם שליחה)**: מסירה רב-מכשירית ו-email fallback. תוכנית בדיקה בפרודקשן על החשבון של Chen בלבד: (A) iPhone denied + Android granted → `push_enabled` נשאר true, push מגיע רק ל-Android; (B) שני המכשירים denied → `push_enabled` false, הודעת admin מגיעה במייל (📧). לשחזר אחרי. מגבלה ידועה: כיבוי בהגדרות בלי לפתוח את האפליקציה — ה-backend לא יודע, FCM מדווח הצלחה, אין מייל
- **Email fallback (נבדק בקוד)**: `notifyUser` = push או מייל (לא שניהם); מייל רק כש-push נכשל לכל ה-tokens או כשאין token `granted`. `sendPushOnly` (admin push-only) — בלי fallback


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
- 2026-12-10: **Apple sign-in באפליקציית iOS הנייטיבית על אייפון פיזי** (iPhone 11, iOS 26.5.2) מול staging ✅ — חזרה לאפליקציה מחוברת
- 2026-12-10: **session נשמר** אחרי סגירה מלאה של האפליקציה ופתיחה מחדש ✅
- Build: development חתום, Team `H3652VHKL4` (CHEN HAGAG ZANDBERG), profile "iOS Team Provisioning Profile: io.joinone.app" (Xcode רשם את המכשיר אוטומטית). התקנה ראשונה — One לא היה מותקן קודם. אומת על המכשיר: WebView origin יחיד = `one-staging.up.railway.app`; אחרי הכניסה נשמרו מפתחות session (נבדקו שמות מפתחות בלבד, לא ערכים)
- Build לאייפון מה-CLI: `xcodebuild ... -destination 'id=<UDID>' -allowProvisioningUpdates -allowProvisioningDeviceRegistration build` (בלי הדגל השני: "Device isn't registered"), ואז `xcrun devicectl device install app` / `process launch`. דורש Apple ID ב-Xcode → Settings → Accounts
- 2026-12-08: **Apple sign-in באתר staging** (Safari באייפון של Chen; הקוד שהיה פרוס אז עוד הציג Apple ב-Safari) — הצליח. Apple החזירה ל-One **private relay email** (Hide My Email) — הכתובת עצמה לא נרשמת כאן
- 2026-12-01: Google + Magic Link באפליקציה בסימולטור מול staging (חזרה לאפליקציה + session אחרי סגירה ופתיחה)
- הסימולטור (2026-12-08): אומת מתוך ה-bundle המותקן — `server.url` = `https://one-staging.up.railway.app`, ו-WebsiteData origin = one-staging בלבד

### טרם נבדק
- Apple באפליקציה: returning user אחרי sign out, ביטול (cancel) והודעת השגיאה החדשה — טרם נבדקו
- Google + Magic Link בווב אחרי שינוי מסך הכניסה (הקוד שלהם לא השתנה, אבל המסך משותף)
- הודעת השגיאה החדשה של deep link

### סביבות — חשוב לכל בדיקה
- **Supabase Auth משותף** ל-staging ול-production (project `mzomxyoryhswqlrkuita` דרך `auth.joinone.io`, אותו anon key ref בשני הבנדלים). כל כניסה בבדיקה יוצרת/משנה רשומה ב-`auth.users` שגם פרודקשן רואה — **לא לתאר בדיקות כמבודדות מפרודקשן**
- Hide My Email → משתמש auth חדש. אימייל אמיתי שכבר קיים ב-Supabase (למשל חשבון Google/אדמין) → Supabase עשוי לקשר את Apple לחשבון הקיים
- **DB אפליקטיבי נפרד**: 2026-12-08 `/api/cities` (קוד זהה ב-main וב-staging) מחזיר 68 ערים ב-staging מול 149 בפרודקשן → staging כותב ל-DB אחר. (staging חסר ערים — לבחור עיר קרובה בבדיקות)
- תיקיית scratchpad מתנקה — build products של סימולטור עלולים להיעלם, לבנות מחדש

### Email ל-Apple private relay (2026-12-10)
- **DNS (Namecheap, `registrar-servers.com`)**: נוסף ע"י Chen TXT ב-`@`: `v=spf1 include:amazonses.com ~all` (אומת אצל Namecheap ו-1.1.1.1; Google/Quad9 עדיין cache בזמן הבדיקה). ללא שינוי: `google-site-verification`, `send.joinone.io` SPF, DKIM `resend._domainkey`, DMARC `p=none`. ל-`joinone.io` אין MX (גם `support@joinone.io` לא מקבל מייל)
- שולחים בשם joinone.io: backend דרך Resend (`noreply@joinone.io`, 10 מקומות) + Supabase custom SMTP `smtp.resend.com` עם `noreply@joinone.io` (לפי Chen) → אותו SPF מכסה את שניהם
- Apple Email Sources: `send.joinone.io` עבר SPF; `joinone.io` ו-`noreply@joinone.io` נכשלו לפני הרשומה. **סטטוס אחרי Reverify — טרם דווח**
- מייל המערכת שנשלח שוב: **Resend = Delivered** ✅. **הגעה בפועל לתיבה האישית (דרך ההעברה של Apple) — טרם אומתה.** Magic Link ל-relay — טרם נבדק
- (מהקוד, לא נבדק) `/auth/magic-link` מתיר redirect רק ל-joinone.io → Magic Link מ-staging צפוי להיכשל ב-"Invalid redirect URL"

### אייקון + Splash (מוכן, לא committed)
- AppIcon: הטבעת הרשמית (`Management/Dev Agents/Design/cut/logos/icon only.png` = `frontend/public/iconOnly.png` = אייקון Android) על לבן, 1024×1024 ללא alpha
- Splash: היה ה-X הכחול של Capacitor. עכשיו טבעת קטנה במרכז על לבן, 2732×2732 ללא alpha (תואם ל-splash של Android). 3 הקבצים זהים כמו ב-template
- נבנה בסימולטור: Assets.car מכיל AppIcon + Splash. נוצרו עם סקריפט Swift/CoreGraphics (אין PIL/ImageMagick ב-Mac)

### Push ב-iOS (2026-12-10)
- **2026-12-14 — בדיקת push ממוקדת בפרודקשן ✅** (iPhone 11, build development שמצביע על `https://joinone.io`, עם `GoogleService-Info.plist`; אומת ב-bundle לפני התקנה + WebView origin על המכשיר)
  - **תצפיות כניסה בפרודקשן (Chen)**: אין כפתור "Continue with Apple" (צפוי — main בלי שינויי iOS). "Continue with Google" החזיר אותה לדף נחיתה; **לא ברור אם כניסת Google הושלמה בתוך האפליקציה**. על המכשיר אחרי הניסיון: רק מפתחות PKCE זמניים (`__cap_code_verifier_*`, `sb-auth-auth-token-code-verifier`), בלי session — כלומר האפליקציה עצמה לא קיבלה session מ-Google (סביר: ה-redirect ל-`https://joinone.io/auth/callback` נשאר בתוך SFSafariViewController)
  - כניסה: אחר כך **קוד מייל (OTP) בתוך האפליקציה לחשבון הקיים של Chen בפרודקשן** (לא נוצר משתמש חדש) ✅
  - על המכשיר (שמות מפתחות בלבד): `one_access_token` + `matchme_user_id` + `one_fcm_token` (142 תווים, פורמט FCM עם `:` → המרת APNs→FCM ב-AppDelegate עובדת). הרשאת התראות נשמרה מה-build של staging (אותו bundle) ולכן לא הופיע prompt אמיתי
  - **שליחה מהאדמין בפרודקשן → התראת One הגיעה לאייפון כ-push ✅; לחיצה פתחה את האפליקציה ✅** (אין ניווט למסך ספציפי — לא ממומש). ללא צליל (תיקון `apns sound` רק ב-staging)
  - בדיקת ערוץ בהיסטוריית ההתראות (📱 ולא 📧) — ממתין לאישור Chen
  - **מצב לשחזור**: מצב ה-push לפני הבדיקה לא נרשם. ידוע: נוסף token iOS לחשבון, `push_notifications=TRUE`, `last_device=iphone`, `pwa_installed=false`. כל עוד ה-token קיים, התראות `notifyUser` לחשבון יוצאות כ-push במקום מייל. ביטול: Sign out באפליקציית iOS (מוחק רק את ה-token הזה) — לא דרך toggle ב-Settings (משפיע על כל ה-tokens)
  - ה-build של staging הוחלף; נתוני ה-origin של staging נשארו בקונטיינר (לא בשימוש)
- 2026-12-14: **APNs key** נוצר — Key ID `6HU9GR884D` (Sandbox & Production, Team scoped), ב-`~/one-apple-signin/AuthKey_6HU9GR884D.p8` (600) + גיבוי אצל Chen. **Firebase**: נוספה אפליקציית iOS `io.joinone.app` לפרויקט `one-loveagent` (sender `935032561373`), הועלה ה-APNs key. `GoogleService-Info.plist` מקומי ב-`frontend/ios/App/App/` (gitignored, BUNDLE_ID/PROJECT_ID אומתו). Chen אימתה: Android באותו פרויקט, ו-`project_id` של `FIREBASE_SERVICE_ACCOUNT` בפרודקשן = `one-loveagent`
- 2026-12-14: סונכרן ל-staging `c75d8cd` (9 commits ממחשב אחר: admin downloads, marketer dashboard, קישור Google Play ל-Android web בלבד, מייל לאדמין על feedback) — בלי חפיפה לעבודת iOS. main עדיין בלי שינויי iOS. APNs key טרם נוצר
- **בלי `GoogleService-Info.plist` אין push**: `AppDelegate` לא מגדיר Firebase → ה-APNs token מדווח כ-registrationError → אין FCM token ב-backend
- הוכן: build phase "Copy GoogleService-Info.plist (if present)" ב-`project.pbxproj` (מעתיק רק אם הקובץ קיים, אחרת warning). `GoogleService-Info.plist` ב-`.gitignore` (כמו `google-services.json` של Android, שגם לא נמצא על ה-Mac הזה)
- backend: `firebase-admin` עם `FIREBASE_SERVICE_ACCOUNT` (env), `sendEachForMulticast` עם `apns.payload.aps.sound=default` (רק ב-staging, לא ב-main). טוקנים ב-`fcm_tokens` (`/push/register`) + `users.push_notifications=TRUE`
- שליחה ממוקדת קיימת: `POST /admin/users/:id/send-notification` עם `push_only` → `sendPushOnly` למשתמש אחד
- **guard**: `notifyUser` + `sendPushOnly` מחזירים `blocked_non_production` כש-`NODE_ENV!=production` או `STAGING_URL`. מוגנים דרכו: nudges (user×3, message×2, rating, photo, androidTester עם `force`), התראות אירועים (7 ב-notifications.ts), admin send/photo-reminder/survey3. **לא מוגנים**: welcome email ו-routes שקוראים ל-Resend ישירות. החלטה: לא להסיר; אם צריך push ב-staging — allowlist של user ids ב-env

### ממצא: פרודקשן לא כולל את שינויי iOS
- `origin/main` ובנדל חי של joinone.io: אין `io.joinone.app://auth/callback`, אין כפתור Apple, AASA עם `TEAM_ID` (2026-12-10). main מתוחזק ב-cherry-pick (14 commits ב-staging לא ב-main, 21 ב-main לא ב-staging, חלקם אותם שינויים ב-hash אחר)
- משמע: build שמצביע על פרודקשן → Google/Apple נתקעים בדפדפן; רק כניסה בקוד מייל (OTP) עובדת. Magic Link לא יפתח את האפליקציה (AASA)

### פרויקט iOS — נבדק
- `TARGETED_DEVICE_FAMILY = "1,2"` (גם iPad → צריך צילומי iPad + בדיקה, או להגביל ל-iPhone), `MARKETING_VERSION 1.0` / build 1, אין `ITSAppUsesNonExemptEncryption` ב-Info.plist, אין `PrivacyInfo.xcprivacy` ברמת האפליקציה

### הכנה לפרודקשן — סקירה (2026-12-14, לא בוצע)
- שינויי iOS לכניסה = `4a3ee11` + `c277ed1` (שניהם לא ב-main; dry-run cherry-pick על `origin/main` ב-worktree זמני: **שניהם נקיים, בלי קונפליקטים**, 37 קבצים)
- קבצי runtime: `backend/src/index.ts` (Content-Type JSON ל-AASA), `backend/src/notifications.ts` (`apns.sound`), `frontend/public/.well-known/apple-app-site-association` (TEAM_ID→H3652VHKL4), `frontend/src/lib/platform.ts`, `App.tsx`, `AuthScreen.tsx`, `frontend/package.json`(+lock, `@capacitor/ios`). השאר: פרויקט iOS, docs, worklogs, סקריפט secret
- **לבדוק לפני deploy**: AASA עם `paths: ["*"]` — באייפונים עם האפליקציה, כל לינק joinone.io שנלחץ מאפליקציה אחרת (מייל/WhatsApp/Instagram) ייפתח באפליקציה, כולל unsubscribe ודפי נחיתה, וה-listener מטפל רק ב-`/auth/callback`
- מחיקת חשבון היום: `DELETE /users/:id/account` → `deleted_users` + `deleteAllUserData`. **לא** מוחק את המשתמש ב-Supabase Auth (משותף staging/prod) ו**לא** עושה revoke ל-Apple

### הוכן מקומית (2026-12-14, לא committed / לא deployed)
- **אייקון**: הטבעת חתוכה לגבולות האמיתיים שלה (במקור 79% מהתמונה) ומוגדלת ל-78% מהאייקון (במקום ~68%). 1024×1024 ללא alpha. נשמר ב-stage
- **AASA**: `components: []` — אף נתיב באתר לא נפתח באפליקציה (OAuth חוזר ב-`io.joinone.app://`; כפתור Magic Link לא מחובר ב-UI — `handleMagicLink` לא נקרא; כניסה במייל = קוד 6 ספרות). `webcredentials` נשאר
- **Apple revoke**: `backend/src/appleSignIn.ts` (חדש) + `apple_signin_tokens` ב-schema + לכידה ב-`/auth/exchange-code` (רק כש-`provider: "apple"` מהקליינט ול-Supabase user יש זהות apple) + revoke בתחילת `deleteAllUserData` (self + admin). no-op בלי `APPLE_SIWA_TEAM_ID/KEY_ID/CLIENT_ID/PRIVATE_KEY` + `APPLE_TOKEN_ENC_KEY`
- **ממצא**: `appleid.apple.com/auth/revoke` מחזיר 200 גם ל-client/token מזויפים → לפני revoke מאמתים ב-`/auth/token` (refresh). גם שם client מזויף + token מזויף מחזיר `invalid_grant` (לא `invalid_client`) → במקרה כזה ה-token נשמר לניסיון חוזר. הוכחה סופית: One נעלם מ-"Sign in with Apple" של ה-Apple ID
- בדיקות מקומיות: tsc backend ✅, vite build ✅, round-trip הצפנה + דחיית ciphertext משובש ✅, client secret ES256 עם מפתח זמני ✅
- **אומת 2026-12-14**: Supabase **מחזיר `provider_refresh_token`** ב-PKCE exchange של Apple (סקריפט מקומי, כניסה עם חשבון הבדיקה הקיים של Chen דרך `http://localhost:3000/auth/callback`; הודפסו רק present/length/שמות שדות). HTTP 200, provider=apple, email=relay. ה-session הזמני נסגר (`logout?scope=local` → 204). לא נקרא backend של One, לא נמחק/בוטל דבר

### נפרס ל-staging (2026-12-14)
- `c19f655` (אייקון/splash/plist build step) + `fbf5955` (Apple revoke + AASA) נדחפו ע"י Chen ל-staging; Railway פרס תוך ~2 דק' (bundle `index-BBg1qcKX.js`, מכיל `__oauth_provider`, כפתור Apple רק native iOS). `/health` 200
- AASA staging: `application/json`, `components: []`. פרודקשן ללא שינוי (bundle `index-BwO69QtY.js`, AASA sha `4635a33a…`, `TEAM_ID`, `*`)
- Apple capture/revoke לא פעילים (אין `APPLE_SIWA_*`). טרם: בדיקת לוגים/טבלה ב-Railway, כניסה ב-staging (web + iOS)

### נפרס לפרודקשן (2026-12-14)
- `main` = `a140f9e`: `8db5d7d` (שרץ בפרודקשן לפי Railway) + 4 cherry-picks זהים בתוכן ל-`4a3ee11`, `c277ed1`, `c19f655`, `fbf5955` (נבנה ב-worktree, בלי קונפליקטים, עץ זהה ל-staging, tsc + vite build ✅). נדחף ע"י Chen מ-GitHub Desktop (fast-forward, בלי force). `70abae68` ב-Railway = deployment ID, לא commit. הענף `capacitor-apple` ב-GitHub = ענף ישן מיולי, לא רלוונטי
- אחרי deploy: bundle `index-BBg1qcKX.js` (כמו staging), `/health` 200, Google + email + Apple רק ב-native iOS, Google/Apple authorize → 302, AASA `application/json` + `components: []` + `H3652VHKL4`, `assetlinks.json` (Android) 200 ללא שינוי. Apple capture/revoke לא פעילים (אין משתני Railway)
- build פרודקשן חדש (אייקון 78%) הותקן על האייפון; WebView origin פעיל = `joinone.io`
- Rollback: Railway → Deployments → deployment של `8db5d7d` → Rollback, או `git revert` ל-4 ה-commits ב-main

### ⚠️ פתוח — לא נפתר: מתג "התראות פוש באפליקציה" (Android + iOS) (נרשם 2026-12-14)
**סטטוס: לא נפתר, נדחה במכוון — לא חלק מהגרסה הנוכחית (תיקון ה-prompt + sign-out).**
- **הבעיה**: המתג במסך ההגדרות של One מציג את ההגדרה ברמת החשבון (`users.push_notifications`), **לא** אם התראות מותרות ורשומות **במכשיר הנוכחי**. לכן הוא יכול להראות "פעיל" כשההתראות כבויות בהגדרות הטלפון (נצפה באייפון; קיים גם ב-Android)
- **רישום אוטומטי מדליק אותו מחדש**: בכל פתיחה/כניסה, `registerPushIfGranted()` → `/push/register` → `registerToken` מגדיר `push_notifications = TRUE` — גם אחרי שהמשתמש/ת כיבו את המתג ב-One (התנהגות קיימת, גם בקוד הישן)
- **גורמים נוספים שנמצאו**: tokens ישנים ב-staging לא נמחקים (staging לא שולח, אז FCM לא מחזיר שגיאה) ומשאירים את הדגל TRUE; אחרי sign-out מכשיר בלי token לא מדווח denial, אז הדגל לא משתנה; iOS מדווח `granted` כש-"Allow Notifications" פעיל גם אם רק חלק מהתצוגה (Lock Screen/Banners) כבוי
- **מה צריך בהמשך**: להבהיר את משמעות המתג (העדפה חשבונית מול מצב המכשיר), ולשמור עקביות בין 3 שכבות: (1) העדפת החשבון, (2) הרשאת מערכת ההפעלה בכל מכשיר, (3) רישום token לכל מכשיר. כיוון שהוצע (לא מאושר): שורת מצב-מכשיר במסך ההגדרות + עמודת `push_opted_out` שהמתג קובע ו-`registerToken` מכבד
- **מה כן נכלל בגרסה הנוכחית**: ה-prompt לפי הרשאת המכשיר (בלי הבהוב), באנר "כבויות במכשיר הזה", סנכרון הרשאה לפי מכשיר, ותיקון sign-out (`0622567`: הסרת token לפני ניקוי session + איפוס listeners)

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
