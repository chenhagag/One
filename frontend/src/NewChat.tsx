import { useState, useRef, useEffect } from "react";
import ProfileEdit from "./ProfileEdit";
import Insights from "./Insights";
import MatchCard from "./MatchCard";
import MatchChat from "./MatchChat";
import MatchCardConsentScreen from "./MatchCardConsentScreen";
import { trackPage } from "./lib/trackPage";
import { apiFetch } from "./lib/api";
import { isNativeApp, getPlatform } from "./lib/platform";
import { initPushNotifications, registerPushIfGranted, getPushDeviceState, hasLocalPushToken } from "./lib/pushNotifications";
import type { PushDeviceState } from "./lib/pushNotifications";
import { App as CapApp } from "@capacitor/app";
import type { User } from "./App";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface NewChatProps {
  user: User;
  onBack: () => void;
  onNavigate?: (view: string) => void;
  onUserUpdate?: (u: User) => void;
  onLogout?: () => void;
  adminViewing?: boolean;
}

const IconImg = ({ src, size = 18 }: { src: string; size?: number }) => (
  <img src={src} alt="" style={{ width: size, height: size, objectFit: "contain", flexShrink: 0 }} />
);

const STEP_OPTIONS: { icon: string; text: string; channel: string }[] = [
  { icon: "/icons/thinkingType.png", text: "בוא נבין את סגנון החשיבה שלי", channel: "new_chat_cognitive" },
  { icon: "/icons/myTaste.png", text: "נתח את הטעם שלי לעומק", channel: "new_chat_taste" },
];
const QA_OPTIONS: { icon: string; text: string; channel: string; requiresAnalysis?: boolean }[] = [
  { icon: "/icons/accurateMatch.png", text: "איך אתה מוצא לי התאמה מדויקת?", channel: "qa_system" },
  { icon: "/icons/Question.png", text: "יש לי שאלה לגבי התהליך", channel: "qa_general" },
  { icon: "/icons/aboutMe.png", text: "מה למדת עליי עד עכשיו?", channel: "qa_about_me", requiresAnalysis: true },
];

const CHANNEL_DISPLAY: { key: string; name: string }[] = [
  { key: "new_chat", name: "שיחת היכרות" },
  { key: "new_chat_cognitive", name: "סגנון חשיבה" },
  { key: "new_chat_taste", name: "בדיקת טעם" },
  { key: "qa_status", name: "מה הסטטוס שלי" },
  { key: "qa_search", name: "מה אתה מחפש לי" },
  { key: "qa_refine", name: "הוספה וחידוד" },
  { key: "qa_system", name: "איך המערכת עובדת" },
  { key: "qa_general", name: "שאלות ותשובות" },
  { key: "qa_about_me", name: "מה למדת עליי" },
  { key: "qa_insights", name: "דיון על התובנות" },
  { key: "qa_match_feedback", name: "איך ההתאמה" },
];
const CHANNEL_NAME_MAP: Record<string, string> = Object.fromEntries(CHANNEL_DISPLAY.map(c => [c.key, c.name]));

const SIDEBAR_ITEMS: { icon: string; label: string; action?: string }[] = [
  { icon: "/icons/HowItWorks.png", label: "איך המערכת עובדת?", action: "how_it_works" },
  { icon: "/icons/Profile.png", label: "הפרטים שלי", action: "profile_edit" },
  { icon: "/icons/Insightes.png", label: "תובנות על עצמי", action: "insights" },
  { icon: "/icons/externalTaste.png", label: "בדיקת טעם חיצוני", action: "taste_test" },
  { icon: "/icons/Improve.png", label: "עזרו לנו להשתפר", action: "bug_report" },
  { icon: "/icons/settings.png", label: "הגדרות", action: "settings" },
];

function HowItWorks({ isWW }: { isWW?: boolean }) {
  return (
    <div style={{ direction: "rtl", background: "#f9fafb", minHeight: "100vh", fontFamily: "'Segoe UI', 'Arial', sans-serif" }}>
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "32px 24px" }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: "#1a1a2e", marginTop: 0, marginBottom: 24 }}>איך המערכת עובדת?</h2>

        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: "20px 24px", marginBottom: 16 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, color: "#6366f1", margin: "0 0 12px 0" }}>התהליך</h3>

          <div style={{ marginBottom: 16 }}>
            <p style={{ fontSize: 14, fontWeight: 600, color: "#1a1a2e", margin: "0 0 4px 0" }}>1. היכרות לעומק</p>
            <p style={{ fontSize: 13, color: "#555", lineHeight: 1.6, margin: 0 }}>
              אנחנו {isWW ? "מנהלות" : "מנהלים"} שיחה דינמית כדי להכיר אותך ברמה עמוקה. לא שאלון, אלא שיחה אמיתית שמטרתה להבין מה חשוב לך, איך {isWW ? "את מעבדת" : "אתה מעבד"} מידע, מה מניע אותך ומה הציפיות שלך מקשר.
            </p>
            <p style={{ fontSize: 12, color: "#888", lineHeight: 1.5, margin: "6px 0 0" }}>
              השיחה מחולקת לשלושה חלקים ממוקדים: צ'אט להיכרות כללית ובחינת דפוסים אישיותיים, ניתוח קוגניטיבי להבנת סגנון החשיבה באמצעות סימולציות, וכיול מדויק של הטעם האישי והציפיות שלך מהצד השני.
            </p>
          </div>

          <div style={{ marginBottom: 16 }}>
            <p style={{ fontSize: 14, fontWeight: 600, color: "#1a1a2e", margin: "0 0 4px 0" }}>2. מיפוי אישיותי ומחקרי</p>
            <p style={{ fontSize: 13, color: "#555", lineHeight: 1.6, margin: 0 }}>
              על בסיס השיחה, המערכת בונה מפה אישיותית ותפיסתית מעמיקה מאחורי הקלעים. הניתוח כולל את ערכי הליבה, תכונות האופי, דפוסי התקשורת ומנגנוני הוויסות שלך. ככל שהשיתוף כנה ופתוח יותר, כך הניתוח מדויק יותר.
            </p>
          </div>

          <div style={{ marginBottom: 16 }}>
            <p style={{ fontSize: 14, fontWeight: 600, color: "#1a1a2e", margin: "0 0 4px 0" }}>3. כניסה למאגר ההתאמות</p>
            <p style={{ fontSize: 13, color: "#555", lineHeight: 1.6, margin: 0 }}>
              ברגע שתמונת המצב שלך מספיק ברורה ומלאה, המאפיינים נכנסים למאגר ההתאמות הפעיל. האלגוריתם סורק ומחשב הצלבות והלימה בינך לבין שאר {isWW ? "המשתמשות" : "המשתמשים"} במערכת כדי למצוא את החיבור הנכון ביותר.
            </p>
          </div>

          <div style={{ marginBottom: 16 }}>
            <p style={{ fontSize: 14, fontWeight: 600, color: "#1a1a2e", margin: "0 0 4px 0" }}>4. הלימה ויזואלית</p>
            <p style={{ fontSize: 13, color: "#555", lineHeight: 1.6, margin: 0 }}>
              לפני שמציעים התאמה, המערכת מוודאת שיש הלימה גם ברמת המראה החיצוני, כדי לוודא שיש בסיס למשיכה הדדית ולמנוע אכזבה.
            </p>
            <p style={{ fontSize: 12, color: "#888", lineHeight: 1.5, margin: "6px 0 0" }}>
              איך זה עובד? ברגע שהאלגוריתם יזהה התאמה פסיכולוגית גבוהה, התמונות (לצד השם והגיל) יישלחו לאישור דיסקרטי של שני הצדדים. המשוב {isWW ? "שלכן" : "שלכם"} ידייק את ציון ההתאמה הסופי. בכל שלב אחר — התמונות והפרטים {isWW ? "שלכן" : "שלכם"} נותרים חסויים ונעולים לחלוטין.
            </p>
          </div>

          <div>
            <p style={{ fontSize: 14, fontWeight: 600, color: "#1a1a2e", margin: "0 0 4px 0" }}>5. קבלת ההתאמה (One)</p>
            <p style={{ fontSize: 13, color: "#555", lineHeight: 1.6, margin: 0 }}>
              המערכת מציגה לך התאמה אחת בלבד — {isWW ? "האישה" : "האדם"} בעלת אחוז ההלימה הגבוה ביותר עבורך ברמה העמוקה ביותר. אנחנו לא {isWW ? "מתפשרות" : "מתפשרים"} על התאמות בינוניות ולכן {isWW ? "תקבלי" : "תקבלו"} התאמה רק כאשר {isWW ? "מישהי כזו תימצא" : "אדם כזה יימצא"}, זה עשוי לקחת זמן, במיוחד בשלבי ההתחלה כשאנחנו עוד {isWW ? "בונות" : "בונים"} את {isWW ? "מאגר המשתמשות" : "מאגר המשתמשים"} שלנו.
            </p>
            <p style={{ fontSize: 12, color: "#888", lineHeight: 1.5, margin: "6px 0 0" }}>
              ברגע שתמצא ההתאמה הטובה ביותר — {isWW ? "תקבלי" : "תקבלו"} הודעה חגיגית המלווה בהסבר על סיבות החיבור, {isWW ? "ותוכלי" : "ותוכלו"} להתחיל לדבר ולהכיר בצ'אט המשותף. בהצלחה!
            </p>
          </div>

          <div>
            <p style={{ fontSize: 14, fontWeight: 600, color: "#1a1a2e", margin: "0 0 4px 0" }}>6. ומה קורה אם החיבור לא הצליח?</p>
            <p style={{ fontSize: 13, color: "#555", lineHeight: 1.6, margin: 0 }}>
              אנחנו {isWW ? "עושות" : "עושים"} את המיטב כדי שהחיבור הראשון יהיה ה-One {isWW ? "שלכן" : "שלכם"}, אבל אם {isWW ? "ניסיתן וגיליתן" : "ניסיתם וגיליתם"} שזה לא הלך — החיפוש לא נעצר. נחזיר {isWW ? "אתכן" : "אתכם"} מיד למאגר, אבל לא לפני שנערוך שיחת דיוק קצרה כדי להבין יחד מה עבד ומה פחות.
            </p>
            <p style={{ fontSize: 12, color: "#888", lineHeight: 1.5, margin: "6px 0 0" }}>
              כל פידבק {isWW ? "שלכן" : "שלכם"} וכל התאמה שלא צלחה הם דאטה קריטי שמלמד את ה-AI מה נכון {isWW ? "לכן" : "לכם"} לפעם הבאה. אנחנו מערכת לומדת — גם מכירה יותר {isWW ? "אתכן" : "אתכם"} ומה עובד {isWW ? "עבורכן" : "עבורכם"} וגם מייצרת לקחים רוחביים מהתאמות אחרות. ככל שהמאגר של One גדל — אנחנו {isWW ? "משתפרות ומדייקות" : "משתפרים ומדייקים"} את עצמנו.
            </p>
          </div>
        </div>

        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: "20px 24px", marginBottom: 16 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, color: "#6366f1", margin: "0 0 12px 0" }}>המדע שמאחורי הקלעים</h3>

          <p style={{ fontSize: 13, color: "#555", lineHeight: 1.6, margin: "0 0 14px 0" }}>
            המערכת משתמשת בשילוב של AI מתקדם (המנתח את השיחה ומחלץ מאפיינים) ואלגוריתם התאמה שמצליב בין נתונים על בסיס מודלים פסיכולוגיים והתנהגותיים מוכחים.
          </p>

          <div style={{ marginBottom: 12 }}>
            <p style={{ fontSize: 14, fontWeight: 600, color: "#1a1a2e", margin: "0 0 4px 0" }}>מודל חמשת הממדים (The Big Five)</p>
            <p style={{ fontSize: 13, color: "#555", lineHeight: 1.6, margin: 0 }}>
              המודל המוביל והמוכח ביותר בפסיכולוגיה לתיאור אישיות. חמישה ממדים — מוחצנות, מצפוניות, נעימות, פתיחות לחוויות ויציבות רגשית — שמנבאים כיצד אדם מתנהג, מתקשר ומתמודד עם אתגרים ביומיום.
            </p>
          </div>

          <div style={{ marginBottom: 12 }}>
            <p style={{ fontSize: 14, fontWeight: 600, color: "#1a1a2e", margin: "0 0 4px 0" }}>תיאוריית הערכים של שוורץ (Schwartz)</p>
            <p style={{ fontSize: 13, color: "#555", lineHeight: 1.6, margin: 0 }}>
              מודל מחקרי שממפה ערכי ליבה בסיסיים המנחים התנהגות (כמו עצמאות, ביטחון, הישגיות, נדיבות). הלימה בערכים מרכזיים מנבאת יציבות זוגית ארוכת טווח.
            </p>
          </div>

          <div style={{ marginBottom: 12 }}>
            <p style={{ fontSize: 14, fontWeight: 600, color: "#1a1a2e", margin: "0 0 4px 0" }}>סגנונות תקשורת (MBTI)</p>
            <p style={{ fontSize: 13, color: "#555", lineHeight: 1.6, margin: 0 }}>
              כלי עזר שמפרק את האישיות לממדים שימושיים של עיבוד מידע וקבלת החלטות, ועוזר למצוא נקודות דמיון והשלמה. משמש בעיקר כתוספת למודלים המחקריים.
            </p>
          </div>

          <div style={{ marginBottom: 12 }}>
            <p style={{ fontSize: 14, fontWeight: 600, color: "#1a1a2e", margin: "0 0 4px 0" }}>ממדים דינמיים נוספים</p>
            <p style={{ fontSize: 13, color: "#555", lineHeight: 1.6, margin: 0 }}>
              המערכת מנתחת פרופיל קוגניטיבי וסגנון עיבוד מידע, פרופיל רגשי ומנגנוני ויסות, דפוסי תקשורת וניהול אינטראקציה (כולל פתרון קונפליקטים), סגנון היקשרות (Attachment Style), והקשר סוציו-תרבותי.
            </p>
          </div>
        </div>

        <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 12, padding: "20px 24px" }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, color: "#166534", margin: "0 0 10px 0" }}>איך ההתאמה עובדת</h3>
          <p style={{ fontSize: 13, color: "#3f6212", lineHeight: 1.7, margin: 0 }}>
            ההתאמה מבוססת על שילוב חכם בין דמיון (למשל, ערכי ליבה קרובים) לבין השלמה (למשל, תכונות אופי ספציפיות שמאזנות זו את זו), לצד התחשבות מלאה בטעם האישי וברצונות {isWW ? "שהגדרת" : "שהגדרת"}. בנוסף, האלגוריתם אומן על דאטה של זוגות {isWW ? "אמיתיות" : "אמיתיים"} כדי ללמוד מה באמת מחבר ולכייל את המשקלים בהתאם.
          </p>
        </div>
      </div>
    </div>
  );
}

// ── Potential Match Rating Screen ────────────────────────────────────
function PotentialMatchScreen({ userId, userGender, onBack, isWW = true }: { userId: number; userGender: string | null; onBack: () => void; isWW?: boolean }) {
  const [loading, setLoading] = useState(true);
  const [matchData, setMatchData] = useState<{
    match_id: number;
    partner: { first_name: string; age: number; city: string; gender: string };
    photos: { id: number; url: string }[];
  } | null>(null);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<string | null>(null);

  useEffect(() => {
    apiFetch(`/matches/pending-rating?user_id=${userId}`)
      .then(r => r.json())
      .then(d => {
        if (d.pending) {
          setMatchData({ match_id: d.match_id, partner: d.partner, photos: d.photos });
          if (d.user_gender) {
            // userGender may not be loaded yet in recommendations
          }
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [userId]);

  const [ratingError, setRatingError] = useState<string | null>(null);

  async function submitRating(rating: string) {
    if (!matchData || submitting) return;
    setSubmitting(true);
    setRatingError(null);
    try {
      const r = await apiFetch(`/matches/${matchData.match_id}/rate`, {
        method: "POST",
        body: JSON.stringify({ user_id: userId, rating }),
      });
      if (r.ok) {
        setSubmitted(rating);
      } else {
        const d = await r.json().catch(() => ({}));
        setRatingError("משהו השתבש. אם הבעיה חוזרת, כתבו לנו במסך ״עזרו לנו להשתפר״");
      }
    } catch { setRatingError("שגיאת תקשורת, נסו שוב"); }
    setSubmitting(false);
  }

  const isFemale = userGender === "woman";
  const partnerIsFemale = matchData?.partner?.gender === "woman";

  if (loading) return <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: 300 }}><p style={{ color: "#888" }}>טוען...</p></div>;

  if (!matchData) return (
    <div style={{ textAlign: "center", padding: 40 }}>
      <p style={{ color: "#888", fontSize: 14 }}>אין התאמות ממתינות לדירוג כרגע</p>
      <button onClick={onBack} style={{ marginTop: 16, padding: "10px 28px", borderRadius: 24, border: "none", background: "#8b7ba8", color: "#fff", fontWeight: 600, fontSize: 14, cursor: "pointer" }}>
        חזרה למסך הראשי
      </button>
    </div>
  );

  if (submitted) {
    const isPositive = submitted === "bullseye" || submitted === "possible";
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: 400, padding: "40px 20px" }}>
        <div style={{ textAlign: "center", maxWidth: 360 }}>
          <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#f5f3ff", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", fontSize: 24 }}>
            {isPositive ? "✓" : "·"}
          </div>
          <p style={{ fontSize: 17, fontWeight: 600, color: "#1a1a2e", margin: "0 0 12px", lineHeight: 1.5 }}>תודה, קיבלנו.</p>
          <p style={{ fontSize: 14, color: "#6b7280", lineHeight: 1.7, margin: isPositive ? "0 0 12px" : "0 0 28px" }}>
            {isPositive
              ? "ניקח את זה בחשבון כחלק מתהליך ההתאמה ונמשיך לבדוק את הכיוון הזה יחד עם שאר הנתונים."
              : "לא נמשיך עם ההתאמה הזו. המשוב שלך עוזר לנו לדייק את ההתאמות הבאות."
            }
          </p>
          {isPositive && (
            <p style={{ fontSize: 12, color: "#9ca3af", lineHeight: 1.7, margin: "0 0 28px", textAlign: "right" }}>
              חשוב לדעת: אישור ההתאמה בשלב הזה לא מבטיח שהיא אכן תצא לפועל. לפעמים התאמה אחרת מתקדמת קודם, {isWW ? "אחת המשתמשות כבר אינה זמינה" : "אחד המשתמשים כבר אינו זמין"}, או שהתהליך נעצר מסיבה אחרת. לכן, אם ההתאמה לא המשיכה — אין להסיק מכך בהכרח משהו לגבי האישור של הצד השני.
            </p>
          )}
          <button
            onClick={onBack}
            style={{ background: "none", border: "none", color: "#9ca3af", fontSize: 13, fontWeight: 500, cursor: "pointer", padding: 0 }}
          >
            חזרה למסך הראשי
          </button>
        </div>
      </div>
    );
  }

  const photos = matchData.photos;
  const partner = matchData.partner;

  return (
    <div style={{ maxWidth: 440, margin: "0 auto", padding: "28px 20px" }}>
      {/* Intro text */}
      <div style={{ marginBottom: 24, textAlign: "right" }}>
        <p style={{ fontSize: 15, color: "#1a1a2e", lineHeight: 1.7, margin: "0 0 8px", fontWeight: 600 }}>
          יש לנו סיבה טובה לחשוב שיש כאן פוטנציאל, אבל התאמה לא יכולה להישאר רק "על הנייר".
        </p>
        <p style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.7, margin: 0 }}>
          גם תחושת משיכה ראשונית חשובה, ולכן לפני שנמשיך לעומק — נשמח לדעת אם מבחינתך יש בסיס להמשיך לבדוק את זה.
        </p>
      </div>

      {/* Photo gallery — softened frame */}
      <div style={{ position: "relative", borderRadius: 20, overflow: "hidden", background: "#f5f3ff", marginBottom: 16, boxShadow: "0 2px 16px rgba(0,0,0,0.06)" }}>
        {photos.length > 0 ? (
          <>
            <img
              src={photos[photoIndex]?.url}
              alt=""
              style={{ width: "100%", maxHeight: "70vh", objectFit: "contain", display: "block", background: "#f5f3ff" }}
            />
            {photos.length > 1 && (
              <>
                {/* Photo indicator bar */}
                <div style={{ position: "absolute", top: 10, left: 14, right: 14, display: "flex", gap: 4, zIndex: 2 }}>
                  {photos.map((_: any, i: number) => (
                    <div key={i} onClick={() => setPhotoIndex(i)} style={{ flex: 1, height: 3, borderRadius: 2, background: i === photoIndex ? "#fff" : "rgba(255,255,255,0.4)", cursor: "pointer", transition: "background 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.3)" }} />
                  ))}
                </div>
                {/* Photo counter */}
                <div style={{ position: "absolute", bottom: 10, left: "50%", transform: "translateX(-50%)", background: "rgba(0,0,0,0.45)", color: "#fff", fontSize: 12, fontWeight: 600, padding: "3px 10px", borderRadius: 10, zIndex: 2 }}>
                  {photoIndex + 1} / {photos.length}
                </div>
                {/* Tap zones for navigation */}
                {photoIndex > 0 && (
                  <div onClick={() => setPhotoIndex(i => i - 1)} style={{ position: "absolute", top: 0, right: 0, width: "40%", height: "100%", cursor: "pointer", zIndex: 1 }} />
                )}
                {photoIndex < photos.length - 1 && (
                  <div onClick={() => setPhotoIndex(i => i + 1)} style={{ position: "absolute", top: 0, left: 0, width: "40%", height: "100%", cursor: "pointer", zIndex: 1 }} />
                )}
              </>
            )}
          </>
        ) : (
          <div style={{ width: "100%", aspectRatio: "4/5", display: "flex", alignItems: "center", justifyContent: "center", color: "#aaa", fontSize: 14 }}>
            אין תמונות זמינות
          </div>
        )}
      </div>

      {/* Photo navigation dots */}
      {photos.length > 1 && (
        <div style={{ display: "flex", justifyContent: "center", gap: 8, marginBottom: 20 }}>
          {photos.map((_, i) => (
            <div
              key={i}
              onClick={() => setPhotoIndex(i)}
              style={{ width: 8, height: 8, borderRadius: "50%", background: i === photoIndex ? "#8b7ba8" : "#d1d5db", cursor: "pointer", transition: "background 0.2s" }}
            />
          ))}
        </div>
      )}

      {/* Rating buttons — elegant vertical stack */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16 }}>
        <button
          disabled={submitting}
          onClick={() => submitRating("bullseye")}
          style={{ padding: "15px 16px", borderRadius: 12, border: "none", background: "#8b7ba8", color: "#fff", fontWeight: 600, fontSize: 14, cursor: submitting ? "wait" : "pointer", transition: "all 0.15s", textAlign: "center", letterSpacing: "0.01em" }}
        >
          כן, מסקרן אותי להמשיך
        </button>
        <button
          disabled={submitting}
          onClick={() => submitRating("possible")}
          style={{ padding: "15px 16px", borderRadius: 12, border: "1px solid #e5e7eb", background: "#fff", color: "#1a1a2e", fontWeight: 500, fontSize: 14, cursor: submitting ? "wait" : "pointer", transition: "all 0.15s", textAlign: "center" }}
        >
          לא בול, אבל אפשרי אם יש חיבור טוב
        </button>
        <button
          disabled={submitting}
          onClick={() => submitRating("miss")}
          style={{ padding: "15px 16px", borderRadius: 12, border: "1px solid #e5e7eb", background: "#fff", color: "#1a1a2e", fontWeight: 500, fontSize: 14, cursor: submitting ? "wait" : "pointer", transition: "all 0.15s", textAlign: "center" }}
        >
          לא מרגיש לי מתאים
        </button>
      </div>

      {ratingError && (
        <p style={{ color: "#dc3545", fontSize: 13, textAlign: "center", margin: "0 0 12px" }}>{ratingError}</p>
      )}

      {/* Known person option — subtle link */}
      <div style={{ textAlign: "center", padding: "12px 16px 4px" }}>
        <button
          disabled={submitting}
          onClick={() => submitRating("known_person")}
          style={{ background: "none", border: "none", color: "#9ca3af", fontSize: 12.5, cursor: submitting ? "wait" : "pointer", padding: 0, lineHeight: 1.7 }}
        >
          {partnerIsFemale
            ? (isFemale ? "מכירה אותה או שיש סיבה אחרת שלא רלוונטי להמשיך? " : "מכיר אותה או שיש סיבה אחרת שלא רלוונטי להמשיך? ")
            : (isFemale ? "מכירה אותו או שיש סיבה אחרת שלא רלוונטי להמשיך? " : "מכיר אותו או שיש סיבה אחרת שלא רלוונטי להמשיך? ")
          }
          <span style={{ color: "#8b7ba8", fontWeight: 600, textDecoration: "underline" }}>
            {isFemale ? "לחצי כאן" : "לחץ כאן"}
          </span>
        </button>
      </div>

      {/* Clarification about what photo approval means */}
      <div style={{ padding: "12px 16px" }}>
        <p style={{ fontSize: 12, color: "#9ca3af", lineHeight: 1.7, margin: 0, textAlign: "right" }}>
          <strong style={{ color: "#6b7280" }}>אישור תמונה הוא שלב בדרך להתאמה</strong>
          <br />
          גם כשיש אישור הדדי, ההיכרות תלויה בהמשך בדיקת ההתאמה ובזמינות של {isWW ? "שתיכן" : "שניכם"}. ייתכן שבינתיים {isWW ? "אחת מכן" : "מישהו"} התחילה היכרות אחרת, אינה פעילה במערכת, או שבהמשך הבדיקה יעלה פער בהעדפה מהותית של {isWW ? "אחת מכן" : "אחד מכם"}.
        </p>
      </div>
    </div>
  );
}

