# WORK_LOG.md — One (formerly MatchMe) Development Log

## Launch Roadmap — Pre-Launch Sprint (Target: late Sep 2026)

**Context**: אפליקציה מתחרה פתחה להרשמות, משיקה בנובמבר 2026. Google Play review ~2 שבועות. צריך גרסה יציבה ומשכנעת מוכנה לפרסום.

### סדר עדיפויות

| # | משימה | סטטוס | סיבה |
|---|--------|--------|------|
| 1 | **דף נחיתה + דפי הסבר משכנעים** | ✅ הושלם | 7 דפים: בית, איך זה עובד, מאחורי הקלעים, כרטיס התאמה, עזרה, יצירת קשר, הצטרפות |
| 2 | **חוויית המתנה חיה** | ✅ V1 הושלם | כרטיס סטטוס חי, באבלים חכמים, AI חכם יותר |
| 3 | **אוטומציה של pipeline** | ❌ טרם התחיל | סקיילינג — מייל pool אוטומטי, matching אוטומטי, אישור אנליזה |
| 4 | **בדיקת אפליקציית Android** | ❌ טרם התחיל | לוודא שהכל עובד לפני פרסום |
| 5 | **דיוק ציוני התאמה** | ✅ V2 הושלם | V1: Option C scoring + style. V2: external overhaul, femininity matching, photo analysis. נשאר: כיול תמונות, deal breakers |
| 6 | **באגי מחיקת חשבון** | ✅ הושלם | מודאל 3 אפשרויות + מסך פרידה + שמירת דיווחים |

### עקרונות לספרינט
- **לא לשבור דברים** — שינויים קטנים וממוקדים, לא refactors
- **יציבות קודם** — כל שינוי עובר staging לפני production
- **אוטומציה > פיצ'רים** — להפחית עומס ידני כדי להתמודד עם כמות

---

### 📌 סטטוס 2026-12-24 (סוף סשן) — App Store: build 4 הוגש ל-review
- **Push באייפון בפרודקשן עבר מקצה לקצה** (חשבון בדיקה, iPhone פיזי): רישום, מחיקה ב-sign-out, רישום חוזר באותה session, מסירה ברקע + הקשה. Android לא נבדק בסשן הזה (נבדק קודם)
- **App Store**: builds 1–3 נדחו ב-processing עם **ITMS-90129** (bundle/display name תפוס): display name "One" בשלושתם, `CFBundleName` שונה בכל אחד (App → One → One - forwomen). **build 4** (display name + `CFBundleName` = "One - forwomen") עבר processing והוגש ל-review ב-2026-12-24. מסקנה (לא אושרה ע"י Apple): display name "One" היה הגורם
- **הצעד הבא**: לחכות לתוצאת ה-review. חזרה ל-"One" מתחת לאייקון — רק דרך Apple Developer Support
- **שינויי iOS** (כל build ב-commit משלו, תואם בדיוק ל-upload): iPhone בלבד (`TARGETED_DEVICE_FAMILY=1`), `PrivacyInfo.xcprivacy` מינימלי, build 4, display name ו-`CFBundleName` = "One - forwomen"
- **הצפנה**: בדיקה סטטית — רק crypto של מערכת ההפעלה (hashing + TLS), בלי ספרייה מוטמעת → תומך ב-"None of the algorithms mentioned above". התשובה ניתנה ב-ASC
- **פתוח (follow-up)**: פערי App Privacy (Device ID לא מוצהר ועוד); ספק ב-Age Assurance; משתני Apple revoke ב-Railway + בדיקה ב-staging; רשימת collected data ב-manifest. פירוט: `Management/Dev Agents/Android/WORKLOG.md`
- **privacy plugin**: חסם קריאה של חומר backend (`index.ts` סביב `/auth/exchange-code`, `/log-error`, `page_views`). לא לעקוף. לכן תיקון ה-fallback ב-Apple token ובדיקת הקישור של הלוגים למשתמש — לא בוצעו
- **נפרד**: `AGENTS.md` (untracked, ממתין להחלטה); stash ישן `stash@{0}` (למחוק רק באישור); ענף מקומי `backup/staging-pre-sanitize` (לא לדחוף)
- _Skydive = פיצ'ר של אפליקציית ChatGPT לדסקטופ, לא כלי של Claude_

## Latest Session: 2026-12-30/31 (Landing Page + iOS App Store Banners)

### ✅ דף נחיתה מקצועי (staging + production)
- 7 דפים: בית, איך זה עובד (6 שלבים מפורטים), מאחורי הקלעים (מודלים פסיכולוגיים + בדיקה עם זוגות), כרטיס התאמה (FAQ-style), עזרה, יצירת קשר (טופס + WhatsApp), הצטרפות (App Store + Google Play)
- עיצוב: Noto Sans/Serif Hebrew fonts, portrait art עם one-ring, איורי נשים, responsive mobile/desktop
- Header: כפתורי הורדה עם אייקוני Apple/Google Play sticky בכל הדפים
- FAQ מפורט: 10 שאלות כולל מחיר, זמן המתנה, לוח שבועי, פרטיות שיחות, כרטיס התאמה
- סקשן "למה בנינו את One" - סיפור ההשראה
- טופס משוב שומר ל-DB דרך `POST /api/report-bug`
- קומפוננטות: `LandingPage.tsx` (React multi-page), `landing.css` (scoped under `.landing`)
- `App.tsx` - full-width layout ל-landing/auth views
- `AuthScreen.tsx` - כפתור חזרה לדף הנחיתה ממסך ההתחברות
- `support.html` - כפתור WhatsApp + לינק חזרה

### ✅ באנרי App Store לאייפון (staging + production)
- App Store אושרה: `https://apps.apple.com/il/app/one-.../id6831169126`
- `NewChat.tsx` - 3 באנרים מקבילים ל-Google Play:
  - מסך הבית: באנר dismissible "One זמינה גם ב-App Store!"
  - פוטר: לינק "זמינה גם ב-App Store" עם אייקון Apple
  - הגדרות: כרטיס "האפליקציה שלנו" עם כפתור App Store
- כל הבאנרים מזהים iPhone/iPad לפי user agent, לא מוצגים באפליקציה הנייטיבית

### 🔧 פתוח מסשנים קודמים
- אוטומציה pipeline - pool + matching אוטומטי
- בדיקת Android לפני פרסום
- כיול תמונות femininity

---

## Session: 2026-12-21/29 (Rating Nudges Follow-up + App Store Review Login + Demo Match)

### ✅ תזכורות דירוג ידניות
- סקירת 21 התאמות ממתינות לדירוג — מיפוי מי קיבלה תזכורת ומתי
- 6 משתמשות ללא ערוץ תקשורת (channel=none) — לא ניתן לשלוח להן אוטומטית
- נשלח מייל "המאגר שלנו גדל 🌱" ל-6 משתמשות שלא קיבלו את המייל מ-7/12: סיוון #273, בר זקן #302, רותם אדרי #334, מורן #335, חן #387, Hanny #406

### ✅ App Store Review Login (staging + production)
- בעיה: Apple reviewers לא מצליחים להתחבר עם Google OAuth (נחסם כחשוד)
- פתרון: כשמכניסים `oneappreview611@gmail.com` במסך email → מופיע שדה סיסמה במקום OTP
- Backend: `POST /auth/review-login` — מאמת מייל+סיסמה קבועים, מחזיר JWT
- Frontend: `AuthScreen.tsx` — זיהוי המייל, מסך password, קריאה ל-endpoint
- Commits: staging `f03d121`, production `209b026` (cherry-pick)

### ✅ התאמה פיקטיבית לסרטון דמו
- Match #3901 בין חן #150 ל-Reviewer #311 (status: in_match)
- כרטיס התאמה פיקטיבי הוכנס עם introSummary, connectionPoints, dateIdea
- שם user 311 שונה ל-"Reviewer"
- חסר: Chen מעלה תמונה ל-Reviewer דרך admin

### 🔜 משימה הבאה: דף נחיתה מקצועי
- דף בית עם מסרים ברורים, לינקים להורדה, צילומי מסך מהאפליקציה
- דף "איך זה עובד" עם הסבר התהליך
- דף שאלות נפוצות (FAQ)
- עיצוב מקצועי ומושך, מותאם למובייל
- לפתוח סשן חדש עם קריאת CONTEXT של Marketing + Design + Frontend
- לעבוד על התוכן ביחד עם Chen

### 🔧 פתוח מסשנים קודמים
- כרטיס בהתאמות קודמות — "ההתאמה שלי" מופיע בסיידבר + תמונה לא ראשית
- אוטומציה pipeline — pool + matching אוטומטי
- בדיקת Android לפני פרסום

---

## Session: 2026-12-01/08 (iOS Sync + Gender Fix + Admin UX + Rating Nudges + Stalled Matches)

### ✅ תיקוני Admin UX (production)
- **תמונות בהתאמות**: `aspectRatio: "3/4"` + `objectFit: "contain"` — תמונה שלמה במקום חיתוך
- **דירוגים מבוטלים**: "ממתין לדירוג" כבר לא מציג matches שבוטלו/נדחו (קייט+נוי, טלי+דני)
- **Promote optional**: כפתור promote זמין גם ל-candidate matches בסטטוס `optional` (לא רק `scored`)
- **Admin message dismiss**: כפתור X לסגירת הודעת admin + ניקוי אוטומטי של הודעות מקושרות להתאמות שבוטלו

### ✅ כרטיס התאמה בהתאמות קודמות (production)
- כפתור "צפייה בכרטיס ההתאמה" במסך past match detail — גם ל-stalled וגם ל-cancelled
- ה-API כבר מחזיר `match_card_data`, היה חסר רק כפתור בפרונטנד

### ✅ שליחת תזכורות דירוג ידניות
- 15 מיילים נשלחו למשתמשות עם דירוגים ממתינים (חלקן 100+ יום)
- 4 WhatsApp admin alerts (נועה מיתל ששון, אלה פוקס, מורן, Stav)
- זוהו 4 משתמשות ללא ערוץ תקשורת (סיוון, בר זקן, רותם אדרי, יעלי ב)
- חן (#387) — יש push native אבל לא נשלח (אין Firebase key מקומי)

### ✅ טיפול בהתאמת טלי+קייט
- Match 3685: שונה מ-`cancelled` ל-`stalled` — טלי תוכל לראות הודעות ולהגיב
- איפוס `read_at` על 2 הודעות של קייט (סומנו כנקראות בטעות ע"י כניסת admin)

### 🔧 כרטיס התאמה בהתאמות קודמות — טעון השלמה
- כפתור "צפייה בכרטיס ההתאמה" עובד, crash תוקן
- נשאר: "ההתאמה שלי" מופיע בסיידבר כשפותחים כרטיס מהתאמה קודמת (צריך להסתיר)
- נשאר: התמונה שמוצגת היא לא הראשית — צריך לתקן את הלוגיקה (להשתמש ב-primary)

### ✅ תיקון אור+עמית רוזן
- Candidate match 21636: שונה מ-`optional` ל-`scored` ב-DB (final_score 66.97, עבר internal אבל לא external)

---

## Session: 2026-12-01/07 (iOS Sync + Gender Default Bug Fix)

### ✅ סנכרון iOS מה-Mac
- Claude על ה-Mac בנה את גרסת iOS עם Capacitor — עובד חלקית על סימולטור
- Commit נמשך ל-staging: `iOS app: Capacitor iOS platform, Sign in with Apple, native OAuth return, FCM push`
- 30 קבצים, 952 שורות — כולל Xcode project, Sign in with Apple, push, OAuth callback
- סיוע בהגדרות Apple Developer: Web Authentication Configuration (Supabase callback URL)

### ✅ באג קריטי — gender default זכרי במיילים
**בעיה**: 3 משתמשות (shany.m.t, rama.livni89, sachs.sam) קיבלו מיילים בניסוח זכרי ("כנס" במקום "כנסי").
**שורש**: כל פונקציות `gn()` בקוד היו `gender === "woman" ? f : m` — כש-gender=null (לא השלימו ProfileSetup) נפל ל-default זכרי.

**תיקון**: שינוי כל ה-defaults ל-נקבה (`gender === "man" ? m : f`) ב-10 קבצים, 50+ מקומות:
- `pipeline/photoNudges.ts`, `userNudges.ts`, `ratingNudges.ts`, `messageNudges.ts`
- `pipeline/welcomeEmail.ts`, `generateInsights.ts`
- `notifications.ts`, `index.ts` (6 מקומות)

### ✅ באג — photo nudge נשלח למשתמשות ללא פרופיל
**בעיה**: user 408 קיבלה "רק תמונה ואת במאגר" למרות שלא השלימה כלום (לא ProfileSetup, לא consent).
**תיקון**: הוספת `profile_complete = TRUE AND consent_accepted = TRUE` ל-query ב-`photoNudges.ts`.

### ✅ תיקון ידני — 3 משתמשות
עדכון DB: `gender = 'woman'`, `looking_for_gender = 'woman'` ל-users 325, 366, 408.

### ⏳ טרם הועלה לסטייג'ינג
כל התיקונים מקומיים, ממתינים ל-commit/push.

---

## Session: 2026-11-05/21 (Admin UX + Chat Safety + Matching Fix + Frozen Notifications)

### ⏳ ממתין לבדיקה ב-staging (3 commits עוד לא בפרודקשן)
1. **סינון זהות מינית** — אמיר אביטל וכדומה כבר לא נחסמים. לוודא שההתאמות שלו מופיעות ב-candidate matches
2. **כפתור "מיוחדים" ב-Users** — לוודא שמציג את הרשימה הנכונה (identity/toxic/troll/photo flags)
3. **חסימת התראות למוקפאים** — להקפיא משתמשת טסט ולוודא שלא מקבלת push/email. לבדוק טקסט בהגדרות (השהיית חיפוש) ובמודאל מחיקה (אפשרות הקפאה)

---

### ✅ שיפור פרומפט צ'אט — מניעת חשיפת דחיית תמונה
- שכתוב סעיף "התאמה שלא יצאה לפועל" ב-context-system-info.txt
- כלל: לעולם לא להציע מיוזמה שהצד השני דחתה תמונה
- ברירת מחדל: סיבות ניטרליות (לא פעילה, התאמה אחרת, בירורים)
- רק בתשובה לשאלה ישירה אפשר להזכיר שזו אפשרות אחת מרבות

### ✅ Admin — Candidate Matches autocomplete
- שדה חיפוש משתמש/ת עם dropdown: שם + #ID
- בחירה מהרשימה מסננת לפי ID, dropdown נסגר

### ✅ Admin — מסך Matched: דירוג תמונות + פרטי ביטול + כפתור הקפאה
- עמודת דירוג חדשה: bullseye 🎯 / possible 👍 / miss ❌ / known_person 👤
- התאמות שבוטלו: מציג מי ביטלה, מתי, הערות משתי הצדדים
- כפתור "הקפא" על התאמות פעילות (in_match → stalled) עם confirm

### ✅ Admin — התראת תמונות בעייתיות (Users tab)
- סקשן אדום בולט בראש מסך Users: משתמשות עם photo_flags
- מציג סוג הבעיה (לא אדם / AI / אי-התאמה מגדרית)
- כפתור "שלח התראה" — admin_message מותאם מגדר, רק בלחיצה ידנית
- Backend: הוספת photo_flags ל-user-management endpoint

### ✅ ניקוי קוד מת
- הסרת UserManagementTab (304 שורות dead code בfrontend)
- הסרת 4 endpoints מתים בbackend: /admin/user-profiles, /analyze-profile, /admin/android-tester-status, /admin/auth-alerts (~270 שורות)
- תיקון באג קריטי ב-App.tsx: onStartChat קרא ל-setChatSessionKey שלא קיים

### ✅ תיקון סינון זהות מינית מיוחדת (matchStage1)
- לפני: משתמשים עם trans score גבוה יכלו להתאים רק למי שבחר doesnt_matter (שלא קיים ב-UI)
- אחרי: עוברים סינון רגיל, מסומנים כ-special attention באדמין
- הלוגיקה הישנה שמורה כ-TODO להחזרה כשיתווסף UI להגדרת doesnt_matter

### ✅ Admin Users — כפתור סינון "מיוחדים"
- כפתור חדש 🚨 מיוחדים בפילטרים של מסך Users
- מציג: identity flags, toxic, troll, special_attention_override, photo flags

### ✅ דף Support
- support.html נוסף ל-frontend/public (נוצר בסשן אחר)

---

## Previous Session: 2026-10-31/11-04 (Survey 3 + UX Fixes + Photo Validation)

### ✅ סקר 3 — סקר חוויית התאמה
- סקר חדש ל-25 משתמשות שכבר קיבלו התאמה (7 שאלות)
- DB: טבלת survey3_responses + עמודות על users
- Backend: 7 API routes (user + admin), כולל reset endpoint
- Frontend: SurveyPage3.tsx, routing ב-App.tsx, באנר במסך הבית
- Admin: טאב "סקר התאמות" עם סטטיסטיקות, תשובות, משתמשות, כפתור מחיקה, שליחת התראות
- שליחת התראות: notifyUser (פוש למי שיש, מייל fallback למי שאין, בלי כפולים)
- באנר: "יש לנו כמה שאלות על חוויית ההתאמה ב-One" + "נשמח לדעת מה חשבת 🩶"
- נשלח לפרודקשן, באנר פעיל אוטומטית למי שיש match

### ✅ Auto-save בפרטים אישיים (ProfileEdit)
- הסרת כפתור "שמירת שינויים"
- שמירה אוטומטית עם debounce 1.5 שניות + שמירה ביציאה מהמסך
- הודעת "נשמר" קטנה מופיעה לרגע

### ✅ Fix looking_for_gender למשתמשות WW
- אם gender=woman, looking_for_gender מוגדר אוטומטית ל-woman
- במקום שגיאת validation שהקפיצה "looking_for_gender must be 'man' or 'woman'"

### ✅ הקשר קהל יעד ב-RAG (chatManager)
- WW: "One היא אפליקציה לנשים בלבד. נקודה."
- משתמשים לא-WW: "כרגע מתמקדת בנשים, בהמשך אולי נפתח לקהל הרחב"
- מוזרק ב-3 מקומות שבהם SYSTEM_CONTEXT משמש

### ✅ שיפור זיהוי תמונות בעייתיות (photoAnalysis)
- פרומפט חזק יותר: רשימה מפורשת של מה נחשב not_real_photo (נוף, חיות, אובייקטים, לוגו)
- GPT מונחה להחזיר null על כל ה-traits אם אין אדם בתמונה
- קוד חדש: דילוג על שמירת traits אם is_real_photo=false
- תיקון למקרה של יעלי (386) שהעלתה תמונת נוף ללא דגל

---

## Previous Session: 2026-10-31/11-02 (External Analysis Overhaul + Femininity Matching)

### ✅ ניתוח תמונה חדש (photoAnalysis.ts)
- צומצם ל-3 traits בלבד: appeal, fitness_aesthetic, femininity_masculinity
- רזולוציה auto, temperature 0.1, פרומפט מכויל עם סקאלות מפורשות
- femininity baseline 75 לנשית רגילה, 50=אנדרוגינית
- ⚠️ עדיין לא מבדיל מספיק בנשיות — דורש כיול נוסף

### ✅ ביטול ניתוח טקסט חיצוני
- external-system.txt לא רץ יותר — היה דורס ערכים ידניים עם null
- הגנה על source=manual מפני דריסה (COALESCE + WHERE guard)
- תוקנו 30 רשומות עם desired_value טקסטואלי → מספרי

### ✅ התאמה חיצונית חדשה (matchStage2.ts)
- WW: 60% femininity_match (desired vs personal, text+photo) + 40% appeal/fitness
- Penalty כש-femininity_match < 40 (מכפיל femMatch/40)
- Non-WW: appeal×2 + fitness×1 בלבד
- משקלות: 35% external / 65% internal (40/60 לרגישות מראה)
- desired=null → 50 (גמישה), שני כיוונים תמיד מחושבים

### ✅ קטגוריית score_femininity_match חדשה
- משלבת 40% טקסט (gender_conformity) + 60% תמונה vs desired
- DB column חדש, נכנסת ל-profile_score (×2) ול-external score

### ✅ שיפורי אדמין
- ריבוע נשיות/גבריות במסך משתמשת (תמונה + טקסט + העדפה + תיוג מסכם)
- שדה עריכת desired ("מעדיפה") ב-External Traits
- ציון femininity_match + external בפירוט התאמות ובטבלה
- טאב "מבוסס ציון פנימי" (internal עובר, final<70)
- expanded matches בטאב בתעדוף
- הסרת כפתור External מ-group reanalyze

### ✅ שיפור פרומפטים
- gender_conformity: עדכון להקשר WW, baseline 70 לנשית
- femininity_preference: null כשאין מידע, לא לנחש, "קצת טום בוי"=40-50

### קבצים שנערכו
- `backend/src/pipeline/photoAnalysis.ts` — 3 traits, כיול, רזולוציה
- `backend/src/matchStage2.ts` — external score חדש, femininity_match, optional status, penalty
- `backend/src/schema.pg.ts` — migration score_femininity_match
- `backend/src/agents/analysis/loader.ts` — ביטול external text, הגנת manual, validation
- `backend/src/agents/analysis/prompts/personal-style-system.txt` — gender_conformity WW
- `backend/src/agents/analysis/prompts/general-info-system.txt` — femininity_preference דיוק
- `backend/src/index.ts` — save desired_value in look-traits endpoint
- `frontend/src/AdminView.tsx` — ריבוע נשיות, שדה desired, טאב optional, expanded בתעדוף
- `Management/Docs/external-analysis-summary.md` — מסמך מסכם

### ⚠️ פתוח
- כיול ניתוח תמונה (נשיות לא מדויק מספיק)
- Deal breakers לא משולבים בהתאמה
- העדפות ספציפיות (עישון, ילדים, דת) לא משפיעות על ציון
- femininity_match כפולה ב-profile_score (גם כקטגוריה וגם דרך external)

---

## 2026-10-24/29 (Stalled Match + Admin Pipeline + Photo Nudges Rewrite)

### ✅ כפתור תזכורת תמונה באדמין
- Endpoint `POST /admin/users/:id/photo-reminder` עם שני סוגים: ready (מוכנה למאגר) ו-partial (כמעט השלימה)
- כפתור "📸 תזכורת תמונה" ב-"מוכנות למאגר ללא תמונה" וב-"כמעט השלימו"
- שולח push + email fallback עם ניסוח מותאם

### ✅ שכתוב Photo Nudges — מבוסס משתמשות במקום התאמות
- **לפני**: nudges רק למי שיש לה match ב-waiting_for_photo
- **אחרי**: nudges לכל משתמשת WW בלי תמונה, 3+ ימים אחרי הרשמה
- הוסרו: blind match logic, waiting_for_photo dependency, שלב 4
- Flow חדש: 3 שלבים (יום 3, +5, +10) עם restart אחרי 14 יום
- ניסוחים רכים: "נשאר רק להעלות תמונה ואת במאגר"

### ✅ קטגוריה חדשה ב"דורשות תשומת לב" — שאלות בלבד
- "קיבלו רק שאלות, ללא התאמה" — משתמשות שקיבלו שאלות/הודעות אבל אף פעם לא דירוג/כרטיס/in_match
- סף 7 ימים (vs 14 ל-stale)
- נכללות בטאב "בתעדוף" של candidate matches

### ✅ טאבים חדשים ב-candidate matches
- "אושרו" (ירוק) — approved_by_both + pre_match
- "מיוחדות" (אדום) — potential_match עם משתמשת מיוחדת
- "בתעדוף" (אדום) — התאמות של משתמשות שדורשות תשומת לב
- Badge "דורשת תשומת לב" ליד שמות

### ✅ שיפורים קטנים
- #ID ב"דורשות תשומת לב"
- אינסטגרם בדף הנחיתה
- Photo indicator bar + counter במסך דירוג
- הבהרה "אישור תמונה הוא שלב בדרך להתאמה" במסך דירוג
- תיקון placeholder לנקבה יחיד ("כל מה שתשתפי")

---

## 2026-10-24/25 (Stalled Match Status + Past Matches Overhaul + Admin Improvements)

### ✅ סטטוס "התאמה מוקפאת" (stalled) — פיצ'ר חדש
- סטטוס חדש `stalled` להתאמות שתקועות — אדמין מעביר מ-in_match
- שתי המשתמשות חוזרות למאגר, מקבלות notification + באנר בבית עם שם הפרטנרית
- צ'אט נשאר פתוח בין הזוג דרך "התאמות קודמות"
- באנר חסימה בולט בצ'אט stalled ("לא מתאים לך לקבל הודעות מ...?")
- Notifications ייחודיים: "הודעה מהתאמה קודמת — {שם}"
- Unread badges בסיידבר וברשימת ההתאמות

### ✅ שיפורי "התאמות קודמות"
- כפתור "התאמות קודמות" מוצג תמיד (גם כשיש התאמה פעילה)
- ניסוח מותאם: "בוטלה על ידי המערכת" כש-cancelled_by=null (אדמין ביטל)
- ניסוח stalled: "הוקפאה על ידי המערכת" + "חזרת כעת למאגר והחיפוש שלך נמשך"
- פידבק נשמר כהיסטוריה (append עם timestamp, לא overwrite)
- יומן פניות באדמין מציג גם התאמות מוקפאות

### ✅ שיפורי אדמין — Candidate Matches
- טאב "אושרו" (ירוק) — approved_by_both + pre_match
- טאב "מיוחדות" (אדום) — potential_match עם לפחות משתמשת מיוחדת אחת
- טאב "בתעדוף" (אדום) — התאמות של משתמשות שדורשות תשומת לב (7+ ימים ללא פעילות)
- Badge "דורשת תשומת לב" ליד שמות משתמשות בכל הטאבים
- סטטוס "התאמה מוקפאת" בדרופדאון סטטוסים

### ✅ שיפורי אדמין — כללי
- מספר משתמשת (#ID) מוצג ב"דורשות תשומת לב"

### ✅ מסך דירוג תמונה
- הבהרה: "אישור תמונה הוא שלב בדרך להתאמה" + הסבר על זמינות
- "מכירה אותה..." הועבר ישירות מתחת לכפתורי הדירוג

### קבצים שנערכו
- `backend/src/schema.pg.ts` — stalled_at, stalled_notification_dismissed
- `backend/src/index.ts` — findMatchForChat, stalled admin logic, 7 messaging endpoints, new endpoints
- `backend/src/notifications.ts` — notifyMatchStalled, notifyStalledMatchMessage
- `frontend/src/MatchChat.tsx` — isStalled prop, match_id routing, block banner
- `frontend/src/NewChat.tsx` — sidebar, past matches UI, stalled chat, home banner, rating screen
- `frontend/src/AdminView.tsx` — tabs, stalled dropdown, outreach log, attention badges
- `frontend/src/AdminPipeline.tsx` — user ID display

---

## 2026-10-22/23 (Railway Security Incident + Credential Rotation + UX Fixes)

### ✅ Railway Security Incident — Credential Rotation
- Railway הודיעו על גישה לא מורשית למשתני סביבה. מייל ממוקד אישר שה-workspace ברשימת המטרות.
- בדיקת לוגים (OpenAI, Resend, Supabase) — נקי, אין פעילות חשודה
- הוחלפו: OPENAI_API_KEY, RESEND_API_KEY, FIREBASE_SERVICE_ACCOUNT, DATABASE_URL (בשתי סביבות)
- נדחו: SUPABASE_SERVICE_ROLE_KEY (צריך בדיקת קוד), SUPABASE_JWT_SECRET (סיכון נמוך)
- בעיה: Railway image push נכשל 5 פעמים → production למטה ~1.5 שעות. פתרון: שינוי variable ידני
- נוצרו: תכנית פעולה, incident response playbook עם לקחים

### ✅ ריכוך ניסוח הודעות דירוג
- "מצאנו לך התאמה פוטנציאלית" → "יש לנו כיוון ראשוני להתאמה עבורך"
- Push, email ותזכורות — הכל עודכן

### ✅ שמירת הודעות admin conversation בהיסטוריית צ'אט
- Endpoint חדש `/new-chat/save-message`
- כשמשתמשת לוחצת "דברי איתי על זה" — ההודעה נשמרת ל-DB ומופיעה ב-admin transcript

---

## 2026-10-21 (Bug Fixes + WhatsApp Alerts + Deploy Investigation)

### ✅ באג העלאת תמונות — "Request aborted" (נועה #367)
- דחיסת תמונות client-side ב-ProfileEdit (canvas 2048px, JPEG 85%)
- תמונה של 6MB → ~300KB, מונע timeout בחיבור סלולרי
- Fallback: אם דחיסה נכשלת או לא עזרה, שולח מקורי

### ✅ באג מחיקת גיל — birth_year (סיוון #273)
- ProfileEdit שלח birth_year:null למשתמשות ישנות → Backend מחק age
- תיקון frontend: מחשב birth_year מ-age למשתמשות legacy
- תיקון backend: לא מוחק age כש-birth_year=null נשלח
- Backfill: תיקון Noa #357 (age בלי birth_year)
- סיוון ובר #178 — age אבד לחלוטין, צריך לשחזר ידנית

### ✅ Device חסר למשתמשות OTP
- AuthScreen verify-otp לא שלח device info → כל OTP users עם last_device=null
- תיקון: frontend שולח device+pwa_installed, backend שומר

### ✅ התראות WhatsApp admin
- כשמשתמשת WhatsApp-only מקבלת notification אמיתי (לא nudge) → מייל ל-chen.hagag@gmail.com
- 6 סוגי events: new_message, match_card_sent, sent_for_rating, admin_question, admin_message, system_question
- כולל שם, טלפון, לינק ישיר לוואטסאפ
- הוספת DB debug logging לאבחון (עדיין לא אומת בפרודקשן)

### ✅ Disable survey2
- הסרת באנר survey2 ו-survey2_partial מדף הבית
- חסך 4 queries מיותרות ל-DB בכל טעינת דף בית
- תוצאות נשמרות ב-survey2_responses

### ⚠️ Railway deploy תקלה
- כל השינויים מ-20/10 ואילך (taste test overhaul + bugs) לא deployed לפרודקשן
- Railway לא ביצע deploy למרות push ל-main (תקלת פריצות)
- Staging deployed ותקין — בדיקות taste test ב-staging ואלידיות
- צריך deploy מסודר + עדכוני אבטחה בסשן הבא

---

## 2026-10-21 (Taste Test Polish)

### ✅ Taste Test: פישוט פרופילים + שאלות המשך
- 5 פרופילים ברצף (ללא גלים/checkpoints), בלי "נמשיך?" — ישר לפרופיל הבא
- שאלות הבהרה: `isClarificationQuestion` → phase לא מתקדם, AI עונה בלבד
- closingStage regex מחמיר — לא תופס "לא"/"בסדר" בתגובות רגילות

---

## 2026-10-20 (Admin Overhaul + Taste Test WW Rewrite)

### ✅ Taste Test: שכתוב מלא ל-WW
- שלב שאלות נפרד מפרופילים — מנוהל ע"י DB counter, לא ספירת הודעות
- 7-8 שאלות WW חדשות: טעם, נשיות/גבריות, דיל-ברייקרים, ניסיון, ארון
- prompt נפרד לשלב שאלות (מונע פרופילים מומצאים)
- כל הפרומפטים בנקבה, בלי דירוג 1-10
- קבצים: chatManager.ts, taste-test-chat.txt, taste-profiles-female-ff.txt

---

## 2026-10-20 (Admin Overhaul + Attention System)

### ✅ Admin: WW-only default view
- טאב Users, Candidate Matches, ו-AdminPipeline כולם מציגים WW בלבד כברירת מחדל
- Toggle "הצג הכל" לחזרה לתצוגה ישנה
- פילטרי מגדר/אוריינטציה מוסתרים ב-WW mode (מיותרים)

### ✅ Admin: טאב "דורשות טיפול" (needs-attention)
- API endpoint חדש `/admin/users/needs-attention`
- 3 רשימות: מעל שבועיים ללא כיוון (אדום), מעל שבוע (צהוב), stale מעל שבועיים (סגול)
- מסנן החוצה מי שיש לה דירוג/שאלה ממתינה (הכדור אצלה)
- "לא קיבלה כלום" = לא דירוג, לא שאלה, לא admin message — באמת אפס
- last_interaction כולל גם תגובות משתמשת (answered_at, rated match) — השעון מתאפס
- stale users מציג היסטוריה: כמה דירוגים, כרטיסים, התאמות פעילות

### ✅ Admin: מודל התאמה משותף (MatchDetailModal)
- חילוץ מודל מלא מ-CandidateMatchesTab לקומפוננטה נפרדת
- משמש ב-3 מקומות: Candidate Matches, UserDetail, Matched tab
- כולל: תמונות, ציונים, deal breakers, actions (שלח דירוג, nudge, כרטיס)
- "תאריך דירוג אחרון" ליד כפתורי "שלח דירוג" (או "לא נשלח מעולם")

### ✅ Admin: שדרוג מסך Matched
- ציונים אמיתיים (profile/final מ-candidate_matches) במקום match_score ישן
- תאריך שליחת כרטיס (match_card_sent_at) במקום created_at
- עמודת הודעות: כמה DMs + תאריך אחרון
- עמודת הערות עם עריכה inline
- שמות משתמשות לחיצים → מסך אדמין

### ✅ Fix: ציוני התאמה ב-UserDetail
- הציג match_score ישן → עכשיו profile_score/final_score + internal/external
- כפתור "צפה" חדש ליד כל התאמה → פותח MatchDetailModal מלא

### ✅ Fix: pending-rating לא מוצג למי שכבר דירגה
- כשאדמין מחזיר match מ-rejected ל-potential — המשתמשת שכבר דירגה לא תראה שוב
- בדיקה: `(CASE WHEN user1_id THEN user1_rating ELSE user2_rating END) IS NULL`

### ✅ Fix: WhatsApp nudges כפולים
- nudges שנכשלו (channel=none) הופיעו שוב ושוב ברשימת WhatsApp
- תיקון: DISTINCT ON (user_id, event_type) — מציג רק אחרון
- ניקוי 262 רשומות כפולות ב-DB

### 📋 נשאר: nudge retry
- welcome nudge ממשיך לנסות כל יום למי שאין FCM+email (channel=none)
- לא תוקן — נכון שימשיך לנסות (אם מחר תתקין app, תקבל)

---

## 2026-10-19 (Bug Fixes + Match Investigation)

### ✅ Fix: rating_admin_seen לא מתאפס בדירוג שני
- כשמשתמשת שנייה דירגה, `rating_admin_seen` נשאר TRUE → לא הופיע ב-pending
- תיקון: reset ל-FALSE ב-UPDATE של דירוג שני

### ✅ Fix: attribution שגוי — משתמשות ותיקות קיבלו tag של עדי
- IP-based backfill דרס entry_point של משתמשות ותיקות כשהתחברו מאותו subnet
- 12 משתמשות (יוני-ספטמבר) תוקנו ב-DB
- הגנות חדשות: 48h window + CAMPAIGN_START_DATES (barazany → 2026-10-14)

### ✅ חקירת 5 התאמות תקועות (in_match)
- **מורן ↔ מיכל** (#3486): שתיהן ראו כרטיס + צ'אט, מורן נכנסה 3 פעמים — אף אחת לא פותחת
- **בר ↔ ניצן** (#3474): ניצן כתבה "היי" וחוזרת 7 פעמים ליום, בר לא חזרה מ-17/10 למרות מיילים
- **הדר ↔ מיטב** (#3330): חודש בלי תקשורת, הדר לא נכנסת, מיטב מציצה. אין nudge
- **יערה ↔ רותם** (#3430): יערה נטשה (25 יום), 4 הודעות של רותם לא נקראו. רותם ביקשה WhatsApp בnudge
- **שני ↔ דני** (#3361): דני קוראת הודעות, חוזרת לצ'אט, אבל לא עונה (בין ישראל לארה"ב)
- ממצא: אין באג טכני — `read_at` מוכיח שמי שפתחה צ'אט ראתה הודעות. הבעיה התנהגותית.
- ממצא: מורן (email OFF, WhatsApp ON) לא מקבלת התראות — ערוץ WhatsApp לא ממומש

### ✅ Fix: unsubscribe link חסר במיילים טריגריים
- `buildRichEmail()` לא קיבל `userId` → לינק "לעדכון העדפות מיילים" בפוטר לא עבד
- תוקן ב-5 פונקציות: match_card_sent, new_message, sent_for_rating, admin_message, system_question

### ✅ בדיקת בריאות Android + Push
- 33 FCM tokens רשומים (מתוך 107 אנדרואיד) — רק native app מקבלות push
- 65 משתמשות iPhone — 0 push (אין native iOS app)
- פושים עובדים: FCM delivery + invalid token cleanup תקינים
- Push tap לא מנווט למסך רלוונטי (nice to have, לא דחוף)

### ✅ הכנה ל-iOS
- קובץ `apple-app-site-association` נוצר (Universal Links, צריך להחליף TEAM_ID)
- מדריך build מפורט נוצר: `Management/Dev Agents/Android/IOS-BUILD-GUIDE.md`
- CONTEXT.md של סוכן Android עודכן עם סטטוס iOS
- **צעד הבא**: לפתוח Apple Developer Account ($99/שנה, אישור עד 48 שעות)
- כשיהיה Mac: ~3-4 שעות עבודה → upload ל-App Store → שבוע-שבועיים review

### ✅ עדכון worklogs של סוכנים (מסשן 10/18 שלא תועד)
- Analysis WORKLOG: cognitive improvements + style prompt overhaul
- Matching WORKLOG: Option C scoring + age tolerance + weight rebalance
- Matching CONTEXT: נוסחת scoring מעודכנת, age tolerance חדש, style section

### 📋 TODO: החלטה — איך לקדם התאמות תקועות
- מורן/מיכל: שתיהן מהססות — אולי הודעת עידוד / ice breaker?
- בר/ניצן: בר לא חוזרת — מייל תזכורת? nudge?
- הדר/מיטב + יערה/רותם: כנראה צריך לשחרר ולהתקדם
- שני/דני: דני קוראת ולא עונה — יכול להיות שצריך nudge ממוקד
- שאלה כללית: האם חסר תהליך אוטומטי של nudge אחרי X ימים בלי תקשורת?

---

## 2026-10-18 (Scoring Overhaul + Style Prompts + UX Fixes)

### ✅ שדרוג מערכת הציונים — Option C (matchStage2.ts)
- **Shrink-to-neutral**: ציון מתכווץ ל-50 כש-confidence < 0.4 (מונע perfect match מזויף בין שני ניחושים)
- **Confidence-as-weight**: sharedConf משמש כמשקל — traits עם confidence נמוך תופסים פחות מקום
- **Skip threshold**: traits עם sharedConf < 0.15 מדולגים לחלוטין (מסנן oriental, soviet_style וכו')
- **Salience boost**: תכונות מזהות מקבלות משקל נוסף
- החליף את הנוסחה הישנה (`confFactor = min(1, sharedConf/0.3)`)

### ✅ שיפור פרומפט Style (personal-style-system.txt)
- הבחנות חדשות: יוגה≠היפיות, תיאטרון≠תרבות גבוהה, אילוצי חיים≠אישיות
- כלל חדש: אין אזכור = ציון 20-35 (לא ברירת מחדל 50)
- זיהוי 2-3 תכונות מזהות עם confidence גבוה יותר
- גיקיות: 3+ סימנים → 75+
- שינוי משקלות ב-DB: background w=5→2, lifestyle w=1→2
- נבדק על עדי, נוי, טלי — ראה `style-comparison.md`

### ✅ שיפור דיוק Cognitive (cognitive-system.txt + cognitiveScore.ts)
- קריירה אקדמית = רצפה 60 לתכונות אנליטיות
- ביקורת עצמית מודעת = סיגנל חיובי (self_awareness גבוה)
- `self_awareness` (×1) נוסף לחישוב cognitive score
- `career_prestige` למרצה אקדמי → 40-55 (היה נופל ל-15-30)

### ✅ Age-Dependent Tolerance (matchStage1.ts)
- סבילות גיל משתנה לפי עשור: 20s ×1, 30s ×1.5, 40s ×2, 50s ×2.5
- דוגמה: שנות ה-30 slightly_flexible = ±3 (במקום ±2)
- 12 ערים חדשות נוספו ל-DB עם region mappings

### ✅ Admin — הורדת שיחות מאוחדת
- הורדת transcript כוללת header עם שם, גיל, עיר, העדפות גיל/מיקום
- הורדה מאוחדת (קובץ אחד) במקום per-channel
- הוספת `age_flexibility` ל-header

### ✅ תיקוני UX
- **הודעת אדמין**: לא נעלמת עד שהמשתמשת באמת עונה (+ מניעת כפילויות)
- **סיידבר**: ערוצי צ'אט ממוינים לפי פעילות אחרונה (recent first)
- **אנליטיקס**: הבחנה בין "פרופיל שותפה" ל"התאמה קודמת" (past_match_detail)

### ✅ חקירת שגיאת 502 — דניאל אזולאי (#318)
- PATCH /users/318 החזיר 502 ב-14.10
- סיבה: route חסר try/catch (Express 4 לא תופס async errors) + אין graceful shutdown
- תיקון (בקוד, לא נדחף):
  - try/catch ל-`PATCH /users/:id` — שגיאת DB תחזיר 500 + תתועד ב-error_logs
  - SIGTERM handler — graceful shutdown עד 10 שניות לבקשות פעילות

### ✅ כרטיסי התאמה — כתיבה ועדכון
- **מורן שוסטק (#335) ↔ מיכל (#337)** — match #3486, כתיבה + תיקון סגנון ע"י Chen
- **בר זקן (#302) ↔ ניצן רוטשטיין (#319)** — match #3474, כתיבה + תיקון סגנון ע"י Chen
- שני הכרטיסים עודכנו ב-DB עם הגרסאות המתוקנות

### ✅ עדכון כללי סגנון לכרטיסי התאמה
- עודכן `Match Card Writer/CONTEXT.md`
- דוגמאות לכרטיסים מתוקנים ב-DB (matches #3474, #3486)

---

## 2026-10-15 (Admin Pipeline + Survey Cleanup)

### ✅ Admin Pipeline — הפרדת "מוכנים למאגר"
- סקשן "מוכנים למאגר" ב-AdminPipeline פוצל לשניים:
  - **מוכנים למאגר** (ירוק) — `admin_processing_done` + יש תמונה
  - **מוכנים למאגר ללא תמונה** (כתום) — `admin_processing_done` + בלי תמונה
- כל הפעולות (כניסה למאגר, מייל, שאלה) זמינות בשני הסקשנים
- שינוי ב-`AdminPipeline.tsx` בלבד

### ✅ סקר — הסרת באנר לעדי (user 308)
- `survey2_banner_dismissed = TRUE` עודכן ב-DB ישירות

### ✅ תיעוד
- CLAUDE.md: הבהרת ההבדל בין `is_matchable` (אוטומטי, אלגוריתמי) ל-`admin_processing_done` (ידני, workflow אדמין)

---

## 2026-10-11 (Email System Overhaul + Notification Banner + Android Agent)

### ✅ מערכת מיילים — שדרוג מקיף
- **פוטר מאוחד** — `buildEmailFooter()` exported מ-notifications.ts, מקור אמת יחיד
- אייקוני אינסטגרם + פייסבוק בכל מייל
- לינק "לעדכון העדפות מיילים" נוסף לכל מייל שיווקי (היה חסר ב-nudges)
- List-Unsubscribe headers (RFC 8058) לשיפור Gmail deliverability
- כפילויות EMAIL_FOOTER הוסרו מ-4 קבצים

### ✅ דף העדפות מיילים — חדש
- לחיצה על הלינק במייל → דף אינטראקטיבי עם 2 toggles (התאמות/הודעות + עדכונים כלליים)
- כפתור "להפסיק את כל המיילים" ל-opt-out מלא
- תיקון route: `/api/unsubscribe` → `/unsubscribe` (middleware מוריד prefix)
- תיקון CSP: inline handlers → addEventListener

### ✅ באנר התראות — איחוד
- Push prompt + no-channels warning → באנר מאוחד אחד
- Native app: "כן, אשמח" (push) + "הגדרות" + "ראיתי, תודה"
- Web/PWA: "הגדרות התראות" + "ראיתי, תודה" (dismiss ב-localStorage)
- הודעת backend כפולה ("מאחר וסימנת...") הוסרה
- Toggle push בהגדרות — מוסתר למי שלא באפליקציית Android

### ✅ סוכן אנדרואיד (מסשן מקביל)
- Push notification permission prompt (native app)
- IP-based entry_point attribution (48h window)
- Enter במובייל = שורה חדשה (send via button only)
- תיקון greeting בכניסה מסיידבר
- `/new-chat/status` מחזיר push_notifications, email_updates, whatsapp_updates

### ✅ Management
- סוכנים חדשים: Chat Reviewer, Match Card Writer
- מסמכים משפטיים, תמונות, אפיון

---

## 2026-10-08 (Agent Restructuring + Legal + Infra)

### ✅ מערכת סוכנים — ארגון מחדש
- **User Management** — הפך למתאם (orchestrator): סורק DB → דו"ח → מפנה לסוכנים
- **Match Card Writer** — סוכן חדש: כתיבת כרטיסי התאמה (style rules, consent, WW, closed-world)
- **Chat Reviewer** — סוכן חדש: סריקת שיחות לתקלות (יומי + מלא)
- **Mobile (Capacitor)** — Android Agent הורחב: סעיף iOS (דורש Mac), shared config
- **Legal** — סוכן חדש: תנאי שימוש, פרטיות, הסכמות, GDPR, cookies, דרישות חנויות
- כל 17 הסוכנים מפנים ל-CLAUDE.md + claude-working-guidelines.md
- כלל "עבודה מקבילית" נוסף ל-guidelines (git safety כשכמה סוכנים עובדים)
- `claude-working-guidelines.md` — נוקה מסעיפים שעברו לסוכנים ספציפיים
- הוראת "Session Start" נוספה ל-CLAUDE.md (קריאה אוטומטית של guidelines + WORK_LOG)

### ✅ פושים לבודקי אנדרואיד — הושבתו
- קוד ב-jobRunner הועבר ל-comment (endpoint ידני עדיין עובד)

### ✅ סקר משתמשות — מוסתר למשתמשות חדשות
- survey2 banner לא מוצג למשתמשות שנרשמו מ-08/10/2026

### ✅ ערים — 52 ערים חדשות נוספו
- 51 ערים חדשות ל-DB (שוהם, גבעת שמואל, קריית אונו, קריית שמונה, נוף הגליל ועוד)
- קרית טבעון נוספה עבור משתמשת #247
- טקסט עודכן: "את יכולה להקליד ידנית" במקום "אפשר לבחור עיר קרובה"
- בדיקה חדשה בסוכן יומי: משתמשות עם עיר ללא אזור

### ✅ שנת לידה במקום גיל
- DB: עמודות `birth_year` + `birth_month`, backfill אוטומטי מגיל קיים
- ProfileSetup + ProfileEdit: שדה שנת לידה + חודש (אופציונלי) במקום שדה גיל
- Backend PATCH: מקבל birth_year/birth_month, מחשב age אוטומטית
- jobRunner: age refresh בכל startup — מעדכן age לכולן לפי birth_year/birth_month
- כל שאר המערכת (matching, admin, prompts) ממשיכה לעבוד עם age כרגיל

---

## 2026-10-07 (Functional Specification Agent — v3.1)

### ✅ סוכן אפיון פונקציונלי חדש
- תיקייה: `Management/Functional Specification/`
- מסמך `functional-spec.md` — **3,260 שורות**, 17 פרקים + 3 נספחים
- מתאר את כל המערכת ברמת קוד: שיחה, ניתוח, התאמה, אוטומציה, UI, Admin, DB, API

### מה כולל
- **פרק 3 (שיחה)**: 14 micro-topics עם שאלות בעברית, 5 prompt templates, 11 ערוצים, RAG, summarizer, auto-analysis
- **פרק 4 (ניתוח)**: 75 תכונות, 8+1 prompt groups, MBTI/Enneagram/Attachment, safe output layer, cognitive score formula
- **פרק 5 (התאמה)**: Stage 1 (16 סינונים), Stage 2 (Gaussian σ=12), 13 categories, WW femininity, gender adjustments
- **פרק 6 (UI)**: כל המסכים עם שדות, מצבים, אינטראקציות (landing → auth → profile → chat → match)
- **פרק 7 (Admin)**: 16 טאבים, UserDetail עם ~30 פעולות, Candidate Matches, Card Preview
- **פרק 8 (אוטומציה)**: job runner, completion pipeline, photo analysis (11 traits), 4 nudge systems, reanalysis
- **פרק 10 (דירוגים)**: 4 ערכי דירוג, lock system, status flow, notifications
- **פרקים 9,11-16**: כרטיסי התאמה, הודעות ישירות, אבטחה, מובייל, DB (35 טבלאות), API (~152 routes), שיווק, design system
- **14 דיאגרמות Mermaid**: user journey, state machines, ERD, architecture, 3 sequence diagrams
- **28 אילוצים קריטיים** מתועדים
- **Spot-check**: 10/10 בדיקות הצלבה מול קוד עברו

### תשתית סוכן
- `CONTEXT.md` — הנחיות הפעלה + CHANGES-QUEUE mechanism
- `CHANGES-QUEUE.md` — סוכנים אחרים מדווחים שינויים מהותיים, סוכן האפיון קורא ומעדכן
- עודכנו: `CLAUDE.md`, `AGENTS-GUIDE.md`, `claude-working-guidelines.md`

---

## 2026-10-06 (Entry Point Fix + Landing Analytics)

- **entry_point נשמר ב-auth/sync** — לפני זה נשמר רק ב-ProfileSetup, הרשמות לא נספרו בדשבורדים
- **Badge "עדי" באדמין** — ורוד, ליד משתמשות שהגיעו דרך barazany
- **תיקון אנליטיקות דפי נחיתה** — סיכום מסונן לפי תקופה (היה all-time), ספירת הרשמות כוללת
- **פירוט הרשמות בדשבורדי משפיעניות** — שם + תאריך + שעה (החליף ביקורים אנונימיים)

---

## 2026-10-03 (3 New Agents + Insights Icons + Feedback Icons)

### ✅ סוכן Statistics & Reports חדש
- סוכן מומחה לסטטיסטיקות, אנליטיקות ודו"חות
- 16 טבלאות DB מתועדות, funnel queries מוכנות, WW filtering, AI cost tracking
- תיקייה: `Management/Statistics & Reports/`

### ✅ אייקוני Insights + Feedback — אימוג'ים הוחלפו באייקונים מעוצבים
- פירוט מלא בסוכן Design (`Management/Dev Agents/Design/WORKLOG.md`)

### ✅ ארגון קבצים נוסף (ע"י Chen)
- תמונות match card, Idea.png, Docs ישנים

### ✅ סוכן Analysis חדש
- הופרד מ-Backend — מכסה את כל מערכת הניתוח
- **CONTEXT.md**: agent.ts (765 שורות), loader.ts (309), cognitiveScore.ts (62), safeOutputLayer.ts (660), 12 prompt files (~1,600), types, tests
- 8 prompt groups מתועדים: routing logic, anti-flattery rules, confidence calibration, trait anchors
- Validation: fuzzy matching, dedup, mirrored value stripping, COALESCE DB logic
- Safe output layer: MBTI (16 types + borderline + alternate), Enneagram (9 types + wing), Attachment (3 + compound), Big Five, Schwartz Values
- Coordination points מתועדים: Conversation (triggers), Automation (reanalysis), Matching (consumers), Backend (DB), Insights Writer (readers)

### ✅ סוכן Conversation חדש
- הופרד מ-Backend + Frontend — מכסה את כל מערכת השיחה (backend + frontend)
- **CONTEXT.md** (316 שורות): chatManager, microTopics, promptTemplates, summarizer, autoAnalysis, agent context, RAG injection, NewChat.tsx, 8 ערוצי צ'אט, recommendations, closing flow, prompt safety rules
- **WORKLOG.md**: היסטוריה מאוחדת מ-Backend + Frontend
- Backend agent עודכן: conversation sections הוסרו, cross-references נשארו (RAG infra, DB)
- Frontend agent עודכן: NewChat/chat sections הוסרו, sub-screens נשארו (ProfileEdit, Insights, Settings)
- CLAUDE.md, AGENTS-GUIDE.md עודכנו עם routing חדש

### ✅ קבצי Docs הועברו לסוכנים שלהם (ע"י Chen)
- `System Jobs.md` → Automation agent
- `android-testers-emails.txt` → Android agent
- `insights-writing-guide.md` → Insights Writer agent
- `security-hardening-plan.md` → Security agent

---

## Previous Session: 2026-10-03 (Agent System + AAB + Full Project Restructure)

### ✅ ארגון מחדש של הפרויקט
- **תיקיית `Management/`** — מבנה חדש: `Dev Agents/`, `User Management Agents/`, `Marketing/`, `Docs/`
- `Docs/`, `cut/` (posts, screenshots, icons, logos) הועברו לתוך Management
- `matchmaker.db` הוסר מ-git tracking
- `.gitignore` עודכן: `logs/`, `test-idor.ts`
- תיקיות ריקות נמחקו: `twa/`, `user-photos/`, `uploads/`, `conversations/`

### ✅ AAB v1.3.0 (versionCode 5) — נבנה והועלה
- Bump מ-v1.2.0 (שנפסל) ל-v1.3.0
- cap sync (5 plugins כולל push-notifications) + gradlew bundleRelease — 39.7MB
- הועלה ל-Google Play Console → Internal testing

### ✅ מערכת סוכנים מלאה — 12 סוכנים
כל סוכן עם CONTEXT.md + WORKLOG.md, כל המידע מהזיכרון הועבר ואומת.

**סוכני פיתוח (Dev Agents/):**
| סוכן | תוכן מרכזי |
|-------|------------|
| Android | AAB build, Capacitor, signing, Google Play, 13 testers |
| Analysis | 8 prompt groups, 60+ traits, validation, cognitiveScore, safeOutputLayer (הופרד מ-Backend) |
| Backend | API routes, DB schema, RAG infra, auth, HEIC conversion |
| Conversation | chatManager, prompts, summarizer, autoAnalysis, NewChat.tsx, ערוצי צ'אט (הופרד מ-Backend+Frontend) |
| Automation | 4 nudge systems, pipelines, daily matching, reanalysis, photo management |
| Design | Brand identity, color palette (#7b5fa3), typography, inline styles, post style |
| Frontend | React views, auth screens, admin, landing pages, PWA, planned features |
| Matching | Stage 1 filtering, Stage 2 scoring (Gaussian σ=12), WW formula, 13 categories, style traits |
| Security | Auth architecture, audit history, IDOR tests, 6 open items |

**סוכני ניהול (User Management Agents/ + Marketing/):**
| סוכן | תוכן מרכזי |
|-------|------------|
| User Management (ראשי) | מחזור חיים, סריקות, כרטיסים — מפנה לסוכנים משניים |
| Insights Writer | כתיבת תובנות: queries, style rules, quality checklist |
| Marketing | Landing pages, Sasha dashboard, Instagram posts, LGBTQ+ plan |

**תשתית:**
- `claude-working-guidelines.md` — כללי deploy, prompts, insights, match cards (מהזיכרון לגיט)
- `project-status.md` — סטטוס מערכות, בעיות ידועות, אנשים
- `AGENTS-GUIDE.md` — מדריך יצירת סוכנים
- `CLAUDE.md` — מפת סוכנים + הנחייה לקרוא guidelines בכל עבודה

**ניקוי זיכרון:** 61 קבצי זיכרון הועברו לקבצי סוכנים בגיט → 4 כלליים נשארו (user_role, prod DB, Ron setup, next session)

### TODO לסשן הבא
- ⚠️ hard delete חשבון עדיין שבור (FK constraints)
- דף נחיתה + דפי הסבר
- אוטומציה pipeline
- דיוק ציוני התאמה (17 תכונות סגנון)
- פירוק סוכן ניהול משתמשים (match cards, chat review, look traits)

---

## Previous Session: 2026-09-30–10-01 (Deploy Stability + WW Language Fixes + Admin Tools + UX Fixes)

### ✅ תיקוני Deploy/Crash
- **`ERR_ERL_KEY_GEN_IPV6`** — express-rate-limit זרק ValidationError בכל startup בגלל `req.ip` ב-keyGenerator. תוקן עם bracket notation
- **`railway.json`** — bypass npm ב-startup, מריץ `node` ישירות. מבטל npm warn שגרם למיילי crash מ-Railway
- **חקירת downtime** — 5 דקות ב-30.09 10:36, 404 Not Found מ-North America, לא קשור ל-deploy — כנראה Railway auto-restart

### ✅ תיקוני WW / לשון נקבה
- **הודעת couple tester בצ'אט** — "שואלת רווקות" במקום "שואל רווקים" ב-WW
- **פרומפט couple tester** — כל ההוראות ללשון נקבה (המשתמשת, שאלי, אל תניחי)
- **הודעת מסך הבית לזוגות** — "בת הזוג" במקום "בן הזוג", "בעזרתכן", "שלכן" ב-WW
- **Enneagram העוזר** — "חמה ונדיבה" במקום "חם ונדיב"
- **הוראות כרטיס התאמה** — CLAUDE.md + User Management Agent עודכנו: לשון נקבה בלבד ל-WW

### ✅ פיצ'רים
- **זיהוי אוטומטי של בת זוג במערכת** — בדיקת partner_email מול DB, עדכון אוטומטי של partner_in_system
- **שדה אימייל בת הזוג** ב-ProfileEdit למשתמשות couple tester
- **תגית "הגיעה דרך סאשה"** באדמין (רשימה + פרופיל) למשתמשות עם entry_point=meme
- **טאב גילאים באדמין** — גרף עמודות + טבלה: התפלגות גילאים WW (סה"כ / במאגר / קיבלו התאמה)

### ✅ תיקוני UX
- **כפתור חזרה** בדפי תנאי שימוש ומדיניות פרטיות
- **הערת push notifications** בהגדרות — "רלוונטי למי שהורידה את אפליקציית Android"
- **DB defaults** — marital_status/has_children/smoker מתחילים כ-NULL (="בחרי") במקום ערכים pre-filled
- **תיקון insight card כפול** — non-pool users ראו כרטיס "מה למדנו עליך" פעמיים (standalone + allDone)

### TODO לסשן הבא
- ⚠️ מחיקת חשבון: hard delete עדיין שבור (FK constraints)
- ⚠️ "עומדים" → "עומדות" — לבדוק gender/looking_for_gender של סאשה ב-DB
- דף נחיתה + דפי הסבר משכנעים
- אוטומציה pipeline
- דיוק ציוני התאמה (17 תכונות סגנון)

---

## Previous Session: 2026-09-30 (Couple Testers + Marketer Dashboard + Android Pushes + Insight Card + Pool Gating)

### ✅ Couple Tester Onboarding Flow
- **לינק `/couples`** בתחתית דף הנחיתה forwomen — "בזוגיות ורוצה לעזור לנו לאמן את One? כנסי לכאן"
- **CoupleWelcome.tsx** — מסך הסבר חדש לזוגות: טקסט מותאם + שם בת זוג + אימייל בת זוג
- **Flow**: landing → auth → ProfileSetup (WW defaults, auto Couple Tester) → CoupleWelcome → Consent → new_chat
- **`partner_email`** — עמודה חדשה על users (schema + migration + PATCH endpoint)
- לינק onClick (לא href) — מעדכן entryPoint ב-state בלי רענון

### ✅ עיצוב מחדש — 3 מסכי Onboarding
- **ProfileSetup, ConsentScreen, CoupleWelcome** — שפה אחידה: רקע עם תמונה, כרטיסים frosted glass, אינפוטים עם focus סגול, טיפוגרפיה מותאמת

### ✅ Android Tester Push Reminders
- **`androidTesterNudges.ts`** — רשימה hardcoded של 13 בודקים
- FCM push כל 48 שעות ב-13:00 (שעון ישראל) — "פליז כנס/י ותעשה/י כמה פעולות"
- **`sendPushOnly`** — בלי fallback למייל, בלי בדיקות preference, עוקף פילטרי couple tester
- Dedup 44 שעות, gender-aware Hebrew
- Admin: כפתור trigger ידני + endpoint סטטוס (`/admin/android-tester-status`)

### ✅ Marketer Landing + Dashboard
- **`/meme`** — דף נחיתה זהה ל-forwomen, שומר `entry_point = "meme"` על המשתמשת
- **מעקב ביקורים** — `trackPage("landing_meme")` לביקורים אנונימיים
- **`/meme-dash-7x9k`** — דשבורד עצמאי למשווקת (סאשה)
- **MemeDashboard.tsx** — 4 כרטיסי סטטיסטיקה + גרף 30 יום (ביקורים + הרשמות)
- **גישה**: JWT + email allowlist (`chen.hagag@gmail.com` + `s.jo.design@gmail.com`)
- **כפתור "דשבורד שיווק"** בסיידבר — רק לשני האימיילים
- **טאב "דשבורד סאשה"** באדמין

### ✅ תיקון Pool Gating
- **בעיה**: completionPipeline הכניס משתמשות למאגר בלי לבדוק שום תנאי
- **תוקן**: 6 בדיקות לפני כניסה — general closed, cognitive done, taste done, תמונה, גיל, עיר
- לוג מפורט של מה חסר + step `pool_blocked`
- **סאשה** נכנסה למאגר בטעות — הוצאה ידנית

### ✅ Insight Card — הצגה למשתמשות שלא במאגר
- **בעיה**: כרטיס "מה למדנו עליך" הוצג רק ל-allDone או in_pool
- **תוקן**: מוצג לכל מי שיש לה `analysis_run_count >= 1`
- **Standalone card** למשתמשות לא במאגר — מופיע מעל ההמלצות
- **סקר** מוזז למטה למשתמשות שלא במאגר (כדי שהתובנות יהיו למעלה)

### ✅ React Crash Alerting
- שליחת מייל לאדמין כש-React crash מדווח (via Resend)
- הכנסה אוטומטית ל-bug_reports עם prefix `[auto-crash]`
- סיווג ReferenceError/TypeError/SyntaxError כ-critical בלוג שגיאות

### ✅ הסרת באנר תחזוקה
- באנר "עבודות תחזוקה" הוסר לחלוטין מהמסך הראשי

### באג שתוקן בזמן אמת
- **ReferenceError: chatClosed** — standalone insight card השתמש במשתנים מ-IIFE פנימי
- **כפילות insight card** — pool-incomplete users קיבלו כרטיס מהבלוק הפנימי + standalone

### TODO לסשן הבא
- ⚠️ תגית "הגיעה דרך סאשה" במסך משתמשת באדמין (entry_point = 'meme')
- ⚠️ מחיקת חשבון: hard delete עדיין שבור (FK constraints)
- ⚠️ "איפה אנחנו עומדים" → "עומדות" (אם המשתמשת לא מזוהה כ-WW — לבדוק gender של סאשה)
- דף נחיתה + דפי הסבר משכנעים
- אוטומציה pipeline
- דיוק ציוני התאמה (17 תכונות סגנון)

---

## Previous Session: 2026-09-27–30 (Rating Lock + Special Attention + Admin Overhaul + Android Testers)

### ✅ תיקוני באגים
- **isWW crash** — `PotentialMatchScreen` השתמשה ב-isWW בלי שהוגדר. תוקן — מקבלת כפרופ
- **candidate-matches 502** — הגנה: `setData` רק אם התשובה מערך
- **דגלי moderation שבורים** — שמות traits ישנים (`toxicity_score`, `sexual_identity`) הוחלפו לנוכחיים (`toxicity`, `trollness`, `trans`). הדגלים TOXIC/TROLL/IDENTITY לא עבדו בכלל
- **staging שולח מיילים** — `NODE_ENV=production` ב-Railway staging. תוקן: בדיקת `STAGING_URL` env var
- **מייל כפול בעריכת הודעה** — בדיקה אם `admin_message_sent_at` כבר קיים לפני שליחה
- **femininity preference הפוך** — תצוגה תוקנה: 100=נשית, 0=גברית (כמו בפרומפט)

### ✅ החלפת מערכת freeze ב-rating lock
- **מערכת freeze הוסרה לחלוטין** — `freezeUserMatches`, `freezeBothUsersMatches`, `unfreezeUserMatchesSafe`, `unfreezeMatchesSafe`, `hasAnyFreezeReason`, `isUserCurrentlyNeeded`, endpoint `unfreeze-all-matches` — הכל נמחק
- **`isUserLocked` + `isUserInMatch`** — פונקציות חדשות, derived מסטטוס התאמות
- **כלל נעילה**: נעולה אם active rater ב-waiting_first/second_rating או ב-in_match
- **`pending_second_rating`** — סטטוס חדש: דירוג ראשון חיובי אבל הצד השני לא זמין
- **Auto-promote**: דירוג חיובי → pending → אם הצד השני פנוי → waiting_second_rating אוטומטית
- **Endpoint חדש: `send-second-rating`** — promote ידני מ-pending
- **Lock checks** על send-for-rating ו-send (in_match) — מחזיר שגיאה אם משתמשת נעולה
- **תגיות נעילה** באדמין: "ממתינה לדירוג" / "בהתאמה" ליד שמות משתמשות
- **כפתורי שליחת דירוג** בכרטיס התאמה (צפה) — "שלח דירוג ל-X" עם חסימה אם נעולה
- **מיגרציה**: 82 התאמות שוחררו ב-staging, 85 בפרודקשן
- **Nudges**: pending_second_rating לא מקבל nudges (מטופל אוטומטית — הסטטוס לא waiting)

### ✅ Special Attention System
- **עמודה `special_attention`** על users: NULL=אוטו, TRUE=ידני, FALSE=override
- **זיהוי אוטומטי**: trans≥50, trollness≥50, photo flags (fake/AI/mismatch), deal_breakers keywords
- **SPECIAL_KEYWORDS**: מוגבלות, נכות, חירשת, כיסא גלגלים, סיעוד, א-בינארי, טרנס, קווירית, פוליאמורית, BDSM
- **כפתור פילטר "⚠ מיוחדות"** בטאב candidates עם מונה
- **תגית "⚠ מיוחדת"** ליד שמות משתמשות
- **כפתור toggle** בפרופיל: null → true → false → null

### ✅ Admin overrides — identity + toxicity
- **`identity_override`**: NULL=אוטו, TRUE=forced, FALSE=cleared. כפתור toggle בפרופיל
- **`toxicity_override`**: NULL=אוטו, FALSE=approved not toxic. כפתור toggle בפרופיל
- **`passesToxicityCheck`** ב-matchStage1 מכבד toxicity_override — מאושרת לא נפסלת
- **Trans trait** חזר לתצוגה באדמין (היה מוסתר)

### ✅ טאב "התאמות על הפרק"
- **טאב ראשון** ב-candidate matches — מסנן רק מה שאפשר לשלוח עכשיו
- קריטריונים: WW + potential_match + שתיהן לא נעולות + שתיהן לא מיוחדות
- פילטרים מוסתרים בתצוגה הזו (pool/status)

### ✅ תצוגת femininity preference
- **מסך משתמשת**: "מעדיפה: נשית/גברית/ללא העדפה/אין מידע (ציון)" מתחת ל-input
- **כרטיס התאמה (צפה)**: ציון נשיות אישי + העדפה לכל משתמשת
- **פרומפט deal breakers מורחב**: קווירית, פוליאמורית, BDSM, חירשת/לקויית שמיעה

### ✅ Android Testers
- זוהו 13 בודקים (חברים/משפחה, לא משתמשות אמיתיות) שהורידו את אפליקציית Android
- 11 מאומתים (devices_seen native=true), 2 pending (שובל, איה)
- 6 פעילים (ביקור בשבוע אחרון), 5 לא נכנסו מאז 08-14.09
- רשימת מיילים שמורה ב-`Docs/android-testers-emails.txt`
- 28 התאמות "יתומות" (matches בלי candidate_matches) — נוצרו שורות חסרות, עכשיו מופיעות באדמין
- 4 התאמות frozen עם previous_status=NULL תוקנו ידנית → potential_match

### 🔍 ממצאים
- **אמיר אביטל (#297) + ענבר (#212)** — 0 התאמות בגלל פילטר `passesSexualIdentityFilter` (trans=100). כל משתמשת special יכולה להתאים רק עם special אחרת או עם `doesnt_matter`. במאגר של 61 WW רק אחת doesnt_matter (ענבר עצמה). חוסם לחלוטין.
- **רוית (#199)** — toxicity=70 (בדיוק על הסף), נפסלת מהמאגר. כנראה false positive — סיפרה שאנשים חושבים שהיא רעה. עכשיו אפשר לאשר ידנית עם toxicity_override.
- **שני (#249) ↔ ענבל (#246)** — שני פסלה את ענבל (rejected_by_users) אבל ההתאמה לא הופיעה באדמין כי חסרה שורה ב-candidate_matches. תוקן.

### TODO לסשן הבא
- ⚠️ **push קבוע לבודקי Android** — כל יומיים, תזכורת להיכנס ולבדוק
- ⚠️ **מחיקת חשבון**: להחזיר hard delete (workaround פעיל)
- דף נחיתה + דפי הסבר
- אוטומציה pipeline
- דיוק ציוני התאמה (17 תכונות סגנון)
- הרצת photo analysis מחדש עם כיול femininity חדש

---

## Previous Session: 2026-09-27 (Daily Check + Insights + HEIC Fix + Deal Breakers + WW Scoring)

### ✅ בדיקה יומית
- 172 משתמשות, 98 במאגר, 61 WW בpool
- אין רישומים אורגניים ב-7 ימים (רק UX Testers)
- שקד שכטר (269) פעילה מאוד — 31 הודעות ב-48h

### ✅ כתיבת תובנות (5 משתמשות)
- בר זקן (302), שקד שכטר (269), ליאת (270), שלו (291), מירי (285)
- כולן WW, נכתב ונשמר ישירות ל-DB
- דורית (286, W→M) נדחתה לפי בקשת אדמין

### ✅ תיקון email_updates
- 22 משתמשות עם `email_updates=false` — הדיפולט בעת רישומן היה false
- 17 WW עודכנו ל-true, 5 non-WW הוחזרו ל-false

### ✅ תיקון HEIC — פתרון מערכתי
- **בעיה**: sharp על Railway חסר libheif codec → כל המרות HEIC נכשלות
- **פתרון**: החלפת sharp ב-`heic-convert` (pure JS) — גם באפלואד וגם ב-conversion endpoint
- **Endpoint**: `POST /admin/convert-heic` — להפעלה ידנית
- 4 תמונות HEIC (מורן יפה + מילנה) הומרו בהצלחה
- מילנה: 14 כשלונות photo_analysis חוזרים מ-22.09 — נפתרו

### ✅ Deal Breakers + Femininity Preference — פיצ'ר חדש
- **עמודה חדשה**: `deal_breakers TEXT` על users
- **פרומפט General Info מעודכן**: מחלץ deal breakers (pipe-separated) + femininity_preference (0-100, WW only)
- **שמירה**: deal_breakers → users table, femininity_preference → user_look_traits desired_value (trait id:13)
- **תצוגה**: באדמין — מסך משתמש + מסך התאמה (תגיות אדומות)
- **הרצה**: General Info רץ על כל 61 WW בפרודקשן

### ✅ WW External Scoring — נוסחה חדשה
- **לפני**: 8 look traits סימטרי (appeal×3, fitness×3, femininity×2, rest×1)
- **אחרי (WW)**: 70% femininity match + 30% appeal
  - Femininity: **מינימום** של שני הכיוונים (desired_A vs personal_B, desired_B vs personal_A)
  - מינימום ולא ממוצע — אם צד אחד לא מתאים, הציון נמוך
- **אין תמונה לצד אחד**: ציון חלקי, מקסימום 35 (כיוון אחד × 0.35)
- **אין fem data**: fallback לנוסחה ישנה
- **אין data בכלל**: external=null → final=100% internal
- **Non-WW**: נוסחה ישנה ללא שינוי

### ⚠️ בעיה שזוהתה: waiting_for_response מסתורי
- התאמה אושרת-מורן (3442) עברה ל-waiting_for_response ב-24.09 בלי הסבר
- חקירה מקיפה — לא נמצא trigger בקוד או בלוגים
- הוחזרה ידנית ע"י אדמין

### TODO לסשן הבא
- ⚠️ **החלפת מערכת freeze בrating lock** — תכנון מלא בזיכרון (project_freeze_replacement.md)
  - הסרת הקפאת התאמות, החלפה בחסימת שליחת דירוגים ברמת משתמשת
  - טאב pending potential match
  - ניהול תור second rating כשמשתמשת ב-in_match
- ⚠️ **מחיקת חשבון**: להחזיר hard delete (workaround פעיל)
- דף נחיתה + דפי הסבר
- אוטומציה pipeline
- דיוק ציוני התאמה (17 תכונות סגנון)

---

## Previous Session: 2026-09-24–25 (Automation Review + WW Adaptations + Survey2)

### ✅ עלה לפרודקשן (staging + production)

#### סקירת אוטומציה (מתוך GPT review)
- **Cooldown גלובלי לתזכורות**: `wasAnyNudgeSentToday()` (20h) בכל 4 מערכות nudge — מונע ריבוי תזכורות ביום אחד
- **userNudges**: שומר 3 ימים בין onboarding nudges בנוסף ל-cooldown הגלובלי
- **insights_last_reviewed_at**: עמודה חדשה — מאפשרת לסוכן לסמן "נבדק, אין צורך בעדכון"
- **last_analysis_at גלובלי**: זוהתה בעיה — ניתוח חלקי "מסתיר" הודעות מקבוצות אחרות. תוקן בתיעוד, תיקון קוד בעתיד

#### Nudges רק ל-WW
- סינון `gender != 'man' AND looking_for_gender != 'man'` ב-photo, message, rating nudges
- userNudges כבר היה מסונן

#### isWW הורחב
- `gender === "woman" && !!looking_for_gender && looking_for_gender !== "man"` — כולל both/any/doesnt_matter, מוציא null
- עודכן ב-7 קבצי frontend + chatManager + status endpoint + admin filter
- Admin WW filter ב-users + candidates tabs

#### פרומפטים — לשון נקבה + זהות WW
- **context-system-info.txt**: שכתוב מלא ללשון נקבה — משתמשת, שאלי, הסברי, "האישה בעלת ההלימה"
- **מהות האפליקציה**: "שידוכים לנשים שמחפשות נשים, פתוחה לכל הספקטרום הקוויארי"
- **buildGenderInstruction**: בלוק isWW מוזרק לכל פרומפט — הקשר קוויארי + לשון נקבה
- **הודעת opt-out מייל**: לשון נקבה יחיד
- **"ברוכה הבאה למאגר"**: במקום "ברוכות הבאות"

#### Admin — ניתוח התאמות
- **analysis-status endpoint**: מציג גם "מאז ניתוח אחרון" וגם "מאז סריקה אחרונה" + פירוט לפי ערוץ
- **כפתור הורדת שיחות**: ב-candidate match modal — מוריד transcript של שתי המשתמשות כקבצי טקסט

#### סקר משתמשות WW (Survey2)
- **SurveyPage2.tsx**: 13 שאלות, 3 חלקים עם section dividers, לשון נקבה
- **Backend**: endpoints מלאים (CRUD + email + admin stats/responses/users)
- **Schema**: survey2_responses table + survey2_email_sent_at + survey2_banner_dismissed
- **באנר**: מסך הבית ל-WW users, deep link מ-/survey2
- **Admin tab**: "סקר WW" — סטטיסטיקות, תשובות, רשימת משתמשות, שליחת מיילים
- **מייל**: נשלח ל-83 משתמשות (24.9) — RTL + לוגו + social links
- **סקר ישן**: הוסר מהמסך הראשי

#### תיקוני באגים
- **hasProfileDetails**: WW users לא צריכות גובה (שקד שכטר — "לא השלמת הכל" למרות שהשלימה)
- **Photo analysis**: לא דורש analysis_run_count >= 2 — רץ עם consent + תמונה
- **HEIC→JPEG**: המרה אוטומטית בהעלאה (sharp) — תמונות מורן יפה לא הוצגו
- **Daily reconciliation**: אותו תיקון ל-photo analysis

#### תיעוד
- **Docs/expansion-to-other-audiences.md**: רשימת כל מה שצריך לשנות אם מתרחבים מעבר ל-WW
- **WORK_LOG**: סקירת אוטומציה + AI intent detection ב-TODO

### TODO לסשן הבא
- ⚠️ **HEIC startup conversion לא רץ**: סקריפט הומרה נוסף ל-jobRunner (15s after startup) אבל 4 תמונות HEIC עדיין לא הומרו בפרוד. צריך לבדוק Railway logs — ייתכן ש-sharp לא עובד על הפלטפורמה, או שהקבצים לא נמצאים בנתיב. 4 תמונות: ids 160,161 (לא ידוע למי), 250,251 (מורן יפה id=200)
- ⚠️ **מחיקת חשבון**: להחזיר hard delete למשתמשת (workaround פעיל)
- ⚠️ **שקד שכטר**: analysis_run_count=1 — photo analysis ירוץ עכשיו אוטומטית, לוודא
- דף נחיתה + דפי הסבר משכנעים
- אוטומציה pipeline (פערים מסקירה)
- בדיקת אפליקציית Android
- דיוק ציוני התאמה (17 תכונות סגנון)
- AI intent detection בפרומפט
- last_analysis_at per-group tracking
- Signed URLs לתמונות (לא דחוף)
- Per-user rate limit על messaging (לא דחוף)

---

## Previous Session: 2026-09-23–24 (Security Hardening)

### ✅ עלה לפרודקשן (staging + production)

#### אבטחה — תיקונים קריטיים
- **set-primary ללא auth**: הוסף `requireAdmin` middleware (endpoint היה מוגדר לפני global admin middleware)
- **IDOR ב-pending-rating**: query param override מאפשר רק user_id=עצמי או admin
- **profile_complete**: הוסר מרשימת שדות הניתנים לעריכה ע"י user, מחושב בשרת אוטומטית
- **ולידציה**: name (1-50), age (18-120), height (100-250), gender/looking_for_gender (enum), phone (regex), match_card_consent (enum), הודעות (max 5000 chars)
- **Rate limiting**: /register + /auth/exchange-code קיבלו authLimiter
- **Admin email**: hardcoded checks (2 מקומות) הוחלפו ב-ADMIN_EMAILS מרוכז מ-auth.ts
- **Dead code**: הסרת x-admin-key מ-AdminPipeline.tsx

#### בדיקת חדירה חיצונית (OneSyberTest)
- 6 ריצות, 1,483+ בקשות, 2 חשבונות בדיקה
- **0 פרצות**, 86 בדיקות נחסמו, +3 חסימות אחרי התיקונים
- **IDOR עם 2 חשבונות**: עבר — כל endpoints מחזירים 403
- 3 ממצאים "דחופים" בדוח הם false positives (headers קיימים, rate limit קיים, search endpoint לא קיים)

#### תיקוני UI
- **Dropdowns בפרטים אישיים**: placeholder במקום ערך ראשון (מצב משפחתי, ילדים, דת, עישון)
- **באנר תחזוקה**: הודעה במסך הבית עם לינק למסך משוב (ניתן לסגירה, localStorage)
- **מסך משוב**: דיפולט "משהו לא עובד" (bug) במקום ריק

#### קבצים שהשתנו
- `backend/src/auth.ts` — export ADMIN_EMAILS
- `backend/src/index.ts` — requireAdmin on set-primary, IDOR fix, validation, rate limiting, ADMIN_EMAILS usage, profile_complete auto-compute
- `frontend/src/ProfileSetup.tsx` — הסרת profile_complete: true
- `frontend/src/ProfileEdit.tsx` — dropdown placeholders
- `frontend/src/NewChat.tsx` — maintenance banner, feedback default category
- `frontend/src/AdminPipeline.tsx` — הסרת x-admin-key
- `Docs/security-hardening-plan.md` — תכנית אבטחה מלאה

#### תיקונים נוספים (24.9)
- **NaN param validation**: app.param() middleware — מחזיר 400 ל-IDs לא מספריים (מונע שגיאות PostgreSQL מסורקי אבטחה)
- **LIMIT 50 ל-reconcileInsightChunks**: סקיילינג — עד 50 chunks חסרים בכל ריצה יומית
- **כותרת**: "One - AI Matching" במקום "Matching app for women" (title + OG + twitter)
- **מסך משוב**: דיפולט "משהו לא עובד" (bug)

### סקירת אוטומציה (GPT review — 24.9)
נסקרו קבצי האוטומציה, נקודות עיקריות:
- **כניסה למאגר**: צריך להבחין בין `in_matching_pool` (אוטומטי אחרי אנליזה) לבין `is_matchable` (pool + תמונה + look traits)
- **תובנות — closing_stage**: לוודא שהשאילתה דורשת >= 3 ולא >= 1
- **עדכון תובנות**: חסר שדה `insights_last_reviewed_at` למנוע בדיקות חוזרות על משתמשות שנבדקו ולא השתנו
- **סריקת שיחות**: לעבור מ"הודעות מהיום" ל-`last_scan_at` למנוע פספוס
- **תזכורות תמונה**: ממשיכים לשלוח עד מקסימום ניסיונות או העלאת תמונה — בלי בדיקת רלוונטיות התאמה ספציפית
- **תיאום תזכורות**: צריך cooldown גלובלי — שמשתמשת לא תקבל כמה תזכורות ביום אחד ממערכות שונות
- **⚠️ last_analysis_at גלובלי**: ניתוח חלקי (קבוצה אחת) מעדכן timestamp גלובלי ו"מסתיר" הודעות מקבוצות אחרות — צריך מעקב per-group
- **AI intent detection (עתידי)**: להעביר את תיוג השאלה לפרומפט עצמו — ה-AI יתייג כחלק מהתשובה, מה שנותן גם routing מדויק יותר וגם זיהוי "שינוי פרופיל משמעותי" לניתוח מיידי

### TODO לסשן הבא
- ⚠️ **מחיקת חשבון**: להחזיר hard delete למשתמשת (workaround פעיל)
- דף נחיתה + דפי הסבר משכנעים
- אוטומציה של pipeline (פערים מסקירה למעלה)
- בדיקת אפליקציית Android
- דיוק ציוני התאמה (17 תכונות סגנון)
- AI intent detection בפרומפט (להחליף regex — routing מדויק + trigger reanalysis חכם)
- Signed URLs לתמונות (לא דחוף)
- Per-user rate limit על messaging (לא דחוף)

---

## Previous Session: 2026-09-23 (Default Women Landing + Insights WW + Admin Matches)

### ✅ עלה לפרודקשן (staging + production)

#### ברירת מחדל: דף נחיתה לנשים
- **`/`** (ברירת מחדל) = דף נחיתה לנשים שמחפשות נשים + auto woman/woman
- **`/main`** = דף נחיתה כללי (ישן) עם כל השדות
- **Logout**: WW → forwomen, לא-WW → main (localStorage)
- **אפליקציה/PWA**: נפתחת ל-`/` = forwomen בברירת מחדל

#### WW Insights — לשון נקבה מלאה
- **MBTI**: 16 תיאורי טיפוסים בנקבה (MBTI_DESCRIPTIONS_F + MBTI_RELATIONSHIP_DETAIL_F)
- **Big Five**: BIG_FIVE_RELATIONSHIP_F — כל תיאורי הזוגיות בנקבה
- **wwRel() helper**: המרה אוטומטית של טקסט זכרי לנקבי (בן/בת זוג→בת זוג, מתאים→מתאימה, פעלים)
- **אניאגרם + התקשרות**: descriptions + relationships דרך wwRel()
- **MBTI + אניאגרם הסברים**: גרסאות נקביות

#### כרטיס התאמה לדוגמה WW
- **גל + גאיה**: כרטיס מלא בלשון נקבה (שתיכן, חולקות, מאמינות)
- **תמונה חדשה**: womenExample.png

#### Admin Matches Tab
- **רק in_match**: מציג התאמות שהגיעו לשלב כרטיס (פעילות + קודמות)
- **כפתור "כרטיס"**: מודאל עם תוכן הכרטיס המלא
- **כפתור "השוואה"**: ציונים + traits צד-ליד-צד

#### תיקונים נוספים
- **Favicon**: appLogo.png (O סגול) במקום favicon ישן
- **ConsentScreen**: "אפליקציית שידוכים לנשים" ל-WW
- **"שיחת ההיכרות"**: תיקון דקדוקי

### TODO לסשן הבא
- ⚠️ **מחיקת חשבון**: להחזיר hard delete למשתמשת (workaround פעיל)
- ⚠️ **לפני השקה**: LIMIT ל-reconcileInsightChunks
- א-בינאריות: אפשרויות מגדר נוספות ל-WW
- בדיקת /forwomen מפייסבוק in-app browser
- Insights: לוודא ש-wwRel() תופס את כל הניסוחים הזכריים
- בדיקת איכות תשובות RAG

---

## Previous Session: 2026-09-22 (Insights RAG + /forwomen Landing + WW Adaptations)

### ✅ עלה לפרודקשן (staging + production)

#### RAG תובנות — גישה היברידית
- **הזרקה ישירה** של `personal_insights_full` ל-qa_search, qa_refine, qa_match_feedback (בנוסף ל-qa_about_me/qa_insights שכבר היה)
- **RAG** עבור qa_system, qa_general, qa_status — תובנות נשלפות רק כשהשאלה רלוונטית
- **Auto-upsert**: כשנכתבות/מתעדכנות תובנות → chunk נוצר אוטומטית ב-knowledge_chunks
- **סינון כפילויות**: ערוצים עם הזרקה ישירה מסננים insights chunks מ-RAG
- **Reconciliation יומית**: מתקנת upsert failures, כולל backfill אוטומטי ב-deploy ראשון
- **הנחיות פרומפט חדשות**: דינמיקה זוגית לא טיפוסים, לא לדקלם, משתמשת גוברת, קצר > ארוך

#### לשון נקבה כדיפולט בכל הפרומפטים (chatManager)
- **שאלות כיול (calibration)**: גרסת נקבה (דיפולט) + גרסת זכר נפרדת, נבחרת לפי `gender`
- **הנחיות QA**: "המשתמש/ת" עם פעלים בלשון נקבה כדיפולט
- **Taste test**: כל ההוראות בלשון נקבה
- **CLOSING_MSG**: מותנה לפי מגדר

#### דף נחיתה /forwomen
- **Entry point detection**: `/forwomen` path → localStorage `one_entry_point` → שורד logout
- **דף נחיתה ייעודי**: "ברוכות הבאות", "עבור נשים שמחפשות נשים", 6 שלבים בלשון נקבה
- **ProfileSetup מצומצם**: בלי מגדר/מגדר מבוקש/סטטוס/גובה, auto woman/woman
- **entry_point נשמר ב-DB**: עמודה חדשה `entry_point TEXT` ב-users

#### WW adaptations — isWW flag (woman + looking_for_gender=woman)
- **NewChat**: ברוכות הבאות, מוזמנות, איפה אנחנו עומדות, בואי נתחיל/נמשיך, כל הסטטוסים והבועות
- **ProfileEdit**: למשתמשות אחרות, למועמדות, בת הזוג, מה אני מחפשת, הסתרת מגדר+גובה, רווקה/מעשנת/יהודיה, בחרי..., מאשרת
- **ConsentScreen**: למשתמשות אחרות
- **MatchCardConsentScreen**: ביניכן, ראי דוגמה
- **Insights**: MBTI_DESCRIPTIONS_F + MBTI_RELATIONSHIP_DETAIL_F (16 טיפוסים), BIG_FIVE_RELATIONSHIP_F, wwRel() helper לכל relationship/description texts (ערכים, Big Five, אניאגרם, התקשרות)
- **MatchCard demo**: כרטיס לדוגמה WW (גל + גאיה) עם תמונה חדשה
- **"איך המערכת עובדת"**: כל 6 סקשנים מותאמים (HowItWorks מקבל isWW prop)
- **הגדרות**: SettingsView מקבל isWW prop, מאשרת בכל צ'קבוקסים
- **ביטול התאמה**: שימי לב, שתיכן, שתפי

#### תיקון מחיקת חשבון
- **בעיה**: FK constraints חסמו DELETE — notification_log, pipeline_jobs, match_nudges, matches.blocked_by/sent_for_rating_to/cancelled_by, users.admin_message_match_id
- **פתרון**: פונקציית `deleteAllUserData()` אחידה לאדמין ולמשתמשת, nullify FK refs לפני מחיקה
- **Workaround**: בינתיים המשתמשת רואה "בקשתך התקבלה" (bug report) — מחיקה אמיתית עובדת מהאדמין

#### Admin Matches Tab
- **התאמות פעילות + קודמות**: מציג רק matches שהגיעו ל-in_match (עם כרטיס)
- **כפתור "כרטיס"**: מודאל עם תוכן הכרטיס המלא
- **כפתור "השוואה"**: מודאל עם ציונים + traits צד-ליד-צד

#### קבצים שהשתנו
- `backend/src/rag.ts` — upsertUserInsights, deactivateUserInsightChunks
- `backend/src/pipeline/generateInsights.ts` — auto-upsert after save
- `backend/src/pipeline/jobRunner.ts` — reconcileInsightChunks daily
- `backend/src/index.ts` — RAG upsert in PATCH, deleteAllUserData, entry_point column, matches endpoint with candidate_match_id
- `backend/src/schema.pg.ts` — entry_point migration
- `backend/src/agents/conversation/chatManager.ts` — insights injection + RAG filtering + prompt instructions + feminine default
- `frontend/src/App.tsx` — entry point detection + localStorage
- `frontend/src/AuthScreen.tsx` — /forwomen landing page
- `frontend/src/ProfileSetup.tsx` — forwomen simplified form
- `frontend/src/NewChat.tsx` — isWW flag, all WW adaptations, HowItWorks prop, SettingsView prop
- `frontend/src/ProfileEdit.tsx` — isWW adaptations throughout
- `frontend/src/ConsentScreen.tsx` — WW text
- `frontend/src/MatchCardConsentScreen.tsx` — WW text
- `frontend/src/MatchCard.tsx` — DEMO_MATCH_WW
- `frontend/src/Insights.tsx` — MBTI_DESCRIPTIONS_F, MBTI_RELATIONSHIP_DETAIL_F, BIG_FIVE_RELATIONSHIP_F, wwRel() helper
- `frontend/src/AdminView.tsx` — MatchesTab with past matches + card viewer + comparison modal

### TODO לסשן הבא
- ⚠️ **לפני השקה**: הוספת `LIMIT` ל-reconcileInsightChunks (סקיילינג)
- ⚠️ **מחיקת חשבון**: להחזיר hard delete למשתמשת (workaround פעיל כרגע)
- Insights.tsx: 16 תיאורי MBTI ב-Big Five relationship text — לבדוק שה-wwRel() תופס הכל
- כרטיס התאמה WW: לבדוק שהטקסט מדויק ולעדכן לפי פידבק
- א-בינאריות: להוסיף אפשרויות מגדר נוספות ל-WW
- בדיקת /forwomen מפייסבוק in-app browser
- בדיקת איכות תשובות RAG ב-staging
- בדיקת תובנות אחרי reanalysis (סוכן ניהול — Claude)
- AI intent detection עתידי (להחליף regex)
- פרומפט "מידע והעדפות כלליות" — יחליף "general" ב-qa_refine
- דף נחיתה + דפי הסבר משכנעים
- אוטומציה של pipeline
- בדיקת אפליקציית Android
- דיוק ציוני התאמה (17 תכונות סגנון)

---

## Previous Session: 2026-09-19 (Reanalysis Scan + System Activity Log + Photo Management)

### ✅ עלה לפרודקשן (staging + production)

#### Reanalysis Scan — ניתוח מחדש אוטומטי (`pipeline/reanalysisScan.ts`)
- **Cron יומי** שבודק הודעות חדשות ב-`qa_about_me` ו-`qa_refine` מאז הניתוח האחרון
- `qa_about_me`: 5-7 הודעות user → reanalyze MBTI בלבד, 8+ → ניתוח מלא
- `qa_refine`: 3-7 הודעות → reanalyze "general" בלבד, 8+ → ניתוח מלא
- Concurrency guard מונע ריצה כפולה
- עמודות חדשות: `last_analysis_at`, `insights_updated_at` ב-users
- Backfill migration למשתמשים קיימים
- `last_analysis_at` מתעדכן בכל endpoints: auto-analysis, admin reanalyze, reanalyze-group, reset-analysis

#### System Activity Log — לוג מערכת מאוחד
- **טבלה `system_activity_log`** — job_type, user_id, user_name, action, details, created_at
- **Helper `activityLog.ts`** — `logActivity()` לכל ה-system jobs
- **טאב "לוג מערכת" באדמין** — מקובץ לפי תאריך, סינון לפי סוג (reanalysis/nudge/photo)
- Nudges כותבים ללוג בכל שליחה מוצלחת (סוג + ערוץ push/email)
- Reanalysis scan כותב ללוג בכל ניתוח מחדש

#### ניהול תמונות ו-matches
- **`waiting_for_photo` אוטומטי** — יצירת match חדש (batch + individual) בודקת תמונות, חסר → waiting_for_photo
- **Reconcile** — `reconcileMatchStatuses()` מוריד matches קיימים ל-waiting_for_photo אם חסרה תמונה
- **Photo Match Promotion** (`pipeline/photoMatchPromotion.ts`) — כשמשתמש מעלה תמונה, בודק matches בסטטוס waiting_for_photo ומקדם ל-potential_match אם לשניהם יש תמונות. רץ גם ב-upload trigger וגם ב-reconciliation יומי
- **סקשן "תמונה ללא אישור ניתוח"** ב-admin pipeline — משתמשים עם תמונות אבל בלי photo_ai_consent
- **Default photo AI consent** — צ'קבוקס מסומן דיפולטית בהעלאה ראשונה

#### תיעוד חדש
- `Docs/System Jobs.md` — תיעוד מלא של כל לוגיקת המערכת הקבועה (6 תהליכים)
- `Docs/User Management Agent.md` — מעודכן: הבחנה סוכן ניהול ↔ לוגיקת מערכת, reanalysis הושלם

#### קבצים שהשתנו/נוצרו
- `backend/src/pipeline/reanalysisScan.ts` (חדש)
- `backend/src/pipeline/activityLog.ts` (חדש)
- `backend/src/pipeline/photoMatchPromotion.ts` (חדש)
- `backend/src/pipeline/jobRunner.ts` — cron reanalysis + photo promotion
- `backend/src/pipeline/userNudges.ts` — activity logging
- `backend/src/pipeline/generateInsights.ts` — insights_updated_at
- `backend/src/agents/conversation/autoAnalysis.ts` — last_analysis_at
- `backend/src/schema.pg.ts` — system_activity_log + last_analysis_at + insights_updated_at
- `backend/src/index.ts` — waiting_for_photo logic, reconcile, system-activity-log endpoint
- `frontend/src/AdminView.tsx` — טאב לוג מערכת
- `frontend/src/AdminPipeline.tsx` — סקשן תמונה ללא אישור
- `frontend/src/ProfileEdit.tsx` — default AI consent
- `Docs/System Jobs.md` (חדש)
- `Docs/User Management Agent.md` (מעודכן)

### TODO לסשן הבא
- בדיקת תובנות אחרי reanalysis (סוכן ניהול — Claude)
- AI intent detection עתידי (להחליף regex)
- פרומפט "מידע והעדפות כלליות" — יחליף "general" ב-qa_refine
- דף נחיתה + דפי הסבר משכנעים
- אוטומציה של pipeline
- בדיקת אפליקציית Android
- דיוק ציוני התאמה (17 תכונות סגנון)

---

## Previous Session: 2026-09-15 (Chat Menu + Assistance/Nudge System + Status Fixes)

### ✅ עלה לפרודקשן (staging + production)

#### תפריט שיחות (GPT-style)
- **סקשן "שיחות" בסיידבר** — רשימה של כל ערוצי השיחה שיש בהם הודעות
- סגור כברירת מחדל, נפתח בלחיצה (toggle עם ▾)
- כל ערוץ מציג שם + ✓ אם סגור, הערוץ הפעיל מודגש בסגול
- עובד גם במובייל (סיידבר overlay) וגם בדסקטופ
- `CHANNEL_DISPLAY` + `CHANNEL_NAME_MAP` — מפה אחידה לשמות ערוצים (DRY עם כותרת header)
- **תיקון סקרול**: הסרת useEffect על channelMessages, סקרול רק בקריאה מפורשת (שליחת הודעה / קבלת תשובה / מעבר מסך)
- **תיקון overflow סיידבר**: `overflowY: auto` — מנע קפיצת דף כשרשימת שיחות ארוכה
- **בועות שיחה סגורות מוסתרות** — ראשי/קוגניטיבי/טעם נעלמות מהמסך הראשי כשסגורות, זמינות דרך תפריט

#### מערכת סיוע (חדש)
- **"שלח סיוע לשתיהן"** — כפתור סגול באדמין, שולח nudge מסוג `assistance` לשני הצדדים
- סיוע מדלג על שלב 1 (ראית הודעה?) → ישר לשאלת עזרה
- טקסט: "איך הולך לך בהיכרות עם [שם]? תרצי ש-One יעזור לכן לעשות את הצעד הבא?"
- אופציה ראשונה: "הולך טוב, ממשיכות להתכתב כאן" (מותאם מגדרית)
- אופציות "לא מעוניינת" פחות בולטות (פונט קטן, צבע אפור)
- **"הכול מצוין, כבר עברנו לדבר בעולם האמיתי"** — אופציה חדשה (סיוע בלבד)
  - מסך אישור: "שמחים מאוד לשמוע! 🎉" + כפתור לפתיחת צ'אט פידבק
  - ערוץ חדש `qa_match_feedback` — AI שואל בחום איך הולך, אם קלענו לטעם, מה לדייק

#### מחיקת בירור + סטטוס באדמין
- **מחיקת בירור ממתין** — כפתור "מחק" אדום ב-outreach log
- **סטטוס שליחה** — כפתורי בירור/סיוע מתחלפים ל"📩 נשלח ל[שם]" אחרי שליחה
- **"↻ שלח שוב"** — מוחק קיים ושולח חדש
- תג "סיוע" סגול ב-outreach log לזיהוי סוג

#### הזרקת תשובת בירור/סיוע ל-AI
- תשובת משתמש/ת מתורגמת אוטומטית להנחיות ב-`agent_context`
- לכל אופציה (דייט, ווטסאפ, תיאום שיחה, עולם אמיתי) — הנחיות ספציפיות
- ווטסאפ: בודק מספר שמור, מבקש אישור מפורש
- סעיף חדש "סיוע בהתאמה פעילה" ב-context-system-info.txt

#### תיקוני סטטוס מסך ראשי
- **הסתרת "החיפוש שלך פעיל"** למשתמשים בהתאמה פעילה או בדירוג ממתין
- **כרטיס סטטוס למשתמשות במאגר עם שיחות לא שלמות** — מציג "החיפוש שלך פעיל" + הנחיה להשלים שיחות + כרטיס תובנות
- **תיקון CLS** — בועות suggestions מוצגות רק אחרי טעינת recommendations

#### DB
- עמודה `nudge_type` ב-`match_nudges` (`check_in` / `assistance`)

#### קבצים שהשתנו
- `frontend/src/NewChat.tsx` — תפריט שיחות, סקרול, בועות, סטטוס, סיוע UI
- `frontend/src/AdminView.tsx` — כפתורי סיוע/מחיקה/סטטוס באדמין
- `backend/src/index.ts` — endpoints סיוע/מחיקה, agent context injection, pending_nudges in detail
- `backend/src/schema.pg.ts` — nudge_type column + migration
- `backend/src/agents/conversation/chatManager.ts` — qa_match_feedback channel
- `backend/src/agents/conversation/prompts/context-system-info.txt` — הנחיות סיוע

### סנכרון staging ↔ production
- שני הענפים זהים

### TODO לסשן הבא
- הצגת מספר פרופילים במאגר כשיהיה critical mass (שמור בזיכרון: project_pool_count_display.md)
- דף נחיתה + דפי הסבר משכנעים
- אוטומציה של pipeline
- בדיקת אפליקציית Android
- דיוק ציוני התאמה (17 תכונות סגנון)

---

## Previous Session: 2026-09-12→15 (Account Deletion + Waiting Experience + AI Context)

### ✅ עלה לפרודקשן (staging + production)

#### שדרוג מחיקת חשבון
- **מודאל 3 אפשרויות** — הקפאה / מחיקת נתונים / מחיקת חשבון (במקום שני סקשנים נפרדים)
- **שלב "האם בטוח/ה?"** — לפני מחיקת נתונים ולפני מחיקת חשבון
- **מסך פרידה** — "תודה שהיית חלק מ-One" אחרי מחיקת חשבון
- **שדה סיבה** — textarea לא חובה, נשמר ב-`delete_reason` (עמודה חדשה ב-`deleted_users`)
- **דיווחים נשמרים** — `bug_reports` לא נמחקים כשמשתמש מוחק חשבון (FK SET NULL)
- **באג deleted_by** — `"self"` מוצג כ"משתמש" באדמין (לא "אדמין")
- **תיקון reset-data** — מאפס גם `analysis_completed`, `insights_pre_completion`, `self_frozen`
- **עמודות חדשות באדמין** — "סיבה" בטבלת משתמשים שנמחקו

#### חוויית המתנה — כרטיס סטטוס חי
- **has_profile_details מרוכך** — לא דורש `desired_age/height` ranges (matching יש defaults)
- **כרטיס סטטוס** — 🟢 נקודה ירוקה פועמת + "החיפוש שלך פעיל" למשתמשות במאגר
- **מצב בדיקה** — ⏳ "הפרופיל שלך בבדיקה" למי שלא במאגר עדיין
- **מספר פרופילים** — מוסתר מ-UI ומ-AI עד critical mass (שמור בזיכרון)

#### באבלים חכמים למשתמשות במאגר
- **"מה הסטטוס שלי?"** → ערוץ `qa_status` נפרד (מחליף cognitive ✓)
- **"רוצה להוסיף או לחדד משהו"** → ערוץ `qa_refine` נפרד (מחליף taste ✓)
- **"מה בדיוק אתה מחפש לי?"** → ערוץ `qa_search` נפרד (מחליף QA ישן)
- כל באבל שותל הודעה בפעם ראשונה, פותח היסטוריה קיימת אח"כ
- סקר חלקי ("המשיכו למלא") הועבר למטה מתחת לתובנות

#### AI חכם יותר
- **פרטי משתמש ב-liveState** — גיל, עיר, גובה, מגדר, העדפות טווחים
- **matchCardConsent ב-liveState** — AI מפנה לאשר כרטיס
- **waitingForRating** — תוקן (שאילתה ייעודית), AI מודיע על דירוג ממתין כעדיפות 1
- **שדות חסרים ספציפיים** — "חסר: גובה" במקום סתם "פרטים חסרים"
- **Prompt D (post-close)** — AI מקבל מידע חדש בברכה במקום לדחות
- **פרופיל אישיותי** מוזרק ל-`qa_system`, `qa_status`, `qa_search`, `qa_refine`
- **context-system-info.txt** — הנחיות מובנות בסדר עדיפויות לשאלות סטטוס
- **עדיפות liveState** — נתונים עדכניים מקבלים עדיפות על היסטוריית שיחה
- **agent context** — משולב בתשובות סטטוס באופן טבעי

#### Admin
- **התראה post-close** — כשמשתמש מוסיף מידע אחרי סגירת שיחה → `[post_close_update]`
- **באג שאלת מערכת** — שאלה שנענתה לא מופיעה שוב כשחוזרים למסך הראשי
- **טאבים חדשים** — qa_status, qa_search, qa_refine, match_feedback באדמין
- **match_feedback** — לא נופל יותר ל"מעבדת אישיות", מופיע כ"ביטולי התאמה"
- **סינון דיווחים** — הכל / משתמשים / מערכת (3 כפתורים פשוטים)
- **AI disclaimer** — "AI שעלול לטעות לפעמים"

#### קבצים שהשתנו
- `backend/src/index.ts` — delete/reset endpoints, post-close notification, pool count, has_profile_details
- `backend/src/schema.pg.ts` — `delete_reason` column + migration
- `backend/src/rag.ts` — liveState: userDetails, matchCardConsent, poolProfileCount, missingFields, pendingRating
- `backend/src/agents/conversation/chatManager.ts` — qa_status, qa_search, qa_refine channels + rich profile injection
- `backend/src/agents/conversation/promptTemplates.ts` — Prompt D accepts new info
- `backend/src/agents/conversation/prompts/context-system-info.txt` — priority-ordered status guidance
- `frontend/src/NewChat.tsx` — deletion modal, status card, smart bubbles, pulse animation, survey link moved
- `frontend/src/AdminView.tsx` — deleted_by fix, delete_reason column, new channel tabs, feedback filters

### סנכרון staging ↔ production
- שני הענפים זהים

### TODO לסשן הבא (archived — see latest session above)
- ~~תפריט שיחות כמו GPT/Gemini~~ ✅ הושלם
- הצגת מספר פרופילים במאגר כשיהיה critical mass
- דף נחיתה + דפי הסבר משכנעים
- אוטומציה של pipeline
- בדיקת אפליקציית Android
- דיוק ציוני התאמה (17 תכונות סגנון)

---

## TODO — Account Deletion Overhaul (DONE — see session above)

Discovered 2026-09-08: user רוני (208) deleted herself, displayed as "admin deletion" due to bug. Investigation revealed multiple issues.

### באג: OTP login לא שולח device info
- **בעיה**: משתמשים שנכנסים דרך OTP (לא Google OAuth) עוברים ב-legacy fallback (`/api/login`) שלא שולח device info → עמודת Device ריקה באדמין
- **סיבה**: Supabase session לא קיים ל-OTP users → נופלים ל-`getSavedSession()` fallback (App.tsx:365) שקורא `/api/login` בלי `getDeviceInfo()`
- **תיקון אפשרי**: להוסיף `getDeviceInfo()` לקריאת `/api/login` בצד לקוח, ולקלוט את זה ב-endpoint בצד שרת. שינוי קטן, לא נוגע ב-auth flow עצמו.
- **עדיפות**: נמוכה — קוסמטי, לא שובר פונקציונליות

### באגים לתקן
1. **באג תצוגה בטאב משתמשים שנמחקו**: `deleted_by = "self"` מוצג כ-"אדמין" — הפרונט בודק רק `=== "user"`, לא תופס `"self"`. שורה 6356 ב-AdminView.tsx.
2. **אין לוג למחיקת התאמות**: כשמשתמש מוחק חשבון, כל ההתאמות שלו נמחקות — הצד השני לא מקבל התראה וההתאמה פשוט נעלמת.
3. **snapshot ב-deleted_users לא אמין**: אם היה reset-data לפני מחיקה, כל השדות (chat_count, was_in_pool, had_insights) מראים 0/false. צריך לשמור ערכי שיא היסטוריים, לא מצב נוכחי.

### שדרוג UX של תהליך המחיקה
- **מודאל/מסך מסודר** (לא confirm של דפדפן) שמסביר בבהירות מה הולך לקרות
- **שדה סיבה**: לתת למשתמש לכתוב למה הוא מוחק
- **אופציות חלופיות לפני מחיקה סופית**:
  - 🧊 הקפאת חשבון — הקפאה, שמירת כל הנתונים, אפשרות לחזור
  - 🔄 מחיקת שיחות בלבד — מתחיל תהליך מחדש
  - 💾 מחיקה עם שמירת נתונים — המערכת זוכרת אותך אם תחזור
  - ❌ מחיקה סופית — מחיקה מלאה לצמיתות
- רק על מחיקה סופית — התראת "האם את/ה בטוח/ה?"
- כל אופציה מסבירה בבירור מה נשמר ומה נמחק

---

## Previous Session: 2026-09-10 (Push Notification System)

### ✅ קומט (לא נדחף עדיין)

#### מערכת Push Notifications (FCM + Email fallback)
- **קובץ חדש**: `backend/src/notifications.ts` (477 שורות) — Firebase Admin SDK, שמירת tokens, שליחת push עם fallback למייל via Resend
- **קובץ חדש**: `frontend/src/lib/pushNotifications.ts` (159 שורות) — רישום FCM token בצד לקוח
- **Auto-triggers**: התאמה חדשה, הודעה חדשה (throttle 5 דק), כרטיס נשלח, nudge
- **Admin**: לוג נוטיפיקציות + badge סטטוס נוטיפיקציות
- **מיילים**: לוגו appLogo, חתימה "One", טקסט מותאם מגדר ("דבר/דברי איתי על זה")

#### קבצים שהשתנו
- `backend/src/index.ts` — notification triggers + admin log endpoint
- `backend/src/notifications.ts` — חדש, מערכת נוטיפיקציות מלאה
- `frontend/src/lib/pushNotifications.ts` — חדש, FCM client
- `frontend/src/AdminView.tsx` — notification log + badge
- `frontend/src/App.tsx` — FCM token registration
- `frontend/src/NewChat.tsx` — notification permission request
- `frontend/public/appLogo.png` — לוגו לשימוש במיילים

### הערות
- הסשן נקטע (המחשב נכבה) — ייתכן שיש דברים שלא הושלמו
- טרם נבדק על staging

---

## Previous Session: 2026-09-08 (Native App Detection + Beta Invite + Home Screen Fix)

### ✅ עלה לפרודקשן (staging + production)

#### זיהוי כניסה מאפליקציה נייטיבית
- **בעיה**: עם `server.url`, ה-Capacitor bridge לא מוזרק ו-`isNativeApp()` מחזיר `false` — אין דרך לדעת מי נכנס מהאפליקציה
- **פתרון צד שרת**: זיהוי `X-Requested-With: io.joinone.app` header ב-`/auth/sync` — Android WebView שולח אותו אוטומטית
- **פתרון צד לקוח (ממתין ל-AAB הבא)**: `appendUserAgent: 'OneNativeApp'` ב-capacitor.config.ts + בדיקה ב-frontend
- **Badge באדמין**: 📱 App בצהוב בעמודת devices למי שנכנס מהאפליקציה
- **`devices_seen`**: שדה `native` חדש ב-JSONB array, dedup לפי device+pwa+native

#### הזמנת בודקי בטא לאפליקציית Android
- **30 הזמנות נשלחו** במייל דרך Resend:
  - 14 משתמשים פעילים מאוגוסט+
  - 16 משתמשים פעילים מיולי
- **תוכן**: הזמנה להצטרף לקבוצת בטא + קישור ל-Google Play testing
- **רשימת מיילים**: `Docs/android-testers-emails.txt`

#### תיקון מסך הבית — הסתרת טקסט מבוא
- **בעיה**: משתמשים שכבר במאגר (כמו נטלי שבתאי) עדיין ראו את הטקסט הארוך "ברוכים הבאים / איך זה עובד" שדחף את ההודעות למטה
- **תיקון**: הטקסט הארוך מוסתר אם `in_matching_pool=true` או `chat_count > 0` (בנוסף ל-allChatsCompleted)

#### קבצים שהשתנו
- `backend/src/index.ts` — זיהוי native via X-Requested-With header
- `frontend/src/App.tsx` — getDeviceInfo native detection (appendUserAgent + fallback)
- `frontend/src/NewChat.tsx` — הסתרת intro text, הסרת auto-focus
- `frontend/src/AdminView.tsx` — badge 📱 App בצהוב
- `frontend/capacitor.config.ts` — appendUserAgent: 'OneNativeApp'

### סנכרון staging ↔ production
- שני הענפים זהים

### TODO לסשן הבא
- לוודא שזיהוי X-Requested-With עובד (בודקים שנכנסים מהאפליקציה)
- לבנות AAB חדש כשצריך (עם appendUserAgent)
- להמשיך לעבור על פרומפט סגנון תכונה תכונה (17 תכונות נותרו)
- מעקב אחרי תוצאות הסקר
- מעקב אחרי בודקי בטא — מי הוריד והצטרף

---

## Previous Session: 2026-09-07 (Android App — Live Update + Auth Fixes)

### ✅ עלה לפרודקשן (staging + production)

#### תיקון Auth באפליקציית Android
- **CORS**: הוספת `https://localhost` ל-allowed origins — Capacitor עם `androidScheme: 'https'` שולח origin `https://localhost`, אבל רק `http://localhost` היה ב-whitelist. חסם את **כל** קריאות ה-API מהאפליקציה
- **CSP**: הוספת `https://joinone.io` ל-`connect-src` ב-Helmet — האפליקציה רצה מ-`https://localhost` אז `'self'` לא כלל את joinone.io

#### Live Update — server.url
- **בעיית הרקע**: ה-AAB הקודם (v2, יולי) ארז frontend ישן בתוך ה-APK — כל שינויי frontend מאז לא הגיעו למשתמשי האפליקציה
- **הפתרון**: `server.url: 'https://joinone.io'` ב-`capacitor.config.ts` — האפליקציה טוענת את ה-frontend מהשרת במקום מקבצים ארוזים
- **תוצאה**: מעכשיו כל deploy ל-Railway מעדכן גם את האפליקציה, בלי AAB חדש. AAB נדרש רק לשינויים ב-native plugins, manifest, או Capacitor config

#### AAB v1.1.0 (versionCode 3)
- הועלה ל-Google Play Console
- כולל server.url + assetlinks.json מעודכן
- `build.gradle`: versionCode 3, versionName 1.1.0

#### assetlinks.json — אימות Deep Links
- הוספת חתימת SHA-256 שלישית שנדרשה ע"י Google Play
- הוספת `delegate_permission/common.get_login_creds` ל-relation
- קובץ: `frontend/public/.well-known/assetlinks.json`

#### תיקון auto-focus בצ'אט
- הסרת `inputRef.focus()` אחרי תגובת AI — גרם למקלדת לקפוץ מיד ולחסום את קריאת התשובה

#### קבצים שהשתנו
- `backend/src/index.ts` — CORS whitelist + CSP connect-src
- `frontend/capacitor.config.ts` — server.url: joinone.io
- `frontend/android/app/build.gradle` — versionCode 3, versionName 1.1.0
- `frontend/public/.well-known/assetlinks.json` — 3 fingerprints + get_login_creds
- `frontend/src/NewChat.tsx` — הסרת auto-focus
- `.gitignore` — הוספת *.apk, *.aab

### סנכרון staging ↔ production
- שני הענפים זהים

### TODO לסשן הבא
- לוודא שהבודקים מצליחים להתחבר ולהשתמש באפליקציה אחרי עדכון מ-Play
- להמשיך לעבור על פרומפט סגנון תכונה תכונה (17 תכונות נותרו)
- מעקב אחרי תוצאות הסקר

---

## Previous Session: 2026-09-03 (Blind Match + Celebration Banner Fix)

### ✅ עלה לפרודקשן (staging + production)

#### פיצ'ר התאמה עיוורת (Blind Match)
- **DB**: `blind_match_consent BOOLEAN DEFAULT FALSE` על users, `is_blind_match BOOLEAN DEFAULT FALSE` על matches
- **אדמין — מסך משתמש**: כפתור toggle סגול "התאמה עיוורת" ליד כפתור המאגר
- **אדמין — candidate matches**:
  - סטטוס חדש `blind_match_candidate` (צבע סגול) בפילטרים, dropdown, ו-badge
  - Badge "שניהם אישרו עיוורת" כששני הצדדים מסומנים + חסרה תמונה
  - כפתור "שלח התאמה עיוורת" → ישר ל-pre_match (מדלג על דירוג תמונות)
- **כרטיס התאמה**: כשהתאמה עיוורת — תמונות לא מוצגות (אות ראשונה של השם במקום), חל על כרטיס, match hub, צ'אט, ופרופיל השותף
- **Freeze logic**: `blind_match_candidate` נכלל בכל IN clauses של freeze/reconcile כמו `potential_match`
- **prepare endpoint**: מותר לעבור מ-`blind_match_candidate` ל-`pre_match`, מסמן `is_blind_match = TRUE`
- **Backend**: `active-match-card` ו-`match-partner-profile` מחזירים photos=null להתאמות עיוורות

#### תיקון באנר חגיגי — איפוס בהתאמה חדשה
- **בעיה**: באנר "מזל טוב, קיבלת התאמה!" הופיע רק פעם אחת לכל משתמש (localStorage שמר `true`)
- **תיקון**: שומר match_id במקום boolean → התאמה חדשה מציגה מחדש את הבאנר
- **מיגרציה**: ערך ישן `"true"` מומר אוטומטית ל-match_id בטעינה ראשונה

#### קבצים שהשתנו
- `backend/src/schema.pg.ts` — migrations (blind_match_consent, is_blind_match)
- `backend/src/index.ts` — blind_match_candidate status, freeze logic, prepare endpoint, active-match-card, match-partner-profile
- `frontend/src/AdminView.tsx` — blind consent toggle, status filter/badge/dropdown/button
- `frontend/src/MatchCard.tsx` — isBlindMatch prop
- `frontend/src/NewChat.tsx` — matchCardViewedId (replaces boolean), migration logic

### סנכרון staging ↔ production
- שני הענפים זהים

### TODO לסשן הבא
- שליחת שאלת הסכמה להתאמה עיוורת ל-40 משתמשות עם התאמות בסטטוס "ממתין לתמונה" (מינוס שחר #290 וליאור #234 שכבר מסומנים)
- להמשיך לעבור על פרומפט סגנון תכונה תכונה (17 תכונות נותרו)
- מעקב אחרי תוצאות הסקר

---

## Previous Session: 2026-09-03 (Confidence Blending + Expanded Matches Fix)

### ✅ עלה לפרודקשן

#### Confidence-aware scoring — שינוי נוסחת ציונים
- **Trait-level blending**: כש-`sharedConf` (=`sqrt(c1×c2)`) מתחת ל-0.3, הציון הגאוסיאני נמשך לכיוון 50 (ניטרלי). מעל 0.3 — ללא שינוי. מונע ענישה על טרייטים שאין עליהם מידע (כמו דעות פוליטיות בconf 0.1)
- **Profile-level confidence**: משקל קטגוריה בציון הפרופיל מוכפל ב-avg confidence שלה (מתחת לסף 0.3)
- **Neuroticism ×0.5**: בקטגוריית Big Five בלבד, neuroticism מקבל חצי משקל
- שקלול confidence המקורי (כמשקל) נשמר כמו שהיה — הblending הוא תוספת, לא תחליף

#### תיקון התאמות מורחבות (expanded matches)
- **באג**: Run Algorithm רגיל מחק candidate_matches של התאמות מורחבות כי הן לא עוברות פילטרים רגילים
- **תיקון**: matchStage1 מגן על expanded pairs — שתי שכבות (לוגיקה + SQL guard)
- **ערים חסרות**: 11 ערים נוספו לטבלת cities (מצליח, מיתר, עתלית, קרית ביאליק, ראש העין, יפו, ערבה, כפר סירקין, רמת יוחנן, מזכרת בתיה, רמת ישי) — בלעדיהן לוקיישן פילטר לא יכול לזהות מרחק
- **`expanded_potential_match`** נוסף ל-validStatuses כדי לאפשר שינוי סטטוס ידני

---

## Previous Session: 2026-08-31 (Self-Freeze + Fix Freeze Logic + Expanded Match Status)

### ✅ עלה לפרודקשן

#### השהיית חיפוש (Self-Freeze) — משתמשים יכולים להקפיא את עצמם
- **Toggle בהגדרות** — "אני לא מחפש/ת כרגע, הקפיאו את החיפוש" (מותאם מגדר)
- **עמודה חדשה** `self_frozen BOOLEAN DEFAULT FALSE` על users
- כשמופעל: כל ההתאמות מוקפאות (potential, waiting_for_photo/response, waiting_first/second_rating)
  - waiting_first_rating שנשלח למשתמש → חוזרת ל-potential_match ומוקפאת
  - waiting_second_rating שנשלח למשתמש → אם הצד השני פעיל — נשארת waiting_second אבל מוסתרת; אם הצד השני גם לא פעיל — חוזרת ל-potential
- כשמכובה: unfreeze בטוח — בודק כל סיבות ההקפאה לפני שחרור
- **matchStage1** — self_frozen users מוחרגים מהמאגר (לא נכנסים לחישוב)
- **באנר קבוע במסך הבית** — עיצוב כחול-קרחי, בלי כפתור "ראיתי", מותאם מגדר
- **הודעת אישור בהגדרות** — "החיפוש הושהה" / "החיפוש חזר לפעול" (5 שניות)
- **Admin** — badge כחול "מושהה" בטבלת pipeline + banner כחול במסך משתמש
- **Agent context** — הסוכן יודע שהמשתמש השהה את החיפוש (מוזרק לפרומפט)
- **RAG** — chunk חדש `self_freeze_pause` מסביר למשתמשים על האופציה

#### תיקון לוגיקת הקפאה — רק מי שממתינים לו מוקפא
- **בעיה**: כשהתאמה נכנסת ל-waiting_first_rating, שני הצדדים מוקפאים. אם צד אחד לא מגיב חודש — הצד השני תקוע
- **תיקון**: הקפאה מבוססת על `sent_for_rating_to` בפועל, לא על שני הצדדים
  - send-for-rating → מקפיא רק את ה-target user
  - דירוג חיובי (waiting_first → waiting_second) → משחרר את מי שדירג
  - approved_by_both / pre_match / in_match → מקפיא את שניהם
- **פונקציות חדשות**: `isUserCurrentlyNeeded`, `hasAnyFreezeReason`, `freezeUserMatches`, `unfreezeUserMatchesSafe`
- **Safe unfreeze** — בודק self_frozen + suspected_inactive + active match לפני כל שחרור
- **Double-freeze guard** — `previous_status IS NULL` מונע דריסת סטטוס שמור

#### Reconcile אוטומטי
- `reconcileMatchStatuses()` — רץ אוטומטית אחרי כל run-matching ו-requalify
- בודקת התאמות שצריכות להיות מוקפאות אבל לא + מוקפאות שצריכות להשתחרר
- "Unfreeze All" באדמין עובד דרך reconcile (לא blind unfreeze)

#### תיקונים נוספים
- `approve-all-ratings` — מקפיא את שני הצדדים אחרי bulk approval
- `unsuspect-inactive` — safe unfreeze (בודק self_frozen לפני שחרור)
- matchStage2 matchmaking — `previous_status IS NULL` guard
- תיקון: `self_frozen` חוזר מ-`GET /users/:id` ומ-`/new-chat/status`
- תיקון: setRecommendations השני (אחרי סגירת ערוץ) היה חסר שדות

#### סטטוס Expanded Potential Match
- **סטטוס חדש** `expanded_potential_match` — להתאמות שחורגות מטווחי גיל/מיקום שהמשתמש הגדיר
- **`promoteToMatches()`** — קורא `location_expanded` / `age_expanded` מ-candidate_matches, קובע סטטוס בהתאם
- **Requalify** — גם הוא משתמש בסטטוס החדש
- **Admin** — badge כחול "התאמה מורחבת", פילטר סטטוס, dropdown, אייקוני 📍/🔞
- **כפתור "מחק מורחבות"** — מוחק כל expanded_potential_match ומחזיר candidate_matches ל-scored
- **Freeze logic** — `expanded_potential_match` נכלל בכל IN clauses כמו potential_match
- **`DELETE /admin/matches/expanded`** — endpoint חדש

#### תיקון באג location_expanded — אף פעם לא סומן!
- **בעיה**: `passesAllFilters` בדק location עם `expanded=true` גם ב-"original" check, אז locationExpanded נשאר תמיד false
- **תיקון**: original check בודק עם `expanded=false`, fallback עם `expanded=true`
- **תיקון נוסף**: `skipAllFilters` (force-all) עכשיו מחשב דגלים נכון במקום להחזיר false תמיד
- **Backfill**: הרצת stage1 expanded + backfill ל-matches על production

#### Live State — תיקון hasActiveMatch
- **בעיה**: `hasActiveMatch` כלל waiting_first/second_rating — גרם לסוכן לדווח "התאמה פעילה" לא נכון
- **תיקון**: `hasActiveMatch` רק ל-`in_match`, `waitingForRating` חדש בודק `sent_for_rating_to = userId`
- **selfFrozen** חדש ב-live state — שלב מציג "מושהה (הקפאה עצמית)"

#### DB
- עמודה חדשה על `users`: `self_frozen BOOLEAN DEFAULT FALSE`
- עמודות חדשות על `matches`: `location_expanded BOOLEAN DEFAULT FALSE`, `age_expanded BOOLEAN DEFAULT FALSE`

#### קבצים שהשתנו
- `backend/src/schema.pg.ts` — migrations (self_frozen, expanded on matches)
- `backend/src/index.ts` — freeze helpers, call sites, self-freeze API, reconcile, expanded delete endpoint, status endpoint
- `backend/src/matchStage1.ts` — exclude self_frozen, fix location_expanded flag, fix force-all flags
- `backend/src/matchStage2.ts` — previous_status guard, expanded status in promoteToMatches
- `backend/src/rag.ts` — fix hasActiveMatch, add selfFrozen + waitingForRating to live state
- `backend/src/agents/conversation/chatManager.ts` — agent context injection for self_frozen
- `backend/src/seedKnowledge.ts` — RAG chunks (self_freeze_pause, settings_screen update)
- `frontend/src/NewChat.tsx` — Settings toggle, home banner, recommendations, freeze confirmation
- `frontend/src/AdminView.tsx` — self_frozen badge/banner, expanded badge/filter/dropdown/delete button

### סנכרון staging ↔ production
- שני הענפים זהים
- seed רץ על שתי הסביבות
- backfill expanded flags רץ על production

### TODO לסשן הבא
- להמשיך לעבור על פרומפט סגנון תכונה תכונה (17 תכונות נותרו)
- מעקב אחרי תוצאות הסקר

---

## Previous Session: 2026-08-30 (RAG System — Love Agent Knowledge Base)

### ✅ עלה לפרודקשן

#### מערכת RAG — סוכן האהבה מכיר את One
- **תשתית pgvector** — extension + טבלת `knowledge_chunks` עם חיפוש וקטורי סמנטי
- **53 system chunks** — מאגר ידע מלא על One מחולק לנושאים:
  - identity (4) — מהי One, למה שונה, פילוסופיה, מה לא טוענת
  - process (12) — שיחות, מקורות מידע, כניסה למאגר, מחזור חיי התאמה, המתנה, עדכונים, הודעות
  - analysis (4) — הסקת תכונות (לא self-report), ניתוח multi-agent, שכבות ניתוח, משמעות תובנות
  - matching (8) — ממדים, שיטת ציון, התאמה אישית, AI review, משמעות ציון, תעדוף, דיל-ברייקרים
  - appearance (6) — ניתוח מראה, מראה בהתאמה, אישור תמונות, פידבק, תרחישים ללא תמונה, מכרים
  - models (7) — Big Five, שוורץ, אניאגרם, היקשרות, קוגניטיבי, MBTI, אינטגרציה בין מודלים
  - ui (4) — מסכים, פרטים אישיים, הגדרות, כרטיס התאמה
  - support (4) — תמיכה, פרטיות, הסכמת תמונות, מגבלות בטא
- **תשתית User RAG** — scope=user עם scoping קשיח ל-user_id, מוכן לשימוש עתידי
- **Retrieval אוטומטי בכל הודעה** — embed(lastAssistantMsg + userMsg) → חיפוש סמנטי → הזרקת top 2 chunks
- **Live State block** — `getAgentSafeLiveState()` מחליף את בלוק match status הישן, מחושב מ-DB בזמן אמת
- **Debug logging** — `[RAG] user=X channel=Y system=N user=M liveState=ok/failed` + chunk titles+scores
- **Threshold 0.30** — text-embedding-3-small עם עברית נותן scores נמוכים (0.30-0.65), לא 0.70+ כמו באנגלית
- **Graceful fallback** — אם RAG נכשל, הצ'אט ממשיך כרגיל

#### שיפור prompt ב-qa_general/qa_system
- תשובות ישירות וקצרות (קודם תשובה, אחר כך הרחבה)
- לא חוזר על מידע שכבר נאמר בשיחה
- שפה טבעית, לא רשימות ממוספרות ולא כותרות בולדיות
- לא מסיים כל הודעה ב"אני כאן בשבילך"
- כשמשתמש שואל על התאמה ספציפית — משתמש בידע כללי על מה התאמה אומרת גם בלי פרטים על המועמד

#### קבצים חדשים
- `backend/src/rag.ts` — מודול RAG מלא (embed, search, retrieve, live state, formatters)
- `backend/src/seedKnowledge.ts` — סקריפט seed ל-chunks (system + user)

#### שינויים בקבצים קיימים
- `backend/src/schema.pg.ts` — pgvector extension + knowledge_chunks table
- `backend/src/agents/conversation/chatManager.ts` — RAG retrieval בכל buildChatPrompt, live state, prompt improvements

### סנכרון staging ↔ production
- שני הענפים זהים

### ⚠️ TODO — עבודה נוספת על RAG
- **תכנים לא מושלמים** — יש אי-דיוקים ודברים שלא מספיק מפורטים. צריך לעבור chunk-by-chunk ולשפר
- **עדכון שוטף** — כשמשנים דברים במערכת שמשפיעים על הגדרות, פרטים, תהליך או לוגיקה — חובה לעדכן גם את ה-RAG (seedKnowledge.ts + להריץ seed)
- **כיול threshold** — 0.30 עובד אבל ייתכן ששולף chunks לא רלוונטיים. צריך QA מתמשך
- **User RAG** — התשתית מוכנה, צריך להכניס summaries + insights כ-chunks ולבדוק
- **הסרת context-system-info.txt** — להעביר topic-by-topic ל-RAG ולהסיר מהמסמך הישן. לא overlap ארוך
- **Core prompt** — לכתוב core prompt קצר וסופי שמחליף חלק מ-SYSTEM_IDENTITY
- **Admin visibility** — להציג RAG retrieval results ב-admin panel (לא רק בלוגים)

---

## Previous Session: 2026-08-26 (Agent Context System + Admin Improvements)

### ✅ עלה לפרודקשן

#### מערכת הקשר לסוכן — AI מודע למצב המשתמש והמערכת
- **הקשר אישי** (`agent_context`) — שדה טקסט חדש במסך משתמש באדמין
  - האדמין כותב מידע שהסוכן צריך לדעת (למשל: "יש התאמה פוטנציאלית עם מעשנת")
  - מוזרק לכל פרומפט בכל ערוץ צ'אט
- **תקצירי מערכת** — 4 textareas בטאב Overview באדמין:
  - כללי (לכל המשתמשים) + תוספת גברים + תוספת נשים סטרייט + תוספת נשים→נשים
  - נשים עם looking_for=both מקבלות את שני התקצירים של נשים
  - נשמר ב-config table, מוזרק לכל פרומפט
- **לוגיקת הזרקה**: QA channels — תמיד; general/cognitive/taste — רק אם המשתמש במאגר
- **כללי בטיחות (closed-world)**:
  - כל מה שלא כתוב מפורשות = לא ידוע
  - אסור להמציא פרטים על מועמדים, אסור להסיק מקטגוריה כללית
  - אסור דוגמאות היפותטיות על מועמדים (משתמשים קוראים כעובדה)
  - עדיף "אין לי את המידע הזה" מאשר לנחש

#### הודעות שיחה מהאדמין
- סוג הודעה חדש: "הודעת שיחה" (dropdown ליד שדה ההודעה)
- במקום "ראיתי תודה" → כפתור "דבר/י איתי על זה 💬" (מגדר-sensitive)
- לחיצה מוסיפה את ההודעה לסוף qa_general (לא דורסת היסטוריה קיימת)
- ה-AI מזהה שיחה שהתחילה מהודעת מערכת וממשיך בצורה טבעית

#### התראות תגובות שיחה
- **ניהול משתמשים** — סקשן ורוד "💬 תגובות להודעות שיחה" עם כפתור "ראיתי"
- **יומן פניות** — עמודת "סוג" (שיחה/רגילה), "💬 הגיב/ה" עם תאריך, badge תגובות חדשות
- `admin_message_responded_at` נרשם כשמשתמש לוחץ "דבר/י איתי"
- מתאפס אוטומטית כששולחים הודעה חדשה

#### חיווי שמירה באדמין
- border צהוב + כפתור כתום + "⚠ לא נשמר" כשיש שינויים שלא נשמרו
- חל על: הודעת מערכת, הקשר לסוכן, תקצירי מערכת ב-Overview

#### עריכה/מחיקת שאלות מערכת
- `PATCH /admin/system-questions/:id` — עריכת טקסט (רק שאלות שלא נענו)
- `DELETE /admin/system-questions/:id` — מחיקה עם confirm
- כפתורי ✏️/🗑️ במסך משתמש וביומן פניות

#### תיקוני פרומפט
- הוספת הקשר "אישרתי תמונה אבל לא קיבלתי התאמה" ל-context-system-info
- תיקון "שהצוות עוקב" → "שאנחנו עוקבים"

#### DB
- עמודות חדשות על `users`: `agent_context`, `admin_message_type`, `admin_message_responded_at`, `admin_message_response_seen`
- 4 שורות config: `system_summary_general`, `system_summary_male`, `system_summary_female`, `system_summary_female_ff`

### סנכרון staging ↔ production
- שני הענפים זהים

### TODO לסשן הבא
- להמשיך לעבור על פרומפט סגנון תכונה תכונה (17 תכונות נותרו)
- מעקב אחרי תוצאות הסקר
- בדיקה שה-closed-world rules עובדים היטב על משתמשים אמיתיים

---

## Previous Session: 2026-08-25 (Beta User Survey)

### ✅ עלה לפרודקשן

#### סקר משתמשי בטא — מערכת מלאה
- **דף סקר** (`/survey`) — 9 שאלות: single/multi select, שדות טקסט מותנים ואופציונליים
  - שמירה אוטומטית כל 2 שניות (debounced)
  - מסך "תודה" אחרי שליחה, חסימת מילוי כפול
  - שאלה 6 עם תת-שאלת פערים בהתאמה
  - הערה למעלה: "שום שאלה היא לא חובה — כל תשובה, גם חלקית, תעזור לנו"
- **מייל סקר** — תבנית HTML עם CTA לינק ל-`joinone.io/survey`, נשלח דרך Resend
  - נשלח ל-120 משתמשים (לא כולל Couple Testers ומי שביטל מיילים)
  - 21 משתמשים ביטלו מיילים (5 מהם מקבלים וואטסאפ)
- **באנר מסך הבית** — מוצג עד שהמשתמש עונה או דוחה (X)
  - חוזר בכל כניסה אם לא ענה ולא דחה
  - כפתור "המשיכו למלא את הסקר →" למי שהתחיל ולא סיים
- **טאב אדמין** (סקר) — סטטיסטיקות + 3 תצוגות:
  - תוצאות מרוכזות: גרפי אחוזים + תשובות חופשיות לכל שאלה
  - רשימת משתמשים: מי קיבל מייל, מי דחה באנר, סטטוס סקר
  - תשובות מלאות: לחיצה על משתמש מציגה תשובות מפורטות
  - כפתורי שליחה: טסט (chen.hagag) או לכולם

#### DB
- טבלת `survey_responses` — user_id (unique), responses (JSONB), completed, timestamps
- עמודות על `users` — `survey_email_sent_at`, `survey_banner_dismissed`
- `show_survey_banner` + `survey_partial` נוספו ל-`/new-chat/status` response

### סנכרון staging ↔ production
- שני הענפים זהים

### TODO לסשן הבא
- להמשיך לעבור על פרומפט סגנון תכונה תכונה (17 תכונות נותרו)
- מעקב אחרי תוצאות הסקר

---

## Previous Session: 2026-08-24 (Candidate Match Scoring Threshold + Sub-Statuses)

### ✅ עלה לפרודקשן

#### סף ציונים להתאמה פוטנציאלית
- התאמה עולה ל-`potential_match` רק אם:
  - `internal_score > 70` **וגם** `internal_profile_score > 70`
  - **או** ממוצע שניהם > 70
- אחרת נשאר `scored` (ללא התאמה) — גם אם ציון סופי גבוה
- שונה ב-`matchStage2.ts` (promoteToMatches) וב-requalify endpoint
- החליף את הסף הישן (final_score >= 50 מ-config)

#### כפתור "עדכון סיווג" (Requalify)
- כפתור כתום בשורת הכפתורים בטאב Candidates
- `POST /admin/requalify-matches` — מעדכן רטרואקטיבית:
  - התאמות `potential_match` שלא עומדות בסף → יורדות ל-`scored` (match נמחק)
  - התאמות `scored` שעומדות בסף → עולות ל-`potential_match` (match נוצר)
- תופס גם חוסר עקביות בנתונים (cm_status='scored' עם match קיים)

#### סטטוסי ניהול חדשים להתאמות
- **ממתין לתמונה** (`waiting_for_photo`) — צהוב כהה
- **ממתין לתשובה** (`waiting_for_response`) — כתום
- מופיעים בפילטרים, בדרופדאון סטטוס (בטבלה ובמודל פרטי התאמה), וביומן פניות
- עובדים עם מנגנון freeze/unfreeze — מוקפאים כש-match נכנס ל-active, חוזרים כשיורד
- עובדים עם suspect-inactive — מוקפאים כשמשתמש מסומן חשוד
- שליחה לדירוג מותרת גם מסטטוסים אלו → עובר ל-`waiting_first_rating`

#### חיווי בקשת תמונה
- כשהתאמה בסטטוס "ממתין לתמונה" — מתחת לדרופדאון מוצג לכל צד שחסר תמונה:
  - "נשלחה בקשה ✓" (ירוק) אם `photo_request_sent_at` קיים
  - "לא נשלחה בקשה" (כתום) אם לא
- אם לשניהם יש תמונה — "✅ לשניהם יש תמונה"
- מבוסס על `photo_request_sent_at` בלבד (לא על `admin_message_sent_at` שיכול להיות מהודעה לא קשורה)

### סנכרון staging ↔ production
- שני הענפים זהים

### TODO לסשן הבא
- להמשיך לעבור על פרומפט סגנון תכונה תכונה (17 תכונות נותרו)

---

## Previous Session: 2026-08-23 (Auto-Freeze + Suspected Inactive + Admin Improvements)

### ✅ עלה לפרודקשן

#### כפתור "ראיתי, תודה" למשתמשים
- כפתור dismiss מתחת להודעת מערכת בדף הבית
- שדה חדש `admin_message_dismissed BOOLEAN` — נשמר ב-DB, מתאפס כשאדמין שולח הודעה חדשה
- ביומן פניות: "ראיתי ✓" בסגול כשמשתמש סימן

#### סינון לפי משתמש בטאב Candidates
- שדה טקסט חופשי — חיפוש לפי שם (חלקי) או מספר ID בשני צדדי ה-pair
- כפתור "נקה" כשיש טקסט

#### פיצול סינון cancelled
- "ביטול משתמש" — `cancelled_by` מלא (user cancelled)
- "ביטול מערכת" — `cancelled_by` ריק (admin cancelled)

#### Auto-freeze/unfreeze של התאמות פוטנציאליות
- כשהתאמה נכנסת ל-`waiting_first_rating` / `in_match` → כל ה-`potential_match` של שני המשתמשים מוקפאות אוטומטית (`previous_status` נשמר)
- כשהתאמה נדחית (`rejected_by_users`, `rejected_acquaintance`) או מבוטלת → frozen חוזרות ל-`potential_match`
- **כל user מטופל בנפרד** — אם לצד אחד עוד התאמה פעילה, רק הצד השני משתחרר
- עובד גם בשינוי סטטוס ידני באדמין (dropdown)
- פונקציות: `freezeOtherMatches()`, `unfreezeMatches()`

#### סטטוס "חשוד כלא פעיל" (suspected inactive)
- שדה חדש `suspected_inactive BOOLEAN` על users
- `POST /admin/users/:id/suspect-inactive` — מסמן + מקפיא כל potential_match
- `POST /admin/users/:id/unsuspect-inactive` — מסיר + משחרר התאמות מוקפאות
- כפתור כתום "חשוד כלא פעיל" / ירוק "החזר לפעיל" ב-UserDetail
- באנר צהוב כשמשתמש מסומן
- **בטבלת pipeline**: משתמש מסומן שנכנס בחודש האחרון → שם אדום + 🔴 + רקע ורדרד

#### כפתור Unfreeze All
- בטאב Candidates ליד פילטרי סטטוס (מופיע רק כשיש frozen)
- `POST /admin/unfreeze-all-matches` — משחרר הכל לסטטוס הקודם

#### סקשן דירוגים מלא במסך משתמש באדמין
- "📋 כל הדירוגים" — מציג כל התאמה שבה דירג אחד הצדדים
- מציג דירוג המשתמש + "דירוג הצד השני" + סטטוס
- מראה "לא דירג/ה" כשהמשתמש עצמו לא דירג

#### כניסה אחרונה במסך משתמש
- תגית ירוקה ליד Joined — "כניסה אחרונה: DD/MM/YY HH:MM"
- מבוסס על `page_views` (MAX viewed_at)
- `last_visit` נוסף ל-query של `GET /admin/users`

### סנכרון staging ↔ production
- שני הענפים זהים

### TODO לסשן הבא
- להמשיך לעבור על פרומפט סגנון תכונה תכונה (17 תכונות נותרו)

---

## Previous Session: 2026-08-22 (Photo Request + Rating Photos Fix + Admin Messages)

### ✅ עלה לפרודקשן

#### תיקון תמונות בדירוג התאמה (קריטי)
- **הבעיה**: תמונות נחתכו מהראש (`object-fit: cover` + `aspect-ratio: 4/5`) — רואים גוף בלי ראש
- **התיקון**: `object-fit: contain` — תמונה מלאה בלי חיתוך, רקע סגלגל ממלא שאר
- **ניווט**: נקודות (dots) מתחת לתמונה במקום פסי overlay דקים שלא נראו

#### בקשת תמונה במסך התאמה — שדרוג
- כפתור אחד פוצל לשניים: **"הודעה במערכת"** (admin_message) + **"שלח מייל"** (Resend)
- תיקון מגדר: "לך ולה" / "לך ולו" לפי `looking_for_gender` (לא מגדר המשתמש)
- עמודה חדשה `photo_request_sent_at` — אם כבר נשלחה בקשה, מוצג תאריך במקום כפתורים
- תוקן גם בתבנית מייל "בקשת העלאת תמונה" במסך המשתמש

#### מעקב שליחת הודעות מערכת
- עמודה חדשה `admin_message_sent_at` — מתעדכנת אוטומטית כששומרים הודעה
- הודעת מערכת במסך משתמש: "נשלחה: DD/MM/YY HH:MM" + "כניסה אחרונה" עם שעה + ✓ ירוק אם ראו
- שאלות מערכת: תאריכים מציגים שעות (HH:MM)

#### סקשן "הודעות מערכת למשתמשים" ביומן פניות
- טבלה חדשה: שם, הודעה (חתוכה 80 תווים), תאריך שליחה, נצפה (ירוק/כתום/אפור), כפתור "הסר"
- "הסר" מנקה את ההודעה מהמשתמש ומהרשימה
- Backfill: 29 הודעות ישנות קיבלו `admin_message_sent_at` מ-`updated_at`

### חקירות
- אור #278 תמונה עם "הופק באמצעות AI" — watermark של סמסונג S24 Ultra, לא מהמערכת
- ענבל #283 שגיאות 502 — Railway restart, לא בעיית קוד
- גילי #282 שגיאת 403 על system-question/answer — JWT פג תוקף, חד-פעמי

### סנכרון staging ↔ production
- שני הענפים זהים

### TODO לסשן הבא
- כפתור "ראיתי, תודה" למשתמשים — אפשרות לסמן הודעת מערכת כנקראה ולהעלים אותה
- להמשיך לעבור על פרומפט סגנון תכונה תכונה (17 תכונות נותרו)

---

## Previous Session: 2026-08-17 (Outreach Log + Critical Bug Fix + Rate Limit)

### ✅ עלה לפרודקשן

#### Rate Limit Fix
- `generalLimiter`: 300 → **1000** בקשות ל-15 דקות
- הבעיה: אדמין שגולש בין משתמשים חורג מהמגבלה → **כל** הבקשות נחסמות כולל טעינת תמונות של משתמשים אחרים
- הסימפטום: "Too many requests" + תמונות נעלמות (נראה כמו באג נפרד אבל אותה בעיה)

#### 🚨 תיקון באג קריטי — התאמות קודמות מזויפות
- **הבעיה**: מסך "התאמות קודמות" הציג **כל** match עם status `cancelled` — כולל התאמות שהאדמין ביטל מ-`potential_match` ומעולם לא נשלחו למשתמש
- **ההשפעה**: 5 משתמשים ראו התאמות שלא ידעו עליהן, 3 מהם השאירו פידבק על התאמות מזויפות
  - טל #168 (17 ביקורים!) — "צעיר מידי", "מבוגר מידי ולא לטעמי"
  - רונה דייויס #213 — "לא היייתי מודע עליה"
  - הדר #244 — ראתה 5 התאמות מזויפות
  - שני שוורץ #249 — ראתה 4 התאמות מזויפות
  - Nadav #23 — ראה 1 התאמה מזויפת
- **התיקון**: `match-history` + `has_past_matches` מסננים עכשיו `AND match_card_sent_at IS NOT NULL`
- **הודעות מערכת**: נשלחו ל-5 המשתמשים שנפגעו עם הסבר על הבאג

#### טאב "יומן פניות" חדש באדמין
- 3 סקשנים:
  - **דירוגי התאמות** — כל ההתאמות שנשלחו/דורגו (היסטורי מלא), עם דירוגי שני הצדדים, סטטוס צבעוני, פילטר הכל/ממתינים
  - **שאלות מערכת** — כל השאלות שנשלחו למשתמשים עם תשובות
  - **ביטולי התאמות** — מי ביטל, האם היתה התאמה אמיתית, פידבק מכל צד
- **עמודת "נצפה"** בדירוגים ובשאלות — בודק אם המשתמש נכנס למערכת מאז ששלחת

#### אינדיקטור "נצפה" במסך משתמש
- שאלות מערכת: "נכנס/ה ✓" / "לא נכנס/ה" ליד כל שאלה
- הודעת מערכת פעילה: תאריך כניסה אחרונה

#### כפתור "ראיתי" לדירוגי התאמות
- **מסך ניהול משתמשים (Pipeline)**: כפתור "ראיתי" → מסתיר דירוג מהרשימה
- **מסך משתמש (User Detail)**: אותו דבר — דירוגים שסומנו לא מוצגים
- **יומן פניות**: מציג הכל תמיד (היסטורי מלא, לא מושפע מ"ראיתי")
- Backend: `match-ratings/pending` מסנן `rating_admin_seen = FALSE`

### סנכרון staging ↔ production
- שני הענפים זהים

---

## Previous Session: 2026-07-28 (Auto Pool Flow + Admin Cleanup + Bug Fixes)

### ✅ עלה לפרודקשן

#### שינוי תהליך כניסה אוטומטית למאגר
- Pipeline **לא שולח מייל** אוטומטית — מסמן `pool_email_pending = TRUE`
- Pipeline **לא מסמן** `analysis_completed = TRUE` — ממתין לבדיקת admin
- תובנות עדיין נוצרות אוטומטית, משתמש נכנס למאגר אוטומטית
- עמודה חדשה `pool_email_pending BOOLEAN DEFAULT FALSE` על `users`
- Action חדש `clear_pool_pending` ב-pipeline-action

#### סקשן אדמין חדש — "נכנסו אוטומטית למאגר"
- Stage חדש `auto_pool` בין "מוכנים למאגר" ל"במאגר"
- צבע סגול, פתוח כברירת מחדל (לא collapsed)
- כפתור "שלח מייל כניסה למאגר" עם נוסח מוכן
- כפתור "סיימתי טיפול" — מוריד pending ומעביר ל"במאגר" הרגיל

#### תיקון באג — מחיקת נתונים (reset-data)
- **נתיב שגוי**: Backend רשם `/api/users/:id/reset-data` עם prefix כפול
- **הרשאה שגויה**: `requireAdmin` במקום `requireUserAuth` — משתמש רגיל נחסם
- **חוסר רענון**: אחרי מחיקה מוצלחת הפרונטנד לא עשה reload — תוקן עם `window.location.reload()`

#### הסרת טאבים מיותרים מאדמין
- הוסרו: User Profiles, Enum Options, Config
- מחיקת dead code: ~215 שורות (3 קומפוננטות)

### משתמשי טסט חדשים בסטייג'ינג
- #178 טסט-א, #179 טסט-ב, #180 טסט-ג, #181 טסט-ד, #182 טסט-ה, #183 טסט-ו (testa1-6@test.com)

### סנכרון staging ↔ production
- שני הענפים זהים

### סשן ראשון מתאילנד
- כל השירותים נגישים: joinone.io, Railway staging, DB, GitHub
- Latency גבוה יותר (2-5 שניות) — משפיע רק על חוויית פיתוח, לא על משתמשים

### TODO לסשן הבא
- להמשיך לעבור על פרומפט סגנון תכונה תכונה (17 תכונות נותרו)
- לבדוק שה"ראיתי" לדירוגים עובד בפרוד

---

## Previous Session: 2026-07-27 (Style Prompt + Admin Match Management + Rescore)

### ✅ עלה לפרודקשן

#### כפתור "עדכון ציונים" (Rescore)
- פונקציה `rescoreExistingCandidates()` — מחשב מחדש ציונים לכל ה-candidate_matches
- מעדכן רק שדות ציונים (internal, external, final, כל הקטגוריות, profile_score)
- **לא נוגע** בסטטוס, הערות, או שום שדה אחר
- כפתור אדום "עדכון ציונים" באדמין

#### שיפור פרומפט סגנון
- **geekiness**: מדעי המוח/תכנות/אקדמיה ≠ גיקי. ציון 60+ רק עם אזכור מפורש של גיימינג/SF/פנטזיה/אנימה. בלי זה — מקסימום 35
- **mainstreamness**: סיגנלים נגד הזרם שוקלים יותר. תחביבים גנריים (ים, טיולים) לא מעידים על מיינסטרימיות. דוגמאות מפורשות: פסיכדליים, טקסים רוחניים, נוודות, פיקיות קיצונית
- הורץ ניתוח סגנון מחדש על כל 74 משתמשי המאגר בפרודקשן

#### משקלי Profile Score
- style: ×1 → **×2**
- attitudes: ×1 → **×1.5**
- schwartz: ×1 → **×1.5**
- סה"כ סגנון+עמדות+ערכים: 16% → 24% מהציון

#### מסך התאמה מפורט (Match Detail Modal)
- כפתור "צפה" בטבלת התאמות פותח מודל עם:
  - שני כרטיסי משתמש: תמונה, שם, גיל, עיר, מגדר, מחפש/ת, גובה, מעשן, ילדים, דת
  - פילטרי חיפוש: טווח גיל, טווח גובה, מיקום
  - פרופילים מחושבים: קוגניטיבי, רגשי-חברתי, רגשנות, תקשורת (weighted avg כמו UserDetail)
  - Big Five (כל 5, צבעוני), ערכים (top+bottom), MBTI טיפוס, אניאגרם טיפוס+כנף
  - סגנון בולט (כתום גבוה, אפור נמוך), עמדות
  - ציוני התאמה: פנימי, פרופיל פנימי, סופי, פרופיל + כל הקטגוריות
  - דירוגי משתמשים, שינוי סטטוס, כפתורי actions
  - הערות על ההתאמה

#### תקציר אדמין למשתמש
- textarea בראש דף משתמש (שדה `admin_notes` על users — כבר היה קיים ב-DB)
- רקע צהוב כשיש תוכן, כפתור שמור/ביטול

#### תמונות + תקציר בטבלת התאמות
- תמונה עגולה קטנה + admin_notes ליד כל משתמש בטבלת candidate matches
- Backend: subqueries לתמונה ראשונה + admin_notes

#### תמונה ראשית
- עמודת `is_primary` על `user_photos`
- כפתור "קבע ראשית" בגלריית תמונות באדמין (מסגרת סגולה + badge "ראשית")
- כל ה-queries מעדיפים `is_primary DESC` לפני `created_at ASC`
- Endpoint: `POST /admin/users/:id/photos/:photoId/set-primary`

#### "ראיתי" לדירוגי התאמות
- עמודת `rating_admin_seen` על `matches`
- כפתור "ראיתי" בדף משתמש ליד כל דירוג (סקשן "📊 דירוגי התאמות")

#### 📷 בקשת תמונה במסך התאמה
- כפתור "שלח הודעת תמונה" במודל ההתאמה — מופיע רק כשחסרה תמונה
- שולח `admin_message` מותאם מגדר + מצב הצד השני (יש/אין תמונה)

#### תבניות מייל חדשות
- "בקשת העלאת תמונה" — נוסח מותאם מגדר
- "כיוון להתאמה — דירוג" — לשלוח למשתמשים שצריכים לדרג

#### UI
- הסרת גלילה פנימית + sticky header מטבלת candidate matches

### סנכרון staging ↔ production
- staging היה מפגר 44 קומיטים אחרי main — סונכרן
- שני הענפים זהים עכשיו

### משתמשי טסט חדשים בסטייג'ינג
- #165 רון טסט, #166 טל טסט, #167 שני טסט, #168 נוי טסט, #169 רוני טסט, #170 דנה טסט, #171 אור טסט, #172 סתיו טסט

### TODO לסשן הבא
- להמשיך לעבור על פרומפט סגנון תכונה תכונה
- להזין look traits לדנה (#263) ורותם (#256) — אבדו בשחזור DB
- לבדוק שה"ראיתי" לדירוגים עובד בפרוד

---

## Previous Session: 2026-07-26 (Safety Hardening — Reset + Cascade)

### ✅ עלה לפרודקשן

#### הסרת כפתור Reset All
- הוסר endpoint `/admin/reset-matches` מה-backend
- הוסרו פונקציית `resetMatches` וכפתור "Reset All" מהאדמין
- מונע מחיקה בטעות של כל ה-matches במערכת
- **קומיט**: `7b8b850`

#### ON DELETE CASCADE → RESTRICT
- `direct_messages.match_id` ו-`typing_status.match_id` שונו מ-CASCADE ל-RESTRICT
- Migration אוטומטית מזהה FK קיים עם CASCADE ומחליפה ל-RESTRICT
- מונע מחיקת הודעות DM כתוצאה ממחיקת match

#### סנכרון staging ↔ production
- staging היה מפגר 2 קומיטים אחרי main — סונכרן
- שני הענפים זהים עכשיו

### TODO לסשן הבא
- להזין מחדש look traits לדנה (#263) ורותם (#256)

---

## Previous Session: 2026-07-25 (Match Card + Incident Recovery + Look Traits)

### ✅ עלה לפרודקשן

#### כרטיס התאמה — נדב (#23) ודנית (#207)
- כתיבת כרטיס התאמה מלא (5 נקודות חיבור) על סמך שיחות, traits וציונים
- גרסה ראשונה תוקנה ע"י חן — כללים חדשים לכרטיסים (נוספו ל-CLAUDE.md):
  - שמות ולא הוא/היא
  - הצגה אישית של כל אחד בהתחלה
  - לא לחשוף פרטים ממערכות יחסים קודמות
- הגרסה המתוקנת נשמרה בקובץ `Docs/הנחיות לקלוד.txt` כרפרנס

#### Fix — כפתור "לצפייה בכרטיס ההתאמה" במסך הבית
- הכפתור בבאנר החגיגי ניווט ל-`match_hub` במקום `match_card`
- תוקן: `setScreen("match_card")` + טקסט כפתור עודכן
- **קומיט**: `87c02b6`

#### Fix — תמונה בכרטיס התאמה
- כרטיס ההתאמה הציג את התמונה הראשונה — שונה לתמונה השנייה (עם fallback לראשונה)
- Backend: `LIMIT 2` + בחירת `photos[1]` אם קיימת
- **קומיט**: `b319c52`

#### Look traits — ניתוח חיצוני ידני
- דנה (#263): 11 look traits (appeal 50, fitness 30, femininity 25, warmth 70, glamour 45, naturalness 65, style_polish 60, skin_tone 35, hair light_brown, eyes green, hair straight)
- רותם (#256): 11 look traits (appeal 48, fitness 30, femininity 25, warmth 72, glamour 50, naturalness 60, style_polish 60, skin_tone 30, hair light_brown, eyes green, hair straight)
- **אבדו בשחזור DB — צריך להזין מחדש**

### 🚨 תקרית — Reset All מחק matches + DMs

#### מה קרה
- הופעל `POST /admin/reset-matches` בטעות — מחק את כל טבלאות `matches` ו-`candidate_matches`
- `direct_messages` נמחקו אוטומטית בגלל **`ON DELETE CASCADE`** על `match_id` FK
- 96 matches, 268 candidate_matches, 15+ direct messages — הכל נמחק

#### שחזור
- Railway DB backup מלפני ~4 שעות — restore מלא
- שוחזרו: matches, candidate_matches, direct_messages, ההערות על התאמות
- **2 הודעות אבדו** — הודעות שדנית שלחה בין זמן הגיבוי לריסט. חן שלחה לה הודעה מהמערכת על התקלה.
- Sequences נבדקו — תקינים, אין סיכון ל-conflicts

#### שורש הבעיה
- `direct_messages.match_id` מוגדר `ON DELETE CASCADE` — מחיקת match מוחקת את כל ההודעות
- `typing_status.match_id` — אותו דבר (פחות חמור)

### TODO לסשן הבא
- **דחוף**: לשנות `ON DELETE CASCADE` ל-`ON DELETE RESTRICT` על `direct_messages.match_id`
- **דחוף**: להוסיף confirmation/guard על `/admin/reset-matches` (או להסיר לגמרי)
- להזין מחדש look traits לדנה (#263) ורותם (#256)
- להמשיך עבודה מהסשן הקודם: thresholds fix לפרוד, שינויי סגנון לפרוד

---

## Previous Session: 2026-07-24 (Style/Attitudes Split + Match Flow Fixes + Auto-Analysis Fix)

### ✅ עלה לפרודקשן

#### Admin — שינוי סטטוס התאמה ידנית
- Dropdown בעמודת Status בטבלת candidate matches (במקום טקסט סטטי)
- Backend: `PATCH /admin/matches/:id/status` עם validation

#### Fix — pending-rating endpoint
- `/matches/pending-rating` תמיד דרס user_id עם JWT → נכשל כשאדמין צופה במשתמש אחר
- עכשיו query param `user_id` מקבל עדיפות על JWT

#### Fix — rating endpoint פשוט יותר
- הוסר לוגיקת pickiness ordering לחלוטין — מי שלא דירג עדיין יכול לדרג, נקודה
- הודעת שגיאה ידידותית בעברית (לא חושפת backend errors למשתמשים)

#### Fix — taste test closing
- "תודה", "סיימנו", "זהו", "יאללה", "בסדר" נוספו לרשימת מילות סגירה
- בלעדיהן: taste test לא "נסגר" → auto-analysis run 2 לא רץ → אין תובנות

#### Match flow — potential_match
- סטטוס התחלתי של התאמות חדשות: `potential_match` (במקום `waiting_first_rating`)
- `send-for-rating` מעביר `potential_match` → `waiting_first_rating`
- צבע צהוב ב-admin, dropdown כולל את הסטטוס החדש

#### הודעת disclaimer אחרי דירוג חיובי
- טקסט שמסביר שאישור לא מבטיח שההתאמה תצא לפועל
- מוצג רק אחרי bullseye/possible

#### כפתור "לא מרגיש לי מתאים"
- צבע טקסט שונה מאפור (#6b7280) לכהה (#1a1a2e) כדי שלא ייראה disabled

#### .gitignore
- הוספת: uploads/, user-photos/, conversations/, Picture Examples/, tmp_*, .claude/
- הסרת קבצים פרטיים שנכנסו בטעות מה-git tracking

#### קבצים שעלו לrepo
- Docs/ (הנחיות לקלוד, הנחיות לרון, הפקת תובנות, תשובות capacitor)
- reports/ (chat review, endpoint audit, security audit)
- cut/ (לוגואים, אייקונים, פוסטים, screenshots)

### ⏳ עלה לסטייג'ינג בלבד — ממתין לבדיקה (ניתוח סגנון)

#### פיצול סגנון/עמדות — שינוי משמעותי, טרם נבדק
- **סגנון (style)**: 19 תכונות — 12 ישנות + gender_conformity + 6 חדשות:
  - `metropolitan_orientation` — אוריינטציה אורבנית-מטרופולינית
  - `achievement_status_orientation` — אוריינטציה להצלחה וסטטוס
  - `cultural_currency` — רגישות לעדכניות ולמגניבות תרבותית
  - `style_polish` — ליטוש והקפדה סגנונית
  - `high_culture_orientation` — אוריינטציה לתרבות גבוהה
  - `rural_communal_style` — סגנון כפרי-קהילתי
- **עמדות (attitudes)**: 6 תכונות בקבוצה נפרדת — right_wing, left_wing, social_activism, religiosity, secularity, value_rigidity
- פרומפט נפרד: `attitudes-system.txt`
- trait_group חדש `Attitudes` ב-DB (migration אוטומטית)
- `score_attitudes` — עמודה חדשה ב-candidate_matches
- שני הקטגוריות במשקל ×1 ב-profile score (סה"כ ×2 במקום ×1 לפני)
- Admin: כרטיסי "סגנון בולט" (כתום) + "עמדות בולטות" (אדום) בפרופיל משתמש
- Admin: כפתורי reanalyze נפרדים — "סגנון" + "עמדות"
- Admin: עמודה "עמדות" בטבלת candidate matches
- **Seed הורץ** בסטייג'ינג ובפרוד (6 תכונות חדשות + trait_group migration)

#### פרומפט סגנון — שיפורים
- הסרת אזכורי עמדות (ימניות, דתיות) מהפתיח, הקשר ישראלי, חוקי ברזל
- `geekiness`: הבהרה שמתכנת ≠ גיקי, רק תרבות גיקית (גיימינג, SF, פנטזיה)
- `broad_appeal`: הרחבה — גם תחומי עניין נישתיים מורידים ציון
- `hipsterishness`: הבחנה מ-mainstreamness נמוך — בחירה אקטיבית באלטרנטיבי
- הנחיות כלליות: ניתוח מכלול השיחה, לא להסיק מדמוגרפיה, הבחנות בין תכונות

#### Admin candidate matches — שיפורי UI
- טבלה עם גלילה (maxHeight 75vh) + sticky header
- סינון לפי סטטוס התאמה (potential_match, waiting_first_rating, וכו')

#### Admin user detail — דירוגי התאמות
- סקשן "📊 דירוגי התאמות" — מראה ממתינים + תשובות שהתקבלו

### ⏳ עלה לסטייג'ינג בלבד — ממתין כי יש פעילות במערכת

#### Auto-analysis thresholds
- `maybeAutoAnalyzeAfterAll` משתמשת עכשיו באותם thresholds כמו pipeline dashboard:
  - cognitive: closing_stage ≥ 3 **או** message count ≥ 7
  - taste: closing_stage ≥ 3 **או** message count ≥ 10
- לפני: הסתמכה רק על closingStage = 3 (שנכשל אם מילת סגירה לא זוהתה)

### TODO לסשן הבא
- להעלות thresholds fix לפרוד (אחרי שהפעילות נרגעת)
- להעלות את כל שינויי הסגנון לפרוד (אחרי בדיקה בסטייג'ינג)
- לבנות סוכן יומי שמזהה משתמשים שנפלו בין הכיסאות (run_count=1 + channels done)
- לנתח מחדש משתמשים עם הפרומפט החדש ולבדוק תוצאות
- להמשיך עבודה על ניתוח סגנון — לחזור למסמך "הנחיות לקלוד" סעיף 4 (sanity check)

---

## Previous Session: 2026-07-23 (Insights Prompt Rewrite + Small Fixes)

- **Insights prompt rewrite**: specificity test, internal tensions, facts-as-anchors (not banned), don't inflate depth, sensitive info handling, structured 9-section output, temperature 0.75→0.55
- **Admin "הפק תובנות" button**: green button in user toolbar, always force=true, works for any user regardless of pipeline stage
- **Fix**: PersonalInsightsEditor now syncs when props change (was showing stale data after generation)
- **Fix**: Client-side 10MB photo size check with Hebrew error message
- **Cleanup**: Deleted 34 one-time save_*.js / fix_*.js scripts from backend/
- Deployed to production

---

## Previous Session: 2026-07-22 (Admin Improvements + Photo Verification + Pool Filters + Bulk Email)

### Bulk Update Email
- Sent to 20 users waiting 12+ days in matching pool (excluded couples, email-opt-out, Nadav #23, נטלי #16)
- Subject: "עדכון קטן מ-One 💙"
- Content: beta update, patience message, feedback request with WhatsApp + support email links
- All logged to email_log table
- Script: `backend/send_update_email.js` (one-time use)

### Admin — Photo Analysis Button
- "ניתוח חיצוני" button (orange) in admin user toolbar
- Runs `analyzeUserPhotos` synchronously (was async job queue — showed 0 traits)
- Returns actual result: traits_saved, photos_analyzed, skipped_reason

### Admin — Candidate Match Notes
- New `admin_notes` column on `candidate_matches` table
- Editable inline textarea with save/cancel in admin candidate matches table
- Endpoint: `PATCH /admin/candidate-matches/:id/notes`

### Admin — New Email Templates
- "הודעה חדשה במערכת" — notification that a message is waiting
- "התאמה מחכה!" — celebratory match notification (🎉) with gender-aware text (מישהי/מישהו based on looking_for_gender)
- All system emails (not OTP) now include footer: "לא ניתן להשיב למייל זה. מוזמנים לפנות אלינו בוואטסאפ או במייל התמיכה"
- Email body alignment fixed: `margin:0 auto; text-align:right`

### Admin — Send System Question from User Screen
- Input field + "שלח שאלה" button directly in the system questions section of each user
- Calls existing `POST /admin/users/:id/system-question` endpoint

### Admin — Photo Analysis Button
- "ניתוח חיצוני" button (orange) in admin user toolbar
- Triggers `POST /admin/users/:id/run-photo-analysis` with result feedback

### Profile — Empty Defaults with Placeholders
- Removed pre-filled defaults (רווק/ה, אין ילדים, לא מעשן/ת)
- All sensitive fields (marital status, children, religion, smoking) start empty with placeholder text
- Existing users keep their current values

### Match Without Photo Approval
- "שלח ללא תמונות" button (orange) in candidate matches when both users have 0 photos
- `/prepare` endpoint now accepts `waiting_first_rating` / `waiting_second_rating` status (skips rating step)

### Fake Profile Detection in Photo Analysis
- GPT-4o Vision prompt extended with 5 verification fields: `is_real_photo`, `is_adult`, `apparent_gender`, `is_ai_generated`, `verification_notes`
- Results saved to `users.photo_flags` (JSONB column)
- Admin alert box (🚨) with Hebrew descriptions on user detail page
- 🚨 indicator next to flagged user names in users list
- Flags auto-clear on clean re-analysis
- Detects: not a real person, minor (<18), AI-generated, gender mismatch

### Pool Filters in Admin
- **Users tab**: new "מאגר התאמות" filter — הכל / סטרייט / נשים→נשים / גברים→גברים
- **Candidate matches tab**: same pool filter with result counts per category
- Backend: candidate-matches query now returns `user1_gender`, `user1_looking_for`, `user2_gender`, `user2_looking_for`
- Display-only separation (no algorithm changes)

### Deployed to production: all changes

---

## Previous Session: 2026-07-22 (Match Screen Overhaul)

### Match Hub Screen (replaces direct match card navigation)
- New `match_hub` screen — central hub with partner photo/name/age/city header + action cards:
  - **שיחה** — chat button with unread badge
  - **כרטיס התאמה** — view match card
  - **פרופיל** — partner profile with swipeable photo gallery (4/5 aspect, indicator bar, nav arrows, tap zones, photo counter)
  - **ביטול התאמה וחזרה למאגר** — subtle cancel button at bottom
- Sidebar "ההתאמה שלי" now navigates to hub (not directly to card)
- Home screen banners also navigate to hub
- MatchChat back button goes to hub

### Match Cancellation Flow (User-Initiated)
- Cancel screen with yellow warning box ("ישפיע על שני הצדדים")
- Feedback textarea (optional) + double confirmation dialog
- On cancel: both users → `waiting_match`, feedback saved to `conversation_messages` with `guide='match_feedback'`
- Schema: `cancelled_by`, `cancellation_feedback_user1`, `cancellation_feedback_user2` columns on matches
- Endpoint: `POST /users/:id/cancel-match` (reuses admin cancel logic for unfreezing)

### Past Matches ("התאמות קודמות")
- Sidebar item shown when user has cancelled matches and no active match
- List screen: partner photo + name + status "בוטלה" + who cancelled
- Detail screen with two variants:
  - **Canceller**: editable feedback textarea
  - **Cancelled-by**: encouraging message ("הצד השני בחר שלא להמשיך... אנחנו ממשיכים לחפש... עד שנמצא את ה-One שלך") + feedback textarea
- Feedback editable at any time via `POST /users/:id/match-feedback`
- Feedback saved to both matches table and conversation_messages (for AI analysis)

### Partner Profile View
- Swipeable photo gallery matching PotentialMatchScreen style
- Name + age above photo, city below name
- Visible circular arrow buttons + tap zones + indicator bar + photo counter
- Header title shows "פרופיל" (not "התאמה קודמת")

### Chat AI Match Awareness
- chatManager injects match status as internal note (not visible to user):
  - `in_match` → "user has active match"
  - `waiting_match` + recent cancel → empathetic context about cancellation
  - `waiting_match` → "in pool, waiting"
- 7 new regex patterns in SYSTEM_PATTERNS for match status questions
- Minimal addition to `context-system-info.txt` (3 lines about match status sensitivity)

### MatchChat Cancellation Detection
- Polling detects when match is cancelled by other side (match_id returns null)
- Shows inline notice: "ההתאמה בוטלה" + "חזרת למאגר" + back button

### Backend Endpoints Added/Modified
- `POST /users/:id/cancel-match` — user-initiated cancellation
- `GET /users/:id/match-history` — past cancelled matches
- `GET /users/:id/match-partner-profile` — partner's public info (name, age, city, photos)
- `POST /users/:id/match-feedback` — save/update feedback on cancelled match
- `GET /users/:id/active-match-card` — now includes `partner_city`
- `GET /new-chat/status/:id` — now includes `has_past_matches`

### Deployed to production: all changes

---

## Previous Session: 2026-07-22 (Prompt Refinements + QA Chat Fixes)

### Big Five Naming
- Renamed "רגישות רגשית" → "עוצמת תגובה רגשית" across 5 files (safeOutputLayer, Insights.tsx, chatManager, context-profile, bigfive-schwartz prompt)
- Clarified: measures emotional reactivity/volatility, NOT sensitivity or empathy
- AI instructed to gently correct when users say "אני רגיש/ה"

### Profile Prompt — "What did you learn about me"
- Changed: start from deep summary (personal_insights_full), not MBTI. MBTI is secondary tool
- Added Big Five theory context ("תיאוריית חמשת הגורמים") and Schwartz theory context for when users ask "how do you know this"

### System Info Prompt — Matching Explanation
- Restructured from model-based listing (Big Five, Schwartz, MBTI) to dimension-based:
  1. Cognitive profile 2. Cultural style 3. Emotional style 4. Schwartz values 5. Big Five 6. User preferences
- MBTI removed as standalone item
- Added note about additional dimensions (attachment, regulation mechanisms, etc.)

### QA Chat Fixes (chatManager.ts)
- **Topic stickiness fix**: topic detection now checks current message first, falls back to round history only during active calibration. Previously unrelated questions got stuck in topic-specific phase instructions
- **Removed forced closure**: no more MAX_GENERAL_MSGS limit. Closure only after calibration completion or explicit user decline
- **Removed "שיחה קצרה וממוקדת"**: was causing AI to try closing conversation and adding "אם יש לך עוד שאלות" on every response

### Ex/Acquaintance Handling
- Keyword detection (אקס, קרוב משפחה, מכיר אותו, etc.) in both qa_system AND qa_about_me channels
- Checks last 6 messages for follow-up context (not just current message)
- First mention: explain photo verification + option to share names for exclusion
- Follow-up details: accept warmly, explain system will try to identify but **can't guarantee 100%**

### Deployed to production: all prompt changes

---

## Previous Session: 2026-07-21–22 (Automated User Pipeline)

### Automated Completion Pipeline (Phase A) — deployed to staging
- **Pipeline orchestrator**: When user finishes all chat channels → auto-analysis run #2 → creates DB-backed job → generates insights → marks analysis_completed → enters matching pool (atomic) → sends welcome email
- **Job system**: `pipeline_jobs` table with status/attempts/last_error/step_reached. Polls every 2 min. Retry with backoff (3 attempts, 5/10/15 min). Survives server restart.
- **Insights extraction**: Moved 160-line insights generation from index.ts admin endpoint into `pipeline/generateInsights.ts`. Idempotency: skips if final insights exist, regenerates if `insights_pre_completion = true`
- **Welcome email**: Uses exact same template as admin panel's `buildPoolEmail()` — subject "הניתוח שלך ב-One הושלם", includes כרטיס התאמה CTA
- **Schema**: New `pipeline_jobs` table, `email_type` column on `email_log` with unique index for dedup

### Photo Analysis Pipeline (Phase B) — deployed to staging
- **GPT-4o Vision**: Analyzes up to 4 user photos, extracts 11 look traits (8 numeric 0-100, 3 categorical)
- **Traits**: appeal, fitness_aesthetic, femininity_masculinity, warmth_visual, glamour, naturalness, style_polish, skin_tone_range, hair_color, eye_color, hair_type
- **Guards**: Only with `photo_ai_consent = true`. SQL-level `WHERE source != 'manual'` prevents overwriting manual traits
- **Triggers**: Photo upload creates job (if analysis done + consent), daily reconciliation catches missed photos
- **Job metadata**: Stores which photos analyzed, timestamp, model version, raw AI output

### Admin Endpoints Added
- `POST /admin/users/:id/run-pipeline` — manual completion pipeline trigger
- `POST /admin/users/:id/run-photo-analysis` — manual photo analysis trigger
- `GET /admin/pipeline-jobs?user_id=X&status=Y` — view all jobs with status
- `POST /admin/users/:id/generate-insights?force=true` — force regenerate insights

### Bug Fix
- `PATCH /users/:id` was missing `test_user_type` in destructuring — new users from ProfileSetup had null test_user_type. Fixed.

### Files Created
- `backend/src/pipeline/generateInsights.ts`
- `backend/src/pipeline/completionPipeline.ts`
- `backend/src/pipeline/jobRunner.ts`
- `backend/src/pipeline/welcomeEmail.ts`
- `backend/src/pipeline/photoAnalysis.ts`

### Testing Status
- Initial staging tests by Chen: completion pipeline + photo analysis both working
- Still needs: more edge case testing, test with real user completing all channels end-to-end

---

## Previous Session: 2026-07-21 (OTP Stabilization + UX Improvements + Error Monitoring)

### OTP Investigation & Fix Verification
- Confirmed OTP UUID fix working: הגר (#18), רוני (#208), טל (#168) all successfully logged in
- Root cause confirmed: `supabase_uid` column is UUID type, `"otp-{id}"` was invalid → fixed with `crypto.randomUUID()`
- Investigated user #250 (אולי) photo upload 500 — new Google user, unrelated to OTP bug
- Added multer error handler: catches upload failures, logs to error_logs, returns 400 instead of silent 500

### Error Monitoring Improvements
- Error logs now show **user name** alongside ID (backend JOIN with users table)
- Fallback: extracts user ID from route path for older logs without user_id
- Frontend error reports now include `user_id` from localStorage
- **Severity classification** added to admin error logs:
  - 🔴 Red = critical (500 backend, OTP failure, 8+ repeated 401s for same user)
  - 🟡 Yellow = warning (403, 429, frontend 500)
  - No color = noise (one-time 401, Script error, OTP diag success)
- Filter dropdown: all / important only / critical only
- Badge counts for critical + warning at top

### Auth Screen Updates
- Removed yellow "תקלה זמנית" warning boxes
- Replaced with subtle gray text: "חווים בעיות בחיבור? נסו דרך גוגל / דווחו לנו במייל / בווטסאפ"
- Google login remains primary on all browsers (including in-app)

### Home Screen Footer
- Replaced old feedback link with compact icon row: 💬 feedback + WhatsApp logo + ✉️ email
- Icons only (no labels), styled in One purple (#8b7ba8) + WhatsApp green
- Text: "מוזמנים לשתף אותנו בתקלות, שאלות או כל דבר אחר:"

### ErrorBoundary
- Added WhatsApp link alongside email support link on crash screen

### Landing Page
- Added support contact links (email + WhatsApp) below "צוות One"

### OTP Fix Email
- Sent email to 21 affected OTP users about the fix
- Template: centered One logo, "עדכון ממערכת One" header, WhatsApp + email contact links

### 401 Error Analysis
- Confirmed most 401s are noise: old token → session-expired → re-login → works
- User #130 (Gal Ella), #150 (חן), #17 (אנה) — all normal token refresh patterns
- `/admin/auth-alerts` endpoint available for detecting repeated 401 patterns

### Photo Upload Investigation
- User #250 (אולי) — new Google user, got 500 on photo upload (unrelated to OTP)
- Root cause unknown — multer error wasn't logged
- Fix: wrapped multer in error handler, now logs upload failures to error_logs + returns 400

### Error Logs: "Clear Noise" Button
- Backend: `DELETE /admin/error-logs?noise_only=true` removes 401s, Script errors, OTP diag success
- Frontend: "נקה קלות" button keeps critical + warning, clears noise
- Renamed old button to "נקה הכל"

### ErrorBoundary Verification
- 0 React crash errors in logs — no user has hit the crash screen
- If triggered: logged as "React crash: ..." with 🔴 severity

### OTP Fix Email Sent
- 21 affected users notified via email about the fix
- Template: One-branded, centered logo, "עדכון ממערכת One" header, WhatsApp + email contact

### Open Security Items (not urgent, for future staging work)
1. Revert Google-first login in in-app browsers when OTP stable
2. Remove otp-diag logging
3. Filter fields in /register, POST /users, PATCH /users/:id responses
4. Signed URLs for /uploads (currently origin/referer check)
5. XSS review (dangerouslySetInnerHTML, messages, filenames)
6. Per-user rate limit on messaging endpoints
7. Separate APP_JWT_SECRET for OTP tokens
8. Shorten OTP token expiry (currently 7 days, no refresh)
9. Review /auth/exchange-code — no rate limit

---

## Previous Session: 2026-07-20 (Security Hardening + OTP UUID Fix)

### Security Session (Claude session 1)

#### Security Audit
- Full 11-area security audit → report at `reports/security-audit-2026-07-19.md`
- Endpoint audit table → `reports/endpoint-audit-table.md`

#### Security Fixes Applied (merged to production):
1. CORS restricted to allowlist (joinone.io, staging, localhost, Capacitor)
2. Helmet.js with CSP headers
3. `/login` returns safe fields only (not SELECT *)
4. `/analyze` + `/analyze-profile` IDOR fixed (JWT owner verification)
5. `/system-question/answer` ownership check
6. `GET /users/:id` explicit safe fields (no admin_notes, devices_seen)
7. `/auth/sync` + `/auth/verify-otp` safe fields (not SELECT *)
8. Photo files deleted from disk on account deletion (user + admin)
9. Auth rate limiting: 30/10min/IP + OTP send 5/hour/email
10. OTP verify lockout after 5 failed attempts per email
11. Open redirect fixed (redirectTo validated against allowlist)
12. PII removed from logs (emails, transcript content)
13. File upload hardening (extension whitelist + MIME check)
14. `/uploads` origin/referer middleware
15. `express.json` 1mb limit

#### OTP UUID Fix (ROOT CAUSE of Hagar/Hadar failures)
- **Bug:** `supabase_uid` column is UUID type, but code generated `"otp-{id}"` string
- **Error:** `invalid input syntax for type uuid: "otp-163"`
- **Fix:** Changed to `crypto.randomUUID()` → proper UUID generated
- **Commit:** 87e3d7a

#### OTP Atomic Login
- verify-otp now returns 500/503 if JWT signing fails (not 200 without token)
- Frontend rejects verify-otp responses without access_token

#### Temporary UX (still active):
- Google login primary on all browsers (including in-app browsers)
- Yellow notice on OTP screens about temp issue + links to Google/email/WhatsApp support
- Landing page: support contact links added
- **TODO:** Revert in-app browser order when OTP confirmed stable

#### New Files:
- `backend/src/audit-orphan-photos.ts` — orphan photo file detector
- `reports/security-audit-2026-07-19.md`
- `reports/endpoint-audit-table.md`

#### New Admin Endpoint:
- `GET /admin/auth-alerts` — detects repeated 401s and OTP-then-401 patterns

#### Schema Change:
- `otp_codes.failed_attempts INTEGER DEFAULT 0`

---

## Previous Session: 2026-07-20 (OTP Auth Fix + Error Handling + Insights Prompt)

### What We Did
Fixed critical auth issues affecting OTP users after security hardening broke OTP login (no JWT was generated). Multiple iterations required due to incorrect initial approach. Also improved error handling and updated insights prompt.

**Full technical report for security review:** [`reports/otp-auth-fix-2026-07-20.md`](../reports/otp-auth-fix-2026-07-20.md)

**Branch:** `staging` → deployed to both staging and production
**17 commits** — see report for full list and rationale

### 1. OTP Login — Complete Auth Flow Fix
**Problem:** Security hardening (2026-07-19) added `requireAuth` to all API routes, but OTP login never created a JWT. All OTP users (דנית, הדר, טל, יוליה) got 401 on every API call — broken app experience.

**Root cause chain:**
- `verify-otp` returned user data without any JWT token
- No Supabase session created for OTP users
- All subsequent API calls rejected by `requireAuth` middleware

**Solution — self-signed JWT approach:**
- Backend signs JWT using `SUPABASE_JWT_SECRET` (HS256, 7-day expiry) after OTP verification
- JWT `sub` = user's existing `supabase_uid` (or generated `otp-{id}` for new users)
- `auth.ts`: added `!header.kid` check to skip JWKS and use JWT secret directly for HS256 tokens (JWKS `getSigningKey(undefined)` threw instead of calling error callback)
- Frontend saves token to localStorage via `saveSupabaseTokens()`

**Additional OTP fixes:**
- `getAccessToken()`: reversed strategy — localStorage first, Supabase client fallback (prevents Supabase from interfering with OTP sessions)
- `onAuthStateChange` SIGNED_OUT handler: disabled entirely (Supabase client fires SIGNED_OUT for OTP users who have no Supabase session, causing logout loops)
- Logout now handled only by explicit `handleLogout()` and `session-expired` events

### 2. Token Refresh Mechanism
**Problem:** When Supabase JWT expired (after 1 hour), users saw a broken/blank app with no way to recover.

**Solution:**
- `apiFetch`: on 401 with existing token → attempt `supabase.auth.refreshSession()` → retry request
- If refresh fails → dispatch `session-expired` event → redirect to login screen
- Guard: only triggers when token existed (prevents firing during pre-auth flows)

### 3. ErrorBoundary — No More White Screens
**Problem:** React render crashes showed blank white pages.

**Solution:**
- `ErrorBoundary` class component wraps entire App
- Shows friendly Hebrew error screen: 😔 "משהו השתבש" with reload/home buttons
- Auto-reports crash to `/api/log-error` with component stack
- `report-bug` endpoint changed from `requireAuth` to `optionalAuth` (bug reports work even when auth is broken)

### 4. Insights Prompt — Second Person (גוף שני)
**Problem:** Generated insights for ענבל were written in third person ("ענבל היא אישה...").

**Solution:**
- Rewrote system prompt with explicit correct/incorrect examples
- Removed `genderWord` ("המשתמשת") from prompt body — replaced with direct second-person references
- Added closing reminder: "כל הטקסט בגוף שני"
- Fixed `partnerType` bug: was based on user's gender instead of `looking_for_gender`
- Fixed ענבל's existing insights directly in production DB

### 5. Insights Null Safety
**Problem:** Users without traits data (דנית, טל) got JS crash: `Cannot read properties of undefined (reading 'type')`.

**Solution:** Added `?.` to `profile.mbti?.type` in 3 places in `Insights.tsx` (lines 159, 187, 519).

### 6. Admin Email Template + Support Email Fix
- New template: "עדכון לאחר תקלה" — post-bug-fix notification email with support contact
- Fixed incorrect support email across all public pages:
  - `terms.html`: contact@joinone.io → one-support@googlegroups.com
  - `privacy.html`: contact@joinone.io → one-support@googlegroups.com
  - `csae-policy.html`: support@joinone.io → one-support@googlegroups.com
  - `delete-account.html`: support@joinone.io → one-support@googlegroups.com

### Files Changed:
| File | Changes |
|------|---------|
| `backend/src/index.ts` | OTP verify: self-signed JWT, supabase_uid sync, insights prompt rewrite, report-bug optionalAuth, jwt import |
| `backend/src/auth.ts` | JWKS kid guard for HS256 fallback |
| `frontend/src/App.tsx` | ErrorBoundary, session-expired listener, disabled SIGNED_OUT handler |
| `frontend/src/lib/api.ts` | Token refresh on 401, localStorage-first getAccessToken |
| `frontend/src/AuthScreen.tsx` | Save OTP tokens to localStorage |
| `frontend/src/Insights.tsx` | mbti?.type null checks |
| `frontend/src/AdminView.tsx` | Post-bug-fix email template |
| `frontend/public/terms.html` | Support email fix |
| `frontend/public/privacy.html` | Support email fix |
| `frontend/public/csae-policy.html` | Support email fix |
| `frontend/public/delete-account.html` | Support email fix |

### 7. Session-Expired UX
**Problem:** When a user's token expired, they were silently redirected to the login screen with no explanation. Users with legacy sessions (no JWT) got stuck on a broken screen entirely — `session-expired` didn't fire because the guard required a token to exist.

**Fixes:**
- `apiFetch`: fire `session-expired` on any 401 (not just when token existed). Safe because `apiFetch` is only called by logged-in components; login/OTP flows use raw `fetch`
- Added dedup (`fireSessionExpired`) to prevent multiple simultaneous events from parallel API calls
- Auth screen now shows a yellow notice: "החיבור שלך פג תוקף. יש להתחבר מחדש." when redirected via session-expired

### 8. ErrorBoundary — Report Link
**Problem:** When the app crashed, users saw a friendly error screen but had no way to report the issue if the app was fully broken.

**Fix:** Added a `mailto:one-support@googlegroups.com` link on the crash screen: "הבעיה חוזרת? כתבו לנו ונטפל"

### 9. Admin Error Log Clear
**Problem:** "נקה ישנים" button only deleted logs older than 30 days. All visible logs were recent, so nothing was deleted.

**Fix:** Changed to delete all logs (`?all=true`). Also fixed SQL injection in the interval parameter (was string interpolation, now parameterized).

### 10. Insights Crash — allValues Undefined
**Problem:** When `/detailed-traits` API returned 401 (error JSON like `{error: "..."}`), the response was stored as `profile`. Then `profile.allValues.length` crashed because `allValues` didn't exist on the error object.

**Fix:**
- Check `r.ok` before parsing detailed-traits response
- Validate `data.allValues` exists before setting profile
- Added `?.` null checks on `allValues` and `allBigFive` accessors

### Affected Users (Production):
- **ענבל (246)** — insights rewritten to second person directly in DB
- **הדר (244), דנית (207), טל (168), יוליה (245)** — will auto-fix on next OTP login (get JWT + supabase_uid)

---

## Previous Session: 2026-07-19 (Security Hardening Audit)

### What We Did
Full security audit + 2 rounds of fixes pushed to `staging` branch.

**Branch:** `security-hardening` merged into `staging` (2 commits: 89b7cbf, 1ea4f45)

### Fixes Applied (12 items):
1. **CORS restricted** — allowlist: joinone.io, staging env var, localhost, Capacitor origins
2. **Helmet.js added** — CSP, HSTS, X-Frame-Options, X-Content-Type-Options
3. **`/login` hardened** — returns only id/email/first_name/gender, normalized error (anti-enumeration)
4. **`/analyze` + `/analyze-profile` IDOR fixed** — JWT owner verification added
5. **`/system-question/answer` ownership** — verifies question belongs to auth user
6. **`GET /users/:id` safe fields** — explicit 28 fields instead of SELECT *
7. **Photo file deletion** — files deleted from disk on account deletion (user + admin)
8. **Auth rate limiting** — authLimiter (10/10min/IP), otpSendLimiter (5/hour/email)
9. **OTP verify lockout** — per-email failed_attempts counter, blocks after 5 failures
10. **Open redirect fixed** — redirectTo validated: strict origin + /auth/callback path only
11. **PII removed from logs** — emails, transcripts, user details stripped from console.log
12. **File upload hardening** — extension whitelist (jpg/png/webp/heic), double MIME+ext check
13. **`/uploads` protection** — origin/referer middleware blocks direct cross-origin access
14. **express.json limit** — 1mb payload cap

### Schema Change:
- `otp_codes` table: added `failed_attempts INTEGER DEFAULT 0` column (with ALTER TABLE migration)

### New File:
- `backend/src/audit-orphan-photos.ts` — reports files on disk with no DB record (run with `npx ts-node src/audit-orphan-photos.ts`)

### Pending — User Must Test on Staging:
1. ✅ Login works (OTP sends and verifies)
2. ✅ Chat works (conversation loads and responds)
3. ✅ Photos load (profile photos visible in app + admin)
4. ✅ No CSP errors in DevTools Console (no "Refused to load" messages)
5. ✅ OAuth/Google login works
6. ✅ Capacitor app still works (if testing on mobile)
7. ✅ Admin panel loads and functions normally

### Pending — Not Yet Done (GPT review items):
- Integration tests with 2 users (IDOR attempts, invalid tokens, etc.)
- `STAGING_URL` env var needs to be added in Railway (the staging service URL)
- Full endpoint audit table (post-fixes)
- Production deploy (only after staging verified)

### Security Audit Report:
Full report saved to `reports/security-audit-2026-07-19.md`

---

## Previous Session: 2026-07-19 (API Security + Error Logging + Gender Fixes)

### What We Did

#### 1. Full JWT Auth Enforcement (All API Endpoints)

**Problem**: 107/111 API routes had NO authentication — anyone with a user ID could access any data.

**Solution — Three middleware layers:**
- `requireUserAuth` — 22 `/users/:id` routes: JWT + numeric ID ownership check (admin bypass included)
- `requireAdmin` — 65 `/admin/*` routes via `app.use("/admin", requireAdmin)` + email whitelist
- `requireAuth` — `/new-chat/message`, `/analyze`, `/matches`, `/report-bug` etc.

**Frontend migration:**
- All components (MatchChat, AdminView, AdminPipeline, NewChat, ProfileEdit, Insights, ConsentScreen, etc.) migrated from raw `fetch()` to `apiFetch()` which auto-attaches JWT
- `lib/api.ts`: FormData detection for file uploads

**New public routes** (pre-auth access):
- `GET /enum-options` — for registration forms (was `/admin/enum-options`)
- `GET /users/:id/conversation-history` — user loads own chat (was `/admin/full-transcript`)
- `DELETE /users/:id/account` — self-delete (was `DELETE /admin/users/:id`)

**Fixes during testing:**
- Admin bypass in `requireUserAuth` — admin can view any user's screen
- Admin bypass in `/new-chat/message` — admin can chat as other users
- `PATCH /users/:id` — added missing fields (consent, settings, match_card)
- Delete account — added missing FK tables (direct_messages, typing_status, match_scores)

#### 2. Error Logging System

**New table**: `error_logs` (source, user_id, route, method, status_code, message, stack, user_agent, extra)

**Frontend (automatic):**
- `apiFetch` auto-reports non-2xx responses (with response body in `extra.response`)
- `window.onerror` + `unhandledrejection` capture JS errors
- Dedup (same error not sent twice in 10s) + batching (flush every 2s)

**Backend (automatic):**
- `unhandledRejection` + `uncaughtException` logged to DB

**Admin panel:**
- New "שגיאות" tab — table with time, source, user, route, status, message
- Filter by frontend/backend, refresh, clear old logs

#### 3. UX Fixes

- **Thank-you screen after feedback** — "תודה רבה על הדיווח! מאוד חשוב לנו לשמוע חוות דעת..." + button to return home
- **Deal-breaker question** — neutralized gender (was masculine-only: "אדם שהוא גרוש")
- **Admin view gender** — pass full user object (including gender) when viewing as user, fixing masculine greeting for female users

### Files Changed
- `backend/src/auth.ts` — `requireUserAuth`, `requireAdmin` + admin bypass
- `backend/src/index.ts` — auth on all routes, new endpoints, logError helper, error logging routes
- `backend/src/schema.pg.ts` — `error_logs` table
- `backend/src/agents/conversation/chatManager.ts` — gender-neutral deal-breaker
- `frontend/src/lib/api.ts` — apiFetch with auth + error reporting + response body capture
- `frontend/src/App.tsx` — initErrorReporting + pass full user in admin view
- `frontend/src/AdminView.tsx` — ErrorLogsTab + pass full user in onViewDashboard
- `frontend/src/NewChat.tsx` — thank-you screen, use /users/:id routes instead of /admin
- All other frontend components — migrated to apiFetch

---

## Previous Session: 2026-07-19 (API Security — Full Auth Enforcement)

### What We Did

#### Full JWT Auth Enforcement Across All API Endpoints

**Problem**: 107 out of 111 API routes had NO authentication — anyone with a user ID could read/write any user's data.

**Solution**: Three-layer auth middleware applied to all endpoints:

##### 1. `requireUserAuth` (user-facing routes)
- Verifies Supabase JWT token
- Resolves numeric user ID from `supabase_uid`
- Checks `:id` URL param matches the authenticated user (prevents accessing other users' data)
- Applied to all 22 `/users/:id/*` routes

##### 2. `requireAdmin` (admin routes)
- Verifies JWT + checks email is in admin whitelist (`chen.hagag@gmail.com`)
- Applied globally via `app.use("/admin", requireAdmin)` — covers all 65 admin routes
- Also protects `/api/users/:id/reset-data` and `GET /users` (list all)

##### 3. `requireAuth` (general protected routes)
- JWT verification only (no user ID matching needed)
- Applied to: `/new-chat/message`, `/analyze`, `/analyze-profile`, `/report-bug`, `/system-question/answer`, `/matches/:id/rate`, `/matches/pending-rating`

##### Frontend Changes
- **MatchChat.tsx**: 9 raw `fetch()` calls → `apiFetch()` (sends JWT token)
- **AdminView.tsx**: ~52 raw fetches → `apiFetch()`
- **AdminPipeline.tsx**: 14 fetches → `apiFetch()`
- **NewChat.tsx**: 18 fetches → `apiFetch()`
- **ProfileEdit.tsx**: 8 fetches → `apiFetch()`
- **All other components**: migrated to `apiFetch()`
- **lib/api.ts**: Added FormData detection (skips Content-Type for file uploads)
- **New public `/enum-options` route**: for ProfileSetup/Register (was `/admin/enum-options`)

##### Routes Intentionally Left Open (pre-auth):
`/cities`, `/enum-options`, `/login`, `/register`, `/auth/*`, `/health`, `/privacy`, `/terms`, `POST /users`, `/track-page` (optionalAuth)

### Scaling Notes (Address When 100+ Concurrent Chat Users)

| Issue | Impact | When to Fix | Solution |
|-------|--------|-------------|----------|
| Polling DB load (5 queries/5s/user) | ~100 queries/sec at 100 users | 500+ concurrent | WebSocket or longer intervals |
| `findActiveMatch` no cache | Same query 12x/min per user | 200+ concurrent | In-memory cache, 30s TTL |
| `requireUserAuth` DB lookup | +1 query per request | 500+ concurrent | Cache uid→id, 5min TTL |
| No connection pool tuning | May exhaust PG connections | 300+ concurrent | Configure pool size |

**NOT a risk**: crashes (all try-catch + global handlers), message table growth (indexed + LIMIT 200).

### Files Changed
- `backend/src/auth.ts` — Added `requireUserAuth`, `requireAdmin` middlewares
- `backend/src/index.ts` — Applied auth to all routes + public `/enum-options`
- `frontend/src/MatchChat.tsx` — All fetch → apiFetch
- `frontend/src/AdminView.tsx` — All fetch → apiFetch
- `frontend/src/AdminPipeline.tsx` — All fetch → apiFetch
- `frontend/src/NewChat.tsx` — All fetch → apiFetch
- `frontend/src/ProfileEdit.tsx` — All fetch → apiFetch
- `frontend/src/Insights.tsx` — All fetch → apiFetch
- `frontend/src/ConsentScreen.tsx` — fetch → apiFetch
- `frontend/src/MatchCardConsentScreen.tsx` — fetch → apiFetch
- `frontend/src/Register.tsx` — fetch → apiFetch
- `frontend/src/ProfileSetup.tsx` — fetch → apiFetch
- `frontend/src/lib/api.ts` — FormData detection

---

## Previous Session: 2026-07-19 (Direct Messaging — Full Stability Pass + Features)

### What We Did

#### Part 1: Features

##### 1. iOS Keyboard Fix (MatchChat.tsx)
- First attempt: `visualViewport` resize collapsed entire chat — reverted
- Final: scroll-only approach — detects keyboard open/close via viewport height change, scrolls to bottom

##### 2. Home Banner Redesign — Two Modes (NewChat.tsx)
- **Before card view**: Celebratory banner with 🎉 + view card button + unread indicator + chat button
- **After card view**: Persistent compact card with partner photo, name + age, "ההתאמה שלי", round chat/card buttons with badge
- Tracked via `localStorage` (`match_card_viewed_{userId}`)

##### 3. Partner Age in Match Card API (backend/index.ts)
- Added `partner_age` to `GET /users/:id/active-match-card` response

##### 4. Unblock Match (MatchChat.tsx + backend)
- New `POST /users/:id/unblock-match` — only the blocker can unblock
- Frontend shows "הסרת חסימה" button when blocked by current user

#### Part 2: Critical Bug Fixes

##### 5. Server Crash Fix — RETURNING COUNT(*)
- `mark-messages-read` used `RETURNING COUNT(*)` — illegal in PostgreSQL
- This crashed the server **every time** a user opened match chat
- Root cause of repeated Railway crashes

##### 6. Health Endpoint Ordering
- `/health` was registered AFTER the SPA catch-all `app.get("*")`
- Railway health check got HTML instead of JSON → killed deployments
- Moved `/health` before catch-all

#### Part 3: Stability & Performance

##### 7. Global Crash Protection (backend/index.ts)
- Added `process.on("unhandledRejection")` + `process.on("uncaughtException")`
- 60+ async route handlers lack try-catch — this prevents ANY unhandled error from killing the server
- Also wrapped all 7 DM endpoints in individual try-catch with safe fallback responses
- Added NaN validation on all parseInt(req.params.id)
- Null check for deleted partner in pending-rating endpoint

##### 8. Rate Limit Fix
- DM endpoints (direct-messages, mark-messages-read, typing-status, active-match-card, unread-count) excluded from general rate limiter
- Problem: chat polling every 3s = ~60 req/min, hit 300/15min limit → blocked ALL API calls for user
- Fix: skip rate limit for high-frequency polling endpoints

##### 9. Lightweight Unread Count Endpoint
- New `GET /users/:id/unread-count` — returns `{ unread_count, chat_started }` only
- Home screen was fetching 200 messages just to count unread — now uses this instead
- Home polling interval: 5s → 10s

##### 10. Chat Polling Optimization (MatchChat.tsx)
- Polling interval: 3s → 5s
- `mark-messages-read` only fires when `unread_count > 0` (was every poll)
- `since` query now has `LIMIT 200` (was unbounded)

##### 11. Optimistic Message Dedup Fix (MatchChat.tsx)
- Temp messages now use negative IDs `-(Date.now())` instead of `Date.now()`
- Old approach: ID > 1.7 trillion = temp (brittle heuristic, could collide with real IDs)
- New approach: `id < 0` = temp (clean, impossible to collide)
- Dedup logic cleaned up — removes matched optimistic msgs before adding server msgs

##### 12. Smart Scroll (MatchChat.tsx)
- Tracks `isNearBottomRef` via `onScroll` handler
- Auto-scroll only fires if user is near bottom (threshold: 100px)
- Prevents losing scroll position when reading old messages and new one arrives

##### 13. Race Condition Fix (NewChat.tsx)
- `loadRecommendations` now uses generation counter (`loadGenRef`)
- Stale responses from rapid screen switching are discarded
- Prevents badge flicker and state overwrites

##### 14. Mark-Read Timing Fix (NewChat.tsx)
- Was marking messages read when returning from ANY screen to home
- Now uses `prevScreenRef` — only marks read when returning from `match_chat`
- Prevents unread badge disappearing without user reading messages

### Match Card Written
- Wrote match card for חן (150) + שני (142), match ID 3121 (staging)

### Infrastructure Issues Discovered
- Railway crashes were caused by two bugs: RETURNING COUNT(*) + health endpoint ordering
- NOT caused by code complexity or DM system itself

### Deployment State
- **Production** (main remote): has commits up to `9edd5f3` — rate limit fix + notification improvements
- **Staging** (staging remote): has all commits up to `ad32190` — full stability pass
- Staging needs testing confirmation before pushing to production

### Open Items
- **Auth verification on ALL API endpoints** — critical security gap, planned for next session
  - No endpoint verifies caller identity via JWT
  - Anyone with a user ID can read/write data via API
  - Need: Supabase JWT middleware + update frontend fetch calls to send token
  - `lib/api.ts` has auth wrapper but MatchChat.tsx uses raw fetch

---

## Previous Session: 2026-07-17/18 (Insights Batch + Pre-Completion Tracking + Generate-Insights Prompt Rewrite)

### What We Did

#### 1. Personal Insights — Batch Writing (27 users)
Wrote deep personal insights (summary_short + summary_full) for 27 users across two days:
- First batch (7): דנית, נוי, רוויטל, סיון, אריאל גבע, אבי, רוית
- Second batch (14 fully completed): אורטל, ליאור, אליה, דלית, מיכל, נביעה פמלה, ברקת, אלה פוקס, אושרת, רונה דייויס, ענבר, לבנה אשכנזי, הדר, רוני
- Partially completed (6): ימית, יערה, קרן, פז, מאיה, ליעד גונן + הילה

**Writing guidelines established:**
- Insights, not summaries — never quote/cite what user said in conversation
- No dry facts (job, hobbies, ideal evening) — these are known to the user
- Deep pattern analysis: emotional dynamics, relationship lessons, taste patterns
- Second person (את/אתה), gender-matched, warm but honest tone
- "את אדם" not "את בן אדם" (אדם is masculine in Hebrew)
- No intimate/sexual content even if shared in conversation
- Adapt language for looking_for_gender (woman/man/both/doesnt_matter)

#### 2. Insights Pre-Completion Tracking
New system to flag insights written before user completed all channels:
- **DB**: `insights_pre_completion BOOLEAN DEFAULT FALSE` on users table
- **Auto-set on PATCH**: When `personal_insights_full` is saved, backend checks cog/taste message counts — sets flag TRUE if incomplete, FALSE if complete
- **Auto-set on generate-insights**: Same logic in the AI generation endpoint
- **Admin UI**: Warning badge "⚠ הוזנו לפני סיום התהליך" shown next to insights button when flag is set
- **15 existing users** retroactively marked

#### 3. Generate-Insights Prompt Rewrite
Complete rewrite of the `/admin/users/:id/generate-insights` system prompt:
- **Before**: Generic instructions ("describe personality, strengths, communication style")
- **After**: Detailed guidelines matching manual writing style — no quoting, no facts, pattern analysis only
- Explicit prohibitions: no intimate content, no "את בן אדם", no generic statements
- Tone: "like a perceptive friend, not a clinical report"
- Structure guidance: each paragraph = new insight, not fact description
- max_tokens: 3000 → 4000, temperature: 0.7 → 0.75

#### 4. Settings: Match Card Info Link
Added "מה זה כרטיס התאמה?" link in Settings screen next to match card consent checkbox, linking to the full explanation screen.

#### 5. Health Endpoint for Zero-Downtime Deploys
Added `GET /health` endpoint returning `{ ok: true }` for Railway healthcheck-based zero-downtime deployments. User needs to configure Health Check Path → `/health` in Railway Dashboard.

#### 6. Match Card Written
Wrote match card for חן (150) + שני (142), match ID 3089.

### Technical Details
- Schema: `insights_pre_completion` column added with ALTER TABLE migration
- `PATCH /admin/users/:id`: `insights_pre_completion` added to allowed fields + auto-management logic
- `PersonalInsightsEditor` component: new `insightsPreCompletion` prop with warning badge
- `SettingsView` component: new `onShowMatchCardInfo` prop for navigation to consent screen

---

## Previous Session: 2026-07-15/16 (Match Card System + Region Revamp)

### What We Did

#### 1. Match Card Consent & Delivery System
Full flow for match cards — from consent to delivery:

**User-facing:**
- **MatchCardConsentScreen** — explains what a match card is, shows Gaya/Ofir demo example, approve/decline with optional restrictions, gender-adapted text
- **Home screen messages** — "all stages done" CTA to approve card + pool welcome message for pool users
- **Sidebar** — "כרטיס התאמה" item for users who completed all stages; becomes "ההתאמה שלי" with heart badge when match card is active
- **Settings** — toggle to change match card consent at any time
- **Celebration** — home screen banner "קיבלת התאמה!" with link to view card when active match exists
- **MatchCard.tsx** refactored — data-driven (accepts matchData prop), demo banner for examples, celebration header for real matches

**Admin:**
- **Two-step flow**: "שלח התאמה" → pre_match status → card entered via API → "בדיקת כרטיס התאמה" → preview modal with edit option → "אישור ושליחה"
- **Match card preview modal** — full card preview + inline editing + save + approve & send
- **Pool emails** — batch "מייל כרטיס למאגר" button + individual per-user button
- **Pool entry email** updated with match card consent paragraph
- **match_card_consent status** shown in user detail view

**DB:**
- `users`: `match_card_consent`, `match_card_restrictions`
- `matches`: `match_card_data` (JSONB), `match_card_approved_by_admin`, `match_card_sent_at`

**Endpoints:**
- `POST /users/:id/match-card-consent` — save consent
- `GET /users/:id/active-match-card` — fetch active card for display
- `POST /admin/matches/:id/prepare` — move to pre_match (pending card)
- `POST /admin/matches/:id/save-card` — save card content (JSONB)
- `POST /admin/matches/:id/approve-card` — admin approves
- `POST /admin/send-pool-emails` — batch consent email

#### 2. Region System Revamp
Complete overhaul of location filtering:

**9 regions** (was 6): גוש דן, שרון, עמקים-חוף, שפלה-מרכז, ירושלים, דרום-מערב, דרום-נגב, כרמל-חיפה, צפון

**Multi-region cities** — cities can belong to multiple regions (e.g. הרצליה → גוש דן + שרון). Code updated to check all regions of a city for location filter.

**Realistic adjacency** — e.g. גוש דן ↔ שרון/שפלה/ירושלים. חדרה/זכרון area gets its own "עמקים-חוף" region between שרון and כרמל.

#### 3. Expanded Matching Algorithm
- **"Run Expanded" button** in admin — relaxes age (+2 years) and location (bump one level)
- `age_expanded` column on candidate_matches with 🔞 indicator in admin table
- `location_expanded` 📍 indicator (existing)
- Age tolerance restored in regular run (was accidentally removed)

#### 4. Taste Test Prompt Fix
- Clarified system identity: "אתה חלק ממערכת One, המשתמש כבר בתוך המערכת"
- Added handling for user confusion about profiles vs single match
- Removed misleading "הלינק למערכת: joinone.io" that made AI think it's separate from the app

#### 5. Personal Insights Written
- Nadav (#23) — full insights saved to staging DB
- נטלי שבתאי (#16) — full insights saved to staging DB

#### 6. Match Card Created
- גיא (#97) & Gal Ella (#130) — test match card built and saved in staging

### Next Steps
- **In-app messaging** — "התחילו שיחה" button on match card should open a chat between matched users
- **Taste test prompt** — monitor for profile confusion issues after fix
- **Match card flow** — test full end-to-end on staging (send → user sees celebration + card)

## Previous Session: 2026-07-14 (Chat Review — New Users + Prompt Fixes)

### What We Did

#### 1. Chat Review — צאלה (#188), מיקי (#189), ליאור (#190)
- Reviewed conversations for 3 new users (post-review #120-166)
- ליאור (#190) still mid-conversation, only general + 2 cognitive messages

#### 2. Issues Found
- **מיקי: AI skipped opening question** — Prompt A sent "איך נראה יום רגיל שלך?" but AI invented a different question about what he looks for in a partner. Caused by short "כן" message giving AI nothing to react to, so it improvised.
- **צאלה: AI skipped deal-breaker questions in taste test** — phaseInstruction told AI to ask about smoking/lifestyle, but AI jumped straight to presenting profiles instead.
- **מיקי: AI self-closed taste test after 8/13 profiles** — AI said "עברנו על כל הפרופילים הזמינים" without receiving a closing instruction from the system. No summary was given.
- **מיקי: gender confusion** — "מה את/ה מגדיר/ה" for a male user (should be masculine only)
- **צאלה: redundant religion questions** — asked about religion connection after she already explained her religious background in detail

#### 3. Prompt Fixes (text-only, no logic changes)
- **Prompt A** (`promptTemplates.ts`): Emphasized "you MUST ask this exact question" in the required question label
- **Taste deal-breakers** (`chatManager.ts`): Strengthened "אל תציג פרופילים עדיין" → "**חובה:** אל תציג פרופילים בשום מקרה בשלב הזה" on both deal-breaker phases
- **Taste self-closing** (`chatManager.ts`): Added "אל תחליט בעצמך שהפרופילים נגמרו. כשהם ייגמרו, תקבל הוראה מפורשת לסכם ולסגור." in profile display phases

### Open Items
1. **Google OAuth on real device** — v2 AAB uploaded, needs testing
2. **Chat scrolling bug on native** — needs investigation on real device
3. **TEMP admin shortcut** — still active, keep for now
4. **Chat review 120-166** — 22 users still need review
5. **Score gap: category vs trait** — display inconsistency in admin
6. **Miki (#189)** — needs better photos
7. **Taste test: 1-10 scale** — מיקי gave 10 to almost everyone, scale may not differentiate enough (monitor)

---

## Previous Session: 2026-07-08–13 (Google Play Upload, OAuth Fix, Match Card, User Insights)

### Deployment
- Multiple pushes to production and staging
- AAB v2 (1.0.1) uploaded to Google Play Console (internal testing)

### What We Did

#### 1. Google Play — First Upload
- Built signed AAB with release keystore
- Uploaded to Google Play Console as internal testing release
- Created CSAE child safety policy page (`csae-policy.html`)
- Created feature graphic (`play-store-feature.html` template with dark mode logo)
- Tablet screenshots: resized phone screenshots to 7" (1200x1920) and 10" (1600x2560)
- versionCode bumped to 2, versionName to 1.0.1 for second upload

#### 2. OAuth Deep Link Fix (Ongoing)
- First upload had Google OAuth loop: Chrome Custom Tab → joinone.io → Google Play instead of back to app
- Root cause: `callback-native.html` intent URL redirect not working reliably
- Fix: restored HTTPS deep link (`/auth/callback`) + custom scheme fallback in AndroidManifest
- Updated assetlinks.json with release keystore SHA256 fingerprint
- Redirect URL changed back to `https://joinone.io/auth/callback`
- **Status: v2 AAB uploaded, awaiting testing on real device**

#### 3. Release Keystore Issue
- Original keystore had empty certificate chain (created with `-genkey` instead of `-genkeypair`)
- Recreated keystore → Google Play rejected (different fingerprint)
- Restored original keystore from `.bak` file — Google Play accepted
- **Lesson: NEVER recreate keystore once first AAB is uploaded to Google Play**
- Release keystore SHA1: `F6:63:A8:1D:0C:D9:95:34:0E:92:DD:B3:79:33:F9:51:9F:73:70:6E`
- Release keystore SHA256: `CB:B8:1F:6D:A0:27:D9:7B:21:CB:D3:13:30:C8:3A:DF:4E:B7:72:4E:7D:46:00:54:31:BF:61:44:5D:7D:AC:6F`

#### 4. Match Card — Demo Complete
- Full match card for Gaya (#130) & Ofir (#133) with AI-generated photos
- Combined intro presenting both people to each other
- 4 connection points (accordion style)
- Meeting suggestion + growth area + closing + CTA button
- Soft/potential language, privacy note
- Only visible to users #130 and #133
- Renamed: old "כרטיס התאמה" (couple insights) → "ניתוח זוגיות"

#### 5. User Insights — Miki (#189)
- Wrote `summary_short` + `summary_full` from full conversation analysis
- Scored 8 look traits from photo (appeal 45, warmth 55, masculinity 55, glamour 30, naturalness 75, fitness 45, style 35, skin_tone 55)
- Note: only 1 photo, screenshot from WhatsApp — needs better photos
- admin_checklist updated: insights + look_traits done

#### 6. UI Updates (Production)
- Replaced roundLogo with iconOnly (O symbol) across all screens
- Insights card order: MBTI → Attachment → Big Five → Values → Enneagram
- Admin pipeline: all stages collapsed by default
- Admin sidebar shortcut: available on Railway URLs (not joinone.io), chen's email only
- Data reset feature: users can delete conversations without deleting account

### Open Items
1. **Google OAuth on real device** — v2 AAB uploaded, needs testing
2. **Chat scrolling bug on native** — needs investigation on real device
3. **TEMP admin shortcut** — still active, keep for now
4. **Chat review 120-166** — 22 users still need review
5. **Score gap: category vs trait** — display inconsistency in admin
6. **Miki (#189)** — needs better photos

---

## Previous Session: 2026-07-06–08 (Capacitor Android, Match Card, Google Play Prep)

### Deployment
- Multiple pushes to production and staging
- Staging has additional features (match card demo, admin sidebar shortcut) not yet on prod

### What We Did

#### 1. Capacitor Android — First Build & Testing
- Installed Node 22 (required by Capacitor CLI v8), Android Studio, Pixel 7 emulator
- `npx cap sync android` + `npx cap open android` — app launches on emulator
- **OTP login works** on real device, Google OAuth works on real device
- **Google OAuth on emulator fails** — emulator kills app process during Browser.open (RAM issue)
- Created `callback-native.html` — static page that redirects via Android intent URL after OAuth
- Fixed: PWA install screen skipped on native (`isNativeApp()` check)
- Fixed: relative API URLs (`fetch("/api/...")`) → absolute (`getApiBaseUrl() + "/api/..."`) for native
- Fixed: `StatusBar.overlaysWebView: false` for safe area
- Fixed: `CapacitorHttp.enabled: false` to prevent fetch interference
- **Built debug APK** — tested successfully on real Android device

#### 2. App Icons & Signing Key
- Generated all Android icon sizes from `appLogo.png` using `@capacitor/assets`
- Created release keystore: `release.keystore` (alias: `one-release`, password: in your password manager, never in the repo)
- Configured signing in `build.gradle` for release builds
- Keystore backed up to Dropbox — **do not lose, cannot update app without it**

#### 3. Google Play Preparation
- Created `delete-account.html` — static page for Google Play compliance (account + data deletion)
- Added `POST /api/users/:id/reset-data` endpoint — deletes conversations/analysis/matches, keeps account
- Settings screen: "מחיקת נתונים" button with double confirmation
- Admin notified via bug_reports when user resets data
- Created `play-store-feature.html` — 1024x500 feature graphic template with dark mode logo
- Privacy policy at `joinone.io/privacy.html` (already existed)
- Updated README.md to reflect current project state

#### 4. Match Card (Demo — for Screenshots & Future Template)
- **New component: `MatchCard.tsx`** — demo match card for Gaya & Ofir
- Visible only to users #130 and #133 in sidebar ("כרטיס התאמה")
- AI-generated photos in `frontend/public/demo/`
- **Match card structure** (template for future real match cards):
  1. Header: both photos with subtle heart connection symbol + names
  2. Combined intro: "הכירו אחד את השנייה" — brief bio of each person, then 2 lines summarizing the match
  3. Connection points (4): titled sections explaining why the match works
  4. "הצעה למפגש ראשון": suggestion for first meeting (not "date idea")
  5. "מה יכול להיות מעניין לבדוק ביניכם": growth area / point to watch (not "warning")
  6. Closing: why we believe in this match + privacy note about deeper layers
  7. "התחילו שיחה" CTA button
- **Writing style**: address both people directly (שניכם), soft/potential language (not absolute promises), professional but warm, no quotes or sensitive info
- Renamed: old "כרטיס התאמה" (couple insights) → "ניתוח זוגיות"

#### 5. Other Changes
- Reordered insights cards: MBTI → Attachment → Big Five → Values → Enneagram
- assetlinks.json uploaded for Android deep link verification
- Removed `Conversation Examples/` from all branches
- Deleted `postgres-migration` branch (no longer needed)
- Created `capacitor-apple` branch + instructions file for Ron (iOS developer)
- TEMP: admin sidebar shortcut on staging for chen only (for screenshots) — **MUST REMOVE**
- Synced staging with main

### Match Card Design Decisions (for future real match cards)
- Card is sent to **both** people — presents each to the other
- No match score shown to users
- Tone: "potential" not "certainty" — "יש סיכוי טוב" not "אתם בטוח"
- Connection points should be based on actual conversation analysis, not generic
- Include practical meeting suggestion, not just "go on a date"
- Include growth area framed as curiosity, not warning
- Privacy note: "there are deeper layers we found but can't share — discover them together"

### Open Items
1. **TEMP admin shortcut on staging** — must remove after screenshots done
2. **Google OAuth on emulator** — works on real device, emulator RAM issue
3. **Chat scrolling bug on native** — needs investigation on real device
4. **App icons** — generated but not tested in production build
5. **AAB build for Google Play** — signing configured, ready to build
6. **Google Play Console** — fill details, upload AAB, submit for review
7. **Chat review 120-166** — 22 users still need review
8. **"שלח התאמה" button** — placeholder, needs real match card/reveal flow (now have template)
9. **Score gap: category vs trait** — display inconsistency in admin

---

## Previous Session: 2026-06-30 (Match Attraction Rating Flow, Couple Partner, UI Fixes)

### Deployment
- All changes pushed to main (production) and staging

### What We Did

#### 1. Match Attraction Rating Flow (Full Feature)
- **DB**: `sent_for_rating_at`, `sent_for_rating_to`, `rejection_reason` columns on matches table
- **New status**: `rejected_acquaintance` — when user marks match as known person (ex/family/friend), doesn't count in rating stats
- **Admin endpoint**: `POST /admin/matches/:id/send-for-rating` — admin sends specific user a match to rate (via `sent_for_rating_to`)
- **User endpoint**: `GET /matches/pending-rating` — returns partner photos for the target user
- **Rate endpoint updated**: supports `known_person` rating → `rejected_acquaintance` status; clears `sent_for_rating_at/to` after each rating so admin must explicitly send to second rater
- **`/new-chat/status`**: returns `pending_rating` flag

#### 2. User-Facing Rating Screen (PotentialMatchScreen)
- New screen accessible from home screen card
- Photo gallery with arrow navigation + dot indicators
- Three rating buttons side by side: "בול הטעם שלי 🤍" / "אפשרי" / "לא הטעם שלי"
- "מכיר/ה" option in visible card below (gender-adapted text)
- Shows photo only — no name/age/city (decision to keep minimal)
- Thank you message after rating, auto-return to home

#### 3. Home Screen Match Card
- "יש לנו כיוון להתאמה אפשרית" card when pending_rating exists
- White card design matching overall style
- Gender-adapted CTA button ("בוא/י נראה")

#### 4. Admin Pipeline — Match Ratings Section
- New purple section above system questions in pipeline dashboard
- Shows all rated matches with per-user ratings (✅ בול / 🟡 אפשרי / ❌ לא / 👤 מכיר/ה)
- Status display: "ממתין לצד השני" / "שניהם אישרו" / "נדחה" / "מכיר/ה"
- "שלח לדירוג" button for second rater when first has rated
- Sent indicator (📩) when already sent

#### 5. Admin UserDetail — Match Actions
- "שלח לדירוג" button next to each match in waiting status
- Ratings display per side (הוא/היא vs צד שני)
- `rejected_acquaintance` status color (yellow-orange in UserDetail, red in CandidateMatches)
- Rejection reason shown when present

#### 6. Candidate Matches Tab Improvements
- `approved_by_both` shown in green (was yellow)
- `rejected_by_users` / `rejected_acquaintance` shown in red
- Ratings column: shows what each user rated (✅/🟡/❌/👤)
- "שלח התאמה" button (placeholder) when both approved
- Fixed: "צפייה במסך המשתמש" button now works when navigating from CandidateMatchesTab

#### 7. Couple Tester Partner Flow
- Auto-message for couples: "בעזרתכם" (was "בעזרתם"), gender-adapted partner instructions
- When partner not in system: guide to mark partner in "הפרטים שלי" screen
- When partner_name set + partner_in_system: personalized message with partner's name
- **ProfileEdit for couples**: shows partner name input instead of "מה אני מחפש/ת" preferences section
- `partner_name` field added to User interface

#### 8. UI/Design Fixes
- Admin message on home screen: white card with subtle border (was purple background with border-right)
- "צפייה במסך המשתמש" button: fixed disappearing when navigating to user from matches or CandidateMatchesTab (props weren't passed through nested UserDetail)

### Match Rating Flow
```
Admin → "שלח לדירוג" (sets sent_for_rating_to = target user)
  ↓
User home → sees card → clicks "בוא/י נראה" → PotentialMatchScreen
  ↓
Rates: bullseye/possible → waiting_second_rating (sent_for_rating cleared)
       miss → rejected_by_users
       known_person → rejected_acquaintance (not counted in stats)
  ↓
Admin → sees rating in pipeline → "שלח לדירוג" to second rater
  ↓
Second rater: bullseye/possible → approved_by_both
              miss → rejected_by_users
```

### New DB Columns
- `sent_for_rating_at` TIMESTAMPTZ on matches
- `sent_for_rating_to` INTEGER REFERENCES users(id) on matches
- `rejection_reason` TEXT on matches

### New Match Status
- `rejected_acquaintance` — user knows the match (ex/family/friend), not a taste rejection

### Open Items (Not Yet Done)
1. **Chat review for users 120-166** — 22 users still need conversation review
2. **"שלח התאמה" button functionality** — currently placeholder, needs full match card/reveal flow
3. **Score gap: category vs trait** — known display inconsistency in admin

---

## Previous Session: 2026-06-29 (Chat Fixes, System Questions, OTP, Agent Review)

### Deployment
- All changes pushed to main (production) and staging

### What We Did

#### 1. Chat Prompt Fixes (from agent conversation review)
- **SYSTEM_IDENTITY**: slimmed down — kept core rules only, moved detailed info to context-system-info
- **Template B**: added rule to answer user's direct questions before continuing
- **Template D**: fixed "buttons on home screen" → clear guidance for insights, feedback, main screen
- **context-system-info**: added notifications info (email/WhatsApp/app), post-completion flow, taste input anywhere, photo approval process, feedback screen fallback
- **Pool entry requirement**: fixed prompt to include conversation completion (was missing)

#### 2. Taste Test Fixes
- Inject list of already-shown profile names → prevents duplicate profiles
- After all profiles exhausted: explain pool is done, don't invent new ones
- Strengthened follow-up request for short answers

#### 3. Career Question Adaptive Logic
- Detects if user already mentioned studies in recent messages
- Adapts question: present tense for current students, past for graduates
- Skips career_basics entirely if AI already asked about studies as follow-up
- Gender-adapted phrasing ("איפה את לומדת" / "איפה אתה לומד")

#### 4. Clarification Question Detection
- New `isClarificationQuestion()` — detects short questions like "מה הכוונה?"
- When detected: answers via Template C without advancing to next topic
- Prevents skipping unanswered topics

#### 5. Conversation Progress
- Injects topic progress (e.g. 8/14) into prompt
- AI can answer "how much is left" naturally when asked
- Marked "do NOT mention unprompted"

#### 6. System Questions Feature
- New `system_questions` DB table
- Admin sends question to user → appears as card on home screen
- User answers with fixed options ("כן אין בעיה" / "אפשרי" / "לא")
- After answering: shows confirmation with selected answer highlighted
- Admin sees answered questions in pipeline dashboard with "ראיתי" button

#### 7. OTP as Default Login
- Changed email login from magic link to OTP code for all browsers
- Magic links caused issues (expiry, cross-browser sessions)

#### 8. Agent Tasks
- Downloaded all user photos (51 photos, 17 users) → `user-photos/`
- Downloaded all conversations (55 users) → `conversations/`
- Chat review report for users 167-183 → `reports/chat-review-167-183.md`

### Open Items (Not Yet Done)

1. **Chat review for users 120-166** — 22 users still need conversation review (same format as reports/chat-review-167-183.md)
   - Users to review: סיון (#166), סתיו שמחה (#165), אלמוג רובין (#164), יאנה (#163), הילה (#161), פלג סולרסקי (#158), יסמין כהן (#157), Ornat (#156), לינוי סימאי (#155), אביב וואל (#154), Netanela (#153), חן (#150), הינדי (#145), Ron (#143), אלישבע שטראוס (#137), דולב הלחמי (#136), עדן אלה (#133), Gal Ella (#130), איה (#120), איתי שגב (#117), ניצן בר אל (#115), גיא (#97)
   - Conversations already downloaded to `conversations/` folder

---

## Previous Session: 2026-06-28 (External Analysis, Pipeline Filters, Location Override)

### Deployment
- All changes pushed to main (production)

### What We Did

#### 1. External Visual Analysis — All 15 Ready Pool Users
- Viewed photos for all 15 users with photos in ready_pool via production API
- Scored 11 look traits per user: appeal, warmth, femininity/masculinity, glamour, naturalness, fitness, style, skin_tone, hair_color, eye_color, hair_type
- Used English values for categorical traits (hair_color, eye_color, hair_type) — Hebrew caused encoding issues (showed as `???`)
- Marked `external_analysis: true` in admin checklist for each user
- Entered all 15 users into matching pool (`enter_pool` pipeline action)
- Reference scores from staging practice run used for consistency calibration

#### 2. Matching Filter Fields in Pipeline Dashboard
- Pipeline API (`GET /admin/user-management`) now returns: `looking_for_gender`, `height`, `desired_age_min/max`, `age_flexibility`, `desired_height_min/max`, `height_flexibility`, `desired_location_range`, `cognitive_score`
- AdminPipeline card shows these fields for ready_pool/pool/completed_all stages
- Missing fields highlighted in red for quick identification
- Found all users had data except `desired_location_range` (see below)

#### 3. Location Override for Matching
- **Problem**: Users like רון (באר שבע, `my_city`) get zero matches because no compatible users in same city
- **Solution**: Admin can expand a user's location range without changing their preference
- New DB column: `admin_location_override TEXT` on users (null/my_area/bit_further/whole_country)
- New DB column: `location_expanded BOOLEAN` on candidate_matches — flags matches found via override
- matchStage1: tries original location filter first, falls back to admin override; marks pair as `location_expanded`
- AdminPipeline: dropdown next to location field to set override (highlighted yellow when active)
- AdminView match table: 📍 icon next to score when match is outside original location range
- Default `desired_location_range` when null: `bit_further` (was pass-all before)

#### 4. First Algorithm Run on Production
- Ran matching algorithm on 14 pool users (3 men, 11 women)
- Got 3 candidate matches for אור (#181)
- רון (#183) got zero — diagnosed: `desired_location_range: my_city` + באר שבע = no compatible women in city → location override feature built to address this

#### 5. Chat Prompt Improvements (context-system-info.txt)
- **User input anywhere**: Chat now knows users can write any preference/request anywhere in conversation and the system analyzes it all — not just in specific fields
- **Taste test channel**: Described accurately as style-focused (not just external appearance), with option to write external taste preferences there too
- **Photo approval process**: Chat explains that AI analysis narrows options, but before final match both sides see and approve each other's photos. No match without mutual approval.
- **Fallback for unanswered questions**: When chat doesn't know an answer, user repeats a question, or argues — chat can say it's still developing and refer to "עזרו לנו להשתפר" feedback screen where human team responds
- **Privacy note**: Chat explains conversations are AI-only, but feedback screen goes to human team
- **Pool entry requirements**: Fixed prompt to include conversation completion as a requirement (was missing — only mentioned profile details and photos)

#### 6. Bug Fix: Pipeline Filter Fields Not Showing
- Fields were fetched from DB in the query but not included in the response mapping object — all showed as "חסר"
- Fixed by adding all filter fields to the response builder

### Technical Notes
- `desired_location_range` (not `location_preference`) is the correct DB column name for location filter
- All 14 pool users are "User Experience Tester" type
- הינדי (#145) is a Couple Tester — was excluded from pool entry despite having a photo
- Prompt files loaded at startup via `fs.readFileSync` — changes require server restart (auto on deploy)

---

## Previous Session: 2026-06-28 (Admin Pipeline Improvements, Deleted Users, Bug Fixes)

### Deployment
- All changes pushed to main (production) and staging

### What We Did

#### 1. Pipeline Email & Message Fixes
- **Completed users email**: Fixed to use "מייל כניסה למאגר" template instead of welcome email
- **System message templates**: No-email users now get pre-filled messages (editable before saving):
  - New users: short welcome message
  - Completed/ready for pool: analysis done + pool entry
  - Couples: thank you + insights available
  - All gender-adaptive Hebrew

#### 2. Couples Stage Split
- Renamed "זוגות חדשים" → "זוגות לטיפול"
- Added "זוגות — לא דורשים טיפול" stage for handled couples
- Auto-return to active when couple has new activity (message/profile change) after being marked done
- New DB column: `couple_handled_at TIMESTAMPTZ`

#### 3. Pipeline Stage Reorder
- Moved "בתהליך (לא דורשים טיפול)" and "זוגות — לא דורשים טיפול" below "במאגר"
- Active stages on top, passive stages at bottom

#### 4. Deleted Users Tracking
- New `deleted_users` table: stores name, email, gender, age, city, type, dates, who deleted, chat count, pool/insights status
- Self-delete sends `?self=true` to distinguish from admin delete
- New admin tab "משתמשים שנמחקו" with full table view

#### 5. Email Status per User
- Each pipeline card shows all emails sent (subject + date/time)
- Shows "📵 לא מקבל/ת מיילים — הודעות מערכת" for no-email users
- Backend now returns full email history (not just latest)

#### 6. Admin User Detail — Hebrew Profile Fields
- Replaced English Registration/Preferences sections with Hebrew:
  - פרטים אישיים: שם, מין, גיל, מיקום, מצב משפחתי, ילדים, דת, עישון, גובה, מחפש/ת
  - העדפות: טווח גילאים, טווח מיקומים
  - הגדרות: אימייל, סטטוס מיילים, וואטסאפ + מספר, הסכמה לניתוח חיצוני

#### 7. Admin Photos Gallery Fixes
- Fixed photos not showing (API returns `{photos: [...]}`, not array)
- Download names: `userName-picture1.jpg` instead of random hash
- AI consent indicator next to photos title (✓/✗)

#### 8. Red Highlight Fix ("פעילות חדשה")
- Was comparing against `last_email_sent` (false positives for users without emails)
- Now uses `admin_processing_done_at` / `couple_handled_at` timestamps
- New DB column: `admin_processing_done_at TIMESTAMPTZ`

#### 9. Admin Page View Tracking Fix
- Admin preview of user screen was still registering as user page view
- Added `adminViewing` prop through App → NewChat → Insights
- All `trackPage` calls now guarded

#### 10. Admin Notes
- `admin_notes` text field per user (admin-only, users can't see)
- Inline edit with save/cancel on every pipeline card
- New DB column: `admin_notes TEXT`

#### 11. Manual Move to Completed
- "↑ העבר להשלימו" button on "בתהליך" users
- Sets `admin_force_completed` flag (bypasses chat completion check)
- New DB column: `admin_force_completed BOOLEAN`

#### 12. Ready for Pool — Photo Status
- Shows "📷 N תמונות" (green) or "📷 ללא תמונה" (red)
- External analysis checkbox only shown for users with photos

### New DB Columns
- `couple_handled_at` TIMESTAMPTZ
- `admin_processing_done_at` TIMESTAMPTZ
- `admin_notes` TEXT
- `admin_force_completed` BOOLEAN
- New table: `deleted_users`

#### 13. Completed Stage Split
- Split "השלימו את התהליך" into two stages:
  - **"השלימו את כל התהליך"** (`completed_all`): general + cognitive + taste all closed → full treatment (analysis, insights, pool email, mark_done)
  - **"כמעט השלימו (חסרים ערוצים)"** (`completed_partial`): only general chat closed → analysis + insights, NO pool email, reminder button instead
- Each completed card shows channel status: ✓/✗ כללי, ✓/✗ קוגניטיבי, ✓/✗ טעם

#### 14. User Management Agent — First Pipeline Run (Production)
- Built and tested agent pipeline run on production
- Agent reads all users from API, classifies by stage, takes actions
- Performed on production:
  - **יאנה #163**: verified insights quality (good), sent pool entry email, mark_done + checklist
  - **Netanela #153**: mark_done (per admin note — almost completed, move to pool path)
  - **חן #150**: wrote full personality insights (read all 110 messages), mark_done + checklist
- Insights written by Claude directly (not GPT API) — deep analysis, no conversation quoting
- Created `Docs/User Management Agent.md` — full agent specification

#### 15. Reminder Email Template
- New `buildReminderEmail` for completed_partial users — subject "תזכורת ממערכת One"
- Encourages completing remaining channels (cognitive/taste)
- Distinct from welcome and pool emails so admin can track which was sent

#### 16. External Analysis (Visual) — Agent Capability (In Progress)
- Agent can view user photos and score look traits (appeal, warmth, femininity, glamour, naturalness, fitness, style, skin tone, hair/eye details)
- Tested on 9 example users with consistent scoring
- Started production run on 15 ready_pool users with photos — viewed 7/15 before hitting context image limit
- **No scores were saved** — viewing only, scores to be entered in next session
- Remaining: ליה #169, טל #168, מורן #167, סתיו #165, הילה #161, לינוי #155, אביב #154, חן #150

### Next Session TODO
- Complete external analysis for all 15 ready_pool users (view photos + enter scores)
- Enter pool for users with completed external analysis
- Send pool entry emails

### New Files
- `Docs/User Management Agent.md` — agent spec with pipeline run, daily tasks, scheduling, advanced features

### Known Limitations
- Users marked as `admin_processing_done` before this session won't have `admin_processing_done_at` set (no red highlight until re-marked)
- Same for `couple_handled_at` on previously handled couples
- 4 users (תומר #173, סיון #166, אלמוג #164, פלג #158) stuck in "completed_partial" despite admin notes to move them back — requires manual intervention or `admin_force_not_completed` flag (not yet built)
- Staging has no RESEND_API_KEY — cannot test email sending there

---

## Previous Session: 2026-06-23–24 (Admin Pipeline Dashboard, Prompt Safety, Bug Fixes)

### Deployment
- All changes pushed to main (production) and staging

### What We Did

#### 1. Admin Pipeline Dashboard (replaces user_mgmt tab)
- New component `AdminPipeline.tsx` with 6 pipeline stages:
  1. **חדשים** — new users, send welcome email or message, mark as contacted
  2. **זוגות חדשים** — couple testers, couple-specific email, partner-in-system toggle
  3. **בתהליך** — contacted users still in chat, monitoring only
  4. **השלימו** — completed chat, sub-categorized (photo+details/photo/details/chat only), reanalyze + AI insights generation + checklist (analysis/insights/email) + mark done
  5. **מוכנים למאגר** — admin done, external analysis checklist, enter pool button, red highlight on new activity
  6. **במאגר** — in matching pool, red highlight on new activity
- Summary stats bar with counts per stage
- Click user name → opens UserDetail in Users tab
- New DB columns: `admin_contacted`, `admin_processing_done`, `admin_checklist` (JSONB), `partner_in_system`
- New backend routes: `POST /admin/users/:id/pipeline-action`, `POST /admin/users/:id/update-checklist`

#### 2. AI Insights Generation
- `POST /admin/users/:id/generate-insights` — builds prompt from ALL full conversations + trait scores
- Sends to GPT-4o, returns `summary_short` (2-3 sentences for insights header) + `summary_full` (6-10 paragraphs, detailed analysis)
- Saves to `personal_insights_short` and `personal_insights_full` in users table
- Prompt instructs: Hebrew, second person, professional-warm tone, covers personality, communication style, relationship needs, ideal match type

#### 3. Auto System Messages
- Couple testers with ≥1 chat message: auto-display thank you message + partner status + chat completion reminder
- Users with `email_updates=false` (and no WhatsApp): auto-display message about checking the app for updates
- Manual `admin_message` always takes priority over auto messages
- WhatsApp-approved users skip the no-email message

#### 4. Email Templates in Pipeline
- 3 templates: welcome (ברוכ/ה הבאה), pool entry (ניתוח הושלם), couples (תודה על השתתפות)
- All gender-adaptive Hebrew
- For no-email users: message composer (sets admin_message) instead of email button

#### 5. Critical Prompt Safety Fixes (triggered by user incident)
- **Problem**: Taste test chat told a user the profiles are "not real people" and referred him to Tinder/Bumble
- **Fix**: All prompts (taste-test, cognitive, general chat templates A/B/C/D/E, context-system-info, context-profile) now include:
  - System identity: One (joinone.io), MVP status, social media (Facebook + Instagram)
  - **Strict prohibitions**: never refer to other apps, never say user can't find someone here, never say profiles are fake/fictional, never say "I'm just a chatbot"
  - Taste test prompt fully rewritten: explains profiles as diagnostic tool, not "fake people"
- Added `SYSTEM_IDENTITY` constant in `promptTemplates.ts` shared across all templates

#### 6. Bug Fixes
- **Profile save**: PATCH `/users/:id` was missing `marital_status`, `has_children`, `religion`, `smoker` — users could edit but changes weren't saved
- **Admin page view tracking**: admin "צפייה במסך המשתמש" was registering as user page view — added `adminViewingUser` flag to prevent tracking
- **last_activity calculation**: was using `updated_at` which changes on admin actions — now uses only user messages + page views
- **WhatsApp status in admin**: shows "✓ אישר/ה וואטסאפ" next to "לא אישר/ה מיילים" when relevant

#### 7. Admin UI Improvements
- **Feedback badge**: red badge on "משוב ודיווחים" tab showing count of new reports since last visit (localStorage-based)
- **Photo gallery in UserDetail**: expandable thumbnail gallery near external traits, lightbox view, download all button
- **MVP disclaimer**: updated to "הצ׳אט עדיין נמצא בשיפור, ולכן ייתכנו ניסוחים פחות מדויקים או טעויות נקודתיות"

### Known Limitations
- Staging has no photos (separate Railway Volume from production)
- WhatsApp sending not implemented (fields exist, no API integration yet)
- Email sending requires RESEND_API_KEY (may not be set in staging)

---

## Previous Session: 2026-06-15–20 (Email, Analytics, OTP Login, UI Refresh)

### Deployment
- All changes pushed to main (production) and staging
- RESEND_API_KEY added to Railway variables (both environments)
- seedAdditionalTraits.ts run on production DB (Enneagram + Attachment + Gender Conformity)

### What We Did

#### 1. Email Sending via Resend
- Installed `resend` package, initialized from `RESEND_API_KEY` env var
- `POST /admin/users/:id/send-email` — send HTML email to specific user
- `POST /admin/send-email` — send to any address (free-form)
- Admin user detail: "Send Email" button with HTML editor + preview
- Admin "Send Email" tab: standalone composer with to/subject/HTML/preview + sent log
- Domain `joinone.io` verified in Resend

#### 2. Page View Analytics
- `page_views` table: user_id, page, viewed_at
- `POST /track-page` endpoint (fire-and-forget from frontend)
- Frontend tracks view changes (App.tsx) + screen changes (NewChat.tsx) + insight sub-views (Insights.tsx)
- Admin screens excluded from tracking
- Admin user detail: "Page Views" collapsible section with summary + recent visits
- Admin "Analytics" tab: pages table (views + unique users) + daily activity (30 days)
- Click any page row to expand and see who visited + when
- Registration date (created_at) shown as badge in user detail header

#### 3. OTP Email Login (code-based, no redirect)
- `otp_codes` table: email, code, expires_at, used
- `POST /auth/send-otp` — generates 6-digit code, sends styled email via Resend
- `POST /auth/verify-otp` — verifies code, finds/creates user, returns session
- AuthScreen: OTP replaces magic link for in-app browsers (Instagram/Facebook)
- 6 separate digit inputs with auto-advance, paste support, auto-submit on 6th digit
- "שליחה מחדש" and "שינוי אימייל" buttons
- Context-aware auth screen:
  - **In-app browser**: OTP email primary button, Google OAuth secondary (small gray)
  - **Regular browser**: Google OAuth primary, magic link secondary (unchanged)

#### 4. UI Refresh
- Landing page: full background image (background.png) instead of cover+gradient
- Tagline changed to "Meet as you are"
- Sidebar: light purple (#f4f2f8) instead of cream
- Buttons/cards/bubbles: white instead of cream (#FCF8F5)
- Active items: light gray (#f5f5f7) instead of soft purple (#f5f0fb)
- Darker text on landing page for readability

#### 5. Capacitor Native App (continued from previous session)
- Upgraded @capacitor/cli to v8, switched Node to 22.14.0
- `cap init` + `cap add android` — Android platform ready
- platform.ts, OAuth via system browser, deep link listener
- NOT YET TESTED on device — next steps in previous session's notes

#### 6. Production DB: New Trait Definitions
- Ran `seedAdditionalTraits.ts` on production — added 13 traits:
  - 9 Enneagram types
  - 3 Attachment styles (secure, anxious, avoidant)
  - 1 Gender conformity
- Users need re-analysis to populate new trait scores

---

## Previous Session: 2026-06-15 (Capacitor Native App Setup)

### What We Did

#### Capacitor Initialization
- Upgraded `@capacitor/cli` from v6 to v8 (to match `@capacitor/core` v8)
- Switched Node to v22.14.0 (required by Capacitor CLI v8)
- Ran `npx cap init "One" "io.joinone.app" --web-dir dist`
- Installed `@capacitor/android` and ran `npx cap add android`
- Configured `capacitor.config.ts`: `androidScheme: 'https'`, `iosScheme: 'https'`, SplashScreen settings

#### Platform Detection & Native API Support
- Created `frontend/src/lib/platform.ts`:
  - `isNativeApp()` — detects Capacitor native shell
  - `getApiBaseUrl()` — returns `https://joinone.io` for native, `''` for web
  - `getOAuthRedirectUrl()` — returns appropriate redirect URL per platform
- Updated `api.ts` — `apiFetch()` now prefixes base URL for native (relative paths don't work in WebView)
- Updated `AuthCallback.tsx` — all `/auth/*` fetch calls use `getApiBaseUrl()`
- Updated `App.tsx` — `/auth/sync` and `/api/login` calls use `getApiBaseUrl()`

#### Native OAuth Flow
- `AuthScreen.tsx`:
  - OAuth opens via `@capacitor/browser` (system browser) on native instead of `window.location.href`
  - Landing page and PWA install screens skipped when `isNativeApp()`
- `App.tsx`:
  - Added `appUrlOpen` deep link listener (via `@capacitor/app`) to catch OAuth callback
  - `shouldShowPWAInstall()` returns `false` for native

#### Android Configuration
- `AndroidManifest.xml`: Added intent-filter for `https://joinone.io/auth/callback` deep link with `autoVerify="true"`

### Build Status
- Frontend builds successfully, `npx cap sync android` completed
- Android project at `frontend/android/`

### Next Steps (To Resume Later)
1. **Android Studio** — `npx cap open android` → test on emulator/real device
2. **App icons** — Generate platform-specific sizes from logo, replace defaults in `android/app/src/main/res/mipmap-*`
3. **Supabase Dashboard** — Add `https://joinone.io/auth/callback?source=capacitor` to allowed redirect URLs
4. **assetlinks.json** — Upload to `joinone.io/.well-known/assetlinks.json` for Android deep link verification (needs SHA-256 fingerprint from signing key)
5. **Signing key** — Generate release keystore for Google Play
6. **iOS** — `npx cap add ios` (requires macOS for build/test)
7. **Status bar** — Configure `@capacitor/status-bar` styling (color, overlay)
8. **Splash screen** — Design and add splash screen assets
9. **Test full flow** — Auth → chat → sidebar → insights on native
10. **Google Play** — Build signed APK/AAB, upload to Play Console (plan already documented)

---

## Previous Session: 2026-06-12–15 (UI Redesign + Branding + Landing Page + In-App Browser + Dark Mode Tracking)

### Deployment
- All changes pushed to both main (production) and staging

### What We Did

#### 1. New Branding — Logo & Icons
- **New logos**: roundLogo (round heart), nameLogoTrans (name logo with transparency) — replaced old heartIcon everywhere
- **Custom-designed icons** replace all emoji icons (sidebar, chat buttons, Q&A bubbles, insight cards)
- **All icons are transparent (RGBA)** — verified with color type byte check
- **PWA app icon**: replaced with logoRound (icon-192/512), apple-touch-icon updated
- **manifest.json**: theme_color updated to lilac (`#8b7ba8`)

#### 2. Color Palette Updates
- **Completed channel badges**: green → lilac (`#8b7ba8`)
- **User chat bubble**: indigo → lilac (`#8b7ba8`)
- **Recommendation/system message backgrounds**: blue-tinted → soft purple (`#f5f0fb`)
- **Dashboard card ("מה למדנו עליך")**: background → cream (`#FCF8F5`)
- **Header**: shows nameLogoTrans instead of "One" text
- **Recommendation border**: indigo → lilac (`#8b7ba8`)

#### 3. Landing Page (Pre-Auth)
- **New welcome screen** with cover image (black & white couple on beach)
- Cover image fades via gradient into warm gray background (`#e8e4e0 → #f7f5f3 → #fff`)
- Logo + "ברוכים הבאים ל-One" + 6 numbered onboarding steps with lilac badges
- Onboarding text matches exact copy from instructions file
- "בהצלחה, צוות One" + CTA button
- Tagline: "One who truly fits"
- **Auth loop fix**: sessionStorage tracks seen_landing and seen_pwa to prevent loops after Google OAuth redirect

#### 4. Screen Redesigns
- **ProfileSetup**: logo at top, card sections with lilac borders/shadows, lilac checkboxes, notifications section with lavender background
- **ConsentScreen**: logo at top, card layout with lilac borders, lilac links/checkboxes
- **PWAInstallFlow**: redesigned for all scenarios:
  - **In-app browser** (Instagram/Facebook): dark card with "Open in external browser" instructions
  - **Samsung Internet**: step-by-step install instructions (☰ → Add page to → Home screen) with numbered lilac badges
  - **iOS Safari**: share → Add to Home Screen instructions
  - **Chrome Android**: native install button with retry timer (500ms/1.5s/3s)
  - Skip button is subtle text link to encourage installation
  - PWA install shown before auth for all mobile users
- **Auth screen**: padding fix for logo clipping, in-app browser tip at bottom

#### 5. In-App Browser Handling
- Detection: `FBAN|FBAV|Instagram|LinkedInApp|Line` in user agent
- Auth screen shows tip: "לחצו על ⋯ → Open in external browser"
- Unified instructions for iOS/Android in Instagram

#### 6. Dark Mode
- Explored dark mode icon wrapping (cream circles in dark, transparent in light) — **removed** because the app doesn't have full dark mode support yet
- **Dark mode tracking added**: `dark_mode` boolean column in users table, sent via `getDeviceInfo()` on auth/sync, visible in admin with 🌙 badge

#### 7. Text Changes
- "מה ה-AI למד עליך?" → "מה למדנו עליך" (insight drip feed title)
- Tagline: "Find your one perfect match" → "One who truly fits"
- PWA subtitle: custom text about adding to home screen before app stores

### Files Modified
- `frontend/src/NewChat.tsx` — icons, colors, drip feed title, dashboard card bg
- `frontend/src/AuthScreen.tsx` — landing page, logos, in-app browser, tagline, auth loop fix
- `frontend/src/PWAInstallFlow.tsx` — redesigned install screens, in-app browser detection, Samsung instructions
- `frontend/src/ProfileSetup.tsx` — card layout, lilac accents
- `frontend/src/ConsentScreen.tsx` — logo, card layout, lilac accents
- `frontend/src/App.tsx` — dark_mode in getDeviceInfo
- `frontend/src/AdminView.tsx` — dark mode 🌙 badge
- `frontend/index.html` — apple-touch-icon updated
- `frontend/public/manifest.json` — theme_color updated
- `backend/src/index.ts` — dark_mode stored on auth/sync
- `backend/src/schema.pg.ts` — dark_mode column migration

### Files Created
- `frontend/public/icons/` — 17 custom transparent (RGBA) icons
- `frontend/public/icons/sidebar/` — cream-background icon versions
- `frontend/public/roundLogo.png`, `nameLogoTrans.png`, `coverMainScreen.png`
- `frontend/public/logoRound.png`, `icon-192.png`, `icon-512.png` (PWA icons)

### DB Changes
- `users.dark_mode BOOLEAN DEFAULT FALSE` — tracks user's dark mode preference

### Key Decisions
- Dark mode icon wrapping removed — needs full app dark mode support first
- Landing/PWA screens use sessionStorage to prevent auth redirect loops
- PWA install shown before auth (not after) for all mobile users
- Samsung Internet gets manual install instructions (no beforeinstallprompt support)
- All icons truly transparent (RGBA verified) — no cream/white background baked in

### Next Up: Capacitor Native App
- Plan ready for wrapping the web app with Capacitor for Android + iOS
- Capacitor dependencies installed (`@capacitor/core`, `@capacitor/cli`, `@capacitor/app`, `@capacitor/browser`, etc.)
- Still need: `npx cap init`, platform setup, OAuth deep links, API base URL for native, CORS, Supabase redirect URL config
- iOS builds require macOS — Android can be done on Windows
- Continue in a new session

---

## Session: 2026-06-10 (Enneagram + Attachment + Personal Insights + Bug Fixes)

### Deployment
- All changes pushed to both main (production) and staging

### What We Did

#### 1. New Analysis Traits — Enneagram, Attachment, Gender Conformity
- **9 Enneagram types** added to MBTI prompt with detailed per-type instructions (signals, non-signals, score ranges)
- **3 attachment styles** (secure/anxious/avoidant) added to emotional profile prompt
- **Gender conformity** trait added to personal style prompt (gender-specific scoring criteria)
- Seed script `seedAdditionalTraits.ts` created and run on both DBs — 13 new trait_definitions
- Analysis agent updated: "Enneagram" group runs with MBTI prompt group
- `safeOutputLayer.ts`: Enneagram type+wing computation, attachment compound labels (e.g., "בטוח-חרדתי")

#### 2. Matching Algorithm Updates
- New `enneagram` category (weight 0.5) with `score_enneagram` column in candidate_matches
- Attachment styles added to `emotionality` category
- Gender conformity added to `vibe` category
- matchStage1: simplified filter logic

#### 3. Personal Insights (Admin-Written)
- 3 new DB columns: `personal_insights_short`, `personal_insights_full`, `analysis_completed`
- **Admin**: PersonalInsightsEditor for all users — short text, full text, "ניתוח הושלם" toggle
- **Insights screen**: "ניתוח עוד לא הושלם" yellow notice when incomplete, short summary at top, full text as expandable card with dedicated detail view
- **Home drip feed**: small gray notice when analysis not completed (inside card, not standalone banner)
- **qa_about_me chat**: full personal insights injected as expert analysis context
- **API**: GET /users/:id/personal-insights endpoint

#### 4. Insights Screen Enhancements
- Enneagram detail screen: type + wing display, top 5 types with score bars
- Attachment detail screen: dominant style, compound labels, all styles with scores
- Admin: Enneagram type, attachment style, gender conformity in user profile
- Drip feed expanded from 3 to 5 rotations (includes enneagram + attachment)
- "← לתובנות נוספות" link at bottom of each detail view

#### 5. Taste Test Fixes
- **Follow-up questions strengthened**: mandatory for short responses (סבבה, אחלה, לא), skip only if 3+ detailed sentences
- **Gender question offset**: when looking_for_gender unknown, first message is gender question — all phase thresholds shift by 1
- **Deal-breaker questions**: 2 new questions before profiles (lifestyle + life stage), profileStartMsg raised to 5
- **hasPriorTasteInfo disabled**: all users get full question flow

#### 6. Post-Close Bubbles Fix
- **Root cause**: taste_closed used `tasteCount >= 6` which triggered after deal-breaker questions (before any profiles)
- **Fix**: cognitive_closing_stage and taste_closing_stage now persisted to DB (in topic_injection_counts) when chatManager returns closingStage=3
- Status endpoint reads saved closing states instead of message count thresholds
- has_taste_info and has_cognitive aligned with saved closing states
- Legacy fallbacks: cognitiveCount>=7 for cognitive, tasteCount>=25 for taste (pre-fix users)
- Fixed TS build error: hasTasteInfo moved after convState declaration

#### 7. Bug Fixes from Testing
- **Logo**: borderRadius "50%" → 6px (was circle in square, now rounded square)
- **JS Error on iPhone**: global error catcher now dev-only (localhost), "Script error." suppressed everywhere (cross-origin Supabase SDK)
- **Device dedup in admin**: dedup by device+pwa (was including date, causing duplicates per day), first_seen/last_seen tracking
- **iOS keyboard**: visualViewport resize listener scrolls input into view when keyboard opens
- **"חזרה למסך הראשי"**: small gray button below chat input area

#### 8. HowItWorks Page
- Added step 6: "ומה קורה אם החיבור לא הצליח?" with re-matching explanation
- Step 5: expanded text about no compromise on mediocre matches

### Files Modified
- `backend/src/agents/analysis/agent.ts` — Enneagram group mapping
- `backend/src/agents/analysis/prompts/mbti-system.txt` — 9 Enneagram types + instructions
- `backend/src/agents/analysis/prompts/emotional-profile-system.txt` — 3 attachment styles
- `backend/src/agents/analysis/prompts/personal-style-system.txt` — gender_conformity trait
- `backend/src/agents/conversation/chatManager.ts` — taste test fixes, personal insights context
- `backend/src/index.ts` — personal-insights API, closing state persistence, PATCH fields, status fixes
- `backend/src/matchStage1.ts` — filter simplification
- `backend/src/matchStage2.ts` — enneagram category, attachment/gender_conformity in categories
- `backend/src/safeOutputLayer.ts` — enneagram/attachment computation
- `backend/src/schema.pg.ts` — score_enneagram, personal_insights columns
- `frontend/src/AdminView.tsx` — PersonalInsightsEditor, enneagram/attachment display, device dedup
- `frontend/src/AuthScreen.tsx` — logo borderRadius fix
- `frontend/src/Insights.tsx` — enneagram/attachment detail views, personal insights display
- `frontend/src/NewChat.tsx` — home button, iOS keyboard, drip feed notice, analysis status
- `frontend/index.html` — error catcher dev-only + Script error suppression

### Files Created
- `backend/src/seedAdditionalTraits.ts` — seed 13 new trait definitions

### DB Changes
- `candidate_matches.score_enneagram` — new column
- `users.personal_insights_short` — admin-written short text
- `users.personal_insights_full` — admin-written full text
- `users.analysis_completed` — boolean toggle
- `topic_injection_counts.cognitive_closing_stage` — persisted closing state
- `topic_injection_counts.taste_closing_stage` — persisted closing state

### Key Decisions
- Enneagram runs with MBTI prompt (same analysis call) to save tokens
- Attachment styles in emotionality category (affects matching), not separate category
- Personal insights: admin-written, not auto-generated — gives control over quality
- "ניתוח הושלם" is a toggle (reversible), not one-time
- Never deploy to production without explicit user instruction

#### 9. qa_about_me Chat — Calibration Questions Flow
- **Structured flow**: opinion → offer calibration questions → user accepts/declines → 3 questions → close
- **5 question banks** (3 questions each): MBTI (E/I, T/F, J/P), Enneagram (coping, fear, group role), Values/Schwartz (security vs openness, achievement vs universalism, tradition vs self-direction), Big Five (neuroticism, conscientiousness, openness), Attachment (distance, intensity, vulnerability)
- **Per-round state**: each topic discussion is a separate "round" — closing message resets state for next topic
- **Topic detection**: scans only current round's user messages (not entire history) to avoid cross-contamination
- **Strict prompt structure**: "מבנה ההודעה — חובה לעקוב בדיוק" with explicit allowed/forbidden lists per step
- **Auto-close**: after calibration questions or after 4 general messages
- **Closing message**: "מריץ את הניתוח מחדש בהתאם למידע החדש"

#### 10. QA Chat — max_tokens Fix
- QA channels (qa_system, qa_about_me, etc.) raised from 300 → 600 tokens
- Fixes long system explanations getting cut off mid-sentence

#### 11. Visual Matching Explanation
- Updated context-system-info.txt with detailed visual matching process
- AI photo analysis with consent, taste matching between sides, photo sharing on match

#### 12. Old Users Reset (Staging)
- Initialized user_chat_summaries for old users (Nadav, נטלי שבתאי, אנה) on staging
- Empty summary + conversation state allows them to start fresh new_chat flow
- Old interviewer/psychologist messages preserved for future analysis

---

## Previous Session: 2026-06-08–09 (Major UX Overhaul — Waiting State + Insights + Q&A Channels + Registration)

### Deployment
- All changes pushed to both main (production) and staging

### What We Did

#### 1. Enhanced Insights Screen (Insights.tsx — full rewrite)
- Replaced inline accordion with dedicated detail screens per section (MBTI, Values, Big Five)
- Main view shows summary cards with "הרחבה →" button
- MBTI detail: type description, alternate type detection (borderline dimensions), relationship meaning per type, compatibility chart (ideal/good/challenging types for all 16 MBTI types)
- Schwartz Values detail: strong values (>60) with score bars + relationship context, weak values (<40) with explanation
- Big Five detail: all 5 traits including neuroticism (renamed "רגישות רגשית" with respectful framing), high/mid/low levels, per-trait relationship context
- "לא דייקנו לדעתך?" disagree section opens qa_about_me chat channel
- New initialView prop — drip feed links open specific detail screen directly
- Sidebar "תובנות על עצמי" always resets to main view

#### 2. Separate Q&A Chat Channels (4 new channels)
- qa_about_me — "מה למדת עליי עד עכשיו?" (only shown after analysis runs)
- qa_system — "איך אתה מוצא לי התאמה מדויקת?"
- qa_general — "יש לי שאלה לגבי התהליך"
- qa_insights — "דיון על תובנות" (opened from Insights disagree bubble, routes to qa_about_me)
- All use qa_ prefix (excluded from personality analysis — buildAnalysisTranscript uses LIKE 'new_chat%')
- Each channel has separate history, loads on mount, shown in admin transcript tabs
- Fixed full-transcript endpoint to return qa_ channels with correct chat_type (was falling to "interviewer" default)

#### 3. Enriched AI Chat Context
- qa_about_me/qa_insights: receives both safe profile data AND conversation summary
- Detailed instructions for discussing insights: ask probing questions, suggest MBTI alternatives, reach conclusions together
- qa_system/qa_general: receives system context with explicit instruction to answer FROM provided info
- Strengthened profile prompt: AI shares MBTI/values/Big Five directly, never suggests external tests, calls neuroticism "רגישות רגשית"

#### 4. Post-Completion Dashboard (home screen, below existing all-done message)
- Progress Pulse: "האלגוריתם בעבודה" with scanned profiles count + pool size
- Insight Drip Feed: rotating card (MBTI → Values → Big Five) with "לקריאת הניתוח המלא" linking to specific detail screen
- Fine-Tuning Question: single pet compatibility question with chip buttons
- Feedback Footer: "מסך המשוב שלנו" as visible link
- Dashboard only shows when profile is complete; insight drip + fine-tuning show after all chats done
- Couples see insight drip feed too; couples skip "צעד אחרון" message

#### 5. Progress Bar
- Shows below welcome text after user starts chatting
- 4 step indicators: שיחת היכרות, סגנון חשיבה, ניתוח טעם, השלמת פרטים
- Visual: ✅ done / 🔵 active / ⚪ pending with labels
- Progress: 5% first messages → 15% mid-chat → 30% done per channel + 10% profile
- Green 100% badge when everything complete

#### 6. Home Screen Recommendations Redesign
- "המלצת המומחה" → "📊 איפה אנחנו עומדים?" with gender-adapted text (לחץ/לחצי)
- Clickable links to next step (not just text instructions)
- "בוא נמשיך" button shows green ✓ + "חזרה לשיחה" when chat closed
- Welcome text hides "how it works" paragraph after all chats complete
- Profile incomplete: differentiated messages for "only photo missing" vs "photo + details missing"

#### 7. Bubble Styling Split
- Step bubbles (start/continue, cognitive, taste): solid border, full size
- Q&A bubbles (system, question, about me): separated below with divider, smaller font (12px), normal border
- "מה למדת עליי" only shown after analysis_run_count > 0

#### 8. "How It Works" Page + Brand Language
- New sidebar screen "איך המערכת עובדת?" with full process + science explanation
- Brand language alignment: "פרופיל" → "מפה אישיותית"/"מאפיינים"/"תמונת מצב"
- Professional tone: מנגנוני ויסות, עיבוד מידע, הלימה
- MBTI as supplementary tool, Big Five + Schwartz as research-backed
- Algorithm trained on real couples data
- AI rules: no "פרופיל" word, gender-adapted language, algorithm secrecy policy

#### 9. System Prompt Overhaul (context-system-info.txt)
- Full rewrite aligned with Gemini suggestions + brand language
- Theories: Big Five, Schwartz, MBTI (supplement), cognitive profile, attachment, communication, cultural, conflict
- "When will I get a match": no compromise on mediocre matches, pool growth = faster, no specific timeline
- Match pool entry: requires completed profile details + photos in "הפרטים שלי"

#### 10. Profile Prompt Enhancement (context-profile.txt)
- AI shares MBTI type, Schwartz values, Big Five results proactively
- Never suggests external personality tests
- Neuroticism discussed as "רגישות רגשית" — framed as strength

#### 11. Photo Privacy Explanation
- Added explanation block below photo upload in ProfileEdit
- Three points: full privacy, targeted exposure only, mutual visual approval required

#### 12. Profile Completeness Fix
- has_profile_details now requires ALL fields: age, city, height, looking_for_gender, desired_age_min/max, desired_height_min/max, plus at least 1 photo (was only checking age + city + photo)

#### 13. Admin Enhancements
- test_user_type dropdown in user detail (switch between UX Tester / Couple Tester / none)
- Q&A channels visible in transcript tabs with colors
- Fixed full-transcript chat_type mapping for qa_ prefix

#### 14. Backend — New Endpoints
- GET /users/:id/matching-progress — dashboard data (pool size, scanned profiles)
- GET /users/:id/detailed-traits — full trait data for Insights (all scores, MBTI dimensions, alternate type)
- POST /users/:id/fine-tune-answer — save fine-tuning question answer
- Status endpoint now returns analysis_run_count and gender

#### 15. User Copy Script
- Created backend/copy-user-to-staging.js — copies user + all related data from production to staging
- Usage: node copy-user-to-staging.js <user_id_or_name>
- Copies: users, conversation_messages, user_chat_summaries, user_traits, user_look_traits, user_photos, analysis_runs, token_usage, bug_reports

### Files Modified
- `frontend/src/NewChat.tsx` — Progress bar, recommendations, bubbles, dashboard, channels, welcome text
- `frontend/src/Insights.tsx` — Full rewrite with detail screens
- `frontend/src/ProfileEdit.tsx` — Photo privacy explanation
- `frontend/src/AdminView.tsx` — Q&A transcript tabs, test_user_type dropdown
- `backend/src/index.ts` — New endpoints, profile completeness, transcript fix, status fields
- `backend/src/safeOutputLayer.ts` — getDetailedUserProfile, neuroticism addition
- `backend/src/agents/conversation/chatManager.ts` — Q&A channel routing, enriched context
- `backend/src/agents/conversation/prompts/context-profile.txt` — Enhanced instructions
- `backend/src/agents/conversation/prompts/context-system-info.txt` — Full rewrite with brand language

### Files Created
- `backend/copy-user-to-staging.js` — User data copy script

### New DB Fields Used (via status endpoint)
- analysis_run_count (existing column, now exposed)
- gender (existing column, now in status response)

#### 16. Profile Completeness Fix
- `has_profile_details` now requires ALL fields: age, city, height, looking_for_gender, desired_age_min/max, desired_height_min/max + photo (was only age + city + photo)

#### 17. Automatic Retry on Chat Messages
- If message send fails (network/deploy), retries up to 2 more times with 3s delay
- Error shown only after all retries exhausted — transparent to user

#### 18. Sidebar Reorder
- "איך המערכת עובדת?" moved to third position (after מסך ראשי and חזרה לשיחה)

#### 19. Q&A Prompt Strengthening
- qa_general/qa_system: explicit instruction to answer FROM provided context
- Specific reinforcement for wait-time questions (no mediocre matches, pool growth, no timeline)

#### 20. Major Improvement to qa_about_me Chat Quality
- Replaced `getSafeUserProfile` (only >60 scores) with `formatRichProfileForChat` (all scores)
- AI now receives: all Big Five (5 traits incl. neuroticism), all Schwartz values (11), MBTI dimensions with descriptive labels, safe positive traits (>65)
- Pulls 15 recent user messages as citable conversation excerpts
- AI instructed to never show numbers — translate to descriptive language ("גבוה מאוד", "מאוזן", "נמוך יחסית")
- Separate instructions: "מה למדת עליי" allows elaboration; "disagree" flow is shorter and focused
- New `SAFE_POSITIVE_TRAITS` list: curated traits safe to share when high (e.g., emotional intelligence, warmth, self-awareness)
- New helper functions: `scoreToLevel()`, `mbtiDimensionDescription()`

#### 21. Removed After Testing
- **Progress bar** — removed entirely (step indicators + percentage)
- **Dashboard progress pulse** — removed (scanned profiles count)
- **Fine-tuning question** — removed (pet compatibility chips)
- These features were built, tested, and intentionally removed based on UX feedback

#### 22. Post-Completion UI Polish
- All bubbles shrink to small size (11px font) when all chats are complete
- 🎉 celebration emoji added to "כל השלבים הושלמו בהצלחה!"
- Q&A bubbles separated below step bubbles with divider line

#### 23. User Data Copy Script
- Created `backend/copy-user-to-staging.js` for copying users between environments
- Successfully used to copy הינדי (#145) from production to staging for testing

### Key Design Decisions
- Q&A channels use qa_ prefix (not new_chat_) to exclude from personality analysis
- Disagree from Insights routes to qa_about_me (shared channel, not separate qa_insights)
- Brand language: "מפה אישיותית" not "פרופיל", professional but warm tone
- Neuroticism renamed "רגישות רגשית" with positive framing throughout
- Progress bar, dashboard pulse, and fine-tuning removed after testing — didn't add enough value
- AI gets full scores internally but never exposes numbers to user — descriptive language only

#### 24. Registration & Consent Improvements
- ProfileSetup: email notification checkbox (default on) + WhatsApp/SMS checkbox with phone input
- ConsentScreen: replaced generic consent with "קראתי ואני מסכים/ה לתנאי השימוש ולמדיניות הפרטיות" with links to /terms and /privacy
- Settings: added terms + privacy links at bottom

#### 25. Sensitive Personal Details (ProfileEdit)
- New compact section: marital status (single/divorced/married), children (yes/no), religion (jewish/muslim/christian/other), smoking
- 2×2 grid layout with small selects
- 4 new DB columns: marital_status, has_children, religion, smoker

#### 26. Profile Privacy Notes
- "עליי" section: "הפרטים שלך לא חשופים למשתמשים אחרים..."
- "מה אני מחפש/ת" section: "הנתונים לא יופיעו בשום מקום..."

#### 27. Device Tracking — All Devices
- New DB column: devices_seen (JSONB array) accumulates all unique device+pwa combinations
- Admin table shows all devices per user (not just last)
- PWA install detection via standalone mode in devices_seen

#### 28. Home Screen Polish
- Removed input area from home screen, replaced with MVP feedback text at bottom
- "להסבר המלא על המערכת והתהליך ←" link below welcome text
- Recommendation links: underline only (no blue color)
- Menu button: background + purple badge dot for visibility
- Bubbles shrink further after all chats complete (10px font)
- 🎉 celebration emoji on completion message
- HowItWorks page: updated process text with chat breakdown, photo privacy details, match celebration

### Known Issues / Next Steps
- **Future insight types**: Enneagram + attachment style (second analysis run)
- **Fine-tuning questions**: design decision pending — static bank vs dynamic based on missing data

---

## Previous Session: 2026-06-07 (iOS Fixes + Device Tracking + UI Updates)

### Deployment
- All changes pushed to both main (production) and staging

### What We Did

#### 1. iOS Standalone (PWA) Safe-Area Fix
- Added `safe-area-inset-top` padding to main container, sidebar, auth screens, consent screen
- iOS PWA was cutting off the top (header/menu inaccessible) — now respects notch/status bar
- Sidebar mobile: positioned below safe area

#### 2. iOS Standalone Keyboard Fix
- Problem: when tapping input, entire screen jumped up hiding the chat
- Tried multiple JS approaches (visualViewport resize, scrollTo lock, transform offset) — all caused worse issues
- Solution: CSS-only `position: sticky` on input area for iOS standalone mode — works cleanly

#### 3. Desktop Layout — Wider Sub-Screens
- ProfileEdit: maxWidth 520 → 720px
- Insights: maxWidth 600 → 720px
- Settings: 400 → 560px (desktop only via CSS class)
- Feedback: 500 → 560px (desktop only)
- ConsentScreen: 400 → 560px
- ProfileSetup: 600 → 680px
- Mobile unchanged — CSS classes only activate above 769px

#### 4. Device Tracking (Admin)
- New DB columns: `last_device` (TEXT), `pwa_installed` (BOOLEAN)
- Frontend sends device info (iphone/android/desktop + standalone detection) on every auth sync
- Admin table shows new "Device" column: 🍎 iphone / 🤖 android / 🖥️ desktop + "(PWA)" badge
- Updates on every login — always shows last device used

#### 5. Home Screen Text Updates
- Welcome text: new copy explaining the One process (AI chat → one precise match)
- Removed old MVP disclaimer with bug report link
- All-done message (non-couples): explains system is analyzing + MVP stage + quality over speed
- Couples keep their existing all-done message

#### 6. Google OAuth on Safari — Enabled
- Removed Safari/iOS hiding of Google OAuth button — now shown to all browsers
- Tested and confirmed working on iPhone Safari

### Files Modified
- `frontend/src/NewChat.tsx` — Safe-area, keyboard fix, desktop widths, welcome text, all-done message
- `frontend/src/AuthScreen.tsx` — Safe-area padding, removed Safari OAuth hiding
- `frontend/src/ConsentScreen.tsx` — Safe-area + wider maxWidth
- `frontend/src/ProfileSetup.tsx` — Wider maxWidth
- `frontend/src/ProfileEdit.tsx` — Wider maxWidth
- `frontend/src/Insights.tsx` — Wider maxWidth
- `frontend/src/App.tsx` — getDeviceInfo() helper, send in auth sync
- `frontend/src/AuthCallback.tsx` — Send device info in auth sync
- `frontend/src/AdminView.tsx` — Device column in user table
- `backend/src/index.ts` — auth/sync accepts device/pwa_installed, saves to DB
- `backend/src/schema.pg.ts` — last_device + pwa_installed columns

### DB Columns Added (users table)
- `last_device TEXT` — iphone / android / desktop
- `pwa_installed BOOLEAN DEFAULT FALSE`

---

## Previous Session: 2026-06-03 (Google Play + Legal Pages)

### What We Did

#### 1. Privacy Policy & Terms of Service Pages
- Created `frontend/public/privacy.html` — full Hebrew privacy policy
- Created `frontend/public/terms.html` — full Hebrew terms of service
- Added backend routes (`/privacy`, `/terms`) before SPA catch-all — static HTML, no auth, crawlable
- Deployed to production: https://joinone.io/privacy, https://joinone.io/terms

#### 2. Google OAuth on Safari — Test & Revert
- Tried enabling Google OAuth on Safari for staging (hide only on production)
- Didn't work on Safari — reverted to original behavior (hidden on all Safari/iOS)

#### 3. Google Play Publishing — Plan Created (On Hold)
- User has verified Google Play Developer account
- Created detailed plan: `Docs/GOOGLE_PLAY_PLAN.md`
- Approach: TWA (Trusted Web Activity) wrapping existing PWA via Bubblewrap
- Reason: Chrome's WebAPK has old targetSdkVersion causing security warnings on Android 14+
- Path: AAB build → assetlinks.json → Closed testing (20 testers, 14 days) → Production release
- **On hold**: LambdaTest confirmed PWA install works clean on Galaxy S24 Ultra + S26 Ultra — the original warning was likely Play Protect caching on user's old device, not a real issue for new users
- Installed `@bubblewrap/cli` globally, created empty `twa/` folder — ready to resume when needed
- Google Play still valuable for discoverability + credibility even without the security warning issue

### Files Created
- `frontend/public/privacy.html` — Privacy policy page
- `frontend/public/terms.html` — Terms of service page
- `Docs/GOOGLE_PLAY_PLAN.md` — Google Play publishing plan

### Files Modified
- `backend/src/index.ts` — Added /privacy and /terms routes

---

## Previous Session: 2026-06-02 (MVP UI Overhaul)

### Deployment
- All changes tested on staging, then pushed to both main (production) and staging on 2026-06-02

### What We Did

#### 1. Mobile Safari Viewport Fix
- **Root cause**: `100vh` on Safari includes browser chrome (address bar + toolbar), causing chat to overflow
- Changed to `100dvh` + `position: fixed` on container
- Added `visualViewport` resize handler for virtual keyboard (scroll-into-view, not resize)
- `viewport-fit=cover` + `safe-area-inset-bottom` for notched iPhones
- `flexShrink: 0` on header/input to prevent layout collapse

#### 2. UI Polish — Sidebar Badges, Header, Typing, Transitions
- **Sidebar badges**: ✓ green checkmark on completed channels + "הפרטים שלי" when profile complete
- **Home screen badges**: green border + ✓ on completed suggestion buttons (cognitive, taste)
- **Header title**: shows current screen/channel name (שיחת היכרות / סגנון חשיבה / הגדרות / etc.)
- **Typing indicator**: animated bouncing dots instead of static "..."
- **Screen transitions**: fade-in + slide animation when switching screens

#### 3. Mobile Logout
- User avatar in header (mobile only) opens dropdown with "התנתק" button
- Click-outside overlay to dismiss dropdown

#### 4. Recommendation Logic Fixes
- Fixed: `closedChannels` now reads `cognitive_closed` and `taste_closed` from status API (not just `chat_closed`)
- Fixed: `chatClosed` implies `conversationAdvanced` — user who finished all topics gets cognitive recommendation even with low `summary_fields`
- Backend: `chat_closed` now true when `closing_stage >= 1` OR `topic_index >= 14`

#### 5. Merged ProfileEdit + ProfileView → Single "הפרטים שלי" Screen
- Combined photos + personal details + preferences into one screen with 👤 icon
- Removed "פרופיל" sidebar item and `ProfileView` component
- **Photos redesign**: grid 3×2 (104px tiles), tap-to-select with purple highlight, "הסרת תמונה" button overlay (no permanent X), upload "+" tile with "הוספה" text, photo counter (X/6)
- Cards with subtle `boxShadow` instead of borders, rounded corners (16px)
- Consent modal updated to match new design language

#### 6. "עזרו לנו להשתפר" — Feedback Screen (was "דווח על באג")
- Sidebar: ✨ icon, renamed to "עזרו לנו להשתפר"
- Category chips: 🐛 משהו לא עובד / 💡 רעיון / 💬 שיתוף כללי / ⚙️ בקשה מהמערכת
- Dynamic textarea placeholder per category
- Category prefix `[bug]`/`[idea]`/`[general]`/`[request]` in report_text
- **Admin**: tab renamed to "משוב ודיווחים", filter chips with counts, category badge per report

#### 7. ProfileSetup Improvements
- Added age + city fields (in one row) after name
- City autocomplete with datalist (same as ProfileEdit)
- Don't pre-fill name from OAuth/email — user enters their own name
- Default `desired_location_range` changed to `bit_further`
- Title: "נתוני פתיחה" with subtitle "כמה פרטים טכניים, כדי שהמערכת תדע לכוון לאנשים הרלוונטיים עבורך."

#### 8. Location Range Options Updated
- "העיר שלי בלבד" (`my_city`)
- "האזור שלי בלבד" (`my_area`)
- "האזור שלי + מרחק נסיעה סביר" (`bit_further`) — **new default**
- "כל הארץ" (`whole_country`)
- DB migration: `ALTER TABLE users ALTER COLUMN desired_location_range SET DEFAULT 'bit_further'`

#### 9. Settings Screen Fix
- Fixed missing `/api` prefix on 3 fetch calls (load, save, delete) — requests were going to Vite instead of backend

#### 10. Auth Screen Updates
- Tagline: "Find your one perfect match" (was "Find your perfect match")
- Heart logo bubble (22px, round) after tagline text

#### 11. Home Screen Disclaimer Updated
- New MVP text explaining system is in early version
- Clickable link "✨ עזרו לנו להשתפר" navigates to feedback screen

#### 12. Consent Screen Fix
- Fixed missing `/api` prefix on PATCH call — consent was failing silently

#### 13. City Hint Text
- Added "אם העיר שלך לא מופיעה — אפשר לבחור עיר קרובה" under city field in both ProfileSetup and ProfileEdit

### Files Modified
- `frontend/src/NewChat.tsx` — Viewport fix, badges, header, typing, transitions, mobile logout, merged screens, feedback redesign, settings fix, disclaimer
- `frontend/src/ProfileEdit.tsx` — Full rewrite: merged with ProfileView, new photo UI, card design, city hint
- `frontend/src/ProfileSetup.tsx` — Age/city fields, city autocomplete, no name pre-fill, new title, city hint
- `frontend/src/AuthScreen.tsx` — Logo + tagline update
- `frontend/src/AdminView.tsx` — Feedback tab with category filters and badges
- `frontend/src/ConsentScreen.tsx` — Fixed missing /api prefix
- `frontend/index.html` — Viewport meta tag (viewport-fit=cover)
- `backend/src/index.ts` — chat_closed logic, don't pre-fill name from OAuth, has_profile_details includes photos
- `backend/src/schema.pg.ts` — desired_location_range default migration

### Key Design Decisions
- Photos: tap-to-select pattern instead of always-visible delete button — cleaner look, prevents accidental deletions
- Feedback categories embedded as prefix in report_text — no DB schema change needed, parseable in admin
- `has_profile_details` now requires age + city + at least 1 photo
- Settings auto-save on toggle (no save button needed) — was already implemented, just broken by missing `/api` prefix

---

## Previous Session: 2026-06-01–02 (Staging Environment + Security + Consent + Matching Pool)

### Deployment
- All changes tested on staging, then merged to main (fast-forward) and deployed to production on 2026-06-02

### What We Did

#### 1. Staging Environment Setup
- Created `staging` branch from `main` — Railway auto-deploys from it
- New Railway environment with separate PostgreSQL instance
- Copied production data to staging via `pg_dump` / `psql` (PostgreSQL 18 tools)
- Local dev (`backend/.env`) now points to **staging DB** by default (zephyr)
- Shared Supabase project across both environments (same auth)

#### 2. Expired Magic Link Handling
- AuthScreen saves email to `localStorage` before sending magic link
- AuthCallback detects `otp_expired` / `access_denied` in URL hash
- Shows Hebrew error UI: "הקישור פג תוקף" with pre-filled email + resend button
- Handles email scanners that consume OTP links before user clicks

#### 3. Consent Screens
- **General consent** (`ConsentScreen.tsx`): shown after registration, before entering app
  - New DB field: `consent_accepted BOOLEAN DEFAULT FALSE`
  - Existing users see consent on next login (default false)
  - Blocks access until accepted (checked in auth flow + auto-login)
- **Photo upload consent** (modal in ProfileView): shown on first photo upload
  - Checkbox 1 (required): profile display consent
  - Checkbox 2 (optional): AI analysis consent → `photo_ai_consent` DB field
  - Subsequent uploads skip the modal

#### 4. Settings Screen (was placeholder)
- **Photo AI consent toggle** — loads current value from DB, saveable
- **Email updates** — checkbox, default on (`email_updates BOOLEAN DEFAULT TRUE`)
- **WhatsApp updates** — checkbox, default off, shows phone input when enabled (`whatsapp_updates`, `whatsapp_phone`)
- **Delete account** — red section, double confirmation, calls DELETE endpoint then logs out

#### 5. Admin Security — Email-Based Access
- Admin panel now requires `chen.hagag@gmail.com` (production + staging)
- Localhost: hash only (no email check) for development
- `ADMIN_EMAIL` constant in App.tsx — easy to change

#### 6. Rate Limiting
- **General**: 100 requests / 15 min per IP (all routes)
- **AI**: 10 requests / min per IP on OpenAI routes:
  - `/new-chat/message`, `/analyze`, `/analyze-profile`
  - `/admin/users/:id/reanalyze`, `/admin/users/:id/cognitive-test`, `/admin/users/:id/reanalyze-group`
- Package: `express-rate-limit`

#### 7. Match Endpoint Security (ID Enumeration Prevention)
- `POST /matches/:id/rate` now uses `optionalAuth` middleware
- If JWT present: `user_id` resolved from token (ignores body value)
- Fallback to body `user_id` for legacy login compatibility

#### 8. User Deletion Fix
- Fixed FK violation: now deletes from `user_photos`, `user_chat_summaries`, `bug_reports`, `token_usage` before deleting user row

#### 9. Matching Pool — Manual Control
- New DB field: `in_matching_pool BOOLEAN DEFAULT FALSE`
- `matchStage1.ts` now filters by `in_matching_pool = TRUE` (in addition to `is_matchable`)
- Admin: "כניסה למאגר" / "הוצאה מהמאגר" button per user (replaces old toggle-matchable)
- Default: no user in pool — manual admin control only (for now)
- Future: will auto-set when `is_matchable` becomes true

#### 10. Analysis Status in Admin
- New API: `GET /admin/users/:id/analysis-status`
- Shows in admin user detail: how many analysis runs, labels, dates
- Highlights new messages since last analysis (orange if > 0, green if none)

#### 11. Admin Cleanup
- Removed "צפייה בממשק השיחה החדש" button
- Removed "חזרה לשיחה" button
- Removed toggle-matchable button (replaced by matching pool control)

#### 12. Chat UX — Auto-Focus Input
- After AI responds, cursor automatically returns to chat input field

### New Files
- `frontend/src/ConsentScreen.tsx` — General consent screen

### Files Modified
- `frontend/src/App.tsx` — Consent flow, admin email check, User interface fields
- `frontend/src/NewChat.tsx` — Photo consent modal, settings screen, chat auto-focus
- `frontend/src/AuthScreen.tsx` — Save email to localStorage for resend
- `frontend/src/AuthCallback.tsx` — Expired link detection + resend UI
- `frontend/src/AdminView.tsx` — Analysis status, matching pool button, removed old buttons
- `backend/src/index.ts` — Rate limiting, auth import, PATCH fields, analysis-status API, user deletion fix
- `backend/src/matchStage1.ts` — Filter by `in_matching_pool`
- `backend/src/schema.pg.ts` — consent_accepted, photo_ai_consent, email_updates, whatsapp_updates, whatsapp_phone, in_matching_pool
- `backend/src/auth.ts` — optionalAuth exported

### DB Columns Added (users table)
- `consent_accepted BOOLEAN DEFAULT FALSE`
- `photo_ai_consent BOOLEAN DEFAULT FALSE`
- `email_updates BOOLEAN DEFAULT TRUE`
- `whatsapp_updates BOOLEAN DEFAULT FALSE`
- `whatsapp_phone TEXT`
- `in_matching_pool BOOLEAN DEFAULT FALSE`

### Dependencies Added
- `express-rate-limit` (backend)

### Infrastructure
- Staging environment on Railway (branch `staging`, separate PostgreSQL)
- PostgreSQL 18 CLI tools installed locally at `C:\pgsql\pgsql\bin\`

---

## Previous Session: 2026-05-19–20 (Magic Link Auth + Safari ITP + Cognitive Filter)

### What We Did

#### 1. Magic Link Authentication
- Replaced old no-auth email login with Supabase Magic Link
- Flow: enter email → receive link → click → authenticated session
- New/existing users handled automatically via `/auth/sync`

#### 2. Safari ITP — Full Server-Side Workaround
- Safari ITP blocks ALL direct calls to Supabase domain (third-party)
- Created three backend endpoints to bypass ITP:
  - `POST /auth/magic-link` — sends magic link email via Supabase Admin API server-side
  - `POST /auth/exchange-code` — exchanges PKCE code for session server-side
  - `POST /auth/sync` — already existed, syncs Supabase user to local DB
- AuthCallback tries server-side exchange first, falls back to client-side Supabase SDK

#### 3. AuthScreen — Three-Screen Flow
- **Chrome/Android**: Google OAuth button (big) + "Login / Register with email" link (small)
- **Safari/iOS**: Only "המשך עם אימייל" button (Google OAuth blocked by ITP)
- **Email form**: Email input + "שלחו לי לינק להתחברות" → success screen
- **Debug panel removed** from AuthCallback (was green-on-black terminal look)

#### 4. Cognitive Filter — Use DB Score Directly
- `matchStage1.ts` was computing its own cognitive weighted average (different weights, no normalization) that didn't match admin display
- Now uses `users.cognitive_score` directly — same number admin sees
- Tolerance currently set to ±15

#### 5. Infrastructure
- Domain `joinone.io` configured (Railway custom domain + Supabase Site URL)
- SMTP via Resend with `noreply@joinone.io` sender
- `SUPABASE_SERVICE_ROLE_KEY` added to Railway + local env

### Current Status
- **Working**: Magic Link on Galaxy (Android Chrome) — full end-to-end
- **Working**: Magic Link on desktop browsers
- **Working**: Google OAuth on desktop Chrome / Android Chrome
- **NOT working**: Magic Link callback on iPhone Safari — email sends, but clicking link leads to blank page or back to login. Server-side code exchange deployed but not yet tested.
- **NOT working**: Google OAuth on Safari (ITP blocks it — hidden for now)
- **NOT working**: Android PWA Install — Google Play Protect shows "unsafe app blocked"

### Next Steps (Planned)
1. **iPhone Safari auth**: Consider setting up `auth.joinone.io` as Supabase custom domain (same-origin) to bypass ITP entirely
2. **Google Play Store**: Publish as TWA to eliminate Play Protect warning — wraps existing PWA, no code changes, requires $25 Google Play Developer account
3. **Test server-side code exchange** on iPhone Safari (deployed but untested)

### Files Modified
- `backend/src/index.ts` — `POST /auth/magic-link`, `POST /auth/exchange-code` endpoints
- `backend/src/matchStage1.ts` — Cognitive filter uses `users.cognitive_score` directly
- `frontend/src/AuthScreen.tsx` — Three-screen flow (landing → email form → success)
- `frontend/src/AuthCallback.tsx` — Server-side exchange first, removed debug panel
- `frontend/vite.config.ts` — Added `/auth/magic-link`, `/auth/exchange-code` proxies

### Environment Variables Added
- `SUPABASE_SERVICE_ROLE_KEY` — Backend: Supabase service role key for Admin API

---

## Previous Session: 2026-05-19 (Magic Link Auth)

### What We Worked On

#### 1. Supabase Magic Link Authentication
- **Goal**: Replace the old no-auth email login/register flow with real Supabase Magic Link authentication
- **Old flow**: User enters email → instantly "logged in" without any verification (backend just looked up email in DB)
- **New flow**: User enters email → Supabase sends magic link → user clicks link → PKCE code exchange → `/auth/sync` → authenticated session
- Uses `supabase.auth.signInWithOtp()` with `emailRedirectTo` pointing to `/auth/callback`
- Works for both new users (→ ProfileSetup) and existing users (→ straight to app)
- No backend changes needed — existing `AuthCallback.tsx` and `/auth/sync` handle magic link the same as OAuth

#### 2. AuthScreen Rewrite
- Removed `onEmailLogin` prop (no longer navigates to separate login view)
- Email input + "שלחו לי לינק להתחברות" button directly on AuthScreen
- Success screen: "שלחנו לך לינק להתחברות" with email confirmation + "חזרה" button
- Error states: invalid email, send failure, service not configured
- Hebrew UI text, RTL layout
- OAuth buttons (Google/Apple) unchanged — still shown based on browser/platform

#### 3. App.tsx Cleanup
- Removed old `handleLogin()` function (no-auth email lookup)
- Removed old login view JSX (email input + "Login" button + "Register" link)
- Removed `loginEmail`, `loginError`, `loginLoading` state variables
- Removed `"login"` from View type
- Removed unused `loginForm`/`loginInput` styles
- `Register.tsx` kept as legacy fallback (still in code, not primary path)

### Current Status — Magic Link
- **Code complete** — frontend builds clean
- **Pending**: Supabase dashboard verification (Email provider enabled, redirect URLs configured)
- **Testing**: User is checking Supabase dashboard settings now

### Files Modified
- `frontend/src/AuthScreen.tsx` — Major rewrite: magic link flow replaces "Continue with email" button
- `frontend/src/App.tsx` — Removed old login view, cleaned up unused state/styles

### What Was NOT Changed
- `AuthCallback.tsx` — already handles PKCE code exchange (works for magic link)
- `/auth/sync` backend endpoint — already handles new vs existing users
- `ProfileSetup.tsx` — used for new magic link users (same as OAuth)
- `Register.tsx` — kept as legacy fallback
- Google/Apple OAuth — untouched
- Backend endpoints (`/login`, `/register`) — kept for backward compatibility

### Supabase Dashboard Config Needed
1. Authentication → Providers → Email: enable Magic Link sign-in
2. Authentication → URL Configuration: add `http://localhost:3000/auth/callback` + production URL
3. Optional: customize email template to Hebrew

---

## Previous Session: 2026-05-19 (Safari OAuth Battle + Final Decision)

### What We Worked On

#### 1. Safari OAuth — Deep Debugging (6 commits)
- **Problem**: Google OAuth on Safari consistently fails due to ITP (Intelligent Tracking Prevention) blocking Supabase's third-party domain
- **Attempts that didn't work**:
  - Explicit PKCE code exchange + custom token storage + debug panel
  - `skipBrowserRedirect: true` + manual `window.location.href` redirect
  - Global error catcher in `index.html` for Safari debugging
  - Visible debug info on Google sign-in button
- **Root cause**: Safari ITP blocks all cross-origin storage/redirects to Supabase domain — no client-side workaround possible without custom domain
- **Final decision**: **Hide Google OAuth on Safari entirely** — Safari users see email login as primary option
- Detection: `isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent)`
- Google button hidden on Safari, email login promoted

#### 2. Stale Service Worker Fix
- **Problem**: After deploys, Safari showed blank page — old service worker served cached `index.html`
- **Fix**: Force-unregister all service workers on page load in `index.html`
- Added loading indicator in HTML (visible before React mounts)

#### 3. HTML Caching Disabled
- Added `Cache-Control: no-cache, no-store, must-revalidate` meta tags to `index.html`
- Backend serves `index.html` with cache-busting headers (`Pragma: no-cache`, `Expires: 0`)
- Prevents Safari from serving stale HTML after Railway deploys

### Current Status — Auth
- **Working**: Google OAuth on desktop (Chrome, etc.) + Android Chrome
- **Working**: Email login everywhere (desktop, Android, iOS Safari)
- **Google OAuth hidden on Safari** — until Supabase custom domain is set up
- **Future fix**: Supabase custom domain (same-origin) would bypass Safari ITP entirely

### Files Modified
- `frontend/src/AuthScreen.tsx` — Safari detection, hide Google OAuth on Safari, cleanup debug code
- `frontend/index.html` — Force SW unregister, loading indicator, no-cache meta tags, error catcher
- `backend/src/index.ts` — Cache-busting headers for index.html serving

---

## Previous Session: 2026-05-18/19 (Auth + PWA)

### What We Worked On

#### 1. Android PWA Install Fix
- **Problem**: `beforeinstallprompt` fired before React mounted — install button never appeared
- **Fix**: Global event capture in `index.html` → stored on `window.__pwaInstallPrompt`
- Component checks for pre-captured prompt on mount
- **Problem**: PWA icons were 80x78 JPG but manifest declared 192x192 + 512x512 → Chrome refused to fire event
- **Fix**: Generated proper PNG icons (192x192, 512x512) with sharp-cli, updated manifest with `maskable` purpose
- Fallback text changed from "open on mobile" to "add via browser menu"

#### 2. Logout from Sidebar
- Added `onLogout` prop to NewChat, popup menu on avatar click with "התנתק" button
- App.tsx passes `handleLogout` to NewChat

#### 3. Supabase OAuth Integration (Google + Apple)
- Committed all auth code from previous session (was untracked)
- Made Supabase optional — app works without OAuth env vars configured
- Set up Supabase project, configured env vars locally + Railway
- Apple login hidden on non-iOS devices (Google only on Android/desktop)

#### 4. Auth Debugging — Multiple Issues Fixed
- **ES256 algorithm**: Supabase uses ES256 (not HS256) — switched from JWT secret to JWKS verification via `jwks-rsa`
- **API path mismatch**: Frontend called `/api/auth/sync` but backend route is `/auth/sync` — fixed paths + added `/auth` to Vite proxy
- **PATCH endpoint incomplete**: `/admin/users/:id` only accepted 4 fields, returned `{updated: true}` instead of user object — expanded to accept all profile fields, returns full user
- **URL not cleaned after OAuth**: `/auth/callback` stayed in URL causing re-trigger on refresh — now `replaceState("/")`
- **first_name undefined crash**: `user.first_name.charAt(0)` crashed when OAuth user had no name — added fallback

#### 5. Safari/iOS Compatibility
- **Problem**: Safari ITP blocks Supabase connections (third-party domain), causing infinite loading
- **Fix**: Added timeouts to ALL Supabase calls:
  - `initAuth` (App.tsx): 3s timeout on getSession
  - `apiFetch` (api.ts): 2s timeout on getSession, continues without JWT
  - `AuthScreen`: 8s timeout on signInWithOAuth
  - `AuthCallback`: 10s global timeout + 3s on getSession fallback
- **PKCE flow**: Switched from implicit to PKCE (`flowType: "pkce"`) for better Safari support
- **Reverted explicit localStorage**: `storage: window.localStorage` broke Safari — Supabase uses localStorage by default

### Current Status — Auth
- **Working**: Google OAuth on desktop (Chrome, etc.) + Android Chrome
- **Working**: Email login everywhere (desktop, Android, iOS)
- **NOT working**: Google OAuth on iOS Safari — Safari ITP blocks Supabase domain
- **Fix needed**: Supabase custom domain (same-origin) to bypass Safari ITP, OR accept email-only on iOS

### Files Created
- `frontend/public/icon-192.png` — PWA icon 192x192
- `frontend/public/icon-512.png` — PWA icon 512x512

### Files Modified
- `frontend/index.html` — Global beforeinstallprompt capture + debug logs
- `frontend/public/manifest.json` — Proper PNG icons with maskable purpose
- `frontend/src/PWAInstallFlow.tsx` — Check window.__pwaInstallPrompt, center logo
- `frontend/src/NewChat.tsx` — onLogout prop, user menu, first_name fallback
- `frontend/src/App.tsx` — onLogout to NewChat, URL cleanup, PKCE detection, session timeout
- `frontend/src/lib/supabase.ts` — Optional client, PKCE flow, persistSession
- `frontend/src/lib/api.ts` — getSession timeout, restore /api prefix
- `frontend/src/AuthScreen.tsx` — Apple only on iOS, OAuth timeout
- `frontend/src/AuthCallback.tsx` — Timeouts, debug logs, cleaner flow
- `backend/src/auth.ts` — JWKS (ES256) verification via jwks-rsa
- `backend/src/index.ts` — PATCH accepts all profile fields, returns full user
- `frontend/vite.config.ts` — Added /auth proxy

### Dependencies Added
- Backend: `jwks-rsa` (JWKS public key fetching for ES256)

---

## Previous Session: 2026-05-18 (evening)

### What We Worked On

#### 1. Android PWA Install Fix
- **Problem**: On Android, `beforeinstallprompt` event fired before React mounted — PWAInstallFlow component missed it, showed generic fallback instead of install button
- **Fix**: Added global event capture in `index.html` — stores event on `window.__pwaInstallPrompt`
- Component now checks for pre-captured prompt on mount before attaching listener
- Fallback text changed from "open on mobile" (wrong when already on mobile) to "add via browser menu"

#### 2. Logout from Sidebar
- Added `onLogout` prop to NewChat component
- Clicking user avatar (bottom of sidebar) opens popup menu with "התנתק" button
- Red text, positioned above avatar, closes on click
- App.tsx passes `handleLogout` to NewChat

#### 3. Supabase Auth — Commit & Deploy
- All auth code from previous session (Google + Apple OAuth) was untracked in Git
- Committed and pushed all new/modified files to unblock Railway build
- Files: AuthScreen, AuthCallback, ProfileSetup, auth.ts, supabase client, API wrapper, Tailwind config

### Files Modified
- `frontend/index.html` — Global `beforeinstallprompt` capture
- `frontend/src/PWAInstallFlow.tsx` — Check `window.__pwaInstallPrompt` on mount, better fallback text
- `frontend/src/NewChat.tsx` — `onLogout` prop, user menu popup, styles
- `frontend/src/App.tsx` — Pass `onLogout={handleLogout}` to NewChat

### Files Committed (from previous auth session)
- `backend/src/auth.ts` — JWT middleware (requireAuth, optionalAuth)
- `backend/src/index.ts` — POST /auth/sync endpoint
- `backend/src/schema.pg.ts` — supabase_uid, auth_provider, profile_complete columns
- `frontend/src/AuthScreen.tsx` — Google + Apple OAuth login screen
- `frontend/src/AuthCallback.tsx` — OAuth redirect handler
- `frontend/src/ProfileSetup.tsx` — Post-OAuth profile form
- `frontend/src/lib/supabase.ts` — Supabase client
- `frontend/src/lib/api.ts` — Fetch wrapper with JWT
- `frontend/src/main.css` — Tailwind directives
- `frontend/tailwind.config.js`, `frontend/postcss.config.js` — Tailwind setup
- `frontend/.env.example` — Supabase env var template

---

## Previous Session: 2026-05-12 to 2026-05-18

### What We Worked On

#### 1. Rename MatchMe → One
- All frontend UI references updated across App.tsx, NewChat.tsx, Register.tsx, index.html
- "הוא מערכת" → "היא מערכת" (grammatical fix)

#### 2. Welcome Screen Gender Adaptation
- "ברוך הבא" / "ברוכה הבאה" based on user.gender
- All body text adapted: "תספרי"/"תעני" for women, "תספר"/"תענה" for men

#### 3. User Name in Greeting
- "היי נוי, תודה רבה..." instead of "היי, תודה רבה..."
- Both couple tester and regular greetings updated

#### 4. Response Speed Optimization
- `max_tokens` reduced from 500 to 300 (chat responses are 100-150 tokens)
- Global OpenAI client (reused across requests, not created per request)
- User message DB save runs parallel to OpenAI call

#### 5. Home Screen Disclaimer
- "המערכת בשלבי בנייה. הצ'אט עלול עדיין להרגיש קצת רובוטי או תקוע — תודה על ההבנה."

#### 6. Cognitive Chat Fixes
- Full history sent (not `slice(-6)`) — prevents question repetition
- Prompt updated: "6 questions max", "never repeat a question already asked"
- Threshold: 7 messages (6 questions + intro) for both couples and regular
- Stronger closing instruction: "חובה לסגור עכשיו", "אל תשאל שאלה נוספת"

#### 7. Post-Close Channel Bubbles
- Backend returns `closing_stage` in API response
- Frontend shows bubbles for incomplete channels after conversation closes
- "בוא נמשיך להכיר" hidden when general chat already closed

#### 8. Expert Recommendation System Overhaul
- Recommendations reload on every home screen visit (not just mount)
- Moved recommendation inside chatArea div (was hidden by layout)
- Priority order: (1) "בוא נמשיך" if chat incomplete, (2) cognitive, (3) taste, (4) all done message
- Respects closed channels — no "בוא נמשיך" after general chat closed
- All-done message: "סיימת את כל השלבים, תודה רבה..."
- Conditional photo/profile prompt for couples vs singles

#### 9. Auto-Analysis Rework (Two Runs)
- Run 1: Triggers when general chat closes — even without cognitive/taste
- Run 2: Triggers when all channels done (cognitive ≥5 + taste ≥5)
- Max 2 automatic runs (tracked via `analysis_run_count` column)
- Auto-analysis now saves raw output to `analysis_runs` table (visible in admin)

#### 10. Taste Test — Major Overhaul
- **All profiles in prompt**: 13 selected profiles injected into every prompt (AI picks from list, no inventions)
- **Profile counting**: counts names from history matching actual profile bank (prevents false matches like "אני מבינה.")
- **Mid-summary after 6 profiles**: "קלטתי נכון? רוצה להמשיך?" — user can continue or stop
- **Follow-up separation**: "don't show new profile together with follow-up question"
- **"Don't ask if ready for next"**: removed "מוכנה לפרופיל הבא?" spam
- **"Don't ask if they want to meet"**: profiles are for taste analysis, not real people
- **Closing bubbles**: only on actual close (not mid-summary)
- **Stronger closing instruction**: "חובה לסגור עכשיו"
- **Full history on taste**: sent to OpenAI always (not just at closing)
- **Removed ages from profiles**: "אני יעל. אוהבת..." instead of "אני יעל, 32. אוהבת..."

#### 11. Same-Sex Taste Profiles
- 4 profile files: female (default), female-ff (woman→woman), male (default), male-mm (man→man)
- Full gender adaptation in text (adjectives, pronouns, not just "מחפש/ת")
- Code selects profile bank based on `gender` + `looking_for_gender`
- Removed AI gender adaptation instruction (was causing confusion)

#### 12. Closing Stage & Bubble Fixes
- Removed regex check on closing — trust `closingStage` from `buildChatPrompt`
- `saveConversationState` now awaited (prevents lost `closing_stage=3`)
- `closedChannels` loaded from API on mount (`chat_closed` from DB state machine)
- Cognitive/taste `closedChannels` set only from real-time API responses

#### 13. Greeting Fix
- Greeting message no longer disappears — history load doesn't overwrite channels with existing messages

#### 14. "חזרה לשיחה" Button
- Only shown when general chat (`new_chat`) has messages (not any channel)

#### 15. Profile View — Photo Upload
- Extracted `ProfileView` component with photo loading from API
- Photos displayed in grid, auto-refresh after upload, delete button
- Vite proxy for `/uploads` in dev mode
- Age displayed without "גיל" prefix
- Production uploads to Railway Volume (`/app/data/uploads`)

#### 16. Old Chat History Mapping
- `psychologist` (שיחת עומק) → displayed in general chat
- `interviewer` (שיחת מעבדה) → displayed in cognitive chat
- Read-only mapping in frontend — zero DB changes

#### 17. Admin Enhancements
- Partner name column: editable with pencil icon (click-to-edit, PATCH API)
- Download All: downloads each chat channel as separate text file
- Inject Conversation: paste chat history per channel for test users
- Couple Insights Editor: write/edit long-form relationship insights for couple testers
- Trans trait hidden from admin display
- Candidate matches sorted by `profile_score` instead of `final_score`
- `PATCH /admin/users/:id` supports `partner_name`, `test_user_type`, `first_name`, `couple_insights`
- User row click: only name navigates to user detail (not entire row)

#### 18. Couple Insights Feature
- New DB column: `couple_insights TEXT` on users
- Admin: editor for long-form relationship insights
- User sidebar: "כרטיס התאמה" button appears when `couple_insights` exists
- User screen: scrollable rich-text display with pre-wrap formatting
- API: `GET /users/:id/couple-insights`

#### 19. PWA Install Flow
- New `PWAInstallFlow` component replaces static welcome screen
- Mobile: polished install screen with Android native prompt / iOS Safari guide
- Desktop: welcome text with app explanation (no install instructions)
- Standalone mode: auto-skip to main app
- PWA manifest.json + minimal service worker for installability
- iOS instructions with Share icon SVG + bouncing arrow animation
- Login on mobile also shows PWA install screen
- Feature cards, gradient buttons, trust badges, fade-in animation

### New Files Created
- `backend/src/agents/conversation/microTopics.ts` — 14 micro-topics with state machine
- `backend/src/agents/conversation/promptTemplates.ts` — Prompt A/B/C/D/E templates
- `backend/src/agents/conversation/prompts/taste-profiles-female-ff.txt` — Same-sex female profiles
- `backend/src/agents/conversation/prompts/taste-profiles-male-mm.txt` — Same-sex male profiles
- `frontend/src/PWAInstallFlow.tsx` — PWA installation flow component
- `frontend/public/manifest.json` — PWA manifest
- `frontend/public/sw.js` — Minimal service worker

### Files Deleted
- `backend/src/agents/conversation/prompts/topic-intro.txt`
- `backend/src/agents/conversation/prompts/topic-relationships.txt`
- `backend/src/agents/conversation/prompts/topic-values.txt`
- `backend/src/agents/conversation/prompts/topic-culture.txt`

### Key Architectural Changes
- Micro-topics + prompt templates replaced topic-based RAG (code controls questions, not AI)
- Taste test: all profiles in prompt instead of one-at-a-time injection
- Profile counting from history instead of message count
- Auto-analysis: two-run system (after chat close + after all channels)
- Recommendations reload on every home screen visit
- `saveConversationState` is now awaited (not fire-and-forget)
- PWA support: manifest, service worker, install flow

### Version Tag
- `v0.9-pre-mvp` — tagged as last stable version before MVP UI overhaul

## Previous Session: 2026-05-12

### What We Worked On

#### 1. Micro-Topics + Prompt Templates (A/B/C/D/E)
- **Replaced** topic-based RAG with 14 micro-topics + structured prompt templates
- Code controls what AI asks (Prompt A = required question, Prompt B = follow-up only if needed)
- AI's role is formatting/tone only — eliminates topic drift and repetition
- State machine: `ConversationState` with `current_topic_index`, `turn_in_topic`, `closing_stage`
- New files: `microTopics.ts`, `promptTemplates.ts`
- Deleted old topic files: `topic-intro.txt`, `topic-relationships.txt`, `topic-values.txt`, `topic-culture.txt`

#### 2. Rename MatchMe → One
- All frontend UI references updated: App.tsx, NewChat.tsx, Register.tsx, index.html
- "הוא מערכת" → "היא מערכת" (grammatical gender fix)

#### 3. Welcome Screen Gender Adaptation
- "ברוך הבא" / "ברוכה הבאה" based on user.gender
- All body text adapted: "תספרי"/"תעני" for women, "תספר"/"תענה" for men

#### 4. User Name in Greeting
- "היי נוי, תודה רבה..." instead of "היי, תודה רבה..."
- Both couple tester and regular greetings updated

#### 5. Response Speed
- `max_tokens` reduced from 500 to 300 (chat responses are short — 100-150 tokens)

#### 6. Disclaimer on Home Screen
- "המערכת בשלבי בנייה. הצ'אט עלול עדיין להרגיש קצת רובוטי או תקוע — תודה על ההבנה."

#### 7. Cognitive Chat Fixes
- **Full history sent** (not `slice(-6)`) — AI sees all previous questions, prevents repetition
- **Prompt updated**: "שאל 6 שאלות", "לעולם אל תחזור על שאלה שכבר שאלת"
- **Closing threshold**: couples = 7 (6 questions), regular = 7 (6 questions), accounting for 2 intro messages
- **Stronger closing instruction**: "חובה לסגור עכשיו", "אל תשאל שאלה נוספת"

#### 8. Post-Close Channel Bubbles
- Backend returns `closing_stage` in API response
- For cognitive/taste: `closing_stage=3` only when AI reply contains actual closing text (regex check)
- Frontend shows bubbles for incomplete channels after conversation closes
- "בוא נמשיך להכיר" hidden when general chat already closed

#### 9. Expert Recommendation Respects Closed Channels
- "בוא נמשיך" recommendation no longer shown after general chat closed
- "All done" message when all channels complete: "סיימת את כל השלבים, תודה רבה..."
- Conditional photo/profile prompt: couples get "העלו תמונות", singles get "להשלמת הפרופיל..."
- Photo/profile prompt disappears when photos uploaded and details filled

#### 10. Taste Test Closing Fix
- Stronger closing instruction: "חובה לסגור עכשיו", "אל תציג עוד פרופילים"

#### 11. Auto-Analysis Rework (Two Runs)
- **Run 1**: Triggers when general chat closes — even without cognitive/taste
- **Run 2**: Triggers when all channels done (cognitive ≥5 + taste ≥5)
- Max 2 automatic runs per user (tracked via `analysis_run_count` column)
- New functions: `maybeAutoAnalyzeAfterChat()`, `maybeAutoAnalyzeAfterAll()`

#### 12. Taste Profiles — Remove Age + Gender Adaptation
- Removed age from all 48 profiles (female + male): "אני יעל. אוהבת..." instead of "אני יעל, 32. אוהבת..."
- Prompt instruction to adapt "מחפש/ת גבר/אישה" to match user's gender

#### 13. Sidebar: "בדיקת טעם חיצוני" Placeholder
- Renamed from "בדיקת טעם אישי" to "בדיקת טעם חיצוני"
- Shows "בבנייה" screen instead of opening taste chat

#### 14. Profile View — Photo Upload Fix
- Extracted `ProfileView` component with photo loading from API
- Photos displayed in grid, auto-refresh after upload
- Delete button on each photo
- Vite proxy added for `/uploads` in dev mode
- Age displayed without "גיל" prefix

#### 15. Old Chat History Mapping
- `psychologist` (שיחת עומק) → displayed in general chat (`new_chat`)
- `interviewer` (שיחת מעבדה) → displayed in cognitive chat (`new_chat_cognitive`)
- Read-only mapping in frontend — zero DB changes, no data modified

### Files Modified
- `backend/src/agents/conversation/chatManager.ts` — Micro-topics, prompt templates, closing thresholds
- `backend/src/agents/conversation/autoAnalysis.ts` — Two-run auto-analysis
- `backend/src/agents/conversation/prompts/cognitive-chat.txt` — 6 questions, no-repeat rule
- `backend/src/agents/conversation/prompts/taste-test-chat.txt` — Gender adaptation instruction
- `backend/src/agents/conversation/prompts/taste-profiles-female.txt` — Removed ages
- `backend/src/agents/conversation/prompts/taste-profiles-male.txt` — Removed ages
- `backend/src/index.ts` — closing_stage in API, full history for cognitive, auto-analysis triggers, photo count
- `backend/src/schema.pg.ts` — `analysis_run_count` column
- `frontend/src/App.tsx` — Rename to One, gender-adapted welcome
- `frontend/src/NewChat.tsx` — Bubbles, recommendations, ProfileView, old chat mapping, disclaimer
- `frontend/src/Register.tsx` — Rename to One
- `frontend/index.html` — Title: One
- `frontend/vite.config.ts` — Uploads proxy

### Files Created
- `backend/src/agents/conversation/microTopics.ts` — 14 micro-topics with state machine
- `backend/src/agents/conversation/promptTemplates.ts` — Prompt A/B/C/D/E templates

### Files Deleted
- `backend/src/agents/conversation/prompts/topic-intro.txt`
- `backend/src/agents/conversation/prompts/topic-relationships.txt`
- `backend/src/agents/conversation/prompts/topic-values.txt`
- `backend/src/agents/conversation/prompts/topic-culture.txt`

## Previous Session: 2026-05-07

### What We Worked On

#### 1. Separate Chat Histories Per Channel
- **Each bubble (general, cognitive, taste test) now has its own independent chat history**
- Frontend state changed from single `Message[]` to `Record<string, Message[]>` keyed by channel
- History loading on mount splits messages by `chat_type` into per-channel arrays
- `sendMessage` sends only the current channel's history to the backend
- "חזרה לשיחה" and "בוא נמשיך" always return to `new_chat` (general) channel
- Sidebar "חזרה לשיחה" visibility based on any channel having messages

#### 2. Removed Mid-Conversation Cognitive Switch
- **Deleted** `detectCognitiveAgreement()` function and `COGNITIVE_AGREE_PATTERNS`
- **Deleted** `switchToCognitive` from `ChatPromptResult` and backend response
- No more automatic channel switching mid-conversation
- Instead: when enough data collected, AI suggests navigating to the cognitive bubble on home screen
- After cognitive is done, AI suggests navigating to taste test bubble

#### 3. Navigation Suggestions (Replace Mid-Chat Switching)
- `COGNITIVE_SUGGESTION_INSTRUCTION` — now says "click on 'בוא נבין את סגנון החשיבה שלי' on the home screen"
- New `TASTE_SUGGESTION_INSTRUCTION` — after cognitive done, suggests "click on 'נתח את הטעם שלי' on the home screen"
- New `shouldSuggestTaste()` — checks if cognitive done (≥3 msgs) and taste not done (<3 msgs)
- Suggestion flow: general chat suggests cognitive → cognitive done, general chat suggests taste

#### 4. Chat Flow Improvements (from user testing feedback)
- **Separated intros**: Both taste test and cognitive now explain what's about to happen, ask "מוכן/ה?" and wait for confirmation before starting questions/profiles
- **Taste test follow-up questions**: After each profile reaction, AI asks 1-2 follow-up questions (what did you like? what didn't work?) to understand both attraction and repulsion. Skips if answer already detailed. Max 2 follow-ups per profile.
- **Taste test expanded to 13 profiles** (was 8): covers more diverse styles for better data
- **Taste test summary validates**: After all profiles, summarizes patterns and asks user "קלטתי נכון?" to let them correct/refine
- **Cognitive closes after ~10 questions**: Tells user "I feel I've captured your thinking style" and navigates to next step
- **Dynamic navigation at end of each chat**: Both cognitive and taste test check what the user still needs (cognitive done? taste done? general chat complete?) and suggest the right next step
- **Culture topic shortened**: Less deep-diving into hobbies/music — 1-2 questions per sub-topic, enough for general picture

#### 5. Suggestion Timing Fix (found during edge-case testing)
- **Problem**: Suggestions to navigate to cognitive/taste never appeared in fresh conversations because summarizer runs async and summary_fields was still 0 when buildChatPrompt checked
- **Fix**: Added fallback trigger — if `history.length >= 12` (6+ exchanges), suggest cognitive even without waiting for summarizer
- **Problem**: Cognitive closing appeared one message too late because DB count doesn't include current message
- **Fix**: Threshold lowered to `cogUserMsgCount >= 9` (current msg not yet in DB)
- **Strengthened suggestion text**: Changed from soft "הצע" to "חובה" so AI doesn't skip the suggestion
- **Strengthened cognitive intro**: Explicit "מוכן/ה להתחיל?" + "אל תשאל שאלת סימולציה בהודעה הזו" to prevent AI from jumping ahead

#### 6. Edge Case Testing (5 scenarios)
- **Verbose user**: AI doesn't repeat questions, progresses topics correctly
- **Terse user**: AI asks focused follow-ups, tries to draw out details
- **User asks questions back**: AI answers system questions then steers back to conversation
- **Confused user**: AI explains gently and guides into conversation
- **Channel hopper**: Each channel preserves its own history, no cross-contamination, returning to general continues where it left off

#### 7. Conversation Closing Logic
- **Full closing**: when all 8 summary fields filled + cognitive ≥7 msgs + taste ≥7 msgs → `isFullyCovered()` returns true
- **General chat closing**: insight about user + "דייקתי?" + user can correct + farewell message ("תודה, מתחילים לנתח, נעדכן")
- **Taste test closing**: same pattern — summary + validation + farewell
- **Cognitive closing**: positive close without personality insights + farewell
- **Partial closing**: if only some channels done → navigate to the missing one
- **User returns after close**: continue conversation, try to close again gently after a few messages

#### 8. Taste Test — General Taste Questions Phase
- **New phase**: before showing profiles, ask 2-3 general questions about taste ("what attracts you?", "what's the biggest turn-off?", "anything important physically?")
- **Smart skip**: if user already discussed taste in general chat (summary has `taste_and_style` or `relationships`) → skip straight to profile explanation
- **Profile start shifted**: `profileStartMsg = hasPriorTasteInfo ? 1 : 3`

#### 9. Couple Tester Support
- **`COUPLE_TESTER_INSTRUCTION`** (~100 tokens) — injected when `test_user_type === "Couple Tester"`
- **First message**: thanks for participation, explains testing purpose, mentions they'll see insights and relationship strengths
- **Adapted questions**: "relationship before your current one" instead of "are you single?", doesn't assume they're looking for a match
- **Zero overhead for regular users**: empty string when not couple tester
- **All 3 channels**: instruction injected into general, cognitive, and taste test prompts

#### 10. DB Query Optimization
- `getUserSummary` now called **once** at the start of `buildChatPrompt`, result (`userSummary`) reused across all logic
- Previously called 3-4 times per request (taste check, topic detection, suggestion check, closing check)

#### 11. Topic Intro — Education & Work Detail
- Strengthened `topic-intro.txt`: explicit instruction to ask about education (where studied, what field) and work details (role, what they like about it)
- "Not like a job interview, but genuine interest"

#### 12. Frontend — "Not Enough Data" Recommendation
- New home screen recommendation: "עדיין לא הגענו להיכרות מספקת, לחץ על בוא נמשיך"
- Shows when `summary_fields < 8` and user has started chatting
- Priority system: cognitive suggestion > taste suggestion > return to general chat

#### 13. Admin: Re-analyze Buttons Always Visible
- Re-analyze, Reset analysis, Cognitive Test, and per-group analysis buttons no longer gated by `profile` existence
- Fixes issue where users who only used new_chat (no old chat) had no way to trigger analysis

### Files Modified
- `frontend/src/NewChat.tsx` — Per-channel message state, channel-aware sendMessage, navigation buttons, "not enough data" recommendation
- `backend/src/agents/conversation/chatManager.ts` — Major: closing logic, taste intro questions, couple tester, DB optimization, suggestion timing, cognitive/taste navigation
- `backend/src/agents/conversation/prompts/taste-test-chat.txt` — Follow-up questions after each profile reaction
- `backend/src/agents/conversation/prompts/cognitive-chat.txt` — Ask "ready?" before starting, ~10 questions target, explicit stop before first question
- `backend/src/agents/conversation/prompts/topic-culture.txt` — Shortened, less deep-diving
- `backend/src/agents/conversation/prompts/topic-intro.txt` — Education + work detail questions
- `backend/src/index.ts` — Removed switchToCognitive, passes test_user_type to buildChatPrompt
- `frontend/src/AdminView.tsx` — Analysis toolbar always visible (not gated by profile)

### Decisions Made
- Each channel = separate conversation with separate history (user experience of independent chats)
- No mid-conversation channel switching — user navigates via home screen bubbles
- AI guides user to the right bubble at the right time via natural suggestion
- Same base prompt for all channels, channel-specific behavior via RAG injection
- Intro → confirm → start pattern: always explain first, never surprise user with questions/profiles
- Dynamic navigation: code checks DB for what's done, injects the right suggestion — no hardcoded flows
- 13 taste profiles for better coverage; ~10 cognitive questions for sufficient thinking style data
- Closing requires 8/8 summary fields — not 5 (full coverage, not partial)
- Couple tester: lightweight instruction (~100 tokens), zero overhead for regular users
- DB optimization: single getUserSummary call per request

### Open Questions
- When to trigger a second auto-analysis (after more conversation data)?
- Should taste test responses get a separate analysis prompt group (taste-specific traits)?
- "פרופיל" sidebar button still not connected

---

## Previous Session: 2026-05-05/06

### What We Worked On

#### 1. Conversation System — Topic-Based RAG (replaced Phase-Based)
- **Replaced** message-count-based phases (opening/middle/deep) with **topic-based flow** driven by summary coverage
- Topic order: `intro` → `relationships` → `values` → `culture`
- `getCurrentTopic()` checks summary fields → returns first uncovered topic → injects only that topic's prompt
- Each topic prompt is slim (~100 tokens) — only what the AI needs right now
- Deleted `phase-opening.txt`, `phase-middle.txt`, `phase-deep.txt` — replaced by topic files
- Base prompt updated: emphasis on active steering ("אתה מוביל — לא רק זורם"), cover all topics, don't linger on general stuff
- Removed rigid "2-3 questions per topic" rule — AI should draw out concise users and flow with expressive ones

#### 2. Taste Test Feature (Full Implementation)
- **New channel**: `new_chat_taste` — separate conversation mode for taste profiling
- **Profile bank**: 24 synthetic profiles per gender (male + female), parsed into arrays at startup
- **Smart RAG**: injects **one profile at a time** based on message count (~80 tokens per profile), not entire bank (~5000 tokens)
- **Curated selection**: 8 diverse profiles per session (intellectual, street, spiritual, mainstream, family, artsy, sensitive, formal)
- **3 phases**:
  1. Intro (msg 0) — opening message + first profile (or ask gender preference if not set)
  2. Profile presentation (msg 1-7) — react briefly + show next profile + ask 1-10 rating
  3. Summary (msg 8+) — summarize taste patterns in 2-3 sentences
- **Gender handling**: `looking_for_gender` = man/woman → matching profiles; "both" → alternating male/female selection order; not set → asks user first
- **Re-entry support**: if user leaves and comes back, reminds them of last unanswered profile (same pattern as cognitive)
- **Frontend**: "נתח את הטעם שלי" button (home screen + sidebar) switches to `new_chat_taste` channel
- **Analysis**: taste test messages (`guide = 'new_chat_taste'`) automatically included via `guide LIKE 'new_chat%'`
- **Status endpoint**: `has_taste_info` now checks taste test messages count (≥5) in addition to summary field

#### 3. Smart Topic Detection — Follow the User + History Scan
- **Problem**: Chat ignored user's topic requests and repeated topics already discussed
- **Root cause**: Topic selection relied solely on summary (updates every 8 msgs) — blind to what actually happened in conversation
- **Solution — 3-layer topic detection in `getCurrentTopic()`**:
  1. `detectUserRequestedTopic(currentMessage)` — if user's current message mentions a topic (keywords), follow them there (highest priority)
  2. `detectTopicsInHistory(history)` — scan conversation history for keywords to find topics already discussed (even before summarizer ran)
  3. Fallback — first uncovered topic in default order (intro → relationships → values → culture)
- **Keyword patterns per topic**: `relationships` matches מחפש/זוגיות/מערכת יחסים/אקס etc., `intro` matches עובד/לומד/תואר etc.
- **History passed from index.ts** — `buildChatPrompt` now receives `history` array to enable scanning without extra DB queries
- **Relationships prompt improved** — explicit instruction to ask about past relationships (what worked, what didn't, why it ended)
- **Prompts stay slim** — no "topics covered/missing" lists injected; code handles the logic, prompt just guides the current topic

#### 4. Frontend Bug Fixes
- **Fixed channel race condition**: `sendMessage()` now accepts `channelOverride` parameter — sends correct channel immediately instead of relying on async React state update. Fixes both cognitive and taste test channel switching.
- **Fixed `setTopicsOpen` reference error**: removed call to non-existent state setter in overlay click handler
- **Removed taste_test placeholder screen**: taste test now runs through the chat, not a separate placeholder

### Files Created
- `backend/src/agents/conversation/prompts/topic-intro.txt` — Topic: background, occupation, education
- `backend/src/agents/conversation/prompts/topic-relationships.txt` — Topic: what looking for, past relationships
- `backend/src/agents/conversation/prompts/topic-values.txt` — Topic: values, positions, what matters
- `backend/src/agents/conversation/prompts/topic-culture.txt` — Topic: taste, culture, hobbies, social style
- `backend/src/agents/conversation/prompts/taste-test-chat.txt` — Taste test system prompt (slim, no profiles)
- `backend/src/agents/conversation/prompts/taste-profiles-female.txt` — 24 female profiles (from Docs)
- `backend/src/agents/conversation/prompts/taste-profiles-male.txt` — 24 male profiles (from Docs)

### Files Modified
- `backend/src/agents/conversation/chatManager.ts` — Major rewrite: topic-based flow, taste test channel handling, profile parsing, curated selection, re-entry detection
- `backend/src/agents/conversation/prompts/new-chat-base.txt` — Active steering emphasis, topic coverage requirements, draw out concise users
- `backend/src/index.ts` — `has_taste_info` now checks taste test message count
- `frontend/src/NewChat.tsx` — `sendMessage` accepts `channelOverride`, taste test via chat channel, removed placeholder, fixed bugs

### Files Deleted
- `backend/src/agents/conversation/prompts/phase-opening.txt` (replaced by topic-intro.txt)
- `backend/src/agents/conversation/prompts/phase-middle.txt` (replaced by topic-relationships.txt + topic-values.txt)
- `backend/src/agents/conversation/prompts/phase-deep.txt` (replaced by topic-culture.txt)

### Decisions Made
- Topic-based RAG over phase-based: flow driven by actual coverage (summary), not arbitrary message counts
- One profile per prompt: ~80 tokens instead of ~5000 — massive token savings
- 8 profiles per session: enough diversity without fatigue
- Draw out concise users instead of skipping ahead — more data = better matching
- Taste test messages included in analysis (via existing `guide LIKE 'new_chat%'` query)
- Code handles topic routing logic, not the prompt — keeps prompts slim and natural
- User's current message has priority over default topic order — follow the user, don't fight them
- History-based keyword scan solves the "summarizer lag" problem without adding DB queries

### Open Questions
- When to trigger a second auto-analysis (after more conversation data)?
- Should taste test responses get a separate analysis prompt group (taste-specific traits)?
- "פרופיל" sidebar button still not connected

---

## Previous Session: 2026-05-05 (morning)

### What We Worked On

#### 1. Guided Conversation System (New Chat Overhaul)
- Rewrote `new-chat-base.txt` — expert-led conversation with specific, interesting questions instead of generic ones
- Created 3 phase-based guidance prompts (RAG injection based on message count):
  - `phase-opening.txt` (0-6 msgs) — light intro, basic background
  - `phase-middle.txt` (7-20 msgs) — taste, style, social world, culture
  - `phase-deep.txt` (21+ msgs) — values, relationships, identity
- Base prompt slimmed from ~1,034 to ~504 tokens — all specific questions moved to phase files
- Phase guidance injected via RAG (only the relevant phase is sent to OpenAI)

#### 2. Cognitive/Simulation Chat Mode
- Created `cognitive-chat.txt` prompt with 27 simulation questions across 7 categories
- Added "בוא נבין את סגנון החשיבה שלי" bubble in NewChat home screen
- Frontend tracks `channel` state (`new_chat` vs `new_chat_cognitive`)
- Messages saved with `guide = 'new_chat_cognitive'` for separate tracking
- Chat naturally suggests cognitive mode when summary is complete + no cognitive done yet
- Agreement detection: when user says "כן"/"יאללה"/"בוא" after suggestion → auto-switches to cognitive prompt
- Backend returns `switch_to_cognitive: true` → frontend updates channel automatically

#### 3. Conversation Summarization System
- Created `summarizer.ts` — extracts structured user info from chat history
- Uses GPT-4o-mini (async, non-blocking, cheap)
- Triggers every 8 user messages (first at 6)
- 9 fields: general_info, occupation, background_culture, social_style, taste_and_style, relationships, values, intellectual_world, notable_quotes
- Updates existing summary (doesn't rebuild from scratch)
- New DB table: `user_chat_summaries` (JSONB, per-user)
- Summary used in profile intent when no formal analysis exists

#### 4. Auto-Analysis System
- Created `autoAnalysis.ts` — triggers full analysis when conditions met:
  - Summary ≥5 of 8 fields filled
  - ≥5 user messages in cognitive chat
  - `auto_analyzed` flag is false
- Runs in background (non-blocking), sets `users.auto_analyzed = TRUE`
- New DB column: `users.auto_analyzed BOOLEAN`

#### 5. Analysis Now Includes All 3 Chat Types
- Updated `buildAnalysisTranscript()` in `orchestrator.ts`
- Part 1: Interviewer (lab/personality) — as before
- Part 2: Psychologist (depth chat) — as before
- Part 3: New chat (general + cognitive) — NEW, `guide LIKE 'new_chat%'`
- Each part only included if it exists for the user

#### 6. Frontend Improvements
- Home screen expert recommendations when cognitive or taste info is missing
- New API endpoint: `GET /new-chat/status/:user_id` for recommendation flags
- Insights empty state: improved message directing user to ask chat "מה למדת עליי"
- Added `emptySubtext` style for secondary hint text

#### 7. Data Cleanup
- Deleted 18 test `new_chat` messages for user 14 (Noy) — preserved interviewer (41) + psychologist (46)
- Ran successful reanalysis for Noy with updated transcript builder

---

## Previous Session: 2026-05-03 / 2026-05-04

### What We Worked On

#### 1. Per-Category Matching Scores
- Added 11 category-specific match scores (cognitive, emotional-social, emotionality, communication, vibe, popularity, big_five, schwartz, style, general, mbti)
- Each category computes similarity only on its own traits
- Added `profile_score` — weighted average of category scores
- Displayed all scores in Candidate Matches admin table

#### 2. Matching Algorithm Improvements
- Changed similarity formula from linear to **Gaussian** (σ=12): `100 × e^(-(diff²)/(2×144))`
- Gender adjustments for emotionality (+10 male) and emotional-social (+4 male) in male-female pairs — uses 50/50 hybrid (trait-by-trait + profile average)
- External score: real visual similarity (was placeholder returning 100)
- External weights: Appeal×3, Fitness×3, Femininity×2, rest×1
- Ratios: 70/30 internal/external (65/35 for appearance-sensitive users)
- Appearance sensitivity threshold: score≥70 AND confidence≥0.7
- Cognitive score normalization: range 10-90 → 0-100

#### 3. MBTI System
- Added 6 MBTI traits (sensing, intuition, thinking, feeling, judging, perceiving)
- Created `mbti-system.txt` prompt
- MBTI type displayed in admin profile + Insights screen
- Thinking gets +10 before comparing with Feeling
- Migration script: `addMbtiTraits.ts`

#### 4. Communication Tone Restructure
- Removed old 8 traits, replaced with 3: energetic_intensity, assertiveness_forcefulness, charismatic_presence
- Moved theatricality to Personal Style
- Migration script: `restructureCommTone.ts`

#### 5. External/Visual Traits
- Added 8 manual visual traits (appeal, warmth_visual, femininity_masculinity, glamour, naturalness, fitness_aesthetic, style_polish, skin_tone_range)
- Editable in admin user detail
- Manual traits survive reset-analysis and reanalyze
- Migration script: `updateLookTraits.ts`

#### 6. New Chat Frontend (NewChat.tsx)
- Complete new user-facing UI: sidebar + chat + sub-screens
- Screens: home (welcome), chat, profile_edit, insights, bug_report, settings (placeholder)
- Sidebar with mobile toggle (☰)
- Set as default screen after login/registration

#### 7. RAG-Based Chat Manager
- `chatManager.ts` — intent detection via regex patterns
- Three intents: profile, system, general
- Injects context only when relevant (not fat prompt)
- Prompts split into: `new-chat-base.txt`, `context-profile.txt`, `context-system-info.txt`
- Safe Output Layer (`safeOutputLayer.ts`) — returns only user-safe data

#### 8. Insights Screen
- Shows MBTI type with description
- Strong Schwartz values (>60) with explanations
- Big Five highlights (>60, excluding neuroticism) with explanations
- Gender-appropriate Hebrew language

#### 9. User Profiles Tab (Admin)
- Updated from 4 old categories to 9 new categories
- Cognitive profile uses DB value only (no local fallback)

---

## Session: 2026-09-20/22 — Message/Rating Nudges + Admin Improvements

### Message/Question Nudge System
- New `pipeline/messageNudges.ts` — automated reminders for unanswered system_questions and admin_messages
- Reminder schedule: +2d, +5d, +12d from creation
- Match-linked questions: `match_id` on system_questions, `admin_message_match_id` on users
- Auto-set match status to `waiting_for_response` when sending question from match
- Notification on system_question creation (push + email) — was completely missing
- Custom answer options via `options JSONB` column (frontend renders dynamically)
- Send closed/open questions from candidate match detail panel
- Display answers with status (green=answered, orange=pending) in match detail
- Deduplication: one reminder per user (oldest unanswered question only)

### Rating Nudge System
- New `pipeline/ratingNudges.ts` — automated reminders for pending match ratings
- Same schedule: +2d, +5d, +12d from `sent_for_rating_at`
- Auto-send to second side: when first user rates positive, automatically sends rating to other user (no manual admin action needed)
- Copy: "מצאנו לך התאמה פוטנציאלית" — no mention of rating/דירוג
- Stops automatically on rate/freeze/cancel (`sent_for_rating_to` cleared)

### Notification Copy Fixes
- Removed "תזכורת אחרונה" / "זו התזכורת האחרונה שלנו" from all nudge copy
- Removed redundant "כנסי כדי לענות" when CTA button exists
- Match card email (`notifyMatchCardSent`) updated to approved "התאמה מחכה" copy
- Not-started nudge #2: added troubleshooting question with support links (WhatsApp/email)
- Open questions send as `admin_message_type = 'conversation'` (shows "דברי איתי על זה" button)

### Bug Fixes
- System question answer always returned 403 — ownership check blocked admin testing. Added admin bypass.
- Frontend shows error alert on failed answer instead of silent "תודה, תשובתך התקבלה"
- userNudges filtered out User Experience Testers (`test_user_type IS NULL` → `!= 'Couple Tester'`)
- messageNudges: dedup per user to prevent multiple reminders for multiple unanswered questions

### Admin — Outreach Log Overhaul
- Reorganized into 7 separate tabs: דירוגים / ביטולים / בירורים / שאלות / שאלות פתוחות / הודעות / וואטסאפ
- Each tab shows badge with NEW items count only (unseen answers, unhandled, etc.)
- System questions: red badge for unseen answers, yellow highlight, "ראיתי" button, "ענו" filter
- Open questions (conversation) separated from regular messages (info)
- New "ממתין לוואטסאפ" section: failed notifications for WhatsApp-preferring users, direct wa.me links, "טופל" button

### Admin — System Log
- Manual trigger buttons: "הרץ message nudges" + "הרץ rating nudges"
- Activity log entries for system_question sent + answered
- Icons: ❓ system_question, 💬 message_nudge_run, ⭐ rating_nudge_run

### Schema Changes
- `system_questions`: added `match_id INTEGER`, `options JSONB`
- `users`: added `admin_message_match_id INTEGER`
- `notification_log`: added `whatsapp_handled BOOLEAN`

### Daily Agent Updates
- Step 1.4: match card writing for `approved_by_both` matches — auto-detect, read transcripts+traits, write card, save to pre_match for admin approval
- All agent steps now self-contained with SQL queries + API calls in `Docs/User Management Agent.md`
- Auto jobs table updated with message_nudges, rating_nudges
