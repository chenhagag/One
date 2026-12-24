# Changes Queue — Functional Specification

> קובץ ביניים: כל סוכן שמבצע שינוי מהותי במערכת מוסיף כאן שורה.
> סוכן האפיון קורא את הקובץ, מעדכן את `functional-spec.md`, ומנקה את הרשומות שטופלו.

## פורמט רשומה
```
- [YYYY-MM-DD] [שם סוכן] — תיאור קצר של השינוי. קבצים שהשתנו: file1.ts, file2.tsx
```

## שינויים שממתינים לעדכון באפיון

- [2026-10-20] [Conversation] — שכתוב Taste Test: שלב שאלות נפרד מפרופילים עם DB counter (taste_question_phase), 7-8 שאלות WW חדשות (טעם, נשיות/גבריות, ניסיון עם נשים, ארון, דיל-ברייקרים), דילוג על שאלת פרק א׳ לגיל ≤25, 3 גלי פרופילים (4+4+5) עם סיכומי ביניים, prompt נפרד לשלב שאלות (ללא אזכור פרופילים), הסרת דירוג 1-10, מדיניות חדשה: מותר להגיד שפרופילים פיקטיביים. קבצים: chatManager.ts, taste-test-chat.txt, taste-profiles-female-ff.txt

- [2026-12-01] [Mobile (Capacitor)] — נוספה פלטפורמת iOS (Capacitor 8.6, SPM): Team H3652VHKL4, entitlements (push, associated domains, Sign in with Apple), SceneDelegate (חובה ב-iOS 27 SDK), push hooks ב-AppDelegate, הרשאות מצלמה/תמונות. רץ על סימולטור. קבצים: frontend/ios/, frontend/package.json, frontend/public/.well-known/apple-app-site-association
- [2026-12-01] [Mobile (Capacitor)] — iOS: כפתור Sign in with Apple במסך הכניסה (iOS בלבד, אפליקציה + Safari); OAuth ב-iOS חוזר דרך סכמה io.joinone.app://auth/callback + סגירת הדפדפן; Firebase Messaging ב-iOS ממיר APNs→FCM token (ה-backend ממשיך לשלוח דרך FCM); apns sound ב-sendPush; Content-Type JSON ל-AASA. קבצים: AuthScreen.tsx, App.tsx, lib/platform.ts, notifications.ts, index.ts, ios/App/App/AppDelegate.swift, Info.plist, project.pbxproj
- [2026-12-03] [Mobile (Capacitor)] — Sign in with Apple: הכפתור מוצג רק באפליקציית iOS הנייטיבית (לא ב-Safari/ווב). שגיאת OAuth שחוזרת ב-deep link (לא ביטול) מוצגת כהודעה במסך הכניסה. Flow: Supabase OAuth (PKCE) בתוך SFSafariViewController → io.joinone.app://auth/callback, כמו Google. קבצים: AuthScreen.tsx, App.tsx
- [2026-12-14] [Mobile (Capacitor)] — Sign in with Apple: revoke טוקן Apple במחיקת חשבון (self + admin, דרך deleteAllUserData), טבלה חדשה apple_signin_tokens (refresh token מוצפן AES-256-GCM לפי supabase_uid), לכידה ב-/auth/exchange-code כשהספק apple. פעיל רק עם APPLE_SIWA_* + APPLE_TOKEN_ENC_KEY. AASA: אין יותר universal links לנתיבי האתר (components: []). קבצים: appleSignIn.ts, index.ts, schema.pg.ts, AuthScreen.tsx, AuthCallback.tsx, apple-app-site-association
- [2026-12-14] [Mobile (Capacitor)] — Push: ה-prompt להפעלת התראות לפי הרשאת המכשיר (prompt/granted/denied) במקום דגל החשבון; רק כפתור "כן" מבקש הרשאה מה-OS; באנר קבוע כשההתראות כבויות במכשיר (iOS: פתיחת הגדרות, Android: הוראות); /push/sync-permission לפי מכשיר (token); sign-out מוחק את ה-token מהשרת לפני ניקוי ה-session. פרודקשן: 08e04d9 + 38eb364. קבצים: pushNotifications.ts, NewChat.tsx, App.tsx, notifications.ts, index.ts
- [2026-12-23] [Mobile (Capacitor)] — iOS build ל-App Store: iPhone בלבד (TARGETED_DEVICE_FAMILY=1, iPad בהמשך); privacy manifest ברמת האפליקציה (NSPrivacyTracking=false, בלי required-reason APIs; רשימת collected data ממתינה); CFBundleName=One (במקום App), CFBundleDisplayName=One; build 2. שני ה-uploads נדחו ב-processing עם ITMS-90129 — פתוח מול Apple. קבצים: frontend/ios/App/App.xcodeproj/project.pbxproj, frontend/ios/App/App/Info.plist, frontend/ios/App/App/PrivacyInfo.xcprivacy
- [2026-12-24] [Mobile (Capacitor)] — iOS: שם האפליקציה מתחת לאייקון שונה ל-"One - forwomen" (CFBundleDisplayName + CFBundleName), build 4 — אחרי ש-builds 1–3 עם "One" נדחו ב-ITMS-90129. build 4 עבר processing והוגש ל-review. שם האפליקציה ב-App Store לא שונה. קבצים: frontend/ios/App/App/Info.plist, frontend/ios/App/App.xcodeproj/project.pbxproj