export default function NewChat({ user, onBack, onNavigate, onUserUpdate, onLogout, adminViewing }: NewChatProps) {
  const [channelMessages, setChannelMessages] = useState<Record<string, Message[]>>({
    new_chat: [],
    new_chat_cognitive: [],
    new_chat_taste: [],
    qa_about_me: [],
    qa_system: [],
    qa_general: [],
    qa_insights: [],
    qa_status: [],
    qa_search: [],
    qa_refine: [],
    qa_match_feedback: [],
  });
  const [channelLastActive, setChannelLastActive] = useState<Record<string, number>>({});
  // Woman-seeking-woman flag — used for feminine UI throughout
  const isWW = user.gender === "woman" && !!user.looking_for_gender && user.looking_for_gender !== "man";

  // WW-adapted channel names
  const channelNameMap: Record<string, string> = { ...CHANNEL_NAME_MAP };
  if (isWW) {
    channelNameMap["qa_search"] = "מה את מחפשת לי";
  }

  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [channel, setChannel] = useState<string>("new_chat");
  const [screen, setScreen] = useState<"home" | "chat" | "profile_edit" | "insights" | "couple_insights" | "bug_report" | "settings" | "how_it_works" | "potential_matches" | "match_card_consent" | "match_card" | "match_card_demo" | "match_chat" | "match_hub" | "cancel_match" | "past_matches" | "past_match_detail" | "stalled_chat">("home");
  const [unreadMatchMessages, setUnreadMatchMessages] = useState(0);
  const [matchChatStarted, setMatchChatStarted] = useState(false);
  const [hasPastMatches, setHasPastMatches] = useState(false);
  const [pastMatches, setPastMatches] = useState<any[]>([]);
  const [selectedPastMatch, setSelectedPastMatch] = useState<any>(null);
  const [cancelFeedback, setCancelFeedback] = useState("");
  const [cancelConfirm, setCancelConfirm] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [pastMatchFeedback, setPastMatchFeedback] = useState("");
  const [savingFeedback, setSavingFeedback] = useState(false);
  const [feedbackSaved, setFeedbackSaved] = useState(false);
  const [pastMatchesLoading, setPastMatchesLoading] = useState(false);
  const [partnerPhotoIndex, setPartnerPhotoIndex] = useState(0);
  const [stalledUnreadTotal, setStalledUnreadTotal] = useState(0);
  const [stalledUnreadPerMatch, setStalledUnreadPerMatch] = useState<Record<number, number>>({});
  const [stalledChatMatchId, setStalledChatMatchId] = useState<number | null>(null);
  const [coupleInsights, setCoupleInsights] = useState<string | null>(null);
  const [analysisCompleted, setAnalysisCompleted] = useState(false);
  const [bugText, setBugText] = useState("");
  const [bugSent, setBugSent] = useState(false);
  const [feedbackCategory, setFeedbackCategory] = useState<string>("bug");
  const [recommendations, setRecommendations] = useState<{ has_cognitive: boolean; has_taste_info: boolean; chat_count: number; summary_fields: number; cognitive_count: number; photo_count: number; has_profile_details: boolean; analysis_run_count: number; gender: string | null; admin_message: string | null; admin_message_type: string | null; pending_rating: boolean; in_matching_pool: boolean; match_card_consent: string | null; has_past_matches: boolean; has_stalled_match: boolean; stalled_partner_name: string | null; stalled_notification_dismissed: boolean; show_survey_banner: boolean; survey_partial: boolean; show_survey2_banner: boolean; survey2_partial: boolean; show_survey3_banner: boolean; survey3_partial: boolean; self_frozen: boolean; active_nudge: { id: number; match_id: number; partner_name: string; partner_gender: string; nudge_type?: string } | null; pool_profile_count: number; push_notifications: boolean; email_updates: boolean; whatsapp_updates: boolean; has_native_app: boolean }>({ has_cognitive: false, has_taste_info: false, chat_count: -1, summary_fields: 0, cognitive_count: 0, photo_count: 0, has_profile_details: false, analysis_run_count: 0, gender: null, admin_message: null, admin_message_type: null, pending_rating: false, in_matching_pool: false, match_card_consent: null, has_past_matches: false, has_stalled_match: false, stalled_partner_name: null, stalled_notification_dismissed: false, show_survey_banner: false, survey_partial: false, show_survey2_banner: false, survey2_partial: false, show_survey3_banner: false, survey3_partial: false, self_frozen: false, active_nudge: null, pool_profile_count: 0, push_notifications: false, email_updates: true, whatsapp_updates: false, has_native_app: false });
  const [systemQuestion, setSystemQuestion] = useState<{ id: number; question_text: string; options?: string[] | null } | null>(null);
  const [answeredQuestion, setAnsweredQuestion] = useState<{ question_text: string; answer: string; options?: string[] | null } | null>(null);
  const [closedChannels, setClosedChannels] = useState<Record<string, boolean>>({});
  const [matchingProgress, setMatchingProgress] = useState<{ total_pool_profiles: number; scanned_profiles: number; status_text: string } | null>(null);
  const [activeMatchCard, setActiveMatchCard] = useState<{ match_id: number; data: any; partner_name: string; partner_age: number | null; partner_city: string | null; my_name: string; partner_photo: string | null; my_photo: string | null; is_blind_match?: boolean; _fromPastMatch?: boolean } | null>(null);
  const [matchCardViewedId, setMatchCardViewedId] = useState<number | null>(() => {
    const stored = localStorage.getItem(`match_card_viewed_${user.id}`);
    return stored ? parseInt(stored, 10) || null : null;
  });
  const [insightCard, setInsightCard] = useState<{ mbti: { type: string | null; description: string | null }; allValues: { name: string; he: string; score: number; description: string }[]; allBigFive: { name: string; he: string; score: number; description: string }[] } | null>(null);
  const [fineTuneAnswered, setFineTuneAnswered] = useState<boolean>(() => localStorage.getItem(`fine_tune_${user.id}`) === "true");
  const [insightRotation, setInsightRotation] = useState<number>(() => {
    const v = localStorage.getItem(`insight_rotation_${user.id}`);
    return v ? parseInt(v, 10) : 0;
  });
  const [insightInitialView, setInsightInitialView] = useState<"main" | "mbti" | "values" | "bigfive" | "enneagram" | "attachment">("main");
  const [insightResetKey, setInsightResetKey] = useState(0);
  const [hasSeenInsights, setHasSeenInsights] = useState<boolean>(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [chatListOpen, setChatListOpen] = useState(false);
  const [nudgeStep, setNudgeStep] = useState<1 | 2 | 3>(1);
  const [nudgeSelectedOptions, setNudgeSelectedOptions] = useState<string[]>([]);
  const [nudgeFreeText, setNudgeFreeText] = useState("");
  const [nudgeSubmitting, setNudgeSubmitting] = useState(false);
  const [nudgeConfirmationType, setNudgeConfirmationType] = useState<"unseen" | "help" | "chat_only" | "not_interested" | "not_available" | "moved_offline" | null>(null);
  // This device's real notification permission (native app only); null = not checked yet → nothing shown
  const [pushDeviceState, setPushDeviceState] = useState<PushDeviceState | null>(null);
  const [permRecheck, setPermRecheck] = useState(0); // bumped when the app returns to the foreground
  // True once /new-chat/status has returned — banners that depend on it wait for it (prevents a ~1s flash)
  const [statusLoaded, setStatusLoaded] = useState(false);
  const [pushPromptDismissed, setPushPromptDismissed] = useState<boolean>(() => localStorage.getItem(`push_prompt_done_${user.id}`) === "true");
  // One's own explanation + "Yes" — only while the OS has never been asked on this device, until the user chooses
  const showPushPrompt = pushDeviceState === "prompt" && !pushPromptDismissed;
  const [noChannelsDismissed, setNoChannelsDismissed] = useState<boolean>(() => localStorage.getItem(`no_channels_dismissed_${user.id}`) === "true");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const loadGenRef = useRef(0); // Generation counter to prevent stale loadRecommendations responses
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const pendingAdminDismissRef = useRef(false); // Track: user opened admin message chat but hasn't responded yet

  // Current channel's messages
  const messages = channelMessages[channel] || [];

  // Helper to update a specific channel's messages
  function setMessagesForChannel(ch: string, updater: (prev: Message[]) => Message[]) {
    setChannelMessages(prev => ({ ...prev, [ch]: updater(prev[ch] || []) }));
    setChannelLastActive(prev => ({ ...prev, [ch]: Date.now() }));
  }

  // Any channel has messages (for sidebar visibility)
  const hasAnyMessages = Object.values(channelMessages).some(arr => arr.length > 0);

  // Load recommendations status — on mount and whenever returning to home screen
  function loadRecommendations() {
    const gen = ++loadGenRef.current;
    apiFetch(`/new-chat/status/${user.id}`)
      .then(r => r.json())
      .then(data => {
        if (gen !== loadGenRef.current) return; // Stale response — newer request in flight
        if (data.has_cognitive !== undefined) {
          setStatusLoaded(true);
          setRecommendations({
            has_cognitive: data.has_cognitive,
            has_taste_info: data.has_taste_info,
            chat_count: data.chat_count || 0,
            summary_fields: data.summary_fields || 0,
            cognitive_count: data.cognitive_count || 0,
            photo_count: data.photo_count || 0,
            has_profile_details: data.has_profile_details || false,
            analysis_run_count: data.analysis_run_count || 0,
            gender: data.gender || null,
            admin_message: data.admin_message || null,
            admin_message_type: data.admin_message_type || null,
            pending_rating: !!data.pending_rating,
            in_matching_pool: !!data.in_matching_pool,
            match_card_consent: data.match_card_consent || null,
            has_past_matches: !!data.has_past_matches,
            has_stalled_match: !!data.has_stalled_match,
            stalled_partner_name: data.stalled_partner_name || null,
            stalled_notification_dismissed: !!data.stalled_notification_dismissed,
            show_survey_banner: !!data.show_survey_banner,
            survey_partial: !!data.survey_partial,
            show_survey2_banner: !!data.show_survey2_banner,
            survey2_partial: !!data.survey2_partial,
            show_survey3_banner: !!data.show_survey3_banner,
            survey3_partial: !!data.survey3_partial,
            self_frozen: !!data.self_frozen,
            active_nudge: data.active_nudge || null,
            pool_profile_count: data.pool_profile_count || 0,
            push_notifications: !!data.push_notifications,
            email_updates: data.email_updates !== false,
            whatsapp_updates: !!data.whatsapp_updates,
            has_native_app: !!data.has_native_app,
          });
          setHasPastMatches(!!data.has_past_matches);
          if (data.has_viewed_insights) setHasSeenInsights(true);
          // Only set system question if user hasn't already answered it in this session
          if (data.system_question && (!answeredQuestion || answeredQuestion.question_text !== data.system_question.question_text)) {
            setSystemQuestion(data.system_question);
          } else if (!data.system_question) {
            setSystemQuestion(null);
          }
          if (data.chat_closed) setClosedChannels(prev => ({ ...prev, "new_chat": true }));
          if (data.cognitive_closed) setClosedChannels(prev => ({ ...prev, "new_chat_cognitive": true }));
          if (data.taste_closed) setClosedChannels(prev => ({ ...prev, "new_chat_taste": true }));

          // Check for active match card + unread messages
          apiFetch(`/users/${user.id}/active-match-card`).then(r => r.json()).then(mc => {
            if (mc.match_card) {
              setActiveMatchCard(mc.match_card);
              // Migrate old localStorage "true" → match_id so celebration banner doesn't re-show
              const storedVal = localStorage.getItem(`match_card_viewed_${user.id}`);
              if (storedVal && isNaN(parseInt(storedVal, 10))) {
                localStorage.setItem(`match_card_viewed_${user.id}`, String(mc.match_card.match_id));
                setMatchCardViewedId(mc.match_card.match_id);
              }
              // Lightweight unread count check
              apiFetch(`/users/${user.id}/unread-count`).then(r => r.json()).then(uc => {
                setUnreadMatchMessages(uc.unread_count || 0);
                setMatchChatStarted(uc.chat_started || false);
              }).catch(() => {});
            } else {
              setActiveMatchCard(null);
              setUnreadMatchMessages(0);
            }
          }).catch(() => {});

          // Load dashboard data when all channels are done or in pool
          const allDone = data.chat_closed && data.has_cognitive && data.has_taste_info;
          const shouldLoadDashboard = allDone || data.in_matching_pool || data.analysis_run_count >= 1;
          if (shouldLoadDashboard) {
            apiFetch(`/users/${user.id}/matching-progress`).then(r => r.json()).then(mp => {
              if (mp.scanned_profiles !== undefined) setMatchingProgress(mp);
            }).catch(() => {});
            apiFetch(`/users/${user.id}/detailed-traits`).then(r => r.json()).then(dt => {
              if (dt.mbti || dt.allValues || dt.allBigFive) setInsightCard(dt);
            }).catch(() => {});
            // Advance insight rotation
            const nextRotation = insightRotation + 1;
            setInsightRotation(nextRotation);
            localStorage.setItem(`insight_rotation_${user.id}`, String(nextRotation));
          }
        }
      })
      .catch(() => {});
  }

  useEffect(() => { loadRecommendations(); }, [user.id]);
  useEffect(() => { if (screen === "home") loadRecommendations(); }, [screen]);

  // Push banners (native app) are decided by THIS device's real permission — not the account-level
  // push_notifications flag (not loaded yet on first render, which caused a ~1s flash):
  //   prompt  → One's explanation + "Yes" (only that button asks the OS — App.tsx never asks on its own)
  //   granted → no prompt; register this device quietly if it has no token yet
  //   denied  → persistent "notifications are off on this device" guidance (no "Yes" — the OS won't ask again)
  useEffect(() => {
    if (screen !== "home" || !isNativeApp()) {
      setPushDeviceState(null);
      return;
    }
    let cancelled = false;
    getPushDeviceState().then(state => {
      if (cancelled) return;
      setPushDeviceState(state);
      if (state === "granted") {
        if (!hasLocalPushToken()) registerPushIfGranted().catch(() => {});
        try { localStorage.setItem(`push_prompt_done_${user.id}`, "true"); } catch {}
        setPushPromptDismissed(true);
      }
    });
    return () => { cancelled = true; };
  }, [screen, permRecheck]);

  // Re-check permission when the user returns to the app (e.g. after enabling notifications in system settings)
  useEffect(() => {
    if (!isNativeApp()) return;
    const listener = CapApp.addListener("appStateChange", ({ isActive }) => {
      if (isActive) setPermRecheck(n => n + 1);
    });
    return () => { listener.then(l => l.remove()); };
  }, []);
  useEffect(() => {
    if (screen === "past_matches") {
      setPastMatchesLoading(true);
      apiFetch(`/users/${user.id}/match-history`)
        .then(r => r.json())
        .then(data => { setPastMatches(data.matches || []); setPastMatchesLoading(false); })
        .catch(() => setPastMatchesLoading(false));
    }
  }, [screen]);

  // Poll stalled match unread counts
  useEffect(() => {
    if (!hasPastMatches) return;
    const fetchStalledUnread = () => {
      apiFetch(`/users/${user.id}/stalled-unread-counts`)
        .then(r => r.json())
        .then(data => {
          setStalledUnreadTotal(data.total_unread || 0);
          const perMatch: Record<number, number> = {};
          (data.per_match || []).forEach((r: any) => { perMatch[r.match_id] = r.unread; });
          setStalledUnreadPerMatch(perMatch);
        })
        .catch(() => {});
    };
    fetchStalledUnread();
    const iv = setInterval(fetchStalledUnread, 15000);
    return () => clearInterval(iv);
  }, [hasPastMatches, user.id]);
  // Mark match card as viewed when user enters card screen
  const prevScreenRef = useRef(screen);
  useEffect(() => {
    if (screen === "match_card" && activeMatchCard && matchCardViewedId !== activeMatchCard.match_id) {
      setMatchCardViewedId(activeMatchCard.match_id);
      localStorage.setItem(`match_card_viewed_${user.id}`, String(activeMatchCard.match_id));
    }
    // Only mark messages read when returning from chat specifically
    if (screen === "home" && prevScreenRef.current === "match_chat" && activeMatchCard) {
      apiFetch(`/users/${user.id}/mark-messages-read`, { method: "POST" }).then(() => {
        apiFetch(`/users/${user.id}/unread-count`).then(r => r.json()).then(uc => {
          setUnreadMatchMessages(uc.unread_count || 0);
          setMatchChatStarted(uc.chat_started || false);
        }).catch(() => {});
      }).catch(() => {});
    }
    prevScreenRef.current = screen;
  }, [screen]);
  useEffect(() => {
    if (adminViewing) return;
    const pageNames: Record<string, string> = {
      home: "דף הבית",
      chat: "צ׳אט",
      profile_edit: "עריכת פרופיל",
      insights: "תובנות",
      couple_insights: "כרטיס התאמה זוגי",
      bug_report: "משוב ודיווח",
      settings: "הגדרות",
      how_it_works: "איך זה עובד",
      potential_matches: "בדיקת תמונות",
      match_card_consent: "הסכמה לכרטיס התאמה",
      match_card: "כרטיס התאמה",
      match_card_demo: "דוגמה לכרטיס התאמה",
      match_chat: "צ׳אט התאמה",
      match_hub: "מרכז התאמות",
      cancel_match: "ביטול התאמה",
      past_matches: "התאמות קודמות",
      past_match_detail: selectedPastMatch?._isPartnerProfile ? "פרופיל שותפה" : "פרטי התאמה קודמת",
      stalled_chat: "צ׳אט התאמה קודמת",
    };
    trackPage(pageNames[screen] || screen, user?.id);
  }, [screen]);

  // Poll unread match messages on home screen (lightweight endpoint)
  useEffect(() => {
    if (screen !== "home" || !activeMatchCard) return;
    const iv = setInterval(() => {
      apiFetch(`/users/${user.id}/unread-count`).then(r => r.json()).then(uc => {
        setUnreadMatchMessages(uc.unread_count || 0);
        setMatchChatStarted(uc.chat_started || false);
      }).catch(() => {});
    }, 10000);
    return () => clearInterval(iv);
  }, [screen, activeMatchCard, user.id]);

  // Load couple insights + personal insights status
  useEffect(() => {
    apiFetch(`/users/${user.id}/couple-insights`).then(r => r.json()).then(d => {
      if (d.couple_insights) setCoupleInsights(d.couple_insights);
    }).catch(() => {});
    apiFetch(`/users/${user.id}/personal-insights`).then(r => r.json()).then(d => {
      if (d.analysis_completed !== undefined) setAnalysisCompleted(d.analysis_completed);
    }).catch(() => {});
  }, [user.id]);

  // Load existing conversation history on mount — split by channel
  useEffect(() => {
    apiFetch(`/users/${user.id}/conversation-history`)
      .then(r => r.json())
      .then(data => {
        if (!data.messages) return;
        const perChannel: Record<string, Message[]> = {
          new_chat: [],
          new_chat_cognitive: [],
          new_chat_taste: [],
          qa_about_me: [],
          qa_system: [],
          qa_general: [],
          qa_insights: [],
          qa_status: [],
          qa_search: [],
          qa_refine: [],
        };
        const lastTs: Record<string, number> = {};
        for (const m of data.messages) {
          const ct = m.chat_type as string;
          if (!ct || ct === "fine_tune") continue;
          let key: string | null = null;
          if (ct.startsWith("qa_")) {
            // Q&A channels — only map to known qa_ channels, never fall through
            key = ct in perChannel ? ct : null;
          } else if (ct.startsWith("new_chat")) {
            key = ct in perChannel ? ct : "new_chat";
          } else if (ct === "psychologist") {
            key = "new_chat";
          } else if (ct === "interviewer") {
            key = "new_chat_cognitive";
          }
          // Safety: never put non-matching messages into a channel
          if (key) {
            perChannel[key].push({ role: m.role, content: m.content });
            if (m.timestamp) lastTs[key] = new Date(m.timestamp).getTime();
          }
        }
        setChannelMessages(prev => {
          // Don't overwrite channels that already have messages (e.g. greeting just added)
          const merged = { ...prev };
          for (const [ch, msgs] of Object.entries(perChannel)) {
            if (msgs.length > 0) merged[ch] = msgs;
          }
          return merged;
        });
        setChannelLastActive(prev => ({ ...prev, ...lastTs }));
      })
      .catch(() => {});
  }, [user.id]);

  // Scroll chat to bottom — called explicitly, never from useEffect on channelMessages
  const scrollChatToBottom = (delay = 0) => {
    const doScroll = () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    if (delay > 0) setTimeout(doScroll, delay);
    else doScroll();
  };

  // Scroll to bottom when switching to chat screen (delay for DOM to settle on iOS)
  useEffect(() => {
    if (screen === "chat") scrollChatToBottom(150);
  }, [screen, channel]);

  // iOS keyboard: scroll input into view when virtual keyboard opens
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const onResize = () => {
      // When keyboard opens, visualViewport height shrinks — scroll input into view
      if (inputRef.current && document.activeElement === inputRef.current) {
        requestAnimationFrame(() => {
          inputRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
        });
      }
    };
    vv.addEventListener("resize", onResize);
    return () => vv.removeEventListener("resize", onResize);
  }, []);

  async function sendMessage(text?: string, channelOverride?: string) {
    const msg = (text ?? input).trim();
    if (!msg || sending) return;

    const effectiveChannel = channelOverride ?? channel;
    if (channelOverride) setChannel(channelOverride);

    setScreen("chat");
    setInput("");
    const userMsg: Message = { role: "user", content: msg };
    const channelMsgs = channelMessages[effectiveChannel] || [];
    const updatedMessages = [...channelMsgs, userMsg];
    setMessagesForChannel(effectiveChannel, () => updatedMessages);
    scrollChatToBottom(50);
    setSending(true);

    // Dismiss admin message once user actually sends a response in qa_general
    if (pendingAdminDismissRef.current && effectiveChannel === "qa_general") {
      pendingAdminDismissRef.current = false;
      apiFetch(`/users/${user.id}/dismiss-admin-message`, { method: "POST", body: JSON.stringify({ responded: true }) })
        .then(() => setRecommendations(prev => ({ ...prev, admin_message: null, admin_message_type: null })));
    }

    const MAX_RETRIES = 2;
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 60000);

        const r = await apiFetch(`/new-chat/message`, {
          method: "POST",
          body: JSON.stringify({
            user_id: user.id,
            message: msg,
            channel: effectiveChannel,
            history: updatedMessages.slice(-20),
          }),
          signal: controller.signal,
        });
        clearTimeout(timeout);

        if (!r.ok) {
          throw new Error(`HTTP ${r.status}`);
        }
        const data = await r.json();
        if (data.reply) {
          setMessagesForChannel(effectiveChannel, prev => [...prev, { role: "assistant", content: data.reply }]);
          scrollChatToBottom(50);
          if (data.closing_stage >= 3) {
            setClosedChannels(prev => ({ ...prev, [effectiveChannel]: true }));
            apiFetch(`/new-chat/status/${user.id}`).then(r => r.json()).then(d => {
              if (d.has_cognitive !== undefined) { setRecommendations({ has_cognitive: d.has_cognitive, has_taste_info: d.has_taste_info, chat_count: d.chat_count || 0, summary_fields: d.summary_fields || 0, cognitive_count: d.cognitive_count || 0, photo_count: d.photo_count || 0, has_profile_details: d.has_profile_details || false, analysis_run_count: d.analysis_run_count || 0, gender: d.gender || null, admin_message: d.admin_message || null, admin_message_type: d.admin_message_type || null, pending_rating: !!d.pending_rating, in_matching_pool: !!d.in_matching_pool, match_card_consent: d.match_card_consent || null, has_past_matches: !!d.has_past_matches, show_survey_banner: !!d.show_survey_banner, survey_partial: !!d.survey_partial, self_frozen: !!d.self_frozen }); setSystemQuestion(d.system_question || null); }
            }).catch(() => {});
          }
        } else if (data.error) {
          setMessagesForChannel(effectiveChannel, prev => [...prev, { role: "assistant", content: "מצטער, משהו השתבש. נסה שוב." }]);
        }
        break; // Success — exit retry loop
      } catch (err: any) {
        if (attempt < MAX_RETRIES) {
          console.log(`[NewChat] Attempt ${attempt + 1} failed, retrying in 3s...`);
          await new Promise(res => setTimeout(res, 3000));
          continue;
        }
        console.error("[NewChat] send error after retries:", err);
        const errorMsg = err?.name === "AbortError" ? "הבקשה לקחה יותר מדי זמן. נסה שוב." : "שגיאה בתקשורת, נסה שוב.";
        setMessagesForChannel(effectiveChannel, prev => [...prev, { role: "assistant", content: errorMsg }]);
      }
    }
    setSending(false);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    // On mobile, Enter adds a new line — send only via Send button.
    // On desktop, Enter sends (Shift+Enter for new line).
    const isMobile = /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent);
    if (e.key === "Enter" && !e.shiftKey && !isMobile) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <div id="nc-root" style={styles.container}>
      {/* Responsive CSS */}
      <style>{`
        .nc-sidebar { display: flex !important; }
        .nc-menu-btn { display: none !important; }
        @media (max-width: 768px) {
          .nc-sidebar {
            display: none !important;
            position: fixed;
            top: env(safe-area-inset-top, 0px); right: 0;
            height: calc(100dvh - env(safe-area-inset-top, 0px));
            height: calc(100vh - env(safe-area-inset-top, 0px));
            z-index: 1000;
            box-shadow: -2px 0 12px rgba(0,0,0,0.15);
          }
          .nc-sidebar.open { display: flex !important; }
          .nc-menu-btn { display: flex !important; }
          .nc-chat-area { padding: 16px 16px !important; }
          .nc-input-area { padding: 10px 16px 12px !important; }
          .nc-suggestions { padding: 0 16px 8px !important; }
        }
        /* Desktop: widen sub-screens */
        @media (min-width: 769px) {
          .nc-sub-screen { max-width: 720px !important; }
          .nc-sub-screen-narrow { max-width: 560px !important; }
        }
        /* iOS standalone: keep input pinned above keyboard */
        @supports (-webkit-touch-callout: none) {
          @media (display-mode: standalone) {
            .nc-input-area {
              position: sticky !important;
              bottom: 0 !important;
            }
          }
        }
        /* Typing indicator animation */
        @keyframes nc-bounce {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
          30% { transform: translateY(-6px); opacity: 1; }
        }
        .nc-typing-dot {
          animation: nc-bounce 1.4s infinite ease-in-out;
        }
        /* Screen transition */
        .nc-screen-fade {
          animation: nc-fadeIn 0.2s ease-out;
        }
        @keyframes nc-fadeIn {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .pulse-dot {
          animation: pulse-glow 2s ease-in-out infinite;
        }
        @keyframes pulse-glow {
          0%, 100% { opacity: 1; box-shadow: 0 0 4px #22c55e; }
          50% { opacity: 0.5; box-shadow: 0 0 10px #22c55e; }
        }
      `}</style>

      {/* Mobile overlay */}
      {menuOpen && <div style={styles.overlay} onClick={() => setMenuOpen(false)} />}
      {showUserMenu && <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, zIndex: 99 }} onClick={() => setShowUserMenu(false)} />}

      {/* Sidebar */}
      <div className={`nc-sidebar${menuOpen ? " open" : ""}`} style={styles.sidebar}>
        <div style={styles.logo}>
          <img src="/iconOnly.png" alt="" style={styles.logoIcon} />
          <span style={styles.logoText}>One</span>
        </div>

        <div style={styles.sidebarItems}>
          {/* Home screen */}
          <button
            style={screen === "home" ? styles.sidebarItemActive : styles.sidebarItem}
            onClick={() => { setScreen("home"); setMenuOpen(false); }}
          >
            <IconImg src="/icons/home.png" />
            <span>מסך ראשי</span>
          </button>

          {/* Chat list — all channels with messages */}
          {(() => {
            const activeChannels = CHANNEL_DISPLAY
              .filter(c => (channelMessages[c.key]?.length || 0) > 0)
              .sort((a, b) => (channelLastActive[b.key] || 0) - (channelLastActive[a.key] || 0));
            if (activeChannels.length === 0) return null;
            return (
              <>
                <button
                  style={{ ...styles.sidebarItem, opacity: 1, gap: 8 }}
                  onClick={() => setChatListOpen(p => !p)}
                >
                  <IconImg src="/icons/backToConversation.png" />
                  <span style={{ flex: 1 }}>שיחות</span>
                  <span style={{ fontSize: 10, color: "#999", transition: "transform 0.2s", transform: chatListOpen ? "rotate(0deg)" : "rotate(-90deg)" }}>▾</span>
                </button>
                {chatListOpen && activeChannels.map(c => {
                  const isActive = screen === "chat" && channel === c.key;
                  const isClosed = !!closedChannels[c.key];
                  return (
                    <button
                      key={c.key}
                      style={isActive ? { ...styles.sidebarItemActive, paddingRight: 24 } : { ...styles.sidebarItem, paddingRight: 24 }}
                      onClick={() => {
                        setChannel(c.key);
                        // Add greeting if entering new_chat for the first time with no messages
                        if (c.key === "new_chat" && !(channelMessages["new_chat"]?.length > 0)) {
                          const g = user.gender === "woman";
                          const isCouple = (user as any).test_user_type === "Couple Tester";
                          const greeting = isCouple
                            ? `היי ${user.first_name}, תודה רבה על ההשתתפות בתהליך האימון שלי.\nככל שאני ${isWW ? "נבדקת" : "נבדק"} על זוגות ${isWW ? "רבות" : "רבים"} יותר - אני ${isWW ? "לומדת" : "לומד"} לדייק את ההתאמות ${isWW ? "למשתמשות שמחפשות" : "למשתמשים שמחפשים"} זוגיות אמיתית, והשתתפות שלך מסייעת לי מאוד.\nאשאל אותך שאלות כמו שהייתי ${isWW ? "שואלת רווקות אמיתיות שנכנסות" : "שואל רווקים-רווקות אמיתיים שנכנסים"} למערכת, ${g ? "אשמח אם תעני" : "אשמח אם תענה"} בכנות ובטבעיות כפי ש${g ? "היית עונה אם היית" : "היית עונה אם היית"} באמת ${g ? "מחפשת" : "מחפש"} שידוך.\nבסוף התהליך ${g ? "תוכלי" : "תוכל"} גם לקבל ממני קצת תובנות על ${g ? "עצמך" : "עצמך"} ועל הזוגיות ${g ? "שלך" : "שלך"} :)\nחשוב לי ש${g ? "תדעי" : "תדע"} שכל מה ש${g ? "את כותבת" : "אתה כותב"} לי כאן הוא לעיניי בלבד — שום דבר לא מופיע בפרופיל ${g ? "שלך" : "שלך"} ולא חשוף לאף משתמש אחר.\n${g ? "מוכנה להתחיל?" : "מוכן להתחיל?"}`
                            : `היי ${user.first_name}, אני ${isWW ? "מומחית" : "מומחה"} ההתאמה שלך. אני כאן כדי למצוא ${g ? "לך" : "לך"} התאמה מדויקת על ידי היכרות מעמיקה.\nחשוב לי ש${g ? "תדעי" : "תדע"} שכל מה ש${g ? "את כותבת" : "אתה כותב"} לי כאן הוא לעיניי בלבד — שום דבר לא מופיע בפרופיל ${g ? "שלך" : "שלך"} ולא חשוף לאף ${isWW ? "משתמשת אחרת" : "משתמש אחר"}.\nככל ש${g ? "תשתפי" : "תשתף"} אותי יותר, נוכל לדייק את ההתאמה ${g ? "שלך" : "שלך"} יותר. ${g ? "מוכנה להתחיל?" : "מוכן להתחיל?"}`;
                          setMessagesForChannel("new_chat", () => [{ role: "assistant", content: greeting }]);
                        }
                        setScreen("chat");
                        setMenuOpen(false);
                      }}
                    >
                      <span style={{ flex: 1 }}>{channelNameMap[c.key] || c.name}</span>
                      {isClosed && <span style={styles.completedBadge}>✓</span>}
                    </button>
                  );
                })}
                <div style={{ height: 1, background: "#e5e7eb", margin: "4px 12px" }} />
              </>
            );
          })()}

          {/* Other sidebar items */}
          {SIDEBAR_ITEMS
          .filter(item => !(isWW && item.action === "taste_test"))
          .map(item => isWW && item.action === "bug_report" ? { ...item, label: "עזרי לנו להשתפר" } : item)
          .map((item, i) => (
            <button
              key={i}
              style={item.action ? (screen === item.action ? styles.sidebarItemActive : styles.sidebarItem) : { ...styles.sidebarItem, cursor: "default" }}
              disabled={!item.action}
              onClick={() => {
                if (!item.action) return;
                if (item.action === "taste_test") {
                  setScreen("taste_test" as any);
                  setMenuOpen(false);
                  return;
                }
                if (item.action === "insights") { setInsightInitialView("main"); setInsightResetKey(k => k + 1); if (!hasSeenInsights) { setHasSeenInsights(true); } }
                setScreen(item.action as any);
                setMenuOpen(false);
              }}
            >
              <IconImg src={item.icon} />
              <span style={{ flex: 1 }}>{item.label}</span>
              {item.action === "profile_edit" && recommendations.has_profile_details && <span style={styles.completedBadge}>✓</span>}
            </button>
          ))}
          {/* Admin shortcut — chen only, via admin hash, not on joinone.io */}
          {user.email === "chen.hagag@gmail.com" && !window.location.hostname.includes("joinone.io") && (
            <button
              style={styles.sidebarItem}
              onClick={() => { onNavigate?.("admin"); setMenuOpen(false); }}
            >
              <span style={{ fontSize: 18, width: 22, textAlign: "center" }}>⚙️</span>
              <span>תצוגת אדמין</span>
            </button>
          )}
          {/* Marketer dashboards */}
          {user.email === "chen.hagag@gmail.com" && (
            <>
              <button
                style={styles.sidebarItem}
                onClick={() => { onNavigate?.("meme_dashboard"); setMenuOpen(false); }}
              >
                <span style={{ fontSize: 18, width: 22, textAlign: "center" }}>📊</span>
                <span>דשבורד סאשה</span>
              </button>
              <button
                style={styles.sidebarItem}
                onClick={() => { onNavigate?.("adi_dashboard"); setMenuOpen(false); }}
              >
                <span style={{ fontSize: 18, width: 22, textAlign: "center" }}>📊</span>
                <span>דשבורד עדי</span>
              </button>
            </>
          )}
          {user.email === "s.jo.design@gmail.com" && (
            <button
              style={styles.sidebarItem}
              onClick={() => { onNavigate?.("meme_dashboard"); setMenuOpen(false); }}
            >
              <span style={{ fontSize: 18, width: 22, textAlign: "center" }}>📊</span>
              <span>דשבורד כניסות</span>
            </button>
          )}
          {user.email === "adibar90@gmail.com" && (
            <button
              style={styles.sidebarItem}
              onClick={() => { onNavigate?.("adi_dashboard"); setMenuOpen(false); }}
            >
              <span style={{ fontSize: 18, width: 22, textAlign: "center" }}>📊</span>
              <span>דשבורד כניסות</span>
            </button>
          )}
          {/* Match hub — shown when user has an active match (not past match card view) */}
          {activeMatchCard && !activeMatchCard._fromPastMatch && (
            <button
              style={(screen === "match_hub" || (screen === "match_card" && !activeMatchCard?._fromPastMatch) || screen === "match_chat" || screen === "cancel_match") ? styles.sidebarItemActive : styles.sidebarItem}
              onClick={() => {
                setScreen("match_hub");
                setMenuOpen(false);
              }}
            >
              <IconImg src="/icons/accurateMatch.png" />
              <span>ההתאמה שלי</span>
              {unreadMatchMessages > 0 && (
                <span style={{ background: "#ef4444", color: "#fff", fontSize: 10, fontWeight: 700, width: 18, height: 18, borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", marginRight: 4 }}>{unreadMatchMessages}</span>
              )}
              <span style={{ fontSize: 14, color: "#aaa", marginRight: 4 }}>&#9825;</span>
            </button>
          )}
          {/* Past matches — shown when user has cancelled/stalled matches */}
          {hasPastMatches && (
            <button
              style={(screen === "past_matches" || screen === "past_match_detail" || screen === "stalled_chat" || (screen === "match_card" && activeMatchCard?._fromPastMatch)) ? styles.sidebarItemActive : styles.sidebarItem}
              onClick={() => { setScreen("past_matches"); setMenuOpen(false); }}
            >
              <IconImg src="/icons/accurateMatch.png" />
              <span>התאמות קודמות</span>
              {stalledUnreadTotal > 0 && (
                <span style={{ background: "#ef4444", color: "#fff", fontSize: 10, fontWeight: 700, borderRadius: 10, padding: "2px 7px", minWidth: 18, textAlign: "center", marginRight: 4, display: "inline-block" }}>{stalledUnreadTotal}</span>
              )}
            </button>
          )}
          {/* Couple insights — only for couple testers with insights */}
          {coupleInsights && (
            <button
              style={screen === "couple_insights" ? styles.sidebarItemActive : styles.sidebarItem}
              onClick={() => { setScreen("couple_insights"); setMenuOpen(false); }}
            >
              <IconImg src="/icons/Improve.png" />
              <span>ניתוח זוגיות</span>
            </button>
          )}
        </div>

        <div style={styles.sidebarBottom}>
          <div style={{ position: "relative" }}>
            <div style={{ ...styles.userArea, cursor: "pointer" }} onClick={() => setShowUserMenu(!showUserMenu)}>
              <div style={styles.avatar}>{(user.first_name || "?").charAt(0)}</div>
              <span style={styles.userName}>{user.first_name}</span>
            </div>
            {showUserMenu && (
              <div style={styles.userMenu}>
                <button style={styles.userMenuItem} onClick={() => { setShowUserMenu(false); onLogout?.(); }}>
                  התנתק
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Area */}
      <div style={styles.main}>
        {/* Header — mobile menu toggle + context title */}
        <div style={styles.header}>
          <button className="nc-menu-btn" style={styles.menuBtn} onClick={() => setMenuOpen(!menuOpen)}>
            ☰
            {!menuOpen && <span style={{ position: "absolute", top: 2, left: 2, width: 7, height: 7, borderRadius: "50%", background: "#6366f1" }} />}
          </button>
          <span style={{ ...styles.headerTitle, flex: 1 }}>
            {screen === "home" ? <img src="/nameLogoTrans.png" alt="One" style={{ height: 16, objectFit: "contain", display: "block" }} /> :
             screen === "chat" ? (channelNameMap[channel] || "שיחה") :
             screen === "profile_edit" ? "הפרטים שלי" :
             screen === "insights" ? "תובנות על עצמי" :
             screen === "match_chat" ? "שיחה" :
             screen === "match_hub" ? "ההתאמה שלי" :
             screen === "match_card" ? "כרטיס התאמה" :
             screen === "match_card_demo" ? "דוגמה לכרטיס התאמה" :
             screen === "match_card_consent" ? "כרטיס התאמה" :
             screen === "cancel_match" ? "ביטול התאמה" :
             screen === "past_matches" ? "התאמות קודמות" :
             screen === "past_match_detail" ? (selectedPastMatch?._isPartnerProfile ? "פרופיל" : "התאמה קודמת") :
             screen === "couple_insights" ? "ניתוח זוגיות" :
             screen === "how_it_works" ? "איך המערכת עובדת?" :
             screen === "bug_report" ? (isWW ? "עזרי לנו להשתפר" : "עזרו לנו להשתפר") :
             screen === "settings" ? "הגדרות" :
             screen === "potential_matches" ? "בדיקת התאמה" : <img src="/nameLogoTrans.png" alt="One" style={{ height: 16, objectFit: "contain", display: "block" }} />}
          </span>
          {/* Mobile user avatar + logout dropdown */}
          <div className="nc-menu-btn" style={{ position: "relative" }}>
            <div style={{ ...styles.avatar, width: 28, height: 28, fontSize: 12, cursor: "pointer" }} onClick={() => setShowUserMenu(!showUserMenu)}>
              {(user.first_name || "?").charAt(0)}
            </div>
            {showUserMenu && (
              <div style={{ position: "absolute", top: "100%", left: 0, marginTop: 6, background: "#fff", border: "1px solid #e5e7eb", borderRadius: 10, boxShadow: "0 4px 16px rgba(0,0,0,0.12)", padding: 4, zIndex: 100, minWidth: 120 }}>
                <button style={{ display: "block", width: "100%", padding: "8px 14px", fontSize: 14, color: "#ef4444", fontWeight: 500, background: "none", border: "none", borderRadius: 8, cursor: "pointer", textAlign: "right", whiteSpace: "nowrap" }} onClick={() => { setShowUserMenu(false); onLogout?.(); }}>
                  התנתק
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Sub-screens: profile edit / insights */}
        {screen === "profile_edit" && (
          <div className="nc-screen-fade" key="profile_edit" style={{ flex: 1, overflowY: "auto" }}>
            <ProfileEdit user={user} onBack={() => setScreen("home")} onUserUpdate={onUserUpdate} />
          </div>
        )}

        {screen === "insights" && (
          <div className="nc-screen-fade" key="insights" style={{ flex: 1, overflowY: "auto" }}>
            <Insights user={user} onBack={() => { setScreen("home"); setInsightInitialView("main"); }} onOpenChat={(msg, ch) => sendMessage(msg, ch)} initialView={insightInitialView} resetKey={insightResetKey} adminViewing={adminViewing} />
          </div>
        )}

        {screen === "how_it_works" && (
          <div className="nc-screen-fade" key="how_it_works" style={{ flex: 1, overflowY: "auto" }}>
            <HowItWorks isWW={isWW} />
          </div>
        )}

        {screen === "bug_report" && (
          <div className="nc-screen-fade" key="bug_report" style={{ flex: 1, overflowY: "auto", direction: "rtl" }}>
            <div className="nc-sub-screen-narrow" style={{ maxWidth: 500, margin: "0 auto", padding: "24px 20px" }}>

              {/* Card wrapper */}
              <div style={{ background: "#fff", borderRadius: 16, boxShadow: "0 1px 4px rgba(0,0,0,0.06)", padding: "24px 20px" }}>
                {bugSent ? (
                  /* Thank you screen */
                  <div style={{ textAlign: "center", padding: "32px 16px" }}>
                    <div style={{ fontSize: 48, marginBottom: 16 }}>&#10003;</div>
                    <h2 style={{ fontSize: 20, fontWeight: 700, color: "#1a1a2e", marginTop: 0, marginBottom: 12 }}>תודה רבה על הדיווח!</h2>
                    <p style={{ fontSize: 15, color: "#555", lineHeight: 1.6, marginBottom: 24 }}>
                      מאוד חשוב לנו לשמוע חוות דעת ולקבל מידע על תקלות במערכת. המשוב שלך עוזר לנו להשתפר ולהפוך את החוויה לטובה יותר עבור כולם.
                    </p>
                    <button
                      onClick={() => { setBugSent(false); setScreen("home"); }}
                      style={{
                        padding: "13px 32px", fontSize: 15, fontWeight: 600,
                        background: "#6366f1", color: "#fff",
                        border: "none", borderRadius: 12, cursor: "pointer",
                        fontFamily: "inherit",
                      }}
                    >
                      חזרה לדף הבית
                    </button>
                  </div>
                ) : (
                  /* Feedback form */
                  <>
                <h2 style={{ fontSize: 18, fontWeight: 700, color: "#1a1a2e", marginTop: 0, marginBottom: 6 }}>{isWW ? "עזרי לנו להשתפר" : "עזרו לנו להשתפר"}</h2>
                <p style={{ fontSize: 13, color: "#888", marginBottom: 20, marginTop: 0 }}>{isWW ? "נשמח לשמוע מכן" : "נשמח לשמוע מכם"}</p>

                {/* Category chips */}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
                  {[
                    { value: "bug", icon: "/icons/HowItWorks.png", label: "משהו לא עובד" },
                    { value: "idea", icon: "/icons/aboutMe.png", label: "רעיון / הצעה" },
                    { value: "general", icon: "/icons/Conversation.png", label: "שיתוף כללי" },
                    { value: "request", icon: "/icons/Improve.png", label: "בקשה מהמערכת" },
                  ].map(cat => (
                    <button
                      key={cat.value}
                      type="button"
                      style={{
                        padding: "9px 16px", borderRadius: 12, fontSize: 13, cursor: "pointer",
                        border: "none",
                        background: feedbackCategory === cat.value ? "#6366f1" : "#f5f5fa",
                        color: feedbackCategory === cat.value ? "#fff" : "#555",
                        fontWeight: feedbackCategory === cat.value ? 600 : 400,
                        fontFamily: "inherit",
                        display: "flex", alignItems: "center", gap: 6,
                      }}
                      onClick={() => setFeedbackCategory(cat.value)}
                    >
                      <IconImg src={cat.icon} size={18} /> {cat.label}
                    </button>
                  ))}
                </div>

                {/* Dynamic textarea */}
                <textarea
                  style={{
                    width: "100%", minHeight: 120, padding: 14, fontSize: 14,
                    border: "1px solid #e8e8f0", borderRadius: 12, background: "#fafaff",
                    color: "#1a1a2e", resize: "vertical", outline: "none",
                    fontFamily: "inherit", direction: "rtl", boxSizing: "border-box",
                  }}
                  placeholder={
                    feedbackCategory === "bug" ? "מה קרה? באיזה מסך? ננסה לשחזר ולתקן..." :
                    feedbackCategory === "idea" ? "איזה רעיון יש לך? נשמח לשמוע..." :
                    feedbackCategory === "general" ? "מה רצית לשתף?" :
                    feedbackCategory === "request" ? "מה היית רוצה שהמערכת תעשה?" :
                    "בחר/י קטגוריה למעלה וכתוב/י כאן..."
                  }
                  value={bugText}
                  onChange={e => setBugText(e.target.value)}
                />

                {/* Submit */}
                <button
                  style={{
                    marginTop: 14, width: "100%", padding: "13px 24px", fontSize: 15, fontWeight: 600,
                    background: "#6366f1", color: "#fff",
                    border: "none", borderRadius: 12, cursor: bugText.trim() && feedbackCategory ? "pointer" : "default",
                    opacity: bugText.trim() && feedbackCategory ? 1 : 0.4,
                    fontFamily: "inherit",
                  }}
                  disabled={!bugText.trim() || !feedbackCategory}
                  onClick={async () => {
                    if (!bugText.trim() || !feedbackCategory) return;
                    try {
                      await apiFetch(`/report-bug`, {
                        method: "POST",
                        body: JSON.stringify({ user_id: user.id, report_text: `[${feedbackCategory}] ${bugText.trim()}` }),
                      });
                      setBugSent(true);
                      setBugText("");
                      setFeedbackCategory("");
                    } catch {}
                  }}
                >
                  שליחה
                </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── Match Hub ── */}
        {screen === "match_hub" && activeMatchCard && (
          <div className="nc-screen-fade" key="match_hub" style={{ flex: 1, overflowY: "auto", direction: "rtl" }}>
            <div className="nc-sub-screen" style={{ maxWidth: 500, margin: "0 auto", padding: "32px 24px" }}>
              {/* Partner header */}
              <div style={{ textAlign: "center", marginBottom: 28 }}>
                <div style={{
                  width: 90, height: 90, borderRadius: "50%", overflow: "hidden",
                  border: "3px solid #e0ddf5", margin: "0 auto 12px",
                  background: "#f0eef8",
                }}>
                  {activeMatchCard.partner_photo ? (
                    <img src={activeMatchCard.partner_photo} alt={activeMatchCard.partner_name}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "#6366f1", fontWeight: 700, fontSize: 28 }}>
                      {activeMatchCard.partner_name?.charAt(0)}
                    </div>
                  )}
                </div>
                <h2 style={{ fontSize: 22, fontWeight: 700, color: "#1a1a2e", margin: "0 0 4px" }}>
                  {activeMatchCard.partner_name}
                </h2>
                <p style={{ fontSize: 14, color: "#888", margin: 0 }}>
                  {[activeMatchCard.partner_age && `${activeMatchCard.partner_age}`, activeMatchCard.partner_city].filter(Boolean).join(" · ")}
                </p>
              </div>

              {/* Action cards */}
              <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 32 }}>
                {/* Chat button */}
                <button
                  onClick={() => { setScreen("match_chat"); setUnreadMatchMessages(0); }}
                  style={{
                    display: "flex", alignItems: "center", gap: 14, padding: "16px 20px",
                    background: unreadMatchMessages > 0 ? "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)" : "#fff",
                    color: unreadMatchMessages > 0 ? "#fff" : "#1a1a2e",
                    border: unreadMatchMessages > 0 ? "none" : "1px solid #e0ddf5",
                    borderRadius: 14, cursor: "pointer", fontFamily: "inherit",
                    boxShadow: unreadMatchMessages > 0 ? "0 4px 14px rgba(99,102,241,0.25)" : "0 1px 4px rgba(0,0,0,0.06)",
                    direction: "rtl", width: "100%", textAlign: "right",
                  }}
                >
                  <div style={{
                    width: 44, height: 44, borderRadius: "50%",
                    background: unreadMatchMessages > 0 ? "rgba(255,255,255,0.2)" : "#f0eef8",
                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, position: "relative",
                  }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={unreadMatchMessages > 0 ? "#fff" : "#6366f1"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                    {unreadMatchMessages > 0 && (
                      <span style={{
                        position: "absolute", top: -4, right: -4,
                        background: "#ef4444", color: "#fff", fontSize: 10, fontWeight: 700,
                        width: 18, height: 18, borderRadius: "50%",
                        display: "flex", alignItems: "center", justifyContent: "center",
                      }}>{unreadMatchMessages}</span>
                    )}
                  </div>
                  <div>
                    <p style={{ fontSize: 15, fontWeight: 600, margin: "0 0 2px" }}>
                      {matchChatStarted ? "המשך שיחה" : "התחלת שיחה"}
                    </p>
                    {unreadMatchMessages > 0 && (
                      <p style={{ fontSize: 12, margin: 0, opacity: 0.85 }}>
                        {unreadMatchMessages === 1 ? "הודעה חדשה" : `${unreadMatchMessages} הודעות חדשות`}
                      </p>
                    )}
                  </div>
                </button>

                {/* Match card button */}
                <button
                  onClick={() => setScreen("match_card")}
                  style={{
                    display: "flex", alignItems: "center", gap: 14, padding: "16px 20px",
                    background: "#fff", color: "#1a1a2e",
                    border: "1px solid #e0ddf5", borderRadius: 14,
                    cursor: "pointer", fontFamily: "inherit",
                    boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                    direction: "rtl", width: "100%", textAlign: "right",
                  }}
                >
                  <div style={{
                    width: 44, height: 44, borderRadius: "50%", background: "#f0eef8",
                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                  }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                      <line x1="9" y1="9" x2="15" y2="9" />
                      <line x1="9" y1="13" x2="15" y2="13" />
                      <line x1="9" y1="17" x2="12" y2="17" />
                    </svg>
                  </div>
                  <p style={{ fontSize: 15, fontWeight: 600, margin: 0 }}>כרטיס ההתאמה</p>
                </button>

                {/* Partner profile button */}
                <button
                  onClick={() => {
                    apiFetch(`/users/${user.id}/match-partner-profile?match_id=${activeMatchCard.match_id}`)
                      .then(r => r.json())
                      .then(data => {
                        if (data.photos) {
                          setSelectedPastMatch({ ...data, _isPartnerProfile: true, _backTo: "match_hub" });
                          setPartnerPhotoIndex(0);
                          setScreen("past_match_detail");
                        }
                      });
                  }}
                  style={{
                    display: "flex", alignItems: "center", gap: 14, padding: "16px 20px",
                    background: "#fff", color: "#1a1a2e",
                    border: "1px solid #e0ddf5", borderRadius: 14,
                    cursor: "pointer", fontFamily: "inherit",
                    boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                    direction: "rtl", width: "100%", textAlign: "right",
                  }}
                >
                  <div style={{
                    width: 44, height: 44, borderRadius: "50%", background: "#f0eef8",
                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                  }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </div>
                  <div>
                    <p style={{ fontSize: 15, fontWeight: 600, margin: "0 0 2px" }}>פרופיל</p>
                    <p style={{ fontSize: 12, color: "#888", margin: 0 }}>
                      {[activeMatchCard.partner_name, activeMatchCard.partner_age && `${activeMatchCard.partner_age}`, activeMatchCard.partner_city].filter(Boolean).join(", ")}
                    </p>
                  </div>
                </button>
              </div>

              {/* Cancel match — subtle at the bottom */}
              <div style={{ textAlign: "center", paddingTop: 16, borderTop: "1px solid #f0eef8" }}>
                <button
                  onClick={() => setScreen("cancel_match")}
                  style={{
                    background: "none", border: "none", cursor: "pointer",
                    color: "#999", fontSize: 13, fontFamily: "inherit",
                    padding: "8px 16px",
                  }}
                >
                  ביטול התאמה וחזרה למאגר
                </button>
              </div>
            </div>
          </div>
        )}

        {screen === "match_card" && (
          activeMatchCard ? (
            <MatchCard
              user={user}
              onBack={() => { setScreen(activeMatchCard._fromPastMatch ? "past_match_detail" : "match_hub"); if (activeMatchCard._fromPastMatch) setActiveMatchCard(prev => prev ? { ...prev, _fromPastMatch: false } : prev); }}
              matchData={{
                person1: { name: activeMatchCard.my_name || user.first_name || "", photo: activeMatchCard.my_photo || "" },
                person2: { name: activeMatchCard.partner_name || "", photo: activeMatchCard.partner_photo || "" },
                ...activeMatchCard.data,
              }}
              isDemo={false}
              onStartChat={activeMatchCard._fromPastMatch ? undefined : () => { setScreen("match_chat"); setUnreadMatchMessages(0); }}
            />
          ) : (
            <MatchCard user={user} onBack={() => setScreen("match_card_consent")} isDemo={true} />
          )
        )}

        {screen === "match_card_demo" && (
          <MatchCard user={user} onBack={() => setScreen("match_card_consent")} isDemo={true} />
        )}

        {screen === "match_chat" && activeMatchCard && (
          <MatchChat
            user={user}
            matchId={activeMatchCard.match_id}
            partnerName={activeMatchCard.partner_name}
            partnerPhoto={activeMatchCard.partner_photo}
            myPhoto={activeMatchCard.my_photo}
            onBack={() => setScreen("match_hub")}
          />
        )}

        {screen === "stalled_chat" && stalledChatMatchId && (() => {
          const m = pastMatches.find((pm: any) => pm.match_id === stalledChatMatchId);
          if (!m) return null;
          return (
            <MatchChat
              user={user}
              matchId={stalledChatMatchId}
              partnerName={m.partner_name}
              partnerPhoto={m.partner_photo}
              myPhoto={null}
              onBack={() => {
                setStalledChatMatchId(null);
                setScreen("past_match_detail");
              }}
              isStalled={true}
            />
          );
        })()}

        {screen === "match_card_consent" && (
          <MatchCardConsentScreen
            user={{ ...user, gender: user.gender || recommendations.gender || undefined }}
            onComplete={(u) => {
              onUserUpdate?.(u);
              setScreen("home");
              loadRecommendations();
            }}
            onShowExample={() => setScreen("match_card_demo")}
            alreadyApproved={recommendations.match_card_consent === "approved"}
          />
        )}

        {/* ── Cancel Match ── */}
        {screen === "cancel_match" && activeMatchCard && (
          <div className="nc-screen-fade" key="cancel_match" style={{ flex: 1, overflowY: "auto", direction: "rtl" }}>
            <div className="nc-sub-screen" style={{ maxWidth: 500, margin: "0 auto", padding: "32px 24px" }}>
              <button onClick={() => { setScreen("match_hub"); setCancelFeedback(""); setCancelConfirm(false); }} style={{ background: "none", border: "none", cursor: "pointer", color: "#6366f1", fontSize: 14, fontWeight: 500, marginBottom: 20, fontFamily: "inherit" }}>→ חזרה</button>

              <h2 style={{ fontSize: 20, fontWeight: 700, color: "#1a1a2e", marginBottom: 16 }}>ביטול התאמה וחזרה למאגר</h2>

              <div style={{ background: "#fef3c7", border: "1px solid #f59e0b", borderRadius: 12, padding: "14px 18px", marginBottom: 20 }}>
                <p style={{ fontSize: 14, color: "#92400e", margin: 0, lineHeight: 1.7 }}>
                  {isWW ? "שימי" : "שימו"} לב — ביטול ההתאמה ישפיע על שני הצדדים. {isWW ? "שתיכן תחזרו" : "שניכם תחזרו"} למאגר ההתאמות.
                  <br />ההתאמה תעבור לסטטוס "בוטלה" אצל שני הצדדים.
                </p>
              </div>

              <div style={{ background: "#f8f7fc", borderRadius: 12, padding: "16px 18px", marginBottom: 20 }}>
                <p style={{ fontSize: 14, color: "#555", margin: "0 0 4px", lineHeight: 1.7 }}>
                  אנחנו משתפרים ולומדים מהתאמה להתאמה. המשוב שלך יעזור לנו לדייק את ההתאמה הבאה שלך.
                </p>
              </div>

              <label style={{ fontSize: 14, fontWeight: 600, color: "#333", display: "block", marginBottom: 8 }}>
                למה ההתאמה לא הרגישה מתאימה? (אופציונלי)
              </label>
              <textarea
                value={cancelFeedback}
                onChange={(e) => setCancelFeedback(e.target.value)}
                placeholder={isWW ? "שתפי אותנו — מה לא עבד? מה נקח בחשבון להתאמה הבאה?" : "שתפו אותנו — מה לא עבד? מה נקח בחשבון להתאמה הבאה?"}
                style={{
                  width: "100%", minHeight: 100, padding: "12px 14px",
                  borderRadius: 10, border: "1px solid #d4d0e8",
                  fontSize: 14, fontFamily: "inherit", resize: "vertical",
                  direction: "rtl", boxSizing: "border-box",
                }}
              />

              <button
                onClick={() => setCancelConfirm(true)}
                style={{
                  marginTop: 20, width: "100%", padding: "14px",
                  background: "#ef4444", color: "#fff", border: "none",
                  borderRadius: 12, fontSize: 15, fontWeight: 600,
                  cursor: "pointer", fontFamily: "inherit",
                }}
              >
                ביטול ההתאמה
              </button>

              {/* Confirmation dialog */}
              {cancelConfirm && (
                <div style={{
                  position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
                  background: "rgba(0,0,0,0.5)", display: "flex",
                  alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20,
                }}>
                  <div style={{
                    background: "#fff", borderRadius: 16, padding: "28px 24px",
                    maxWidth: 380, width: "100%", textAlign: "center", direction: "rtl",
                  }}>
                    <p style={{ fontSize: 16, fontWeight: 700, color: "#1a1a2e", margin: "0 0 12px" }}>
                      בטוח/ה?
                    </p>
                    <p style={{ fontSize: 14, color: "#555", lineHeight: 1.7, margin: "0 0 20px" }}>
                      ההתאמה תבוטל לשני הצדדים {isWW ? "ושתיכן תחזרו" : "ושניכם תחזרו"} למאגר.
                    </p>
                    <div style={{ display: "flex", gap: 10 }}>
                      <button
                        onClick={async () => {
                          setCancelling(true);
                          try {
                            const r = await apiFetch(`/users/${user.id}/cancel-match`, {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ feedback: cancelFeedback }),
                            });
                            const data = await r.json();
                            if (data.success) {
                              setActiveMatchCard(null);
                              setHasPastMatches(true);
                              setCancelFeedback("");
                              setCancelConfirm(false);
                              setScreen("home");
                              loadRecommendations();
                            }
                          } catch (err) {
                            console.error("Cancel match error:", err);
                          }
                          setCancelling(false);
                        }}
                        disabled={cancelling}
                        style={{
                          flex: 1, padding: "12px", background: "#ef4444",
                          color: "#fff", border: "none", borderRadius: 10,
                          fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
                        }}
                      >
                        {cancelling ? "מבטל..." : "כן, בטל/י התאמה"}
                      </button>
                      <button
                        onClick={() => setCancelConfirm(false)}
                        style={{
                          flex: 1, padding: "12px", background: "#f3f4f6",
                          color: "#333", border: "none", borderRadius: 10,
                          fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
                        }}
                      >
                        חזרה
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── Past Matches List ── */}
        {screen === "past_matches" && (
          <div className="nc-screen-fade" key="past_matches" style={{ flex: 1, overflowY: "auto", direction: "rtl" }}>
            <div className="nc-sub-screen" style={{ maxWidth: 500, margin: "0 auto", padding: "32px 24px" }}>
              <button onClick={() => setScreen("home")} style={{ background: "none", border: "none", cursor: "pointer", color: "#6366f1", fontSize: 14, fontWeight: 500, marginBottom: 20, fontFamily: "inherit" }}>→ חזרה</button>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: "#1a1a2e", marginBottom: 20 }}>התאמות קודמות</h2>

              {pastMatchesLoading ? (
                <p style={{ color: "#888", textAlign: "center" }}>טוען...</p>
              ) : pastMatches.length === 0 ? (
                <p style={{ color: "#888", textAlign: "center" }}>אין התאמות קודמות</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {pastMatches.map((m: any) => (
                    <button
                      key={m.match_id}
                      onClick={() => {
                        setSelectedPastMatch(m);
                        // Show only latest feedback entry (history separated by ---)
                        const fb = m.my_feedback || "";
                        const parts = fb.split("\n---\n");
                        const latest = parts[parts.length - 1] || "";
                        // Strip timestamp prefix [dd/mm/yyyy, hh:mm]
                        setPastMatchFeedback(latest.replace(/^\[\d{2}\/\d{2}\/\d{4},?\s*\d{2}:\d{2}\]\s*/, ""));
                        setFeedbackSaved(false);
                        setScreen("past_match_detail");
                      }}
                      style={{
                        display: "flex", alignItems: "center", gap: 14, padding: "14px 18px",
                        background: "#fff", border: "1px solid #e0ddf5", borderRadius: 14,
                        cursor: "pointer", fontFamily: "inherit", width: "100%", textAlign: "right", direction: "rtl",
                      }}
                    >
                      <div style={{
                        width: 48, height: 48, borderRadius: "50%", overflow: "hidden",
                        border: "2px solid #e0ddf5", flexShrink: 0, background: "#f0eef8",
                      }}>
                        {m.partner_photo ? (
                          <img src={m.partner_photo} alt={m.partner_name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        ) : (
                          <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "#6366f1", fontWeight: 700, fontSize: 18 }}>
                            {m.partner_name?.charAt(0)}
                          </div>
                        )}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontSize: 15, fontWeight: 600, color: "#1a1a2e", margin: "0 0 2px" }}>
                          {m.partner_name}{m.partner_age ? `, ${m.partner_age}` : ""}
                        </p>
                        <p style={{ fontSize: 12, color: "#999", margin: 0 }}>
                          {m.status === "stalled"
                            ? "הוקפאה על ידי המערכת"
                            : m.cancelled_by === user.id
                              ? "בוטלה על ידך"
                              : m.cancelled_by === null
                                ? "בוטלה על ידי המערכת"
                                : "בוטלה על ידי הצד השני"
                          }
                        </p>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        {m.status === "stalled" && (stalledUnreadPerMatch[m.match_id] || 0) > 0 && (
                          <span style={{ background: "#ef4444", color: "#fff", fontSize: 10, fontWeight: 700, borderRadius: 10, padding: "2px 7px", minWidth: 18, textAlign: "center" }}>
                            {stalledUnreadPerMatch[m.match_id]}
                          </span>
                        )}
                        <span style={{
                          fontSize: 11, fontWeight: 600,
                          color: m.status === "stalled" ? "#d97706" : "#ef4444",
                          background: m.status === "stalled" ? "#fffbeb" : "#fef2f2",
                          padding: "4px 10px", borderRadius: 8,
                        }}>{m.status === "stalled" ? "הוקפאה" : "בוטלה"}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── Past Match Detail / Partner Profile ── */}
        {screen === "past_match_detail" && selectedPastMatch && (() => {
          const m = selectedPastMatch;
          const isPartnerProfile = m._isPartnerProfile;
          const isCancelledByMe = m.cancelled_by === user.id;
          const backScreen = m._backTo || "past_matches";

          // Partner profile view (from active match hub)
          if (isPartnerProfile) {
            const photos = m.photos || [];
            return (
              <div className="nc-screen-fade" key="partner_profile" style={{ flex: 1, overflowY: "auto", direction: "rtl" }}>
                <div className="nc-sub-screen" style={{ maxWidth: 440, margin: "0 auto", padding: "28px 20px" }}>
                  <button onClick={() => { setSelectedPastMatch(null); setPartnerPhotoIndex(0); setScreen(backScreen as any); }} style={{ background: "none", border: "none", cursor: "pointer", color: "#6366f1", fontSize: 14, fontWeight: 500, marginBottom: 20, fontFamily: "inherit" }}>→ חזרה</button>

                  {/* Name + age + city above photo */}
                  <div style={{ textAlign: "center", marginBottom: 16 }}>
                    <h2 style={{ fontSize: 22, fontWeight: 700, color: "#1a1a2e", margin: "0 0 4px" }}>
                      {m.name}{m.age ? `, ${m.age}` : ""}
                    </h2>
                    {m.city && (
                      <p style={{ fontSize: 14, color: "#888", margin: 0 }}>{m.city}</p>
                    )}
                  </div>

                  {/* Photo gallery */}
                  <div style={{ position: "relative", borderRadius: 20, overflow: "hidden", background: "#f5f3ff", boxShadow: "0 2px 16px rgba(0,0,0,0.06)" }}>
                    {photos.length > 0 ? (
                      <>
                        <img
                          src={photos[partnerPhotoIndex]?.url}
                          alt={m.name}
                          style={{ width: "100%", aspectRatio: "4/5", objectFit: "cover", display: "block" }}
                        />
                        {photos.length > 1 && (
                          <>
                            {/* Photo indicator bar */}
                            <div style={{ position: "absolute", top: 12, left: 16, right: 16, display: "flex", gap: 4, zIndex: 2 }}>
                              {photos.map((_: any, i: number) => (
                                <div key={i} onClick={() => setPartnerPhotoIndex(i)} style={{ flex: 1, height: 4, borderRadius: 2, background: i === partnerPhotoIndex ? "#fff" : "rgba(255,255,255,0.4)", cursor: "pointer", transition: "background 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.3)" }} />
                              ))}
                            </div>
                            {/* Navigation arrows */}
                            {partnerPhotoIndex > 0 && (
                              <button onClick={() => setPartnerPhotoIndex(i => i - 1)} style={{ position: "absolute", top: "50%", right: 8, transform: "translateY(-50%)", width: 36, height: 36, borderRadius: "50%", background: "rgba(255,255,255,0.7)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, color: "#333", zIndex: 2, backdropFilter: "blur(4px)" }}>›</button>
                            )}
                            {partnerPhotoIndex < photos.length - 1 && (
                              <button onClick={() => setPartnerPhotoIndex(i => i + 1)} style={{ position: "absolute", top: "50%", left: 8, transform: "translateY(-50%)", width: 36, height: 36, borderRadius: "50%", background: "rgba(255,255,255,0.7)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, color: "#333", zIndex: 2, backdropFilter: "blur(4px)" }}>‹</button>
                            )}
                            {/* Tap zones for mobile */}
                            <div onClick={() => { if (partnerPhotoIndex > 0) setPartnerPhotoIndex(i => i - 1); }} style={{ position: "absolute", top: 0, right: 0, width: "35%", height: "100%", cursor: partnerPhotoIndex > 0 ? "pointer" : "default", zIndex: 1 }} />
                            <div onClick={() => { if (partnerPhotoIndex < photos.length - 1) setPartnerPhotoIndex(i => i + 1); }} style={{ position: "absolute", top: 0, left: 0, width: "35%", height: "100%", cursor: partnerPhotoIndex < photos.length - 1 ? "pointer" : "default", zIndex: 1 }} />
                          </>
                        )}
                        {/* Photo counter */}
                        {photos.length > 1 && (
                          <div style={{ position: "absolute", bottom: 12, left: "50%", transform: "translateX(-50%)", background: "rgba(0,0,0,0.5)", color: "#fff", fontSize: 12, fontWeight: 600, padding: "4px 12px", borderRadius: 12, zIndex: 2 }}>
                            {partnerPhotoIndex + 1} / {photos.length}
                          </div>
                        )}
                      </>
                    ) : (
                      <div style={{ width: "100%", aspectRatio: "4/5", display: "flex", alignItems: "center", justifyContent: "center", color: "#aaa", fontSize: 14 }}>
                        אין תמונות זמינות
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          }

          // Past match detail view
          return (
            <div className="nc-screen-fade" key="past_match_detail" style={{ flex: 1, overflowY: "auto", direction: "rtl" }}>
              <div className="nc-sub-screen" style={{ maxWidth: 500, margin: "0 auto", padding: "32px 24px" }}>
                <button onClick={() => { setSelectedPastMatch(null); setScreen("past_matches"); }} style={{ background: "none", border: "none", cursor: "pointer", color: "#6366f1", fontSize: 14, fontWeight: 500, marginBottom: 20, fontFamily: "inherit" }}>→ חזרה</button>

                {/* Partner info */}
                <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20, direction: "rtl" }}>
                  <div style={{
                    width: 56, height: 56, borderRadius: "50%", overflow: "hidden",
                    border: "2px solid #e0ddf5", flexShrink: 0, background: "#f0eef8",
                  }}>
                    {m.partner_photo ? (
                      <img src={m.partner_photo} alt={m.partner_name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    ) : (
                      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "#6366f1", fontWeight: 700, fontSize: 20 }}>
                        {m.partner_name?.charAt(0)}
                      </div>
                    )}
                  </div>
                  <div>
                    <p style={{ fontSize: 17, fontWeight: 700, color: "#1a1a2e", margin: "0 0 2px" }}>
                      {m.partner_name}{m.partner_age ? `, ${m.partner_age}` : ""}
                    </p>
                    <span style={{
                      fontSize: 12, fontWeight: 600,
                      color: m.status === "stalled" ? "#d97706" : "#ef4444",
                      background: m.status === "stalled" ? "#fffbeb" : "#fef2f2",
                      padding: "3px 8px", borderRadius: 6,
                    }}>{m.status === "stalled" ? "הוקפאה" : "בוטלה"}</span>
                  </div>
                </div>

                {/* Stalled match explanation */}
                {m.status === "stalled" && (
                  <div style={{ background: "#fffbeb", borderRadius: 12, padding: "16px 18px", marginBottom: 20, border: "1px solid #fef3c7" }}>
                    <p style={{ fontSize: 14, color: "#555", margin: 0, lineHeight: 1.7 }}>
                      ההתאמה הוקפאה על ידי המערכת כי זוהתה כלא פעילה. חזרת כעת למאגר והחיפוש שלך נמשך.
                      <br /><br />
                      אם תרצו לחדש את הקשר אתן מוזמנות להמשיך לשוחח.
                    </p>
                  </div>
                )}

                {/* Cancellation explanation */}
                {m.status !== "stalled" && !isCancelledByMe && (
                  <div style={{ background: "#f8f7fc", borderRadius: 12, padding: "16px 18px", marginBottom: 20 }}>
                    <p style={{ fontSize: 14, color: "#555", margin: 0, lineHeight: 1.7 }}>
                      {m.cancelled_by === null
                        ? <>המערכת זיהתה שההתאמה הזאת תקועה או לא מתקדמת ואפשרה לשתיכן לחזור למאגר.
                          <br /><br />חזרת למאגר, ואנחנו ממשיכים לחפש עבורך את החיבור הנכון.</>
                        : <>הצד השני בחר שלא להמשיך עם ההתאמה הזו — וזה חלק טבעי מהתהליך.
                          <br /><br />
                          חזרת למאגר, ואנחנו ממשיכים לחפש עבורך את החיבור הנכון. כל התאמה עוזרת לנו ללמוד יותר, לדייק את התובנות שלנו ולהשתפר לקראת ההתאמה הבאה.</>
                      }
                    </p>
                  </div>
                )}

                {/* Chat button for stalled matches */}
                {m.status === "stalled" && (
                  <button
                    onClick={() => {
                      setStalledChatMatchId(m.match_id);
                      setScreen("stalled_chat");
                    }}
                    style={{
                      padding: "10px 20px", marginBottom: 10,
                      background: "none", color: "#6366f1", border: "1px solid #d4d0e8", borderRadius: 10,
                      fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
                    }}
                  >
                    חזרה לצ׳אט עם {m.partner_name} →
                  </button>
                )}

                {/* Match card button for stalled/cancelled matches that have a card */}
                {m.match_card_data && (
                  <button
                    onClick={() => {
                      setActiveMatchCard({ data: m.match_card_data, match_id: m.match_id, partner_name: m.partner_name, partner_age: m.partner_age, partner_city: m.partner_city, partner_photo: m.partner_photo, my_name: user.first_name, my_photo: m.my_photo || null, _fromPastMatch: true });
                      setScreen("match_card");
                    }}
                    style={{
                      padding: "10px 20px", marginBottom: 20,
                      background: "none", color: "#7b5fa3", border: "1px solid #e0ddf5", borderRadius: 10,
                      fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
                    }}
                  >
                    צפייה בכרטיס ההתאמה
                  </button>
                )}

                {/* Feedback section */}
                <div style={{ background: "#fff", border: "1px solid #e0ddf5", borderRadius: 12, padding: "16px 18px", marginBottom: 20 }}>
                  <label style={{ fontSize: 14, fontWeight: 600, color: "#333", display: "block", marginBottom: 8 }}>
                    {isCancelledByMe
                      ? "המשוב שלך (ניתן לעדכן)"
                      : "איך הייתה החוויה שלך בהתאמה הזו? מה נקח בחשבון בהתאמה הבאה?"}
                  </label>
                  <textarea
                    value={pastMatchFeedback}
                    onChange={(e) => setPastMatchFeedback(e.target.value)}
                    placeholder="כל מה שתשתפי יעזור לנו לדייק את ההתאמה הבאה שלך"
                    style={{
                      width: "100%", minHeight: 80, padding: "10px 12px",
                      borderRadius: 8, border: "1px solid #d4d0e8",
                      fontSize: 14, fontFamily: "inherit", resize: "vertical",
                      direction: "rtl", boxSizing: "border-box",
                    }}
                  />
                  <button
                    onClick={async () => {
                      if (!pastMatchFeedback.trim()) return;
                      setSavingFeedback(true);
                      try {
                        await apiFetch(`/users/${user.id}/match-feedback`, {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ match_id: m.match_id, feedback: pastMatchFeedback.trim() }),
                        });
                        setFeedbackSaved(true);
                        setTimeout(() => setFeedbackSaved(false), 2000);
                      } catch (err) {
                        console.error("Save feedback error:", err);
                      }
                      setSavingFeedback(false);
                    }}
                    disabled={savingFeedback || !pastMatchFeedback.trim()}
                    style={{
                      marginTop: 10, padding: "10px 20px",
                      background: feedbackSaved ? "#10b981" : "#6366f1",
                      color: "#fff", border: "none", borderRadius: 8,
                      fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
                    }}
                  >
                    {savingFeedback ? "שומר..." : feedbackSaved ? "נשמר!" : "שמירת משוב"}
                  </button>
                </div>

              </div>
            </div>
          );
        })()}

        {screen === "couple_insights" && coupleInsights && (
          <div className="nc-screen-fade" key="couple_insights" style={{ flex: 1, overflowY: "auto", direction: "rtl" }}>
            <div className="nc-sub-screen" style={{ maxWidth: 600, margin: "0 auto", padding: "32px 24px" }}>
              <h2 style={{ fontSize: 22, fontWeight: 700, color: "#1a1a2e", marginBottom: 4, display: "flex", alignItems: "center", gap: 8 }}><IconImg src="/icons/accurateMatch.png" size={24} /> ניתוח זוגיות</h2>
              <p style={{ fontSize: 13, color: "#888", marginBottom: 20 }}>סיכום ותובנות על הזוגיות שלכם</p>
              <div style={{ fontSize: 15, lineHeight: 1.8, color: "#333", whiteSpace: "pre-wrap" }}>
                {coupleInsights}
              </div>
            </div>
          </div>
        )}

        {screen === "settings" && <SettingsView user={user} onLogout={onLogout} onShowMatchCardInfo={() => setScreen("match_card_consent")} isWW={isWW} hasNativeApp={recommendations.has_native_app} />}

        {screen === "potential_matches" && (
          <div className="nc-screen-fade" key="potential_matches" style={{ flex: 1, overflowY: "auto", direction: "rtl" }}>
            <PotentialMatchScreen userId={user.id} userGender={recommendations.gender} onBack={() => { setScreen("home"); loadRecommendations(); }} isWW={isWW} />
          </div>
        )}

        {screen === ("taste_test" as any) && (
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", direction: "rtl" }}>
            <div style={{ textAlign: "center", padding: 24 }}>
              <div style={{ marginBottom: 16 }}><IconImg src="/icons/externalTaste.png" size={40} /></div>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: "#1a1a2e", marginBottom: 8 }}>בדיקת טעם חיצוני</h2>
              <p style={{ fontSize: 14, color: "#888" }}>המסך עוד בבנייה, בקרוב יהיה זמין!</p>
            </div>
          </div>
        )}

        {/* Chat Area — home + chat screens */}
        {(screen === "home" || screen === "chat") && (
          <>
            <div className="nc-chat-area nc-screen-fade" key={`chat-${screen}-${channel}`} style={styles.chatArea}>
              {screen === "home" && (() => {
                const allChatsCompleted = closedChannels["new_chat"] && recommendations.has_cognitive && recommendations.has_taste_info;
                const hideIntro = allChatsCompleted || recommendations.in_matching_pool || recommendations.chat_count > 0;
                return (
                  <div style={styles.welcomeBlock}>
                    <img src="/iconOnly.png" alt="" style={styles.welcomeIcon} />
                    <h2 style={styles.welcomeTitle}>{isWW ? "ברוכות הבאות" : "ברוכים הבאים"} ל-One</h2>
                    <p style={styles.welcomeText}>
                      {isWW ? "העוזרת האישית" : "העוזר האישי"} שלך למציאת התאמה מדויקת ומשמעותית.
                    </p>
                    {!hideIntro && (
                      <>
                        <p style={styles.welcomeText}>
                          איך זה עובד? נעבור יחד תהליך היכרות באמצעות שיחה, ובסיומו המערכת תמצא עבורך התאמה אחת מדויקת, המבוססת על התאמה פסיכולוגית ואישיותית עמוקה.
                        </p>
                        <p style={{ fontSize: 11, color: "#b0b0b0", marginTop: 6, cursor: "pointer", textDecoration: "underline" }} onClick={() => setScreen("how_it_works")}>
                          להסבר המלא על המערכת והתהליך ←
                        </p>
                      </>
                    )}
                  </div>
                );
              })()}

              {/* Mobile web users — app download banner */}
              {screen === "home" && !isNativeApp() && /android/i.test(navigator.userAgent) && !localStorage.getItem(`gplay_banner_dismissed_${user.id}`) && (
                <div style={{ padding: "0 24px 12px", maxWidth: 500, margin: "0 auto" }}>
                  <div style={{ background: "#fff", borderRadius: 14, padding: "16px 20px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", border: "1px solid #e5e7eb", textAlign: "right", position: "relative" }}>
                    <button onClick={() => { localStorage.setItem(`gplay_banner_dismissed_${user.id}`, "true"); setRecommendations(r => ({ ...r })); }} style={{ position: "absolute", top: 8, left: 8, background: "none", border: "none", fontSize: 18, color: "#ccc", cursor: "pointer", lineHeight: 1 }}>×</button>
                    <p style={{ fontSize: 14, fontWeight: 600, color: "#1a1a2e", margin: "0 0 6px", lineHeight: 1.7 }}>
                      One זמינה עכשיו ב-Google Play!
                    </p>
                    <p style={{ fontSize: 13, color: "#888", margin: "0 0 12px", lineHeight: 1.6 }}>
                      הורידי את האפליקציה לחוויה טובה יותר וקבלת התראות על התאמות והודעות.
                    </p>
                    <a
                      href="https://play.google.com/store/apps/details?id=io.joinone.app"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ display: "inline-block", padding: "10px 24px", fontSize: 14, fontWeight: 600, background: "#1a1a2e", color: "#fff", borderRadius: 10, textDecoration: "none", fontFamily: "inherit" }}
                    >
                      להורדה מ-Google Play
                    </a>
                  </div>
                </div>
              )}
              {screen === "home" && !isNativeApp() && /iphone|ipad|ipod/i.test(navigator.userAgent) && !localStorage.getItem(`appstore_banner_dismissed_${user.id}`) && (
                <div style={{ padding: "0 24px 12px", maxWidth: 500, margin: "0 auto" }}>
                  <div style={{ background: "#fff", borderRadius: 14, padding: "16px 20px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", border: "1px solid #e5e7eb", textAlign: "right", position: "relative" }}>
                    <button onClick={() => { localStorage.setItem(`appstore_banner_dismissed_${user.id}`, "true"); setRecommendations(r => ({ ...r })); }} style={{ position: "absolute", top: 8, left: 8, background: "none", border: "none", fontSize: 18, color: "#ccc", cursor: "pointer", lineHeight: 1 }}>×</button>
                    <p style={{ fontSize: 14, fontWeight: 600, color: "#1a1a2e", margin: "0 0 6px", lineHeight: 1.7 }}>
                      One זמינה גם ב-App Store!
                    </p>
                    <p style={{ fontSize: 13, color: "#888", margin: "0 0 12px", lineHeight: 1.6 }}>
                      הורידי את האפליקציה לחוויה טובה יותר וקבלת התראות על התאמות והודעות.
                    </p>
                    <a
                      href="https://apps.apple.com/il/app/one-%D7%94%D7%99%D7%9B%D7%A8%D7%95%D7%99%D7%95%D7%AA-%D7%9C%D7%A0%D7%A9%D7%99%D7%9D/id6831169126"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ display: "inline-block", padding: "10px 24px", fontSize: 14, fontWeight: 600, background: "#1a1a2e", color: "#fff", borderRadius: 10, textDecoration: "none", fontFamily: "inherit" }}
                    >
                      להורדה מ-App Store
                    </a>
                  </div>
                </div>
              )}

              {screen === "chat" && (
                <>
                  {messages.map((msg, i) => (
                    <div key={i} style={msg.role === "user" ? styles.userMsgRow : styles.assistantMsgRow}>
                      {msg.role === "assistant" && <img src="/iconOnly.png" alt="" style={styles.assistantIcon} />}
                      <div style={msg.role === "user" ? styles.userBubble : styles.assistantBubble}>
                        {msg.content}
                      </div>
                    </div>
                  ))}

                  {sending && (
                    <div style={styles.assistantMsgRow}>
                      <img src="/iconOnly.png" alt="" style={styles.assistantIcon} />
                      <div style={{ ...styles.assistantBubble, display: "flex", alignItems: "center", gap: 4, padding: "14px 20px" }}>
                        <span className="nc-typing-dot" style={{ ...styles.typingDot, animationDelay: "0s" }} />
                        <span className="nc-typing-dot" style={{ ...styles.typingDot, animationDelay: "0.2s" }} />
                        <span className="nc-typing-dot" style={{ ...styles.typingDot, animationDelay: "0.4s" }} />
                      </div>
                    </div>
                  )}

                  {/* Post-close channel bubbles */}
                  {closedChannels[channel] && !sending && (() => {
                    const { has_cognitive, has_taste_info } = recommendations;
                    const isCouple = (user as any).test_user_type === "Couple Tester";
                    const cogDone = isCouple ? recommendations.cognitive_count >= 3 : has_cognitive;
                    const tasteDone = isCouple ? has_taste_info : has_taste_info;
                    const bubbles: { icon: string; text: string; ch: string }[] = [];
                    if (!cogDone && channel !== "new_chat_cognitive") bubbles.push({ icon: "/icons/thinkingType.png", text: isWW ? "בואי נבין את סגנון החשיבה שלי" : "בוא נבין את סגנון החשיבה שלי", ch: "new_chat_cognitive" });
                    if (!tasteDone && channel !== "new_chat_taste") bubbles.push({ icon: "/icons/myTaste.png", text: isWW ? "נתחי את הטעם שלי לעומק" : "נתח את הטעם שלי לעומק", ch: "new_chat_taste" });
                    if (channel !== "new_chat" && !closedChannels["new_chat"] && (recommendations.summary_fields < 8)) bubbles.push({ icon: "/icons/Conversation.png", text: isWW ? "בואי נמשיך להכיר" : "בוא נמשיך להכיר", ch: "new_chat" });
                    if (bubbles.length === 0) return null;
                    return (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", marginTop: 12 }}>
                        {bubbles.map((b, i) => (
                          <button key={i} style={{ padding: "8px 16px", border: "1px solid #e0e0e8", borderRadius: 20, background: "#fff", fontSize: 13, color: "#6366f1", cursor: "pointer", fontWeight: 600 }} onClick={() => {
                            if (channelMessages[b.ch]?.length > 0) {
                              setChannel(b.ch);
                            } else {
                              sendMessage(b.text, b.ch);
                            }
                          }}>
                            <span style={{ display: "inline-flex", alignItems: "center", verticalAlign: "middle", marginLeft: 4 }}><IconImg src={b.icon} size={16} /></span> {b.text}
                          </button>
                        ))}
                      </div>
                    );
                  })()}
                </>
              )}

              {/* Maintenance banner removed — credential rotation Oct 2026 complete */}

              {/* Pending match rating card */}

              {screen === "home" && recommendations.pending_rating && (
                <div style={{ padding: "0 24px 12px", maxWidth: 500, margin: "0 auto" }}>
                  <div style={{ background: "#fff", borderRadius: 14, padding: "24px 20px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", border: "1px solid #e5e7eb", textAlign: "right" }}>
                    <p style={{ fontSize: 15, color: "#1a1a2e", lineHeight: 1.7, margin: "0 0 8px", fontWeight: 600 }}>
                      מצאנו כיוון להתאמה שיכול להיות מעניין עבורך.
                    </p>
                    <p style={{ fontSize: 13, color: "#888", margin: "0 0 18px", lineHeight: 1.6 }}>
                      לפני שנעמיק ונפתח את כרטיס ההתאמה, חשוב לנו לבדוק שגם מבחינת משיכה ראשונית יש בסיס להמשיך.
                    </p>
                    <div style={{ textAlign: "center" }}>
                      <button
                        onClick={() => setScreen("potential_matches")}
                        style={{ padding: "12px 32px", borderRadius: 24, border: "none", background: "#8b7ba8", color: "#fff", fontWeight: 600, fontSize: 14, cursor: "pointer" }}
                      >
                        לבדיקת ההתאמה
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* System question — interactive question from admin */}
              {screen === "home" && (systemQuestion || answeredQuestion) && (
                <div style={{ padding: "0 24px 12px", maxWidth: 500, margin: "0 auto" }}>
                  <div style={{ background: "#fff", borderRadius: 14, padding: "20px 20px 16px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", border: "1px solid #e5e7eb" }}>
                    <p style={{ fontSize: 14, color: "#1a1a2e", lineHeight: 1.7, margin: "0 0 16px", fontWeight: 500, textAlign: "right" }}>
                      {systemQuestion ? systemQuestion.question_text : answeredQuestion!.question_text}
                    </p>
                    {systemQuestion ? (
                      <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
                        {(systemQuestion.options || ["כן אין בעיה", "אפשרי", "לא"]).map(opt => (
                          <button key={opt} onClick={async () => {
                            const q = systemQuestion;
                            const res = await apiFetch(`/system-question/answer`, { method: "POST", body: JSON.stringify({ question_id: q.id, answer: opt }) });
                            if (!res.ok) { alert("שגיאה בשמירת התשובה"); return; }
                            setSystemQuestion(null);
                            setAnsweredQuestion({ question_text: q.question_text, answer: opt, options: q.options });
                          }} style={{ padding: "8px 20px", borderRadius: 20, border: "none", background: "#8b7ba8", color: "#fff", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
                            {opt}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div style={{ textAlign: "center" }}>
                        <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap", marginBottom: 12 }}>
                          {(answeredQuestion!.options || ["כן אין בעיה", "אפשרי", "לא"]).map(opt => (
                            <span key={opt} style={{ padding: "8px 20px", borderRadius: 20, border: "1px solid #e5e7eb", background: opt === answeredQuestion!.answer ? "#8b7ba8" : "#f5f5f7", color: opt === answeredQuestion!.answer ? "#fff" : "#94a3b8", fontWeight: 600, fontSize: 13 }}>
                              {opt}
                            </span>
                          ))}
                        </div>
                        <p style={{ fontSize: 13, color: "#6b7280", fontWeight: 500, margin: 0 }}>תודה, תשובתך התקבלה ונקח אותה בחשבון</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Match banner — celebration (first view) or persistent card (after viewing) */}
              {screen === "home" && activeMatchCard && matchCardViewedId !== activeMatchCard.match_id && (
                <div style={{ padding: "0 24px 12px", maxWidth: 500, margin: "0 auto" }}>
                  <div style={{
                    background: "linear-gradient(135deg, #f0eef8 0%, #e8e4f0 100%)",
                    borderRadius: 16, padding: "24px 22px", textAlign: "center",
                    border: "1px solid #d4d0e8",
                    boxShadow: "0 4px 16px rgba(99,102,241,0.12)",
                  }}>
                    <p style={{ fontSize: 32, margin: "0 0 8px" }}>&#127881;</p>
                    <h3 style={{ fontSize: 18, fontWeight: 700, color: "#1a1a2e", margin: "0 0 8px" }}>
                      יש לך התאמה חדשה!
                    </h3>
                    <p style={{ fontSize: 14, color: "#555", lineHeight: 1.7, margin: "0 0 16px" }}>
                      מצאנו {user.looking_for_gender === "woman" ? "מישהי" : user.looking_for_gender === "man" ? "מישהו" : "מישהו/י"} שנראה שיש {isWW ? "ביניכן" : "ביניכם"} חיבור מעניין ושווה בדיקה.
                      <br />כרטיס ההתאמה האישי {isWW ? "שלכן" : "שלכם"} מוכן, ואפשר לראות למה חשבנו שכדאי שתכירו.
                    </p>
                    {unreadMatchMessages > 0 && (
                      <p style={{ fontSize: 13, color: "#6366f1", fontWeight: 600, margin: "0 0 12px" }}>
                        {unreadMatchMessages === 1 ? "יש לך הודעה חדשה" : `יש לך ${unreadMatchMessages} הודעות חדשות`} מ{activeMatchCard.partner_name}
                      </p>
                    )}
                    <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
                      <button
                        onClick={() => setScreen("match_card")}
                        style={{
                          padding: "12px 28px", fontSize: 15, fontWeight: 600,
                          background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
                          color: "#fff", border: "none", borderRadius: 12,
                          cursor: "pointer", fontFamily: "inherit",
                          boxShadow: "0 4px 14px rgba(99,102,241,0.35)",
                        }}
                      >
                        לצפייה בכרטיס ההתאמה
                      </button>
                      {unreadMatchMessages > 0 && (
                        <button
                          onClick={() => { setScreen("match_chat"); setUnreadMatchMessages(0); }}
                          style={{
                            padding: "12px 28px", fontSize: 15, fontWeight: 600,
                            background: "#fff", color: "#6366f1",
                            border: "1.5px solid #d4d0e8", borderRadius: 12,
                            cursor: "pointer", fontFamily: "inherit",
                          }}
                        >
                          לשיחה
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
              {screen === "home" && activeMatchCard && matchCardViewedId === activeMatchCard.match_id && (
                <div style={{ padding: "0 24px 12px", maxWidth: 500, margin: "0 auto" }}>
                  <div style={{
                    background: "#fff", borderRadius: 16, padding: "18px 20px",
                    border: "1px solid #e0ddf5",
                    boxShadow: "0 2px 10px rgba(99,102,241,0.08)",
                    display: "flex", alignItems: "center", gap: 14, direction: "rtl",
                  }}>
                    {/* Partner photo */}
                    <div style={{
                      width: 56, height: 56, borderRadius: "50%", overflow: "hidden",
                      border: "2.5px solid #e0ddf5", flexShrink: 0,
                      background: "#f0eef8",
                    }}>
                      {activeMatchCard.partner_photo ? (
                        <img src={activeMatchCard.partner_photo} alt={activeMatchCard.partner_name}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      ) : (
                        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "#6366f1", fontWeight: 700, fontSize: 20 }}>
                          {activeMatchCard.partner_name?.charAt(0)}
                        </div>
                      )}
                    </div>
                    {/* Info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 15, fontWeight: 700, color: "#1a1a2e", margin: "0 0 2px" }}>
                        {activeMatchCard.partner_name}{activeMatchCard.partner_age ? `, ${activeMatchCard.partner_age}` : ""}
                      </p>
                      <p style={{ fontSize: 12, color: "#8b7ba8", fontWeight: 500, margin: 0 }}>ההתאמה שלי</p>
                      {/* Waiting message indicator */}
                      {unreadMatchMessages > 0 && !matchChatStarted && (
                        <p style={{ fontSize: 12, color: "#ef4444", fontWeight: 600, margin: "4px 0 0" }}>
                          ממתינה לך הודעה מ{activeMatchCard.partner_name}
                        </p>
                      )}
                      {unreadMatchMessages > 0 && matchChatStarted && (
                        <p style={{ fontSize: 12, color: "#ef4444", fontWeight: 600, margin: "4px 0 0" }}>
                          {unreadMatchMessages} {unreadMatchMessages === 1 ? "הודעה חדשה" : "הודעות חדשות"}
                        </p>
                      )}
                    </div>
                    {/* Action buttons */}
                    <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                      <button
                        onClick={() => { setScreen("match_chat"); setUnreadMatchMessages(0); }}
                        style={{
                          width: 40, height: 40, borderRadius: "50%",
                          background: unreadMatchMessages > 0 ? "#6366f1" : "#f0eef8",
                          border: "none", cursor: "pointer",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          position: "relative",
                        }}
                        title="שיחה"
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={unreadMatchMessages > 0 ? "#fff" : "#6366f1"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                        </svg>
                        {unreadMatchMessages > 0 && (
                          <span style={{
                            position: "absolute", top: -4, left: -4,
                            background: "#ef4444", color: "#fff",
                            fontSize: 10, fontWeight: 700,
                            width: 18, height: 18, borderRadius: "50%",
                            display: "flex", alignItems: "center", justifyContent: "center",
                          }}>{unreadMatchMessages}</span>
                        )}
                      </button>
                      <button
                        onClick={() => setScreen("match_hub")}
                        style={{
                          width: 40, height: 40, borderRadius: "50%",
                          background: "#f0eef8", border: "none", cursor: "pointer",
                          display: "flex", alignItems: "center", justifyContent: "center",
                        }}
                        title="ההתאמה שלי"
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                          <line x1="9" y1="9" x2="15" y2="9" />
                          <line x1="9" y1="13" x2="15" y2="13" />
                          <line x1="9" y1="17" x2="12" y2="17" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Self-frozen banner — permanent, no dismiss */}
              {screen === "home" && recommendations.self_frozen && (
                <div style={{ padding: "0 24px 12px", maxWidth: 500, margin: "0 auto" }}>
                  <div style={{ background: "linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)", borderRadius: 14, padding: "16px 20px", border: "1px solid #93c5fd" }}>
                    <p style={{ fontSize: 14, color: "#1e40af", lineHeight: 1.7, margin: 0, fontWeight: 600 }}>
                      ❄️ {recommendations.gender === "woman" ? "לבקשתך, החיפוש שלך כרגע מושהה." : "לבקשתך, החיפוש שלך כרגע מושהה."}
                    </p>
                    <p style={{ fontSize: 13, color: "#3b82f6", lineHeight: 1.6, margin: "6px 0 0" }}>
                      {recommendations.gender === "woman"
                        ? "במידה ותרצי להחזיר את החיפוש — כנסי למסך ההגדרות ונמשיך לחפש עבורך התאמה."
                        : "במידה ותרצה להחזיר את החיפוש — כנס למסך ההגדרות ונמשיך לחפש עבורך התאמה."}
                    </p>
                  </div>
                </div>
              )}

              {/* Notifications are turned off for One on THIS device (OS permission denied) — persistent, no dismiss.
                  Rechecked whenever the app returns to the foreground, so it disappears once enabled. */}
              {screen === "home" && pushDeviceState === "denied" && (
                <div style={{ padding: "0 24px 12px", maxWidth: 500, margin: "0 auto" }}>
                  <div style={{ background: "#fff7ed", borderRadius: 14, padding: "16px 20px", border: "1px solid #fdba74", textAlign: "right" }}>
                    <p style={{ fontSize: 14, fontWeight: 600, color: "#9a3412", margin: "0 0 6px", lineHeight: 1.7 }}>
                      🔕 ההתראות של One כבויות במכשיר הזה
                    </p>
                    <p style={{ fontSize: 13, color: "#9a3412", margin: "0 0 12px", lineHeight: 1.6 }}>
                      כדי לא לפספס התאמה חדשה או הודעה, כדאי להפעיל התראות ל-One בהגדרות הטלפון.
                      {recommendations.email_updates && !recommendations.push_notifications ? " בינתיים עדכונים חשובים יישלחו במייל." : ""}
                    </p>
                    {getPlatform() === "ios" ? (
                      <div style={{ display: "flex", justifyContent: "center" }}>
                        <button
                          onClick={() => { window.location.href = "app-settings:"; }}
                          style={{ padding: "8px 22px", fontSize: 13, fontWeight: 600, background: "#ea580c", color: "#fff", border: "none", borderRadius: 10, cursor: "pointer", fontFamily: "inherit" }}
                        >
                          פתיחת ההגדרות של One
                        </button>
                      </div>
                    ) : (
                      <p style={{ fontSize: 13, color: "#7c2d12", margin: 0, lineHeight: 1.7, fontWeight: 500 }}>
                        הגדרות הטלפון ← אפליקציות ← One ← התראות ← להפעיל
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Unified notification banner — push prompt (native app, never asked on this device) OR no-channels warning */}
              {screen === "home" && (() => {
                const hasAnyChannel = recommendations.push_notifications || recommendations.email_updates || recommendations.whatsapp_updates;
                const showPush = showPushPrompt;
                const showNoChannels = statusLoaded && !hasAnyChannel && !showPush && !noChannelsDismissed && pushDeviceState !== "denied";
                if (!showPush && !showNoChannels) return null;

                return (
                  <div style={{ padding: "0 24px 12px", maxWidth: 500, margin: "0 auto" }}>
                    <div style={{ background: showPush ? "#fff" : "linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)", borderRadius: 14, padding: "16px 20px", boxShadow: showPush ? "0 1px 4px rgba(0,0,0,0.06)" : "none", border: showPush ? "1px solid #e5e7eb" : "1px solid #fcd34d", textAlign: "right" }}>
                      <p style={{ fontSize: 14, fontWeight: 600, color: showPush ? "#1a1a2e" : "#92400e", margin: "0 0 6px", lineHeight: 1.7 }}>
                        {showPush
                          ? "נרצה לעדכן אותך כשיש התאמה חדשה או הודעה."
                          : "כדאי לבדוק את האפליקציה מדי פעם כדי לא לפספס התאמות והודעות."}
                      </p>
                      <p style={{ fontSize: 13, color: showPush ? "#888" : "#92400e", margin: "0 0 12px", lineHeight: 1.6 }}>
                        {showPush
                          ? "אפשר להפעיל התראות כדי לדעת מיד כשמשהו קורה."
                          : "לא מופעל אף ערוץ התראות — אפשר להפעיל במסך ההגדרות."}
                      </p>
                      <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
                        {showPush && (
                          <button
                            onClick={async () => {
                              setNoChannelsDismissed(true);
                              localStorage.setItem(`no_channels_dismissed_${user.id}`, "true");
                              // Only an explicit tap reaches the OS permission dialog (App.tsx's automatic calls never ask)
                              const state = await initPushNotifications();
                              setPushDeviceState(state); // denied → the settings guidance replaces this prompt
                              if (state !== "prompt") {
                                localStorage.setItem(`push_prompt_done_${user.id}`, "true");
                                setPushPromptDismissed(true);
                              }
                              loadRecommendations();
                            }}
                            style={{ padding: "8px 22px", fontSize: 13, fontWeight: 600, background: "#6366f1", color: "#fff", border: "none", borderRadius: 10, cursor: "pointer", fontFamily: "inherit" }}
                          >
                            {isWW ? "כן, אני מאשרת" : "כן, אשמח"}
                          </button>
                        )}
                        <button
                          onClick={() => {
                            if (showPush) {
                              localStorage.setItem(`push_prompt_done_${user.id}`, "true");
                              setPushPromptDismissed(true);
                            }
                            setScreen("settings");
                          }}
                          style={{ padding: "8px 22px", fontSize: 13, fontWeight: 500, background: showPush ? "#f3f4f6" : "#fff", color: showPush ? "#666" : "#b45309", border: showPush ? "none" : "1px solid #fcd34d", borderRadius: 10, cursor: "pointer", fontFamily: "inherit" }}
                        >
                          {showPush ? "למסך ההגדרות" : "הגדרות התראות"}
                        </button>
                        <button
                          onClick={() => {
                            if (showPush) {
                              localStorage.setItem(`push_prompt_done_${user.id}`, "true");
                              setPushPromptDismissed(true);
                            }
                            setNoChannelsDismissed(true);
                            localStorage.setItem(`no_channels_dismissed_${user.id}`, "true");
                          }}
                          style={{ padding: "8px 22px", fontSize: 13, fontWeight: 500, background: "none", color: "#999", border: "none", cursor: "pointer", fontFamily: "inherit" }}
                        >
                          ראיתי, תודה
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Match nudge — check-in flow for unresponsive match partner */}
              {screen === "home" && recommendations.active_nudge && (() => {
                const n = recommendations.active_nudge!;
                const isAssistance = n.nudge_type === "assistance";
                const isFemale = (recommendations.gender || user.gender) === "woman";
                const gn = (m: string, f: string) => isFemale ? f : m;
                const partnerIsFemale = n.partner_gender === "woman";
                const pgn = (m: string, f: string) => partnerIsFemale ? f : m;
                const bothFemale = isFemale && partnerIsFemale;
                const bothMale = !isFemale && !partnerIsFemale;

                const helpOptionsA = isAssistance ? [
                  { key: "continue_here", label: `הולך טוב, ${bothFemale ? "ממשיכות" : bothMale ? "ממשיכים" : "ממשיכים"} להתכתב כאן.` },
                  { key: "coordinate_time", label: `${gn("אשמח", "אשמח")} ש-One ${gn("יעזור", "יעזור")} לתאם זמן שבו ${bothFemale ? "שתינו פנויות" : bothMale ? "שנינו פנויים" : gn("שנינו פנויים", "שתינו פנויות")} להתכתב כאן.` },
                  { key: "whatsapp", label: `${gn("אשמח", "אשמח")} לעבור לווטסאפ, אם גם ${pgn("הוא מעוניין", "היא מעוניינת")}.` },
                  { key: "date", label: `${gn("אשמח", "אשמח")} ש-One ${gn("יעזור", "יעזור")} לתאם ${gn("לנו", "לנו")} דייט 🙂` },
                  { key: "moved_offline", label: "הכול מצוין, כבר עברנו לדבר בעולם האמיתי 🙂" },
                  { key: "other", label: "משהו אחר" },
                ] : [
                  { key: "continue_here", label: `אני ${gn("מעדיף", "מעדיפה")} להמשיך להתכתב כאן.` },
                  { key: "coordinate_time", label: `${gn("אשמח", "אשמח")} ש-One ${gn("יעזור", "יעזור")} לתאם זמן שבו ${gn("שנינו פנויים", "שתינו פנויות")} להתכתב כאן.` },
                  { key: "whatsapp", label: `${gn("אשמח", "אשמח")} לעבור לווטסאפ, אם גם ${pgn("הוא מעוניין", "היא מעוניינת")}.` },
                  { key: "date", label: `${gn("אשמח", "אשמח")} ש-One ${gn("יעזור", "יעזור")} לתאם ${gn("לנו", "לנו")} דייט 🙂` },
                  { key: "other", label: "משהו אחר" },
                ];
                const helpOptionsB = [
                  { key: "not_interested", label: `אני לא ${gn("מעוניין", "מעוניינת")} להמשיך בהתאמה הזאת.` },
                  { key: "not_available", label: `כרגע אני לא ${gn("פנוי", "פנויה")} להיכרות.` },
                ];
                const isGroupB = nudgeSelectedOptions.some(o => o === "not_interested" || o === "not_available");
                const isGroupA = nudgeSelectedOptions.some(o => !["not_interested", "not_available"].includes(o));

                const handleOptionToggle = (key: string) => {
                  const isBOption = key === "not_interested" || key === "not_available";
                  setNudgeSelectedOptions(prev => {
                    if (prev.includes(key)) return prev.filter(k => k !== key);
                    if (isBOption) return [key]; // B options are exclusive — clear everything
                    return [...prev.filter(k => k !== "not_interested" && k !== "not_available"), key]; // A clears B
                  });
                };

                const handleSubmit = async () => {
                  if (nudgeSelectedOptions.length === 0) return;
                  setNudgeSubmitting(true);
                  try {
                    await apiFetch(`/users/${user.id}/nudge-response`, {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        nudge_id: n.id,
                        saw_message: true,
                        help_options: nudgeSelectedOptions,
                        free_text: nudgeSelectedOptions.includes("other") ? nudgeFreeText : undefined,
                      }),
                    });
                    // Determine confirmation type
                    if (nudgeSelectedOptions.includes("not_interested")) {
                      setNudgeConfirmationType("not_interested");
                    } else if (nudgeSelectedOptions.includes("not_available")) {
                      setNudgeConfirmationType("not_available");
                    } else if (nudgeSelectedOptions.includes("moved_offline")) {
                      setNudgeConfirmationType("moved_offline");
                    } else if (nudgeSelectedOptions.length === 1 && nudgeSelectedOptions[0] === "continue_here") {
                      setNudgeConfirmationType("chat_only");
                    } else {
                      setNudgeConfirmationType("help");
                    }
                    setNudgeStep(3);
                  } catch { /* ignore */ }
                  setNudgeSubmitting(false);
                };

                const handleUnseen = async () => {
                  setNudgeSubmitting(true);
                  try {
                    await apiFetch(`/users/${user.id}/nudge-response`, {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ nudge_id: n.id, saw_message: false }),
                    });
                    setNudgeConfirmationType("unseen");
                    setNudgeStep(3);
                  } catch { /* ignore */ }
                  setNudgeSubmitting(false);
                };

                const clearNudge = () => {
                  setRecommendations(prev => ({ ...prev, active_nudge: null }));
                  setNudgeStep(1);
                  setNudgeSelectedOptions([]);
                  setNudgeFreeText("");
                  setNudgeConfirmationType(null);
                };

                return (
                  <div style={{ padding: "0 24px 12px", maxWidth: 500, margin: "0 auto" }}>
                    <div style={{ background: "#fff", borderRadius: 14, padding: "18px 20px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", border: "1px solid #e5e7eb" }}>

                      {/* Step 1: Did you see the message? (check_in only) */}
                      {nudgeStep === 1 && !isAssistance && (
                        <>
                          <p style={{ fontSize: 14, color: "#1a1a2e", lineHeight: 1.8, margin: 0, fontWeight: 500 }}>
                            היי 🙂 רצינו לוודא שהכול תקין עם ההתאמה שלך עם {n.partner_name}.
                          </p>
                          <p style={{ fontSize: 14, color: "#1a1a2e", lineHeight: 1.8, margin: "6px 0 0", fontWeight: 500 }}>
                            ממתינה לך הודעה {pgn("ממנו", "ממנה")} — האם {gn("ראית", "ראית")} אותה?
                          </p>
                          <div style={{ display: "flex", gap: 8, marginTop: 14, justifyContent: "center" }}>
                            <button
                              disabled={nudgeSubmitting}
                              onClick={() => setNudgeStep(2)}
                              style={{ padding: "8px 20px", fontSize: 13, fontWeight: 600, color: "#fff", background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)", border: "none", borderRadius: 8, cursor: "pointer" }}
                            >כן, {gn("ראיתי", "ראיתי")}</button>
                            <button
                              disabled={nudgeSubmitting}
                              onClick={handleUnseen}
                              style={{ padding: "8px 20px", fontSize: 13, fontWeight: 500, color: "#7c6fae", background: "none", border: "1px solid #e0ddf5", borderRadius: 8, cursor: "pointer" }}
                            >לא, לא {gn("ראיתי", "ראיתי")}</button>
                          </div>
                        </>
                      )}

                      {/* Help options — step 2 for check_in, step 1 for assistance */}
                      {((nudgeStep === 2 && !isAssistance) || (nudgeStep === 1 && isAssistance)) && (
                        <>
                          <p style={{ fontSize: 14, color: "#1a1a2e", lineHeight: 1.8, margin: "0 0 4px", fontWeight: 500 }}>
                            {isAssistance
                              ? `איך הולך לך בהיכרות עם ${n.partner_name}? ${gn("תרצה", "תרצי")} ש־One ${gn("יעזור", "יעזור")} ${bothFemale ? "לכן" : bothMale ? "לכם" : gn("לכם", "לכן")} לעשות את הצעד הבא?`
                              : `האם יש משהו שיכול לעזור ${gn("לכם", "לכן")} להמשיך להכיר?`
                            }
                          </p>
                          <p style={{ fontSize: 12, color: "#9ca3af", margin: "0 0 12px" }}>
                            אפשר לבחור יותר מאפשרות אחת.
                          </p>
                          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                            {helpOptionsA.map(opt => (
                              <label key={opt.key} style={{ display: "flex", alignItems: "flex-start", gap: 8, cursor: "pointer", opacity: isGroupB ? 0.4 : 1, padding: "6px 0" }}>
                                <input
                                  type="checkbox"
                                  checked={nudgeSelectedOptions.includes(opt.key)}
                                  onChange={() => handleOptionToggle(opt.key)}
                                  style={{ marginTop: 3, accentColor: "#6366f1" }}
                                />
                                <span style={{ fontSize: 13, color: "#1a1a2e", lineHeight: 1.6 }}>{opt.label}</span>
                              </label>
                            ))}
                            {nudgeSelectedOptions.includes("other") && (
                              <textarea
                                value={nudgeFreeText}
                                onChange={e => setNudgeFreeText(e.target.value)}
                                placeholder={`${gn("ספר", "ספרי")} לנו...`}
                                style={{ width: "100%", minHeight: 60, border: "1px solid #e0ddf5", borderRadius: 8, padding: "8px 12px", fontSize: 13, resize: "vertical", fontFamily: "inherit", boxSizing: "border-box" }}
                              />
                            )}
                            <div style={{ height: 1, background: "#e5e7eb", margin: "6px 0" }} />
                            {helpOptionsB.map(opt => (
                              <label key={opt.key} style={{ display: "flex", alignItems: "flex-start", gap: 8, cursor: "pointer", opacity: isGroupA ? 0.4 : 1, padding: "6px 0", fontSize: 12 }}>
                                <input
                                  type="checkbox"
                                  checked={nudgeSelectedOptions.includes(opt.key)}
                                  onChange={() => handleOptionToggle(opt.key)}
                                  style={{ marginTop: 3, accentColor: "#9ca3af" }}
                                />
                                <span style={{ fontSize: 12, color: "#6b7280", lineHeight: 1.6 }}>{opt.label}</span>
                              </label>
                            ))}
                          </div>
                          <p style={{ fontSize: 11, color: "#9ca3af", lineHeight: 1.7, margin: "14px 0 0" }}>
                            התשובות שלך כאן פרטיות ולא יוצגו לצד השני. אם {gn("תבחר", "תבחרי")} בדרך אחרת להמשיך להכיר, נבדוק {gn("איתך", "איתך")} את ההמשך ונברר גם את {pgn("רצונו", "רצונה")}. מספר טלפון יועבר רק באישור מפורש שלך.
                          </p>
                          <button
                            disabled={nudgeSubmitting || nudgeSelectedOptions.length === 0}
                            onClick={handleSubmit}
                            style={{ display: "block", width: "100%", marginTop: 14, padding: "10px 20px", fontSize: 14, fontWeight: 600, color: "#fff", background: nudgeSelectedOptions.length === 0 ? "#c4b5fd" : "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)", border: "none", borderRadius: 10, cursor: nudgeSelectedOptions.length === 0 ? "default" : "pointer", fontFamily: "inherit" }}
                          >
                            שליחת התשובה
                          </button>
                        </>
                      )}

                      {/* Step 3: Confirmation */}
                      {nudgeStep === 3 && (
                        <>
                          {nudgeConfirmationType === "unseen" && (
                            <p style={{ fontSize: 14, color: "#1a1a2e", lineHeight: 1.8, margin: 0, fontWeight: 500 }}>
                              תודה {gn("שעדכנת", "שעדכנת")} אותנו. אנחנו מעבירים את זה לצוות הטכני לבדיקה 🙂
                            </p>
                          )}
                          {nudgeConfirmationType === "help" && (
                            <p style={{ fontSize: 14, color: "#1a1a2e", lineHeight: 1.8, margin: 0, fontWeight: 500 }}>
                              תודה, קיבלנו את התשובה שלך 🙂 נבדוק איך אפשר לעזור ונחזור אלייך לגבי ההמשך.
                            </p>
                          )}
                          {nudgeConfirmationType === "chat_only" && (
                            <>
                              <p style={{ fontSize: 14, color: "#1a1a2e", lineHeight: 1.8, margin: 0, fontWeight: 500 }}>
                                {isAssistance ? `מעולה! שמחים לשמוע 🙂` : `מעולה! ההודעה של ${n.partner_name} ממתינה לך 🙂`}
                              </p>
                              {isAssistance ? (
                                <button
                                  onClick={clearNudge}
                                  style={{ display: "block", margin: "12px auto 0", padding: "6px 20px", fontSize: 13, color: "#7c6fae", background: "none", border: "1px solid #e0ddf5", borderRadius: 8, cursor: "pointer", fontWeight: 500 }}
                                >סגור</button>
                              ) : (
                                <button
                                  onClick={() => { clearNudge(); setScreen("match_hub"); }}
                                  style={{ display: "block", margin: "12px auto 0", padding: "8px 24px", fontSize: 13, fontWeight: 600, color: "#fff", background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)", border: "none", borderRadius: 8, cursor: "pointer" }}
                                >
                                  {gn("פתח", "פתחי")} את השיחה 💬
                                </button>
                              )}
                            </>
                          )}
                          {nudgeConfirmationType === "not_interested" && (
                            <>
                              <p style={{ fontSize: 14, color: "#1a1a2e", lineHeight: 1.8, margin: "0 0 6px", fontWeight: 500 }}>
                                קיבלנו. הצד השני יראה שההתאמה הסתיימה, אבל לא את התשובה הפרטית שלך.
                              </p>
                              <p style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.7, margin: "0 0 12px" }}>
                                {gn("רוצה", "רוצה")} לסיים את ההתאמה?
                              </p>
                              <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
                                <button
                                  onClick={() => { clearNudge(); setScreen("cancel_match"); }}
                                  style={{ padding: "8px 20px", fontSize: 13, fontWeight: 600, color: "#fff", background: "#ef4444", border: "none", borderRadius: 8, cursor: "pointer" }}
                                >כן, {gn("סיים", "סיימי")} התאמה</button>
                                <button
                                  onClick={clearNudge}
                                  style={{ padding: "8px 20px", fontSize: 13, fontWeight: 500, color: "#7c6fae", background: "none", border: "1px solid #e0ddf5", borderRadius: 8, cursor: "pointer" }}
                                >לא עכשיו</button>
                              </div>
                            </>
                          )}
                          {nudgeConfirmationType === "not_available" && (
                            <>
                              <p style={{ fontSize: 14, color: "#1a1a2e", lineHeight: 1.8, margin: "0 0 12px", fontWeight: 500 }}>
                                קיבלנו. אם {gn("תרצה", "תרצי")}, אפשר להקפיא את החיפוש במסך ההגדרות ולחזור כש{gn("שתהיה פנוי", "שתהיי פנויה")}.
                              </p>
                              <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
                                <button
                                  onClick={() => { clearNudge(); setScreen("settings"); }}
                                  style={{ padding: "8px 20px", fontSize: 13, fontWeight: 600, color: "#fff", background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)", border: "none", borderRadius: 8, cursor: "pointer" }}
                                >{gn("עבור", "עברי")} להגדרות</button>
                                <button
                                  onClick={clearNudge}
                                  style={{ padding: "8px 20px", fontSize: 13, fontWeight: 500, color: "#7c6fae", background: "none", border: "1px solid #e0ddf5", borderRadius: 8, cursor: "pointer" }}
                                >סגור</button>
                              </div>
                            </>
                          )}
                          {nudgeConfirmationType === "moved_offline" && (
                            <>
                              <p style={{ fontSize: 15, color: "#1a1a2e", lineHeight: 1.8, margin: 0, fontWeight: 600, textAlign: "center" }}>
                                שמחים מאוד לשמוע! 🎉
                              </p>
                              <p style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.7, margin: "8px 0 0", textAlign: "center" }}>
                                נשמח לשמוע איך הולך — זה עוזר לנו לדייק את ההתאמות עבור כולם.
                              </p>
                              <button
                                onClick={() => {
                                  clearNudge();
                                  const msg = "היי, רציתי לספר שעברנו לדבר בעולם האמיתי 🙂";
                                  if (channelMessages["qa_match_feedback"]?.length > 0) {
                                    setChannel("qa_match_feedback"); setScreen("chat");
                                  } else {
                                    sendMessage(msg, "qa_match_feedback");
                                  }
                                }}
                                style={{ display: "block", margin: "14px auto 0", padding: "10px 24px", fontSize: 13, fontWeight: 600, color: "#fff", background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)", border: "none", borderRadius: 8, cursor: "pointer" }}
                              >
                                {gn("אשמח", "אשמח")} לשתף איך הולך
                              </button>
                              <button
                                onClick={clearNudge}
                                style={{ display: "block", margin: "8px auto 0", padding: "6px 20px", fontSize: 12, color: "#9ca3af", background: "none", border: "none", cursor: "pointer" }}
                              >אולי אחר כך</button>
                            </>
                          )}
                          {/* Auto-dismiss for unseen/help after viewing */}
                          {(nudgeConfirmationType === "unseen" || nudgeConfirmationType === "help") && (
                            <button
                              onClick={clearNudge}
                              style={{ display: "block", margin: "12px auto 0", padding: "6px 20px", fontSize: 13, color: "#7c6fae", background: "none", border: "1px solid #e0ddf5", borderRadius: 8, cursor: "pointer", fontWeight: 500 }}
                            >סגור</button>
                          )}
                        </>
                      )}

                    </div>
                  </div>
                );
              })()}

              {/* Standalone insight card — above everything for users who haven't viewed insights yet; below admin/survey for returning viewers */}
              {screen === "home" && !hasSeenInsights && insightCard && !recommendations.in_matching_pool && (() => {
                const rot = insightRotation % 5;
                let emoji = ""; let title = ""; let text = ""; let hasContent = false;
                if (rot === 0 && insightCard.mbti?.type) { emoji = "/icons/thinkingType.png"; title = `טיפוס MBTI: ${insightCard.mbti.type}`; text = insightCard.mbti.description || ""; hasContent = true; }
                else if (insightCard.allValues?.length > 0) { const top = insightCard.allValues.filter((v: any) => v.score > 60).slice(0, 2); if (top.length) { emoji = "/icons/Insightes.png"; title = "הערכים המובילים שלך"; text = top.map((v: any) => `${v.he} — ${v.description}`).join(". "); hasContent = true; } }
                if (!hasContent && insightCard.allBigFive?.length > 0) { const top = insightCard.allBigFive.filter((v: any) => v.score > 60).slice(0, 2); if (top.length) { emoji = "/icons/aboutMe.png"; title = "תכונות אישיות בולטות"; text = top.map((v: any) => `${v.he} — ${v.description}`).join(". "); hasContent = true; } }
                if (!hasContent) return null;
                return (
                  <div style={{ padding: "0 24px 12px", maxWidth: 500, margin: "0 auto" }}>
                    <div style={styles.dashboardCard}>
                      <p style={styles.dashboardTitle}>מה למדנו עליך</p>
                      <div style={styles.insightCardContent}>
                        <IconImg src={emoji} size={28} />
                        <div style={{ flex: 1 }}>
                          <p style={styles.insightCardTitle}>{title}</p>
                          <p style={styles.insightCardText}>{text}</p>
                        </div>
                      </div>
                      <button style={styles.insightCardBtn} onClick={() => { setScreen("insights"); if (!hasSeenInsights) { setHasSeenInsights(true); } }}>
                        לקריאת הניתוח המלא →
                      </button>
                      {!analysisCompleted && (
                        <p style={{ fontSize: 11, color: "#aaa", margin: "6px 0 0", textAlign: "center" }}>
                          הניתוח עוד לא הושלם וכרגע התובנות מתבססות על ניתוח חלקי, נעדכן כשיושלם הניתוח המלא
                        </p>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* Admin message — shown above all recommendations */}
              {screen === "home" && recommendations.admin_message && (
                <div style={{ padding: "0 24px 12px", maxWidth: 500, margin: "0 auto" }}>
                  <div style={{ background: "#fff", borderRadius: 14, padding: "16px 20px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", border: "1px solid #e5e7eb", position: "relative" }}>
                    {/* X dismiss button */}
                    <button
                      onClick={() => {
                        apiFetch(`/users/${user.id}/dismiss-admin-message`, { method: "POST" })
                          .then(() => setRecommendations(prev => ({ ...prev, admin_message: null, admin_message_type: null })));
                      }}
                      style={{ position: "absolute", top: 8, left: 8, background: "none", border: "none", cursor: "pointer", fontSize: 18, color: "#9ca3af", padding: "2px 6px", lineHeight: 1 }}
                      aria-label="סגור"
                    >×</button>
                    <p style={{ fontSize: 14, color: "#1a1a2e", lineHeight: 1.7, margin: 0, fontWeight: 500, whiteSpace: "pre-wrap" }}>
                      {recommendations.admin_message}
                    </p>
                    {recommendations.admin_message_type === "conversation" ? (
                      <button
                        onClick={() => {
                          const adminMsg = recommendations.admin_message!;
                          // Append admin message to qa_general only if not already there
                          setChannelMessages(prev => {
                            const existing = prev["qa_general"] || [];
                            const alreadyHas = existing.some(m => m.role === "assistant" && m.content === adminMsg);
                            if (alreadyHas) return prev;
                            return { ...prev, qa_general: [...existing, { role: "assistant" as const, content: adminMsg }] };
                          });
                          // Persist admin message to conversation_messages so it appears in transcript
                          apiFetch(`/new-chat/save-message`, {
                            method: "POST",
                            body: JSON.stringify({ user_id: user.id, role: "assistant", content: adminMsg, guide: "qa_general" }),
                          }).catch(() => {});
                          setChannel("qa_general");
                          setScreen("chat");
                          // Don't dismiss yet — wait for user to actually send a message
                          pendingAdminDismissRef.current = true;
                        }}
                        style={{ display: "block", margin: "12px auto 0", padding: "8px 24px", fontSize: 13, color: "#fff", background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: 600 }}
                      >
                        {(recommendations.gender === "woman") ? "דברי איתי על זה 💬" : "דבר איתי על זה 💬"}
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          apiFetch(`/users/${user.id}/dismiss-admin-message`, { method: "POST" })
                            .then(() => setRecommendations(prev => ({ ...prev, admin_message: null, admin_message_type: null })));
                        }}
                        style={{ display: "block", margin: "12px auto 0", padding: "6px 20px", fontSize: 13, color: "#7c6fae", background: "none", border: "1px solid #e0ddf5", borderRadius: 8, cursor: "pointer", fontWeight: 500 }}
                      >
                        ראיתי, תודה ❤️
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Stalled match notification banner */}
              {screen === "home" && recommendations.has_stalled_match && !recommendations.stalled_notification_dismissed && (
                <div style={{ padding: "0 24px 12px", maxWidth: 500, margin: "0 auto" }}>
                  <div style={{ background: "#fffbeb", borderRadius: 14, padding: "16px 20px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", border: "1px solid #fef3c7" }}>
                    <p style={{ fontSize: 14, color: "#1a1a2e", lineHeight: 1.7, margin: 0, fontWeight: 500 }}>
                      ההתאמה שלך{recommendations.stalled_partner_name ? ` עם ${recommendations.stalled_partner_name}` : ""} הוקפאה כי זוהתה כלא פעילה. חזרת למאגר ואנחנו ממשיכים לחפש.
                      <br />
                      אם תרצו — אפשר להמשיך לשוחח דרך "התאמות קודמות".
                    </p>
                    <button
                      onClick={() => {
                        apiFetch(`/users/${user.id}/dismiss-stalled-notification`, { method: "POST" })
                          .then(() => setRecommendations(prev => ({ ...prev, stalled_notification_dismissed: true })));
                      }}
                      style={{ display: "block", margin: "12px auto 0", padding: "6px 20px", fontSize: 13, color: "#92400e", background: "none", border: "1px solid #fde68a", borderRadius: 8, cursor: "pointer", fontWeight: 500, fontFamily: "inherit" }}
                    >
                      ראיתי, תודה
                    </button>
                  </div>
                </div>
              )}

              {/* Survey2 banner — WW users in pool; non-pool users see it below recommendations */}
              {screen === "home" && recommendations.show_survey2_banner && recommendations.in_matching_pool && (
                <div style={{ padding: "0 24px 12px", maxWidth: 500, margin: "0 auto" }}>
                  <div style={{ background: "#f8f5ff", borderRadius: 14, padding: "16px 20px", border: "1px solid #e0ddf5", position: "relative" }}>
                    <button
                      onClick={() => {
                        apiFetch("/survey2/dismiss-banner", { method: "POST" })
                          .then(() => setRecommendations(prev => ({ ...prev, show_survey2_banner: false })));
                      }}
                      style={{ position: "absolute", top: 8, left: 8, background: "none", border: "none", fontSize: 18, color: "#bbb", cursor: "pointer", padding: 4, lineHeight: 1 }}
                    >
                      ✕
                    </button>
                    <p style={{ fontSize: 14, color: "#3a3660", lineHeight: 1.7, margin: "0 0 6px", fontWeight: 600 }}>
                      🩶 סקר משתמשות — עזרו לנו להתאים את One לקהילה
                    </p>
                    <p style={{ fontSize: 13, color: "#555", lineHeight: 1.7, margin: "0 0 12px" }}>
                      נשמח לשמוע מכן כדי שנוכל לשפר ולהתאים את עצמנו לצרכי הקהילה.
                    </p>
                    <button
                      onClick={() => { window.history.replaceState({}, "", "/survey2"); onNavigate?.("survey2"); }}
                      style={{
                        width: "100%", padding: "10px 20px", fontSize: 14, fontWeight: 600,
                        background: "#7b5fa3", color: "#fff", border: "none", borderRadius: 10,
                        cursor: "pointer", fontFamily: "inherit",
                      }}
                    >
                      כניסה לסקר
                    </button>
                  </div>
                </div>
              )}

              {/* Survey3 banner — match experience survey */}
              {screen === "home" && recommendations.show_survey3_banner && (
                <div style={{ padding: "0 24px 12px", maxWidth: 500, margin: "0 auto" }}>
                  <div style={{ background: "#f8f5ff", borderRadius: 14, padding: "16px 20px", border: "1px solid #e0ddf5", position: "relative" }}>
                    <button
                      onClick={() => {
                        apiFetch("/survey3/dismiss-banner", { method: "POST" })
                          .then(() => setRecommendations(prev => ({ ...prev, show_survey3_banner: false })));
                      }}
                      style={{ position: "absolute", top: 8, left: 8, background: "none", border: "none", fontSize: 18, color: "#bbb", cursor: "pointer", padding: 4, lineHeight: 1 }}
                    >
                      ✕
                    </button>
                    <p style={{ fontSize: 14, color: "#3a3660", lineHeight: 1.7, margin: "0 0 6px", fontWeight: 600 }}>
                      יש לנו כמה שאלות על חוויית ההתאמה ב-One
                    </p>
                    <p style={{ fontSize: 13, color: "#555", lineHeight: 1.7, margin: "0 0 12px" }}>
                      נשמח לדעת מה חשבת 🩶
                    </p>
                    <button
                      onClick={() => { window.history.replaceState({}, "", "/survey3"); onNavigate?.("survey3"); }}
                      style={{
                        width: "100%", padding: "10px 20px", fontSize: 14, fontWeight: 600,
                        background: "#7b5fa3", color: "#fff", border: "none", borderRadius: 10,
                        cursor: "pointer", fontFamily: "inherit",
                      }}
                    >
                      בואו נתחיל
                    </button>
                  </div>
                </div>
              )}

              {/* Pool welcome message — for pool users who haven't approved match card */}
              {screen === "home" && recommendations.in_matching_pool && recommendations.match_card_consent !== "approved" && (
                <div style={{ padding: "0 24px 12px", maxWidth: 500, margin: "0 auto" }}>
                  <div style={{ background: "#f0eef8", borderRadius: 14, padding: "18px 20px", border: "1px solid #e0ddf5" }}>
                    <p style={{ fontSize: 14, color: "#3a3660", lineHeight: 1.8, margin: "0 0 12px", fontWeight: 500 }}>
                      {isWW ? "ברוכה הבאה" : "ברוכים הבאים"} למאגר של One
                    </p>
                    <p style={{ fontSize: 14, color: "#3a3660", lineHeight: 1.8, margin: "0 0 12px" }}>
                      אנחנו עדיין בשלב MVP ובונים את הקהילה שלנו צעד־צעד. ייתכן שייקח קצת זמן עד שנמצא התאמה מדויקת, אבל אנחנו מעדיפים לחכות להתאמה שיש לה באמת סיבה.
                    </p>
                    <p style={{ fontSize: 14, color: "#3a3660", lineHeight: 1.8, margin: "0 0 12px" }}>
                      כדי להיכנס למאגר ולקבל בהמשך התאמה אישית ומוסברת, יש לאשר את בניית <strong>כרטיס ההתאמה</strong> שלך.
                    </p>
                    <button
                      onClick={() => setScreen("match_card_consent")}
                      style={{
                        width: "100%", padding: "10px 20px", fontSize: 14, fontWeight: 600,
                        background: "#6366f1", color: "#fff", border: "none", borderRadius: 10,
                        cursor: "pointer", fontFamily: "inherit",
                      }}
                    >
                      להסבר ואישור כרטיס התאמה
                    </button>
                  </div>
                </div>
              )}

              {/* Standalone insight card — for returning viewers (already seen insights), shown after admin/survey */}
              {screen === "home" && hasSeenInsights && insightCard && !recommendations.in_matching_pool && (() => {
                const rot = insightRotation % 5;
                let emoji = ""; let title = ""; let text = ""; let hasContent = false;
                if (rot === 0 && insightCard.mbti?.type) { emoji = "/icons/thinkingType.png"; title = `טיפוס MBTI: ${insightCard.mbti.type}`; text = insightCard.mbti.description || ""; hasContent = true; }
                else if (insightCard.allValues?.length > 0) { const top = insightCard.allValues.filter((v: any) => v.score > 60).slice(0, 2); if (top.length) { emoji = "/icons/Insightes.png"; title = "הערכים המובילים שלך"; text = top.map((v: any) => `${v.he} — ${v.description}`).join(". "); hasContent = true; } }
                if (!hasContent && insightCard.allBigFive?.length > 0) { const top = insightCard.allBigFive.filter((v: any) => v.score > 60).slice(0, 2); if (top.length) { emoji = "/icons/aboutMe.png"; title = "תכונות אישיות בולטות"; text = top.map((v: any) => `${v.he} — ${v.description}`).join(". "); hasContent = true; } }
                if (!hasContent) return null;
                return (
                  <div style={{ padding: "0 24px 12px", maxWidth: 500, margin: "0 auto" }}>
                    <div style={styles.dashboardCard}>
                      <p style={styles.dashboardTitle}>מה למדנו עליך</p>
                      <div style={styles.insightCardContent}>
                        <IconImg src={emoji} size={28} />
                        <div style={{ flex: 1 }}>
                          <p style={styles.insightCardTitle}>{title}</p>
                          <p style={styles.insightCardText}>{text}</p>
                        </div>
                      </div>
                      <button style={styles.insightCardBtn} onClick={() => { setScreen("insights"); }}>
                        לקריאת הניתוח המלא →
                      </button>
                      {!analysisCompleted && (
                        <p style={{ fontSize: 11, color: "#aaa", margin: "6px 0 0", textAlign: "center" }}>
                          הניתוח עוד לא הושלם וכרגע התובנות מתבססות על ניתוח חלקי, נעדכן כשיושלם הניתוח המלא
                        </p>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* Status recommendation — one at a time, prioritized */}
              {screen === "home" && (() => {
              const { has_cognitive, has_taste_info, summary_fields, chat_count } = recommendations;
              const isCouple = (user as any).test_user_type === "Couple Tester";
              const isFemale = (recommendations.gender || user.gender) === "woman";
              const gn = (m: string, f: string) => isFemale ? f : m;
              const chatClosed = closedChannels["new_chat"] || false;
              // Couples get recommendations earlier; chat closed = definitely advanced
              const conversationAdvanced = chatClosed || (isCouple ? chat_count >= 5 : summary_fields >= 4);
              const cogDoneForCouple = isCouple ? recommendations.cognitive_count >= 3 : has_cognitive;
              const tasteDoneForCouple = isCouple ? recommendations.cognitive_count >= 3 && has_taste_info : has_taste_info;
              const chatNotEnough = summary_fields < 8 && chat_count > 0 && !chatClosed;

              // Don't show recommendations before data is loaded
              if (chat_count < 0) return null;

              // In pool but chats not all complete — show active status + completion prompt
              const allDone = chatClosed && cogDoneForCouple && tasteDoneForCouple;
              const poolIncomplete = recommendations.in_matching_pool && !allDone && !activeMatchCard && !recommendations.pending_rating;
              let poolIncompleteBlock: React.ReactNode = null;
              if (poolIncomplete) {
                const missing: string[] = [];
                if (!chatClosed) missing.push("שיחת היכרות");
                if (!cogDoneForCouple) missing.push("סגנון חשיבה");
                if (!tasteDoneForCouple) missing.push("בדיקת טעם");
                const hasDetails = recommendations.has_profile_details;
                poolIncompleteBlock = (
                  <div style={{ textAlign: "center", padding: "4px 0", marginBottom: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 10 }}>
                      <span className="pulse-dot" style={{
                        width: 10, height: 10, borderRadius: "50%", background: "#22c55e",
                        display: "inline-block", boxShadow: "0 0 6px #22c55e",
                      }} />
                      <span style={{ fontSize: 17, fontWeight: 700, color: "#111827" }}>
                        {gn("החיפוש שלך פעיל", "החיפוש שלך פעיל")}
                      </span>
                    </div>
                    <p style={{ fontSize: 13, color: "#9ca3af", margin: "0 0 12px", lineHeight: 1.6 }}>
                      ניצור {gn("איתך", "איתך")} קשר כשיהיה כיוון להתאמה או משהו שנרצה לברר {gn("איתך", "איתך")} כדי לדייק את החיפוש
                    </p>
                    <p style={{ fontSize: 13, color: "#d97706", margin: 0, lineHeight: 1.7 }}>
                      💡 כדי שנוכל לדייק את הניתוח ולתת {gn("לך", "לך")} התאמות טובות יותר, רצוי להשלים {missing.length === 1 ? `את ${missing[0] === "שיחת היכרות" ? "שיחת ההיכרות" : "ה" + missing[0]}` : `את: ${missing.join(", ")}`}{!hasDetails ? ` ולהשלים את הפרטים במסך "הפרטים שלי"` : ""}.
                    </p>
                  </div>
                );
              }

              // Priority 0: General chat never started — suggest starting it
              if (!poolIncomplete && chat_count === 0 && !chatClosed) {
                return (
                  <div style={styles.recommendationBlock}>
                    <p style={styles.recommendationText}>
                      <span style={styles.recommendationBadge}>{isWW ? "📊 איפה אנחנו עומדות?" : "📊 איפה אנחנו עומדים?"}</span> עדיין לא התחלנו את שיחת ההיכרות. {gn("לחץ", "לחצי")} על <span style={{ cursor: "pointer", textDecoration: "underline" }} onClick={() => { setChannel("new_chat"); setScreen("chat"); }}>{isWW ? "בואי נתחיל" : "בוא נתחיל"}</span> כדי שנוכל {gn("להכיר אותך", "להכיר אותך")} ולהריץ חיפוש מדויק במאגר.
                    </p>
                  </div>
                );
              }
              // Priority 1: General chat not complete — return to chat
              if (!poolIncomplete && chatNotEnough) {
                return (
                  <div style={styles.recommendationBlock}>
                    <p style={styles.recommendationText}>
                      <span style={styles.recommendationBadge}>{isWW ? "📊 איפה אנחנו עומדות?" : "📊 איפה אנחנו עומדים?"}</span> עדיין אין לנו מספיק נתונים כדי להריץ חיפוש מדויק במאגר. {gn("לחץ", "לחצי")} על <span style={{ cursor: "pointer", textDecoration: "underline" }} onClick={() => { setChannel("new_chat"); setScreen("chat"); }}>{isWW ? "בואי נמשיך" : "בוא נמשיך"}</span> כדי להתקדם.
                    </p>
                  </div>
                );
              }
              // Priority 2: Suggest cognitive after enough general conversation
              if (!poolIncomplete && !cogDoneForCouple && conversationAdvanced) {
                return (
                  <div style={styles.recommendationBlock}>
                    <p style={styles.recommendationText}>
                      <span style={styles.recommendationBadge}>{isWW ? "📊 איפה אנחנו עומדות?" : "📊 איפה אנחנו עומדים?"}</span> שיחת ההיכרות הושלמה. {gn("היכנס", "היכנסי")} ל<span style={{ cursor: "pointer", textDecoration: "underline" }} onClick={() => { if (channelMessages["new_chat_cognitive"]?.length > 0) { setChannel("new_chat_cognitive"); setScreen("chat"); } else { sendMessage(isWW ? "בואי נבין את סגנון החשיבה שלי" : "בוא נבין את סגנון החשיבה שלי", "new_chat_cognitive"); } }}>{isWW ? "בואי נבין את סגנון החשיבה שלי" : "בוא נבין את סגנון החשיבה שלי"}</span> כדי שנוכל {gn("להכיר אותך", "להכיר אותך")} יותר לעומק ולדייק את ההתאמה.
                    </p>
                  </div>
                );
              }
              // Priority 3: Suggest taste after cognitive is done
              if (!poolIncomplete && cogDoneForCouple && !tasteDoneForCouple) {
                return (
                  <div style={styles.recommendationBlock}>
                    <p style={styles.recommendationText}>
                      <span style={styles.recommendationBadge}>{isWW ? "📊 איפה אנחנו עומדות?" : "📊 איפה אנחנו עומדים?"}</span> {gn("לחץ", "לחצי")} על <span style={{ cursor: "pointer", textDecoration: "underline" }} onClick={() => { if (channelMessages["new_chat_taste"]?.length > 0) { setChannel("new_chat_taste"); setScreen("chat"); } else { sendMessage("נתח את הטעם שלי לעומק", "new_chat_taste"); } }}>"נתח את הטעם שלי לעומק"</span> כדי שנוכל להבין את העדפות הטעם {gn("שלך", "שלך")}.
                    </p>
                  </div>
                );
              }
              // All done — status card or prompt for photos/profile
              if (chatClosed && cogDoneForCouple && tasteDoneForCouple) {
                const hasPhotos = recommendations.photo_count > 0;
                const hasDetails = recommendations.has_profile_details;
                const inPool = recommendations.in_matching_pool;
                const insightFirst = !hasSeenInsights && !!insightCard;
                return (
                  <div style={{ ...styles.recommendationBlock, display: "flex", flexDirection: insightFirst ? "column-reverse" : "column" }}>
                    <div>
                    {isCouple ? (
                      <p style={styles.recommendationText}>
                        סיימת את כל השלבים, תודה רבה, עזרת לי מאוד לשפר את עצמי! נחזור אליך בקרוב עם תובנות על הזוגיות שלך :)
                      </p>
                    ) : hasDetails && inPool && (activeMatchCard || recommendations.pending_rating) ? (
                      /* ── In active match or pending rating — no search card ── */
                      null
                    ) : hasDetails && inPool ? (
                      /* ── Active search status card ── */
                      <div style={{ textAlign: "center", padding: "4px 0" }}>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 10 }}>
                          <span className="pulse-dot" style={{
                            width: 10, height: 10, borderRadius: "50%", background: "#22c55e",
                            display: "inline-block", boxShadow: "0 0 6px #22c55e",
                          }} />
                          <span style={{ fontSize: 17, fontWeight: 700, color: "#111827" }}>
                            {gn("החיפוש שלך פעיל", "החיפוש שלך פעיל")}
                          </span>
                        </div>
                        {/* Pool count — hidden until critical mass (see memory: project_pool_count_display.md) */}
                        {recommendations.match_card_consent === "approved" ? (
                          <p style={{ fontSize: 13, color: "#22c55e", margin: "0 0 8px" }}>
                            כרטיס התאמה: מאושר ✓
                          </p>
                        ) : (
                          <p style={{ fontSize: 13, color: "#d97706", margin: "0 0 8px" }}>
                            <span style={{ cursor: "pointer", textDecoration: "underline", fontWeight: 600 }} onClick={() => setScreen("match_card_consent")}>
                              {gn("אשר", "אשרי")} כרטיס התאמה כדי שנוכל לשלוח {gn("לך", "לך")} התאמות
                            </span>
                          </p>
                        )}
                        <p style={{ fontSize: 13, color: "#9ca3af", margin: "0", lineHeight: 1.6 }}>
                          ניצור {gn("איתך", "איתך")} קשר כשיהיה כיוון להתאמה או משהו שנרצה לברר {gn("איתך", "איתך")} כדי לדייק את החיפוש
                        </p>
                      </div>
                    ) : hasDetails && !inPool ? (
                      /* ── Pending review — not in pool yet ── */
                      <div style={{ textAlign: "center", padding: "4px 0" }}>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 10 }}>
                          <span style={{ fontSize: 20 }}>⏳</span>
                          <span style={{ fontSize: 17, fontWeight: 700, color: "#111827" }}>
                            {gn("הפרופיל שלך בבדיקה", "הפרופיל שלך בבדיקה")}
                          </span>
                        </div>
                        <p style={{ fontSize: 14, color: "#6b7280", margin: "0", lineHeight: 1.7 }}>
                          {gn("סיימת", "סיימת")} את כל השלבים בהצלחה! אנחנו בודקים את הנתונים {gn("ומוסיפים אותך", "ומוסיפים אותך")} למאגר ההתאמות בהקדם.
                        </p>
                      </div>
                    ) : !hasPhotos ? (
                      <p style={{ ...styles.recommendationText, marginTop: 8, lineHeight: 1.7 }}>
                        רק עוד צעד אחד אחרון!
                        <br />
                        כדי שהמערכת תוכל לצרף אותך למאגר ולהתחיל בחיפוש ההתאמה, נשאר רק להעלות תמונה במסך <span style={{ cursor: "pointer", textDecoration: "underline" }} onClick={() => setScreen("profile_edit")}>"הפרטים שלי"</span>.
                      </p>
                    ) : (
                      <p style={{ ...styles.recommendationText, marginTop: 8, lineHeight: 1.7 }}>
                        רק עוד צעד אחד אחרון!
                        <br />
                        כדי שהמערכת תוכל לצרף אותך למאגר ולהתחיל בחיפוש ההתאמה, נשארו רק השלמת הנתונים במסך <span style={{ cursor: "pointer", textDecoration: "underline" }} onClick={() => setScreen("profile_edit")}>"הפרטים שלי"</span>.
                      </p>
                    )}
                    </div>

                    {/* ── Dashboard: Insight Drip Feed — only for pool users (non-pool get standalone card above) ── */}
                    {insightCard && inPool && (() => {
                      const rot = insightRotation % 5;
                      let emoji = "";
                      let title = "";
                      let text = "";
                      let hasContent = false;
                      let targetView: "mbti" | "values" | "bigfive" | "enneagram" | "attachment" = "mbti";

                      if (rot === 0 && insightCard.mbti?.type) {
                        emoji = "/icons/thinkingType.png";
                        title = `טיפוס MBTI: ${insightCard.mbti.type}`;
                        text = insightCard.mbti.description || "";
                        hasContent = true;
                        targetView = "mbti";
                      } else if ((rot === 1 || (rot === 0 && !insightCard.mbti?.type)) && insightCard.allValues?.length > 0) {
                        const top = insightCard.allValues.filter((v: any) => v.score > 60).slice(0, 2);
                        if (top.length > 0) {
                          emoji = "/icons/Insightes.png";
                          title = "הערכים המובילים שלך";
                          text = top.map((v: any) => `${v.he} — ${v.description}`).join(". ");
                          hasContent = true;
                          targetView = "values";
                        }
                      }
                      if (!hasContent && rot === 2 && insightCard.allBigFive?.length > 0) {
                        const top = insightCard.allBigFive.filter((v: any) => v.score > 60).slice(0, 2);
                        if (top.length > 0) {
                          emoji = "/icons/aboutMe.png";
                          title = "תכונות אישיות בולטות";
                          text = top.map((v: any) => `${v.he} — ${v.description}`).join(". ");
                          hasContent = true;
                          targetView = "bigfive";
                        }
                      }
                      if (!hasContent && rot === 3 && insightCard.enneagram?.primaryType) {
                        emoji = "/icons/HowItWorks.png";
                        title = `אניאגרם: טיפוס ${insightCard.enneagram.typeLabel}`;
                        text = insightCard.enneagram.description || "";
                        hasContent = true;
                        targetView = "enneagram";
                      }
                      if (!hasContent && rot === 4 && insightCard.attachment?.dominant) {
                        emoji = "/icons/accurateMatch.png";
                        title = `סגנון התקשרות: ${insightCard.attachment.dominantHe}`;
                        text = insightCard.attachment.description || "";
                        hasContent = true;
                        targetView = "attachment";
                      }
                      // Fallback: try Big Five if nothing matched yet
                      if (!hasContent && insightCard.allBigFive?.length > 0) {
                        const top = insightCard.allBigFive.filter((v: any) => v.score > 60).slice(0, 2);
                        if (top.length > 0) {
                          emoji = "/icons/aboutMe.png";
                          title = "תכונות אישיות בולטות";
                          text = top.map((v: any) => `${v.he} — ${v.description}`).join(". ");
                          hasContent = true;
                          targetView = "bigfive";
                        }
                      }

                      if (!hasContent) return null;

                      return (
                        <div style={styles.dashboardCard}>
                          <p style={styles.dashboardTitle}>מה למדנו עליך</p>
                          <div style={styles.insightCardContent}>
                            <IconImg src={emoji} size={28} />
                            <div style={{ flex: 1 }}>
                              <p style={styles.insightCardTitle}>{title}</p>
                              <p style={styles.insightCardText}>{text}</p>
                            </div>
                          </div>
                          <button
                            style={styles.insightCardBtn}
                            onClick={() => { setScreen("insights"); if (!hasSeenInsights) { setHasSeenInsights(true); } }}
                          >
                            לקריאת הניתוח המלא →
                          </button>
                          {!analysisCompleted && (
                            <p style={{ fontSize: 11, color: "#aaa", margin: "6px 0 0", textAlign: "center" }}>
                              הניתוח עוד לא הושלם וכרגע התובנות מתבססות על ניתוח חלקי, נעדכן כשיושלם הניתוח המלא
                            </p>
                          )}
                        </div>
                      );
                    })()}

                  </div>
                );
              }
              // Pool user with incomplete chats — show status + insight card
              if (poolIncompleteBlock) {
                const insightFirst2 = !hasSeenInsights && !!insightCard;
                return (
                  <div style={{ ...styles.recommendationBlock, display: "flex", flexDirection: insightFirst2 ? "column-reverse" : "column" }}>
                    <div>{poolIncompleteBlock}</div>

                    {/* ── Dashboard: Insight Drip Feed — also for pool-incomplete users ── */}
                    {insightCard && (() => {
                      const rot = insightRotation % 5;
                      let emoji = "";
                      let title = "";
                      let text = "";
                      let hasContent = false;
                      let targetView: "mbti" | "values" | "bigfive" | "enneagram" | "attachment" = "mbti";

                      if (rot === 0 && insightCard.mbti?.type) {
                        emoji = "/icons/thinkingType.png";
                        title = `טיפוס MBTI: ${insightCard.mbti.type}`;
                        text = insightCard.mbti.description || "";
                        hasContent = true;
                        targetView = "mbti";
                      } else if ((rot === 1 || (rot === 0 && !insightCard.mbti?.type)) && insightCard.allValues?.length > 0) {
                        const top = insightCard.allValues.filter((v: any) => v.score > 60).slice(0, 2);
                        if (top.length > 0) {
                          emoji = "/icons/Insightes.png";
                          title = "הערכים המובילים שלך";
                          text = top.map((v: any) => `${v.he} — ${v.description}`).join(". ");
                          hasContent = true;
                          targetView = "values";
                        }
                      }
                      if (!hasContent && rot === 2 && insightCard.allBigFive?.length > 0) {
                        const top = insightCard.allBigFive.filter((v: any) => v.score > 60).slice(0, 2);
                        if (top.length > 0) {
                          emoji = "/icons/aboutMe.png";
                          title = "תכונות אישיות בולטות";
                          text = top.map((v: any) => `${v.he} — ${v.description}`).join(". ");
                          hasContent = true;
                          targetView = "bigfive";
                        }
                      }
                      if (!hasContent && rot === 3 && (insightCard as any).enneagram?.primaryType) {
                        emoji = "/icons/HowItWorks.png";
                        title = `אניאגרם: טיפוס ${(insightCard as any).enneagram.typeLabel}`;
                        text = (insightCard as any).enneagram.description || "";
                        hasContent = true;
                        targetView = "enneagram";
                      }
                      if (!hasContent && rot === 4 && (insightCard as any).attachment?.dominant) {
                        emoji = "/icons/accurateMatch.png";
                        title = `סגנון התקשרות: ${(insightCard as any).attachment.dominantHe}`;
                        text = (insightCard as any).attachment.description || "";
                        hasContent = true;
                        targetView = "attachment";
                      }
                      if (!hasContent && insightCard.allBigFive?.length > 0) {
                        const top = insightCard.allBigFive.filter((v: any) => v.score > 60).slice(0, 2);
                        if (top.length > 0) {
                          emoji = "/icons/aboutMe.png";
                          title = "תכונות אישיות בולטות";
                          text = top.map((v: any) => `${v.he} — ${v.description}`).join(". ");
                          hasContent = true;
                          targetView = "bigfive";
                        }
                      }
                      if (!hasContent) return null;
                      return (
                        <div style={styles.dashboardCard}>
                          <p style={styles.dashboardTitle}>מה למדנו עליך</p>
                          <div style={styles.insightCardContent}>
                            <IconImg src={emoji} size={28} />
                            <div style={{ flex: 1 }}>
                              <p style={styles.insightCardTitle}>{title}</p>
                              <p style={styles.insightCardText}>{text}</p>
                            </div>
                          </div>
                          <button
                            style={styles.insightCardBtn}
                            onClick={() => { setScreen("insights"); if (!hasSeenInsights) { setHasSeenInsights(true); } }}
                          >
                            לקריאת הניתוח המלא →
                          </button>
                        </div>
                      );
                    })()}
                  </div>
                );
              }
              return null;
            })()}

              {/* (standalone insight card for mid-process users is rendered above the priority block) */}

              {/* Survey2 banner for non-pool users — shown at the bottom */}
              {screen === "home" && recommendations.show_survey2_banner && !recommendations.in_matching_pool && (
                <div style={{ padding: "0 24px 12px", maxWidth: 500, margin: "0 auto" }}>
                  <div style={{ background: "#f8f5ff", borderRadius: 14, padding: "16px 20px", border: "1px solid #e0ddf5", position: "relative" }}>
                    <button
                      onClick={() => {
                        apiFetch("/survey2/dismiss-banner", { method: "POST" })
                          .then(() => setRecommendations(prev => ({ ...prev, show_survey2_banner: false })));
                      }}
                      style={{ position: "absolute", top: 8, left: 8, background: "none", border: "none", fontSize: 18, color: "#bbb", cursor: "pointer", padding: 4, lineHeight: 1 }}
                    >
                      ✕
                    </button>
                    <p style={{ fontSize: 14, color: "#3a3660", lineHeight: 1.7, margin: "0 0 6px", fontWeight: 600 }}>
                      🩶 סקר משתמשות — עזרו לנו להתאים את One לקהילה
                    </p>
                    <p style={{ fontSize: 13, color: "#555", lineHeight: 1.7, margin: "0 0 12px" }}>
                      נשמח לשמוע מכן כדי שנוכל לשפר ולהתאים את עצמנו לצרכי הקהילה.
                    </p>
                    <button
                      onClick={() => { window.history.replaceState({}, "", "/survey2"); onNavigate?.("survey2"); }}
                      style={{
                        width: "100%", padding: "10px 20px", fontSize: 14, fontWeight: 600,
                        background: "#7b5fa3", color: "#fff", border: "none", borderRadius: 10,
                        cursor: "pointer", fontFamily: "inherit",
                      }}
                    >
                      כניסה לסקר
                    </button>
                  </div>
                </div>
              )}

              {/* Survey2 partial — small link to resume survey2 (below insights) */}
              {screen === "home" && !recommendations.show_survey2_banner && recommendations.survey2_partial && (
                <div style={{ padding: "0 24px 8px", maxWidth: 500, margin: "0 auto", textAlign: "center" }}>
                  <button
                    onClick={() => { window.history.replaceState({}, "", "/survey2"); onNavigate?.("survey2"); }}
                    style={{ background: "none", border: "1px solid #e0ddf5", color: "#7b5fa3", borderRadius: 8, padding: "8px 20px", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}
                  >
                    המשיכו למלא את הסקר →
                  </button>
                </div>
              )}

              {/* Survey3 partial — small link to resume survey3 */}
              {screen === "home" && !recommendations.show_survey3_banner && recommendations.survey3_partial && (
                <div style={{ padding: "0 24px 8px", maxWidth: 500, margin: "0 auto", textAlign: "center" }}>
                  <button
                    onClick={() => { window.history.replaceState({}, "", "/survey3"); onNavigate?.("survey3"); }}
                    style={{ background: "none", border: "1px solid #e0ddf5", color: "#7b5fa3", borderRadius: 8, padding: "8px 20px", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}
                  >
                    המשיכו למלא את הסקר →
                  </button>
                </div>
              )}

              {screen === "chat" && <div ref={messagesEndRef} />}
            </div>

            {/* Suggestions — only on home screen, after recommendations loaded */}
            {screen === "home" && recommendations.chat_count >= 0 && (() => {
              const chatDone = closedChannels["new_chat"] || false;
              const hasMessages = (channelMessages["new_chat"]?.length ?? 0) > 0;
              const allChatsComplete = chatDone && recommendations.has_cognitive && recommendations.has_taste_info;
              const hasAnalysis = recommendations.analysis_run_count > 0;

              return (
              <>
              <div className="nc-suggestions" style={{ ...styles.suggestions, ...(allChatsComplete ? { gap: 6 } : {}) }}>
                {/* Main chat button — hidden when closed (available via chat menu) */}
                {!chatDone && (
                <button style={{
                  ...(allChatsComplete ? styles.qaBubble : styles.suggestionBtn),
                  ...{ background: "#8b7ba8", color: "#fff", border: "1px solid #8b7ba8" },
                }} onClick={() => {
                  setChannel("new_chat");
                  if (!hasMessages) {
                    const g = user.gender === "woman";
                    const isCouple = (user as any).test_user_type === "Couple Tester";
                    const greeting = isCouple
                      ? `היי ${user.first_name}, תודה רבה על ההשתתפות בתהליך האימון שלי.\nככל שאני ${isWW ? "נבדקת" : "נבדק"} על זוגות ${isWW ? "רבות" : "רבים"} יותר - אני ${isWW ? "לומדת" : "לומד"} לדייק את ההתאמות ${isWW ? "למשתמשות שמחפשות" : "למשתמשים שמחפשים"} זוגיות אמיתית, והשתתפות ${g ? "שלך" : "שלך"} מסייעת לי מאוד.\nאשאל אותך שאלות כמו שהייתי ${isWW ? "שואלת רווקות אמיתיות שנכנסות" : "שואל רווקים-רווקות אמיתיים שנכנסים"} למערכת, ${g ? "אשמח אם תעני" : "אשמח אם תענה"} בכנות ובטבעיות כפי ש${g ? "היית עונה אם היית" : "היית עונה אם היית"} באמת ${g ? "מחפשת" : "מחפש"} שידוך.\nבסוף התהליך ${g ? "תוכלי" : "תוכל"} גם לקבל ממני קצת תובנות על ${g ? "עצמך" : "עצמך"} ועל הזוגיות ${g ? "שלך" : "שלך"} :)\nחשוב לי ש${g ? "תדעי" : "תדע"} שכל מה ש${g ? "את כותבת" : "אתה כותב"} לי כאן הוא לעיניי בלבד — שום דבר לא מופיע בפרופיל ${g ? "שלך" : "שלך"} ולא חשוף לאף משתמש אחר.\n${g ? "מוכנה להתחיל?" : "מוכן להתחיל?"}`
                      : `היי ${user.first_name}, אני ${isWW ? "מומחית" : "מומחה"} ההתאמה שלך. אני כאן כדי למצוא ${g ? "לך" : "לך"} התאמה מדויקת על ידי היכרות מעמיקה.\nחשוב לי ש${g ? "תדעי" : "תדע"} שכל מה ש${g ? "את כותבת" : "אתה כותב"} לי כאן הוא לעיניי בלבד — שום דבר לא מופיע בפרופיל ${g ? "שלך" : "שלך"} ולא חשוף לאף ${isWW ? "משתמשת אחרת" : "משתמש אחר"}.\nככל ש${g ? "תשתפי" : "תשתף"} אותי יותר, נוכל לדייק את ההתאמה ${g ? "שלך" : "שלך"} יותר. ${g ? "מוכנה להתחיל?" : "מוכן להתחיל?"}`;
                    setMessagesForChannel("new_chat", () => [{ role: "assistant", content: greeting }]);
                  }
                  setScreen("chat");
                }}>
                  <span style={{ display: "inline-flex", alignItems: "center", verticalAlign: "middle" }}><IconImg src={hasMessages ? "/icons/backToConversation.png" : "/icons/StartConversationPurple.png"} size={16} /></span> {hasMessages ? (isWW ? "בואי נמשיך" : "בוא נמשיך") : (isWW ? "בואי נתחיל" : "בוא נתחיל")}
                </button>
                )}

                {/* Step bubbles — cognitive & taste (or pool-specific replacements) */}
                {recommendations.in_matching_pool && allChatsComplete ? (<>
                  {/* Pool user: replace completed step bubbles with useful options */}
                  <button style={{ ...styles.qaBubble, opacity: sending ? 0.5 : 1 }} disabled={sending} onClick={() => {
                    if (channelMessages["qa_status"]?.length > 0) { setChannel("qa_status"); setScreen("chat"); }
                    else { sendMessage("מה הסטטוס שלי?", "qa_status"); }
                  }}>
                    <span style={{ display: "inline-flex", alignItems: "center", verticalAlign: "middle" }}><IconImg src="/icons/Question.png" size={16} /></span> מה הסטטוס שלי?
                  </button>
                  <button style={styles.qaBubble} onClick={() => {
                    const fem = user.gender === "woman";
                    const msg = fem ? "אני רוצה להוסיף או לחדד משהו לגבי עצמי או מה שאני מחפשת" : "אני רוצה להוסיף או לחדד משהו לגבי עצמי או מה שאני מחפש";
                    if (channelMessages["qa_refine"]?.length > 0) { setChannel("qa_refine"); setScreen("chat"); }
                    else { sendMessage(msg, "qa_refine"); }
                  }}>
                    <span style={{ display: "inline-flex", alignItems: "center", verticalAlign: "middle" }}><IconImg src="/icons/Conversation.png" size={16} /></span> רוצה להוסיף או לחדד משהו
                  </button>
                </>) : (
                  STEP_OPTIONS.map((s, i) => {
                    const isChannelDone = closedChannels[s.channel] || (s.channel === "new_chat_cognitive" && recommendations.has_cognitive) || (s.channel === "new_chat_taste" && recommendations.has_taste_info);
                    if (isChannelDone) return null; // Hidden when closed — available via chat menu
                    const wwText = s.channel === "new_chat_cognitive" ? "בואי נבין את סגנון החשיבה שלי"
                      : s.channel === "new_chat_taste" ? "נתחי את הטעם שלי לעומק" : s.text;
                    const displayText = isWW ? wwText : s.text;
                    return (
                    <button key={`step-${i}`} style={allChatsComplete ? styles.qaBubble : styles.suggestionBtn} onClick={() => {
                      if (channelMessages[s.channel]?.length > 0) {
                        setChannel(s.channel);
                        setScreen("chat");
                      } else {
                        sendMessage(displayText, s.channel);
                      }
                    }}>
                      <span style={{ display: "inline-flex", alignItems: "center", verticalAlign: "middle", opacity: 0.8 }}><IconImg src={s.icon} size={16} /></span> {displayText}
                    </button>
                    );
                  })
                )}

                {/* Q&A bubbles — smaller, separated below */}
                {(() => {
                  const inPool = recommendations.in_matching_pool && allChatsComplete;
                  const qaItems = inPool
                    ? [
                        { icon: "/icons/accurateMatch.png", text: isWW ? "מה בדיוק את מחפשת לי?" : "מה בדיוק אתה מחפש לי?", channel: "qa_search" },
                        { icon: "/icons/Question.png", text: "יש לי שאלה לגבי התהליך", channel: "qa_general" },
                        ...(hasAnalysis ? [{ icon: "/icons/aboutMe.png", text: "מה למדת עליי עד עכשיו?", channel: "qa_about_me" }] : []),
                      ]
                    : QA_OPTIONS.filter(q => !q.requiresAnalysis || hasAnalysis);
                  return qaItems.length > 0 && (
                    <div style={{ width: "100%", display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center", marginTop: 4, paddingTop: 8, borderTop: "1px solid #f0f0f4" }}>
                      {qaItems.map((q, i) => (
                        <button key={`qa-${i}`} style={styles.qaBubble} onClick={() => {
                          if (channelMessages[q.channel]?.length > 0) {
                            setChannel(q.channel);
                            setScreen("chat");
                          } else {
                            sendMessage(q.text, q.channel);
                          }
                        }}>
                          <span style={{ display: "inline-flex", alignItems: "center", verticalAlign: "middle" }}><IconImg src={q.icon} size={14} /></span> {q.text}
                        </button>
                      ))}
                    </div>
                  );
                })()}
              </div>
              </>
              );
            })()}
          </>
        )}

        {/* Input Area — chat screen only (not home) */}
        {screen === "chat" && (
        <div className="nc-input-area" style={styles.inputArea}>
          <div style={styles.inputRow}>
            <textarea
              ref={inputRef}
              style={{ ...styles.textarea, maxHeight: 120, overflowY: input.split("\n").length > 4 ? "auto" : "hidden" }}
              value={input}
              onChange={e => {
                setInput(e.target.value);
                // Auto-grow textarea
                const el = e.target;
                el.style.height = "auto";
                el.style.height = Math.min(el.scrollHeight, 120) + "px";
              }}
              onKeyDown={handleKeyDown}
              placeholder="כתוב הודעה..."
              rows={1}
              disabled={sending}
            />
            <button
              type="button"
              style={{ ...styles.sendBtn, opacity: input.trim() && !sending ? 1 : 0.4 }}
              onClick={() => sendMessage()}
              disabled={!input.trim() || sending}
            >
              ←
            </button>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4 }}>
            <div style={styles.disclaimer}>השיחה מנוהלת על ידי AI שעלול לטעות לפעמים</div>
            <button style={{ background: "none", border: "none", fontSize: 11, color: "#aaa", cursor: "pointer", padding: "2px 0", whiteSpace: "nowrap" }} onClick={() => setScreen("home")}>
              ← חזרה למסך הראשי
            </button>
          </div>
        </div>
        )}
        {/* Feedback footer — home screen only, replaces input area */}
        {screen === "home" && (() => {
          return (
            <div style={{ padding: "4px 20px 10px", textAlign: "center", direction: "rtl" }}>
              <p style={{ fontSize: 11, color: "#bbb", lineHeight: 1.5, margin: "0 0 4px" }}>
                המערכת נמצאת בגרסת הרצה ראשונית (MVP). הצ׳אט עדיין נמצא בשיפור, ולכן ייתכנו ניסוחים פחות מדויקים או טעויות נקודתיות.
              </p>
              <p style={{ fontSize: 11, color: "#bbb", margin: "0 0 6px" }}>{isWW ? "מוזמנות" : "מוזמנים"} לשתף אותנו בתקלות, שאלות או כל דבר אחר:</p>
              <div style={{ display: "flex", justifyContent: "center", gap: 24, marginBottom: !isNativeApp() && /android/i.test(navigator.userAgent) ? 8 : 0 }}>
                <div style={{ cursor: "pointer", opacity: 0.55, transition: "opacity 0.15s" }} onClick={() => setScreen("bug_report")} title="משוב">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8b7ba8" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                    <path d="M8 10h.01M12 10h.01M16 10h.01"/>
                  </svg>
                </div>
                <a href="https://wa.me/972549037400" target="_blank" rel="noopener noreferrer" title="ווטסאפ" style={{ opacity: 0.55, transition: "opacity 0.15s" }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="#25D366"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                </a>
                <a href="mailto:one-support@googlegroups.com" title="מייל" style={{ opacity: 0.55, transition: "opacity 0.15s" }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8b7ba8" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="4" width="20" height="16" rx="2"/>
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                  </svg>
                </a>
              </div>
              {!isNativeApp() && /android/i.test(navigator.userAgent) && (
                <a
                  href="https://play.google.com/store/apps/details?id=io.joinone.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, color: "#8b7ba8", textDecoration: "none", opacity: 0.7 }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M3.609 1.814L13.792 12 3.61 22.186a.996.996 0 01-.61-.92V2.734a1 1 0 01.609-.92zm10.89 10.893l2.302 2.302-10.937 6.333 8.635-8.635zm3.199-1.252l2.545 1.47a1 1 0 010 1.732l-2.545 1.47-2.532-2.535 2.532-2.137zM5.864 3.455L16.8 9.788l-2.302 2.302-8.634-8.635z" fill="#8b7ba8"/></svg>
                  זמינה גם כאפליקציה
                </a>
              )}
              {!isNativeApp() && /iphone|ipad|ipod/i.test(navigator.userAgent) && (
                <a
                  href="https://apps.apple.com/il/app/one-%D7%94%D7%99%D7%9B%D7%A8%D7%95%D7%99%D7%95%D7%AA-%D7%9C%D7%A0%D7%A9%D7%99%D7%9D/id6831169126"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, color: "#8b7ba8", textDecoration: "none", opacity: 0.7 }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="#8b7ba8"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/></svg>
                  זמינה גם ב-App Store
                </a>
              )}
            </div>
          );
        })()}
      </div>
    </div>
  );
}

// ── Settings View component ────────────────────────────────────

function SettingsView({ user, onLogout, onShowMatchCardInfo, isWW, hasNativeApp }: { user: User; onLogout?: () => void; onShowMatchCardInfo?: () => void; isWW?: boolean; hasNativeApp?: boolean }) {
  const [photoAI, setPhotoAI] = useState(false);
  const [matchCardConsent, setMatchCardConsent] = useState<string | null>(null);
  const [matchCardRestrictions, setMatchCardRestrictions] = useState<string>("");
  const [emailUpdates, setEmailUpdates] = useState(true);
  const [whatsappUpdates, setWhatsappUpdates] = useState(false);
  const [emailMarketing, setEmailMarketing] = useState(false);
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteStep, setDeleteStep] = useState<"choose" | "reset_confirm" | "reset_final" | "delete_confirm" | "delete_final" | "goodbye">("choose");
  const [deleteReason, setDeleteReason] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [selfFrozen, setSelfFrozen] = useState(false);
  const [freezeMsg, setFreezeMsg] = useState<string | null>(null);
  const [pushNotifications, setPushNotifications] = useState(false);

  useEffect(() => {
    apiFetch(`/users/${user.id}`).then(r => r.json()).then(data => {
      setPhotoAI(!!data.photo_ai_consent);
      setMatchCardConsent(data.match_card_consent || null);
      setMatchCardRestrictions(data.match_card_restrictions || "");
      setEmailUpdates(data.email_updates !== false);
      setWhatsappUpdates(!!data.whatsapp_updates);
      setEmailMarketing(!!data.email_marketing);
      setPhone(data.whatsapp_phone || "");
      setSelfFrozen(!!data.self_frozen);
      setPushNotifications(!!data.push_notifications);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [user.id]);

  async function saveSetting(fields: Record<string, any>) {
    setSaving(true);
    setSaved(false);
    try {
      await apiFetch(`/users/${user.id}`, {
        method: "PATCH",
        body: JSON.stringify(fields),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch { /* ignore */ }
    finally { setSaving(false); }
  }

  async function handleResetData() {
    setResetting(true);
    try {
      const res = await apiFetch(`/users/${user.id}/reset-data`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: deleteReason.trim() || undefined }),
      });
      if (res.ok) {
        setShowDeleteModal(false);
        setDeleteReason("");
        alert(isFemale ? "הנתונים נמחקו בהצלחה. החשבון שלך נשמר." : "הנתונים נמחקו בהצלחה. החשבון שלך נשמר.");
        window.location.reload();
      } else {
        alert("משהו השתבש, נסו שוב");
      }
    } catch {
      alert("שגיאת רשת, נסו שוב");
    } finally {
      setResetting(false);
    }
  }

  async function handleDeleteAccount() {
    setDeleting(true);
    try {
      // Submit deletion request as a bug report (actual deletion handled by admin)
      await apiFetch("/report-bug", {
        method: "POST",
        body: JSON.stringify({
          user_id: user.id,
          report_text: `[delete_request] ${deleteReason.trim() || "ללא סיבה"}`,
        }),
      });
      setDeleteStep("goodbye");
    } catch {
      alert("שגיאת רשת, נסו שוב");
    } finally {
      setDeleting(false);
    }
  }

  const isFemale = user.gender === "woman";

  const sectionStyle: React.CSSProperties = { background: "#f9fafb", borderRadius: 12, padding: "16px 20px", marginBottom: 16 };
  const titleStyle: React.CSSProperties = { fontSize: 15, fontWeight: 600, color: "#111827", margin: "0 0 12px" };
  const labelStyle: React.CSSProperties = { display: "flex", alignItems: "flex-start", gap: 10, cursor: "pointer", fontSize: 14, color: "#374151", lineHeight: 1.6 };
  const checkboxStyle: React.CSSProperties = { marginTop: 4, width: 18, height: 18, cursor: "pointer", accentColor: "#111827", flexShrink: 0 };
  const hintStyle: React.CSSProperties = { fontSize: 12, color: "#9ca3af", lineHeight: 1.5, margin: "8px 0 0", paddingRight: 28 };

  return (
    <div style={{ flex: 1, overflowY: "auto", direction: "rtl" }}>
      <div className="nc-sub-screen-narrow" style={{ maxWidth: 400, margin: "0 auto", padding: "32px 24px" }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: "#1a1a2e", marginBottom: 24 }}>הגדרות</h2>

        {/* Photo AI consent */}
        <div style={sectionStyle}>
          <h3 style={titleStyle}>פרטיות תמונות</h3>
          <label style={labelStyle}>
            <input type="checkbox" checked={photoAI} disabled={saving || loading}
              onChange={(e) => { setPhotoAI(e.target.checked); saveSetting({ photo_ai_consent: e.target.checked }); }}
              style={checkboxStyle} />
            <span>{isWW ? "אני מאשרת" : "אני מאשר/ת"} ל־One להשתמש ב־AI כדי לנתח את תמונות הפרופיל שלי, לצורך שיפור התאמות ותובנות.</span>
          </label>
          <p style={hintStyle}>ניתוח תמונות ב־AI הוא אופציונלי. ללא אישור, התמונות ישמשו להצגה בפרופיל בלבד.</p>
        </div>

        {/* Match card consent */}
        <div style={sectionStyle}>
          <h3 style={titleStyle}>כרטיס התאמה</h3>
          <label style={labelStyle}>
            <input type="checkbox" checked={matchCardConsent === "approved"} disabled={saving || loading}
              onChange={(e) => {
                const newVal = e.target.checked ? "approved" : "declined";
                setMatchCardConsent(newVal);
                saveSetting({ match_card_consent: newVal });
              }}
              style={checkboxStyle} />
            <span>{`${user.gender === "woman" ? "אני מאשרת" : "אני מאשר/ת"}`} בניית כרטיס התאמה אישי על סמך השיחות שלי עם One</span>
          </label>
          <p style={hintStyle}>
            {matchCardConsent === "approved"
              ? "כרטיס ההתאמה ייבנה כשנמצא לך התאמה, ויציג לשני הצדדים מידע כללי על מה שמחבר ביניכם."
              : matchCardConsent === "declined"
              ? "ללא אישור, יוצגו לצד השני רק שם, גיל, מיקום ותמונה — ללא הסבר על ההתאמה."
              : "לא הגדרת עדיין העדפה — כדי לקבל התאמה מוסברת, יש לאשר."
            }
            {onShowMatchCardInfo && (
              <>
                {" "}
                <span style={{ cursor: "pointer", textDecoration: "underline", color: "#6366f1", fontWeight: 500 }} onClick={onShowMatchCardInfo}>
                  מה זה כרטיס התאמה?
                </span>
              </>
            )}
          </p>
          {matchCardRestrictions !== "" && (
            <div style={{ marginTop: 10 }}>
              <label style={{ fontSize: 13, color: "#555", fontWeight: 500, display: "block", marginBottom: 6 }}>
                בקשות מיוחדות לכרטיס:
              </label>
              <textarea
                value={matchCardRestrictions}
                onChange={(e) => setMatchCardRestrictions(e.target.value)}
                onBlur={() => saveSetting({ match_card_restrictions: matchCardRestrictions || null })}
                disabled={saving || loading}
                rows={3}
                style={{ width: "100%", fontSize: 13, padding: "8px 10px", borderRadius: 8, border: "1px solid #ddd", fontFamily: "inherit", direction: "rtl", resize: "vertical", boxSizing: "border-box" }}
              />
              <p style={{ ...hintStyle, marginTop: 4 }}>ניתן לערוך — השינויים יישמרו אוטומטית.</p>
            </div>
          )}
        </div>

        {/* Pause matching */}
        <div style={{ ...sectionStyle, background: selfFrozen ? "#fef3c7" : "#f9fafb" }}>
          <h3 style={titleStyle}>השהיית חיפוש</h3>
          <label style={labelStyle}>
            <input type="checkbox" checked={selfFrozen} disabled={saving || loading}
              onChange={(e) => {
                const val = e.target.checked;
                setSelfFrozen(val);
                saveSetting({ self_frozen: val });
                if (val) {
                  setFreezeMsg("החיפוש הושהה בהצלחה.");
                } else {
                  setFreezeMsg("החיפוש חזר לפעול! נמשיך לחפש עבורך התאמה.");
                }
                setTimeout(() => setFreezeMsg(null), 5000);
              }}
              style={checkboxStyle} />
            <span>{user.gender === "woman"
              ? "אני לא מחפשת כרגע, הקפיאו את החיפוש"
              : "אני לא מחפש כרגע, הקפיאו את החיפוש"}</span>
          </label>
          <p style={hintStyle}>
            {selfFrozen
              ? isWW ? "החיפוש מושהה. לא תופיעי במאגר, לא תקבלי התאמות חדשות ולא תקבלי שום התראה מהאפליקציה. ניתן לחזור בכל עת." : "החיפוש מושהה. לא תופיעו במאגר, לא תקבלו התאמות חדשות ולא תקבלו שום התראה מהאפליקציה. ניתן לחזור בכל עת."
              : isWW ? "אם תרצי הפסקה, אפשר להשהות את החיפוש. לא תופיעי במאגר, לא תקבלי התאמות ולא תקבלי שום התראה — גם אם תקבלי הודעה ישירה מהתאמה. כשתרצי לחזור, הכל ישמר כמו שהוא." : "אם תרצו הפסקה, אפשר להשהות את החיפוש. לא תופיעו במאגר, לא תקבלו התאמות ולא תקבלו שום התראה — גם אם תקבלו הודעה ישירה מהתאמה. כשתרצו לחזור, הכל ישמר כמו שהוא."}
          </p>
          {freezeMsg && (
            <p style={{ fontSize: 13, color: selfFrozen ? "#92400e" : "#16a34a", fontWeight: 600, margin: "8px 0 0", paddingRight: 28 }}>
              {freezeMsg}
            </p>
          )}
        </div>

        {/* Notifications */}
        <div style={sectionStyle}>
          <h3 style={titleStyle}>התראות ועדכונים</h3>
          {(isNativeApp() || hasNativeApp) && (
          <label style={{ ...labelStyle, marginBottom: 14 }}>
            <input type="checkbox" checked={pushNotifications} disabled={saving || loading}
              onChange={async (e) => {
                const checked = e.target.checked;
                setPushNotifications(checked);
                saveSetting({ push_notifications: checked });
                if (checked && isNativeApp()) {
                  // Also register for push if enabling from native app — triggers native permission + FCM token
                  await initPushNotifications();
                }
              }}
              style={checkboxStyle} />
            <span>התראות פוש באפליקציה</span>
            {!isNativeApp() && <span style={{ display: "block", fontSize: 11, color: "#9ca3af", marginTop: 2, marginRight: 26 }}>השינוי ייכנס לתוקף בפתיחה הבאה של האפליקציה</span>}
          </label>
          )}
          <label style={{ ...labelStyle, marginBottom: 14 }}>
            <input type="checkbox" checked={emailUpdates} disabled={saving || loading}
              onChange={(e) => { setEmailUpdates(e.target.checked); saveSetting({ email_updates: e.target.checked }); }}
              style={checkboxStyle} />
            <span>{isWW ? "אני מאשרת" : "אני מאשר/ת"} קבלת עדכונים במייל על התאמות והודעות</span>
          </label>
          <label style={labelStyle}>
            <input type="checkbox" checked={whatsappUpdates} disabled={saving || loading}
              onChange={(e) => {
                setWhatsappUpdates(e.target.checked);
                if (!e.target.checked) saveSetting({ whatsapp_updates: false });
              }}
              style={checkboxStyle} />
            <span>{isWW ? "אני מאשרת" : "אני מאשר/ת"} קבלת עדכונים בוואטסאפ</span>
          </label>
          {whatsappUpdates && (
            <div style={{ marginTop: 10, paddingRight: 28 }}>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="מספר טלפון (למשל 0501234567)"
                dir="ltr"
                style={{
                  width: "100%", height: 40, borderRadius: 8, border: "1px solid #e5e7eb",
                  padding: "0 12px", fontSize: 14, color: "#374151", outline: "none", boxSizing: "border-box",
                }}
              />
              <button
                onClick={() => {
                  if (!phone.trim()) return;
                  saveSetting({ whatsapp_updates: true, whatsapp_phone: phone.trim() });
                }}
                disabled={saving || !phone.trim()}
                style={{
                  marginTop: 8, padding: "6px 16px", borderRadius: 8,
                  background: phone.trim() ? "#111827" : "#d1d5db", color: "#fff",
                  fontSize: 13, fontWeight: 500, border: "none",
                  cursor: phone.trim() ? "pointer" : "not-allowed",
                }}
              >
                שמירה
              </button>
            </div>
          )}
          <div style={{ borderTop: "1px solid #e5e7eb", margin: "16px 0 12px", paddingTop: 12 }}>
            <label style={labelStyle}>
              <input type="checkbox" checked={emailMarketing} disabled={saving || loading}
                onChange={(e) => { setEmailMarketing(e.target.checked); saveSetting({ email_marketing: e.target.checked }); }}
                style={checkboxStyle} />
              <span>עדכונים כלליים על המערכת, סקרים וחדשות במייל</span>
            </label>
          </div>
        </div>

        {saved && <p style={{ fontSize: 12, color: "#22c55e", textAlign: "center", margin: "0 0 16px" }}>נשמר בהצלחה</p>}

        {/* Delete / Reset / Freeze */}
        <div style={{ ...sectionStyle, background: "#fef2f2", marginTop: 32 }}>
          <h3 style={{ ...titleStyle, color: "#991b1b" }}>{isFemale ? "רוצה לעזוב?" : "רוצה לעזוב?"}</h3>
          <p style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.6, margin: "0 0 12px" }}>
            {isFemale
              ? "אם את שוקלת לעזוב, יש כמה אפשרויות — לא חייבים למחוק הכל."
              : "אם אתה שוקל לעזוב, יש כמה אפשרויות — לא חייבים למחוק הכל."}
          </p>
          <button
            onClick={() => { setShowDeleteModal(true); setDeleteStep("choose"); setDeleteReason(""); }}
            style={{
              padding: "8px 20px", borderRadius: 8, background: "#fff",
              color: "#dc2626", fontSize: 13, fontWeight: 600,
              border: "1px solid #fecaca", cursor: "pointer",
            }}
          >
            {isFemale ? "הראי לי את האפשרויות" : "הראה לי את האפשרויות"}
          </button>
        </div>

        {/* Download app — Android web only */}
        {!isNativeApp() && /android/i.test(navigator.userAgent) && (
          <div style={{ background: "#fff", borderRadius: 14, padding: "16px 20px", boxShadow: "0 1px 4px rgba(0,0,0,0.04)", marginBottom: 20 }}>
            <h3 style={titleStyle}>האפליקציה שלנו</h3>
            <p style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.6, margin: "0 0 12px" }}>
              {isFemale ? "הורידי" : "הורד"} את אפליקציית One לחוויה טובה יותר וקבלת התראות על התאמות והודעות.
            </p>
            <a
              href="https://play.google.com/store/apps/details?id=io.joinone.app"
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 20px", fontSize: 13, fontWeight: 600, background: "#1a1a2e", color: "#fff", borderRadius: 10, textDecoration: "none", fontFamily: "inherit" }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M3.609 1.814L13.792 12 3.61 22.186a.996.996 0 01-.61-.92V2.734a1 1 0 01.609-.92zm10.89 10.893l2.302 2.302-10.937 6.333 8.635-8.635zm3.199-1.252l2.545 1.47a1 1 0 010 1.732l-2.545 1.47-2.532-2.535 2.532-2.137zM5.864 3.455L16.8 9.788l-2.302 2.302-8.634-8.635z" fill="#fff"/></svg>
              Google Play
            </a>
          </div>
        )}
        {!isNativeApp() && /iphone|ipad|ipod/i.test(navigator.userAgent) && (
          <div style={{ background: "#fff", borderRadius: 14, padding: "16px 20px", boxShadow: "0 1px 4px rgba(0,0,0,0.04)", marginBottom: 20 }}>
            <h3 style={titleStyle}>האפליקציה שלנו</h3>
            <p style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.6, margin: "0 0 12px" }}>
              הורידי את אפליקציית One מ-App Store לחוויה טובה יותר וקבלת התראות על התאמות והודעות.
            </p>
            <a
              href="https://apps.apple.com/il/app/one-%D7%94%D7%99%D7%9B%D7%A8%D7%95%D7%99%D7%95%D7%AA-%D7%9C%D7%A0%D7%A9%D7%99%D7%9D/id6831169126"
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 20px", fontSize: 13, fontWeight: 600, background: "#1a1a2e", color: "#fff", borderRadius: 10, textDecoration: "none", fontFamily: "inherit" }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#fff"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/></svg>
              App Store
            </a>
          </div>
        )}

        {/* Deletion / Reset / Freeze Modal */}
        {showDeleteModal && (
          <div style={{
            position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
            background: "rgba(0,0,0,0.5)", zIndex: 9999,
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: 16,
          }} onClick={() => { if (!deleting && !resetting && deleteStep !== "goodbye") { setShowDeleteModal(false); setDeleteStep("choose"); setDeleteReason(""); } }}>
            <div
              style={{
                background: "#fff", borderRadius: 16, padding: "24px 20px",
                maxWidth: 420, width: "100%", maxHeight: "85vh", overflowY: "auto",
                boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
              }}
              onClick={e => e.stopPropagation()}
            >
              {/* Step 1: Choose action */}
              {deleteStep === "choose" && (<>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: "#111827", margin: "0 0 16px", textAlign: "center" }}>
                  {isFemale ? "מה את מעדיפה לעשות?" : "מה אתה מעדיף לעשות?"}
                </h3>

                {/* Option: Freeze */}
                <div style={{
                  background: "#f0f9ff", border: "1px solid #bae6fd", borderRadius: 12,
                  padding: 16, marginBottom: 12, cursor: "pointer",
                  transition: "transform 0.15s",
                }} onClick={() => {
                  setSelfFrozen(true);
                  saveSetting({ self_frozen: true });
                  setShowDeleteModal(false);
                  setDeleteStep("choose");
                  setFreezeMsg("החיפוש הושהה בהצלחה. כל הנתונים שלך נשמרים.");
                  setTimeout(() => setFreezeMsg(null), 5000);
                }}>
                  <div style={{ fontSize: 15, fontWeight: 600, color: "#0369a1", marginBottom: 6 }}>
                    הקפאת חשבון
                  </div>
                  <p style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.6, margin: 0 }}>
                    {isFemale
                      ? "לא תופיעי במאגר, לא תקבלי התאמות ולא תקבלי שום התראה מהאפליקציה. כל הנתונים שלך נשמרים — אפשר אפילו למחוק את האפליקציה. כשתרצי לחזור, הכל יהיה כמו שהשארת ולא תצטרכי לעבור מחדש את התהליך."
                      : "לא תופיעו במאגר, לא תקבלו התאמות ולא תקבלו שום התראה מהאפליקציה. כל הנתונים שלכם נשמרים — אפשר אפילו למחוק את האפליקציה. כשתרצו לחזור, הכל יהיה כמו שהשארתם ולא תצטרכו לעבור מחדש את התהליך."}
                  </p>
                </div>

                {/* Option: Reset data */}
                <div style={{
                  background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 12,
                  padding: 16, marginBottom: 12, cursor: "pointer",
                }} onClick={() => { setDeleteStep("reset_confirm"); setDeleteReason(""); }}>
                  <div style={{ fontSize: 15, fontWeight: 600, color: "#92400e", marginBottom: 6 }}>
                    מחיקת נתונים (התחלה מחדש)
                  </div>
                  <p style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.6, margin: 0 }}>
                    כל השיחות, התובנות וההתאמות יימחקו. החשבון והתמונות נשמרים. {isFemale ? "תצטרכי" : "תצטרך"} לעבור את התהליך מחדש.
                  </p>
                </div>

                {/* Option: Delete account */}
                <div style={{
                  background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 12,
                  padding: 16, marginBottom: 12, cursor: "pointer",
                }} onClick={() => { setDeleteStep("delete_confirm"); setDeleteReason(""); }}>
                  <div style={{ fontSize: 15, fontWeight: 600, color: "#991b1b", marginBottom: 6 }}>
                    מחיקת חשבון לצמיתות
                  </div>
                  <p style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.6, margin: 0 }}>
                    כל המידע יימחק לצמיתות — שיחות, תמונות, תובנות והתאמות. לא ניתן לשחזר.
                  </p>
                </div>

                {/* Cancel */}
                <button
                  onClick={() => { setShowDeleteModal(false); setDeleteStep("choose"); }}
                  style={{
                    width: "100%", padding: "10px 0", borderRadius: 8, background: "#f3f4f6",
                    color: "#374151", fontSize: 14, fontWeight: 500, border: "none",
                    cursor: "pointer", marginTop: 4,
                  }}
                >
                  {isFemale ? "נשארת" : "נשאר"} :)
                </button>
              </>)}

              {/* Step 2a: Reset data confirmation */}
              {deleteStep === "reset_confirm" && (<>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: "#92400e", margin: "0 0 12px", textAlign: "center" }}>
                  מחיקת נתונים
                </h3>
                <div style={{ background: "#fffbeb", borderRadius: 10, padding: 14, marginBottom: 16 }}>
                  <p style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.7, margin: "0 0 8px" }}>
                    <strong>מה יימחק:</strong> כל השיחות, התובנות, ציוני ההתאמה, וההתאמות הקיימות.
                  </p>
                  <p style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.7, margin: 0 }}>
                    <strong>מה נשמר:</strong> החשבון, הפרטים האישיים והתמונות. {isFemale ? "תצטרכי" : "תצטרך"} לעבור את השיחות מחדש כדי לחזור למאגר ההתאמות.
                  </p>
                </div>

                {/* Freeze alternative */}
                <div style={{
                  background: "#f0f9ff", border: "1px solid #bae6fd", borderRadius: 10,
                  padding: 12, marginBottom: 16,
                }}>
                  <p style={{ fontSize: 13, color: "#0369a1", lineHeight: 1.6, margin: 0 }}>
                    {isFemale
                      ? "💡 רק רוצה הפסקה? את יכולה להקפיא את החשבון — לא תופיעי במאגר, לא תקבלי שום התראה, ואפשר אפילו למחוק את האפליקציה. כשתרצי לחזור — הכל ישמר כמו שהוא."
                      : "💡 רק רוצה הפסקה? אתה יכול להקפיא את החשבון — לא תופיעו במאגר, לא תקבלו שום התראה, ואפשר אפילו למחוק את האפליקציה. כשתרצו לחזור — הכל ישמר כמו שהוא."}
                    <button onClick={() => {
                      setSelfFrozen(true);
                      saveSetting({ self_frozen: true });
                      setShowDeleteModal(false);
                      setDeleteStep("choose");
                      setFreezeMsg("החיפוש הושהה בהצלחה. כל הנתונים שלך נשמרים.");
                      setTimeout(() => setFreezeMsg(null), 5000);
                    }} style={{
                      background: "none", border: "none", color: "#0369a1", fontWeight: 600,
                      cursor: "pointer", textDecoration: "underline", fontSize: 13, padding: 0, marginRight: 4,
                    }}>
                      {isFemale ? "הקפיאי את החשבון" : "הקפיא את החשבון"}
                    </button>
                  </p>
                </div>

                <textarea
                  value={deleteReason}
                  onChange={e => setDeleteReason(e.target.value)}
                  placeholder={isFemale ? "רוצה לספר לנו למה? (לא חובה)" : "רוצה לספר לנו למה? (לא חובה)"}
                  style={{
                    width: "100%", minHeight: 60, borderRadius: 8, border: "1px solid #d1d5db",
                    padding: 10, fontSize: 13, resize: "vertical", fontFamily: "inherit",
                    boxSizing: "border-box", marginBottom: 16,
                  }}
                />
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    onClick={() => setDeleteStep("reset_final")}
                    style={{
                      flex: 1, padding: "10px 0", borderRadius: 8, background: "#d97706",
                      color: "#fff", fontSize: 14, fontWeight: 600, border: "none",
                      cursor: "pointer",
                    }}
                  >
                    {isFemale ? "המשיכי למחיקה" : "המשך למחיקה"}
                  </button>
                  <button
                    onClick={() => setDeleteStep("choose")}
                    style={{
                      flex: 1, padding: "10px 0", borderRadius: 8, background: "#f3f4f6",
                      color: "#374151", fontSize: 14, border: "none", cursor: "pointer",
                    }}
                  >
                    חזרה
                  </button>
                </div>
              </>)}

              {/* Step 3a: Reset data — final confirmation */}
              {deleteStep === "reset_final" && (<>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: "#92400e", margin: "0 0 16px", textAlign: "center" }}>
                  {isFemale ? "את בטוחה?" : "אתה בטוח?"}
                </h3>
                <p style={{ fontSize: 14, color: "#6b7280", lineHeight: 1.7, margin: "0 0 20px", textAlign: "center" }}>
                  כל השיחות, התובנות וההתאמות יימחקו לצמיתות. לא ניתן לשחזר.
                </p>
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    onClick={handleResetData}
                    disabled={resetting}
                    style={{
                      flex: 1, padding: "10px 0", borderRadius: 8, background: "#d97706",
                      color: "#fff", fontSize: 14, fontWeight: 600, border: "none",
                      cursor: "pointer", opacity: resetting ? 0.5 : 1,
                    }}
                  >
                    {resetting ? (isFemale ? "מוחקת..." : "מוחק...") : "כן, מחקו"}
                  </button>
                  <button
                    onClick={() => setDeleteStep("reset_confirm")}
                    disabled={resetting}
                    style={{
                      flex: 1, padding: "10px 0", borderRadius: 8, background: "#f3f4f6",
                      color: "#374151", fontSize: 14, border: "none", cursor: "pointer",
                    }}
                  >
                    לא, חזרה
                  </button>
                </div>
              </>)}

              {/* Step 2b: Delete account confirmation */}
              {deleteStep === "delete_confirm" && (<>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: "#991b1b", margin: "0 0 12px", textAlign: "center" }}>
                  מחיקת חשבון לצמיתות
                </h3>
                <div style={{ background: "#fef2f2", borderRadius: 10, padding: 14, marginBottom: 16 }}>
                  <p style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.7, margin: 0 }}>
                    הפעולה הזו תמחק את <strong>כל</strong> המידע שלך לצמיתות — שיחות, תמונות, תובנות, התאמות והחשבון עצמו. לא ניתן לשחזר את המידע לאחר המחיקה.
                  </p>
                </div>

                {/* Freeze alternative */}
                <div style={{
                  background: "#f0f9ff", border: "1px solid #bae6fd", borderRadius: 10,
                  padding: 12, marginBottom: 16,
                }}>
                  <p style={{ fontSize: 13, color: "#0369a1", lineHeight: 1.6, margin: 0 }}>
                    {isFemale
                      ? "💡 רק רוצה הפסקה? את יכולה להקפיא את החשבון — לא תופיעי במאגר, לא תקבלי שום התראה, ואפשר אפילו למחוק את האפליקציה. כשתרצי לחזור — הכל ישמר כמו שהוא."
                      : "💡 רק רוצה הפסקה? אתה יכול להקפיא את החשבון — לא תופיעו במאגר, לא תקבלו שום התראה, ואפשר אפילו למחוק את האפליקציה. כשתרצו לחזור — הכל ישמר כמו שהוא."}
                    <button onClick={() => {
                      setSelfFrozen(true);
                      saveSetting({ self_frozen: true });
                      setShowDeleteModal(false);
                      setDeleteStep("choose");
                      setFreezeMsg("החיפוש הושהה בהצלחה. כל הנתונים שלך נשמרים.");
                      setTimeout(() => setFreezeMsg(null), 5000);
                    }} style={{
                      background: "none", border: "none", color: "#0369a1", fontWeight: 600,
                      cursor: "pointer", textDecoration: "underline", fontSize: 13, padding: 0, marginRight: 4,
                    }}>
                      {isFemale ? "הקפיאי את החשבון" : "הקפיא את החשבון"}
                    </button>
                  </p>
                </div>

                <textarea
                  value={deleteReason}
                  onChange={e => setDeleteReason(e.target.value)}
                  placeholder={isFemale ? "רוצה לספר לנו למה? (לא חובה)" : "רוצה לספר לנו למה? (לא חובה)"}
                  style={{
                    width: "100%", minHeight: 60, borderRadius: 8, border: "1px solid #d1d5db",
                    padding: 10, fontSize: 13, resize: "vertical", fontFamily: "inherit",
                    boxSizing: "border-box", marginBottom: 16,
                  }}
                />
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    onClick={() => setDeleteStep("delete_final")}
                    style={{
                      flex: 1, padding: "10px 0", borderRadius: 8, background: "#dc2626",
                      color: "#fff", fontSize: 14, fontWeight: 600, border: "none",
                      cursor: "pointer",
                    }}
                  >
                    {isFemale ? "המשיכי למחיקה" : "המשך למחיקה"}
                  </button>
                  <button
                    onClick={() => setDeleteStep("choose")}
                    style={{
                      flex: 1, padding: "10px 0", borderRadius: 8, background: "#f3f4f6",
                      color: "#374151", fontSize: 14, border: "none", cursor: "pointer",
                    }}
                  >
                    חזרה
                  </button>
                </div>
              </>)}

              {/* Step 3b: Delete account — final confirmation */}
              {deleteStep === "delete_final" && (<>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: "#991b1b", margin: "0 0 16px", textAlign: "center" }}>
                  {isFemale ? "את בטוחה?" : "אתה בטוח?"}
                </h3>
                <p style={{ fontSize: 14, color: "#6b7280", lineHeight: 1.7, margin: "0 0 20px", textAlign: "center" }}>
                  החשבון וכל המידע יימחקו לצמיתות. לא ניתן לשחזר.
                </p>
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    onClick={handleDeleteAccount}
                    disabled={deleting}
                    style={{
                      flex: 1, padding: "10px 0", borderRadius: 8, background: "#dc2626",
                      color: "#fff", fontSize: 14, fontWeight: 600, border: "none",
                      cursor: "pointer", opacity: deleting ? 0.5 : 1,
                    }}
                  >
                    {deleting ? (isFemale ? "מוחקת..." : "מוחק...") : "כן, מחקו"}
                  </button>
                  <button
                    onClick={() => setDeleteStep("delete_confirm")}
                    disabled={deleting}
                    style={{
                      flex: 1, padding: "10px 0", borderRadius: 8, background: "#f3f4f6",
                      color: "#374151", fontSize: 14, border: "none", cursor: "pointer",
                    }}
                  >
                    לא, חזרה
                  </button>
                </div>
              </>)}

              {/* Goodbye screen after deletion */}
              {deleteStep === "goodbye" && (<>
                <div style={{ textAlign: "center", padding: "20px 0" }}>
                  <div style={{ fontSize: 40, marginBottom: 16 }}>💜</div>
                  <h3 style={{ fontSize: 20, fontWeight: 700, color: "#111827", margin: "0 0 12px" }}>
                    בקשתך התקבלה
                  </h3>
                  <p style={{ fontSize: 14, color: "#6b7280", lineHeight: 1.7, margin: "0 0 8px" }}>
                    החשבון יימחק לצמיתות בהקדם.
                  </p>
                  <p style={{ fontSize: 14, color: "#6b7280", lineHeight: 1.7, margin: "0 0 24px" }}>
                    תודה שהיית חלק מ-One 🤍
                  </p>
                  <button
                    onClick={() => { setShowDeleteModal(false); onLogout?.(); }}
                    style={{
                      padding: "12px 32px", borderRadius: 10, background: "#111827",
                      color: "#fff", fontSize: 15, fontWeight: 600, border: "none",
                      cursor: "pointer",
                    }}
                  >
                    להתראות
                  </button>
                </div>
              </>)}
            </div>
          </div>
        )}

        {/* Legal links */}
        <div style={{ textAlign: "center", marginTop: 24, paddingBottom: 8 }}>
          <a href="/terms" target="_blank" style={{ fontSize: 12, color: "#aaa", textDecoration: "underline", marginLeft: 16 }}>תנאי שימוש</a>
          <a href="/privacy" target="_blank" style={{ fontSize: 12, color: "#aaa", textDecoration: "underline" }}>מדיניות פרטיות</a>
        </div>
      </div>
    </div>
  );
}

// ── Styles ──────────────────────────────────────────────────────

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: "flex",
    height: "100dvh",
    direction: "rtl",
    fontFamily: "'Segoe UI', 'Arial', sans-serif",
    background: "#f9fafb",
    overflow: "hidden",
    position: "fixed" as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: "env(safe-area-inset-top, 0px)",
  },

  overlay: {
    position: "fixed" as const,
    top: 0, left: 0, right: 0, bottom: 0,
    background: "rgba(0,0,0,0.3)",
    zIndex: 999,
  },

  // Sidebar
  sidebar: {
    width: 220,
    background: "#f4f2f8",
    borderLeft: "1px solid #e5e7eb",
    display: "flex",
    flexDirection: "column",
    padding: "16px 0",
    flexShrink: 0,
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "0 20px 20px",
    borderBottom: "1px solid #f0f0f0",
    marginBottom: 8,
  },
  logoIcon: { width: 28, height: 28, borderRadius: "50%", objectFit: "cover" as const },
  logoText: { fontSize: 18, fontWeight: 700, color: "#1a1a2e" },
  sidebarItems: {
    display: "flex",
    flexDirection: "column",
    gap: 2,
    padding: "8px 10px",
    flex: 1,
    overflowY: "auto",
  },
  sidebarItem: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "10px 12px",
    border: "none",
    background: "transparent",
    borderRadius: 8,
    cursor: "pointer",
    fontSize: 14,
    color: "#555",
    textAlign: "right",
    opacity: 0.7,
  },
  sidebarItemActive: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "10px 12px",
    border: "none",
    background: "#f5f5f7",
    borderRadius: 8,
    cursor: "pointer",
    fontSize: 14,
    color: "#6366f1",
    textAlign: "right",
    fontWeight: 600,
    opacity: 1,
  },
  sidebarBottom: {
    padding: "12px 16px",
    borderTop: "1px solid #f0f0f0",
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  userArea: {
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: "50%",
    background: "#6366f1",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 14,
    fontWeight: 600,
  },
  userName: { fontSize: 13, fontWeight: 500, color: "#333" },
  userMenu: {
    position: "absolute" as const,
    bottom: "100%",
    right: 0,
    marginBottom: 6,
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: 10,
    boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
    padding: 4,
    zIndex: 100,
    minWidth: 120,
  },
  userMenuItem: {
    display: "block",
    width: "100%",
    padding: "8px 14px",
    fontSize: 14,
    color: "#ef4444",
    fontWeight: 500,
    background: "none",
    border: "none",
    borderRadius: 8,
    cursor: "pointer",
    textAlign: "right" as const,
  },

  // Main
  main: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    minWidth: 0,
  },
  header: {
    padding: "14px 24px",
    borderBottom: "1px solid #e5e7eb",
    background: "#fff",
    display: "flex",
    alignItems: "center",
    gap: 10,
    flexShrink: 0,
  },
  menuBtn: {
    background: "#f3f4f6",
    border: "1px solid #e5e7eb",
    borderRadius: 8,
    fontSize: 18,
    cursor: "pointer",
    color: "#555",
    padding: "4px 8px",
    display: "flex",
    position: "relative" as const,
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: 600,
    color: "#333",
  },

  // Chat
  chatArea: {
    flex: 1,
    overflowY: "auto",
    padding: "24px 40px",
    display: "flex",
    flexDirection: "column",
    gap: 16,
  },
  welcomeBlock: {
    textAlign: "center",
    padding: "40px 20px 20px",
    maxWidth: 500,
    margin: "0 auto",
  },
  welcomeIcon: {
    width: 48,
    height: 48,
    borderRadius: "50%",
    objectFit: "cover" as const,
    marginBottom: 16,
    display: "block",
    marginLeft: "auto",
    marginRight: "auto",
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 700,
    color: "#1a1a2e",
    marginBottom: 12,
  },
  welcomeText: {
    fontSize: 15,
    color: "#666",
    lineHeight: 1.6,
    margin: "4px 0",
  },

  // Recommendations
  recommendationBlock: {
    padding: "0 24px 12px",
    maxWidth: 500,
    margin: "0 auto",
  },
  recommendationText: {
    fontSize: 13,
    color: "#6b7280",
    lineHeight: 1.5,
    margin: "8px 0",
    padding: "10px 14px",
    background: "#f5f5f7",
    borderRadius: 10,
    borderRight: "3px solid #8b7ba8",
  },
  recommendationBadge: {
    fontSize: 11,
    fontWeight: 700,
    color: "#6366f1",
    marginLeft: 6,
  },

  // Messages
  userMsgRow: {
    display: "flex",
    justifyContent: "flex-start",
  },
  assistantMsgRow: {
    display: "flex",
    justifyContent: "flex-end",
  },
  userBubble: {
    background: "#8b7ba8",
    color: "#fff",
    padding: "10px 16px",
    borderRadius: "16px 16px 4px 16px",
    maxWidth: "65%",
    fontSize: 14,
    lineHeight: 1.6,
    whiteSpace: "pre-wrap",
  },
  assistantIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    marginLeft: 8,
    flexShrink: 0,
    alignSelf: "flex-start",
    marginTop: 6,
  },
  assistantBubble: {
    background: "#f0f0f5",
    color: "#1a1a2e",
    padding: "10px 16px",
    borderRadius: "16px 16px 16px 4px",
    maxWidth: "65%",
    fontSize: 14,
    lineHeight: 1.6,
    whiteSpace: "pre-wrap",
  },

  // Suggestions
  suggestions: {
    display: "flex",
    flexWrap: "wrap",
    gap: 8,
    padding: "0 40px 12px",
    justifyContent: "center",
  },
  suggestionBtn: {
    padding: "8px 16px",
    border: "1px solid #e0e0e8",
    borderRadius: 20,
    background: "#fff",
    fontSize: 13,
    color: "#555",
    cursor: "pointer",
  },
  qaBubble: {
    padding: "4px 8px",
    border: "1px solid #e0e0e8",
    borderRadius: 12,
    background: "#fff",
    fontSize: 10,
    color: "#777",
    cursor: "pointer",
    fontFamily: "inherit",
  },

  // Input
  inputArea: {
    padding: "12px 40px calc(16px + env(safe-area-inset-bottom, 0px))",
    background: "#fff",
    borderTop: "1px solid #e5e7eb",
    flexShrink: 0,
  },
  inputRow: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    background: "#f5f5fa",
    borderRadius: 12,
    padding: "8px 14px",
    border: "1px solid #e0e0e8",
  },
  textarea: {
    flex: 1,
    border: "none",
    background: "transparent",
    fontSize: 14,
    resize: "none",
    outline: "none",
    direction: "rtl",
    fontFamily: "inherit",
    lineHeight: 1.5,
  },
  sendBtn: {
    background: "#6366f1",
    color: "#fff",
    border: "none",
    borderRadius: "50%",
    width: 32,
    height: 32,
    fontSize: 16,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  disclaimer: {
    fontSize: 11,
    color: "#aaa",
    textAlign: "center",
    marginTop: 8,
  },
  // Typing indicator dots
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: "50%",
    background: "#999",
    display: "inline-block",
  },
  // Sidebar completed channel badge
  completedBadge: {
    fontSize: 12,
    color: "#22c55e",
    fontWeight: 700,
    marginRight: 4,
  },
  // Dashboard styles
  dashboardCard: {
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: 12,
    padding: "16px 20px",
    marginTop: 12,
    direction: "rtl" as const,
  },
  dashboardTitle: {
    fontSize: 15,
    fontWeight: 700,
    color: "#1a1a2e",
    margin: "0 0 10px 0",
  },
  dashboardMetric: {
    fontSize: 13,
    color: "#555",
    margin: "0 0 6px 0",
    lineHeight: 1.6,
  },
  dashboardStatus: {
    fontSize: 12,
    color: "#94a3b8",
    margin: "8px 0 0 0",
    fontStyle: "italic" as const,
  },
  insightCardContent: {
    display: "flex",
    alignItems: "flex-start",
    gap: 12,
  },
  insightCardTitle: {
    fontSize: 14,
    fontWeight: 600,
    color: "#1a1a2e",
    margin: "0 0 4px 0",
  },
  insightCardText: {
    fontSize: 13,
    color: "#777",
    lineHeight: 1.5,
    margin: 0,
  },
  insightCardBtn: {
    display: "block",
    marginTop: 10,
    background: "none",
    border: "none",
    color: "#6366f1",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    padding: 0,
    fontFamily: "inherit",
  },
  fineTuneBubble: {
    display: "flex",
    alignItems: "flex-start",
    gap: 10,
  },
  fineTuneText: {
    fontSize: 13,
    color: "#555",
    lineHeight: 1.6,
    margin: 0,
    flex: 1,
  },
  fineTuneChips: {
    display: "flex",
    gap: 8,
    marginTop: 12,
    flexWrap: "wrap" as const,
  },
  chipBtn: {
    padding: "8px 16px",
    borderRadius: 20,
    border: "1px solid #d4c5e0",
    background: "#f5f5f7",
    color: "#6b5b7a",
    fontSize: 13,
    fontWeight: 500,
    cursor: "pointer",
    fontFamily: "inherit",
    transition: "background 0.15s",
  },
  feedbackFooter: {
    display: "block",
    width: "100%",
    marginTop: 12,
    padding: "12px 16px",
    background: "transparent",
    border: "none",
    color: "#94a3b8",
    fontSize: 12,
    cursor: "pointer",
    textAlign: "center" as const,
    fontFamily: "inherit",
    lineHeight: 1.5,
  },
};
