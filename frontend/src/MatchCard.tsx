import { useState } from "react";

export interface MatchCardData {
  person1: { name: string; photo: string };
  person2: { name: string; photo: string };
  introSummary: string;
  connectionPoints: Array<{ title: string; text: string }>;
  dateIdea: string;
  caveat: string;
  closing: string;
}

interface MatchCardProps {
  user: { id: number; first_name: string; gender?: string; looking_for_gender?: string };
  onBack: () => void;
  matchData?: MatchCardData;
  isDemo?: boolean;
  isBlindMatch?: boolean;
  onStartChat?: () => void;
}

// Demo match card — Gaya (#130) & Ofir (#133)
const DEMO_MATCH: MatchCardData = {
  person1: { name: "גאיה", photo: "/demo/gaya.png" },
  person2: { name: "אופיר", photo: "/demo/ofir.png" },
  introSummary: `גאיה מלמדת עברית באולפן ומייעצת בתחום ה-EdTech. תואר בפסיכולוגיה, אוהבת שפות, שיחות עומק ומסעדות טובות.

אופיר מפתח פלטפורמה חינוכית שמשלבת AI בהוראה. תואר בפסיכולוגיה ופילוסופיה, סקרן כרוני שלומד דברים חדשים מתוך עניין טהור.

שניכם חולקים עולם מקצועי דומה, ערכים ברורים, וסוג של שיחה שיש סיכוי טוב שתרגיש טבעית כבר מההתחלה.`,
  connectionPoints: [
    {
      title: "שפה משותפת",
      text: "לשניכם תואר בפסיכולוגיה ועולם מקצועי שנוגע ב-EdTech — מה שאומר שיש סיכוי טוב שהשיחה ביניכם תתחיל מנקודת פתיחה טבעית. הרבה מהמילים, העולמות והסקרנות כבר מוכרים לשניכם.",
    },
    {
      title: "ערכים שמסתנכרנים",
      text: "שניכם חילונים עם עמדה ברורה, מאמינים בחופש בחירה ובפתיחות מחשבתית, ומתנגדים לדוגמות. שניכם מעדיפים חיים של איכות — מסעדות, תרבות, שיחות עמוקות — על פני הרדיפה אחרי \"עוד\". הערכים האלה הם הבסיס שעליו נבנית זוגיות יציבה לאורך זמן.",
    },
    {
      title: "דינמיקה שמשלימה",
      text: "אופיר נוטה להיות ישיר ולהוביל כשצריך — מתוך בהירות, לא מתוך שליטה. גאיה מביאה הקשבה, רגישות ויכולת לקרוא מה קורה מתחת לפני השטח. השילוב הזה יכול ליצור מרחב שבו שניכם מרגישים חופשיים להיות מי שאתם.",
    },
    {
      title: "סגנון תקשורת שעובד",
      text: "שניכם מעדיפים לפתור דברים בשיחה ישירה, בלי דרמות ובלי לתת לדברים להצטבר. הגישה הזו — ענייניות עם כבוד — נחשבת לאחד הסימנים המשמעותיים לפוטנציאל של זוגיות בריאה לטווח ארוך.",
    },
  ],
  dateIdea: "במקרה שלכם, המפגש הראשון לא צריך להיות \"אטרקציה\". דווקא מפגש פשוט, במקום שקט ונעים, יכול לאפשר למה שמעניין בהתאמה הזו לצאת החוצה: שיחה חכמה, סקרנות הדדית ויכולת להרגיש את האדם שמולכם מעבר לפרטים היבשים.\n\nכדאי לבחור מקום שמאפשר נוכחות — קפה רגוע, בר אינטימי או הליכה קצרה — ולתת לשיחה להתפתח בלי למהר לסמן אם \"כן\" או \"לא\". לפעמים התאמות מהסוג הזה נפתחות לא דרך ניצוץ מיידי, אלא דרך תחושה שהאדם שמולך מבין את השפה שלך.",
  caveat: "אצל אופיר יש צורך ברור במרחב, עצמאות וחופש מחשבתי. אצל גאיה יש רגישות גבוהה לנוכחות רגשית, עקביות ותחושת קרבה. זה לא בהכרח פער בעייתי — אבל זו נקודה שכדאי לשים אליה לב כבר בהתחלה.\n\nאם תצליחו לדבר על זה בלי להפוך את זה למבחן, יכול להיווצר כאן איזון יפה: קשר שיש בו גם חופש וגם עומק, גם עצמאות וגם תחושת בית.",
  closing: "אנחנו מאמינים בהתאמה הזו כי מצאנו חיבור שהוא לא רק \"על הנייר\" — אלא דפוס עמוק של ערכים משותפים, סגנון תקשורת תואם, ודינמיקה שמאפשרת לשניכם לגדול יחד בלי לוותר על מי שאתם. זה לא קורה בכל יום.\n\nמאחר ואנחנו שומרים על הפרטיות של שניכם, לא ניתן לחשוף כאן את כל מה שעומד מאחורי ההתאמה הזו — אבל יש עוד הרבה רבדים שגילינו, ואנחנו מקווים שתגלו אותם יחד.",
};

const DEMO_MATCH_WW: MatchCardData = {
  person1: { name: "גל", photo: "/demo/gaya.png" },
  person2: { name: "גאיה", photo: "/demo/womenExample.png" },
  introSummary: `גאיה עובדת כמתכנתת, למדה פסיכולוגיה ואף חלמה על קלינית ילדים — ומתגעגעת לזה. יש לה עין חדה לאנשים, היא שקטה מבחוץ אבל שנונה ועמוקה מבפנים, ואוהבת שיחות ארוכות על אוכל טוב.

גל מלמדת עברית באולפן ומייעצת בתחום ה-EdTech. גם היא למדה פסיכולוגיה, אוהבת שפות ושיחות עומק, ומאמינה שנחמדות היא תכונה שלא מעריכים מספיק.

שתיכן חולקות עולם מקצועי-אקדמי דומה, גישה דומה לחיים, וסוג של שיחה שיש סיכוי טוב שתרגיש טבעית כבר מההתחלה.`,
  connectionPoints: [
    {
      title: "שפה משותפת",
      text: "לשתיכן תואר בפסיכולוגיה, וזה לא סתם פרט ברזומה — זה אומר שיש לכן שפה משותפת של הסתכלות על אנשים, על מערכות יחסים ועל העולם. גאיה אוהבת לנתח אנשים בשקט, גל מתחברת לכל מה שנוגע בחוויה האנושית. זו נקודת פתיחה שלא צריך לבנות — היא כבר שם.",
    },
    {
      title: "ערכים שמסתנכרנים",
      text: "שתיכן חילוניות עם עמדה ברורה, מאמינות בחופש בחירה ובפתיחות מחשבתית, ומסתייגות מדוגמות. שתיכן מעדיפות חיים של איכות — מסעדות, שיחות עמוקות, זמן משמעותי עם אנשים שחשובים לכן — על פני הרדיפה אחרי \"עוד\". הערכים האלה הם הבסיס שעליו נבנית זוגיות יציבה לאורך זמן.",
    },
    {
      title: "אינטימיות שקטה",
      text: "שתיכן לא מחפשות רעש. גאיה מעדיפה מעט אנשים קרובים על פני מעגלים רחבים, וגל מתארת בדיוק את אותו דבר — שתי חברות נפש, ורצון לקשרים עם עומק אמיתי. יש כאן פוטנציאל לזוגיות שבה שני הצדדים מבינים את הצורך של השנייה במרחב, בשקט ובקשר שלא דורש הוכחות חיצוניות.",
    },
    {
      title: "סגנון תקשורת תואם",
      text: "שתיכן מעדיפות לעבד דברים בפנים לפני שמדברות, לא אוהבות דרמות, ושואפות לפתור דברים בשיחה ענייניית ומכבדת. הגישה הזו — רוגע עם כנות — נחשבת לאחד הסימנים המשמעותיים לפוטנציאל של זוגיות בריאה לטווח ארוך.",
    },
  ],
  dateIdea: "במקרה שלכן, המפגש הראשון לא צריך להיות \"אטרקציה\". דווקא ערב פשוט, במסעדה טובה ושקטה, יכול לאפשר למה שמעניין בהתאמה הזו לצאת החוצה: שיחה חכמה שזורמת מנושא לנושא, סקרנות הדדית, והנאה מאוכל טוב.\n\nכדאי לבחור מקום שמאפשר נוכחות — לא רועש מדי, לא פורמלי מדי — ולתת לשיחה להתפתח בלי למהר לסמן אם \"כן\" או \"לא\". לפעמים התאמות מהסוג הזה נפתחות לא דרך ניצוץ מיידי, אלא דרך תחושה שמי שמולך מבינה את השפה שלך.",
  caveat: "שתיכן מתארות את עצמכן כאנשים שנוטים לפאסיביות — גאיה נמנעת מקונפליקטים ומעבדת דברים בפנים, וגל מזהה את אותו דפוס אצל עצמה. זה לא בהכרח פער בעייתי — אבל זו נקודה שכדאי לשים אליה לב כבר בהתחלה.\n\nהאתגר הוא לא להיכנס למצב שבו שתיכן מחכות שהצד השני תיזום, תפתח נושא, או תגיד מה מפריע. אם תצליחו לדבר על זה בגלוי — ואפילו לצחוק על זה ביחד — יכול להיווצר כאן קשר שמאפשר לשתיכן להרגיש בטוחות מספיק כדי להגיד את מה שבאמת עובר עליכן.",
  closing: "אנחנו מאמינות בהתאמה הזו כי מצאנו חיבור שהוא לא רק \"על הנייר\" — אלא דפוס עמוק של ערכים משותפים, סגנון תקשורת תואם, ועולם פנימי שמדבר את אותה שפה. זה לא קורה בכל יום.\n\nמאחר ואנחנו שומרות על הפרטיות של שתיכן, לא ניתן לחשוף כאן את כל מה שעומד מאחורי ההתאמה הזו — אבל יש עוד הרבה רבדים שגילינו, ואנחנו מקוות שתגלו אותם יחד.",
};

export default function MatchCard({ user, onBack, matchData, isDemo, isBlindMatch, onStartChat }: MatchCardProps) {
  const bothWomen = user.gender === "woman" && !!user.looking_for_gender && user.looking_for_gender !== "man";
  const bothMen = user.gender === "man" && user.looking_for_gender === "man";
  const data = matchData || (bothWomen ? DEMO_MATCH_WW : DEMO_MATCH);
  const [expandedSection, setExpandedSection] = useState<number | null>(null);

  return (
    <div style={{ flex: 1, overflowY: "auto", direction: "rtl", background: "#f9fafb" }}>
      <div style={{ maxWidth: 520, margin: "0 auto", padding: "24px 20px" }}>

        {/* Demo banner */}
        {isDemo && (
          <div style={{
            background: "#f0eef8", borderRadius: 10, padding: "10px 16px",
            marginBottom: 16, textAlign: "center", border: "1px solid #e0ddf5",
          }}>
            <p style={{ fontSize: 13, color: "#6366f1", margin: 0, fontWeight: 600 }}>
              דוגמה לכרטיס התאמה
            </p>
            <p style={{ fontSize: 11, color: "#888", margin: "4px 0 0" }}>
              השמות והפרטים בדויים לצורכי הדגמה
            </p>
          </div>
        )}

        {/* Celebration header for real matches */}
        {!isDemo && matchData && (
          <div style={{ textAlign: "center", marginBottom: 20 }}>
            <p style={{ fontSize: 28, margin: "0 0 4px" }}>&#127881;</p>
            <h2 style={{ fontSize: 20, fontWeight: 700, color: "#1a1a2e", margin: "0 0 4px" }}>מזל טוב, קיבלת התאמה!</h2>
            <p style={{ fontSize: 13, color: "#888", margin: 0 }}>כרטיס התאמה אישי מ-One</p>
          </div>
        )}

        {/* Header — photos with connection */}
        <div style={{ textAlign: "center", marginBottom: 24, paddingTop: isDemo ? 0 : 8 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0, marginBottom: 16 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
              <div style={{
                width: 88, height: 88, borderRadius: "50%", overflow: "hidden",
                border: "3px solid #e0ddf5", boxShadow: "0 4px 16px rgba(99,102,241,0.15)",
              }}>
                {data.person1.photo ? (
                  <img src={data.person1.photo} alt={data.person1.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <div style={{ width: "100%", height: "100%", background: "#e0ddf5", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, color: "#6366f1", fontWeight: 700 }}>
                    {data.person1.name?.charAt(0)}
                  </div>
                )}
              </div>
              <span style={{ fontSize: 14, fontWeight: 600, color: "#1a1a2e" }}>{data.person1.name}</span>
            </div>

            <div style={{
              width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 -6px", marginBottom: 20, position: "relative", zIndex: 1,
            }}>
              <div style={{
                width: 32, height: 32, borderRadius: "50%",
                background: "linear-gradient(135deg, #e0ddf5, #c7c2e8)",
                display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: "0 2px 8px rgba(99,102,241,0.2)",
              }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
              <div style={{
                width: 88, height: 88, borderRadius: "50%", overflow: "hidden",
                border: "3px solid #e0ddf5", boxShadow: "0 4px 16px rgba(99,102,241,0.15)",
              }}>
                {data.person2.photo ? (
                  <img src={data.person2.photo} alt={data.person2.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <div style={{ width: "100%", height: "100%", background: "#e0ddf5", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, color: "#6366f1", fontWeight: 700 }}>
                    {data.person2.name?.charAt(0)}
                  </div>
                )}
              </div>
              <span style={{ fontSize: 14, fontWeight: 600, color: "#1a1a2e" }}>{data.person2.name}</span>
            </div>
          </div>
        </div>

        {/* Intro — combined */}
        <div style={{
          background: "#fff", borderRadius: 14, padding: "20px 22px",
          border: "1px solid #e5e7eb", marginBottom: 14,
          boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
        }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, color: "#1a1a2e", margin: "0 0 6px" }}>
            {data.person1.name} ו{data.person2.name}, {bothWomen ? "הכירו אחת את השנייה" : bothMen ? "הכירו אחד את השני" : "הכירו אחד את השנייה"}
          </h3>
          <p style={{ fontSize: 13, color: "#888", margin: "0 0 14px" }}>כרטיס התאמה אישי מ-One</p>
          <p style={{ fontSize: 13.5, color: "#444", lineHeight: 1.85, margin: 0, whiteSpace: "pre-wrap" }}>
            {data.introSummary}
          </p>
        </div>

        {/* Connection points — expandable */}
        <div style={{
          background: "#fff", borderRadius: 14, padding: "20px 22px",
          border: "1px solid #e5e7eb", marginBottom: 14,
          boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
        }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: "#1a1a2e", margin: "0 0 14px" }}>
            מה מחבר {bothWomen ? "ביניכן" : "ביניכם"}
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {data.connectionPoints.map((point, i) => (
              <div
                key={i}
                style={{
                  background: "#f8f7ff", borderRadius: 10, padding: "14px 16px",
                  cursor: "pointer", transition: "all 0.2s",
                }}
                onClick={() => setExpandedSection(expandedSection === i ? null : i)}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{
                      width: 22, height: 22, borderRadius: "50%",
                      background: "#6366f1", color: "#fff",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 11, fontWeight: 700, flexShrink: 0,
                    }}>{i + 1}</span>
                    <span style={{ fontSize: 14, fontWeight: 600, color: "#2a2a3e" }}>{point.title}</span>
                  </div>
                  <span style={{ fontSize: 11, color: "#bbb", transition: "transform 0.2s", transform: expandedSection === i ? "rotate(180deg)" : "rotate(0)" }}>&#9660;</span>
                </div>
                {expandedSection === i && (
                  <p style={{ fontSize: 13, color: "#555", lineHeight: 1.75, margin: "10px 0 0 32px" }}>
                    {point.text}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Caveat */}
        <div style={{
          background: "#fefce8", borderRadius: 14, padding: "20px 22px",
          border: "1px solid #fde68a", marginBottom: 14,
          boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
        }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: "#854d0e", margin: "0 0 10px" }}>
            מה יכול להיות מעניין לבדוק {bothWomen ? "ביניכן" : "ביניכם"}
          </h3>
          <p style={{ fontSize: 13, color: "#713f12", lineHeight: 1.75, margin: 0 }}>
            {data.caveat}
          </p>
        </div>

        {/* Date idea */}
        <div style={{
          background: "#fff", borderRadius: 14, padding: "20px 22px",
          border: "1px solid #e5e7eb", marginBottom: 14,
          boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
        }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: "#1a1a2e", margin: "0 0 10px" }}>
            הצעה למפגש ראשון
          </h3>
          <p style={{ fontSize: 13, color: "#555", lineHeight: 1.75, margin: 0 }}>
            {data.dateIdea}
          </p>
        </div>

        {/* Closing + good luck */}
        <div style={{
          background: "#f0eef8", borderRadius: 14, padding: "20px 22px",
          border: "1px solid #e0ddf5", marginBottom: 14,
          boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
        }}>
          <p style={{ fontSize: 13.5, color: "#3a3660", lineHeight: 1.8, margin: "0 0 12px", whiteSpace: "pre-wrap" }}>
            {data.closing}
          </p>
          <p style={{ fontSize: 15, fontWeight: 600, color: "#6366f1", margin: 0, textAlign: "center" }}>
            בהצלחה!
          </p>
        </div>

        {/* Start conversation button */}
        {!isDemo && (
          <button
            onClick={onStartChat}
            style={{
              width: "100%", padding: "14px 24px", fontSize: 16, fontWeight: 600,
              background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
              color: "#fff", border: "none", borderRadius: 14,
              cursor: "pointer", fontFamily: "inherit", marginBottom: 16,
              boxShadow: "0 4px 14px rgba(99,102,241,0.35)",
            }}
          >
            התחילו לשוחח
          </button>
        )}

        {/* Back button for demo */}
        {isDemo && (
          <button
            onClick={onBack}
            style={{
              width: "100%", padding: "12px 24px", fontSize: 15, fontWeight: 600,
              background: "#fff", color: "#6366f1", border: "1px solid #e0ddf5",
              borderRadius: 14, cursor: "pointer", fontFamily: "inherit", marginBottom: 16,
            }}
          >
            חזרה
          </button>
        )}

        {/* Footer */}
        <div style={{ textAlign: "center", padding: "4px 0 24px" }}>
          <p style={{ fontSize: 11, color: "#bbb", lineHeight: 1.6, margin: 0 }}>
            הכרטיס הופק על ידי One על בסיס ניתוח אישיות מעמיק.
            <br />המידע המוצג הוא כללי ואינו כולל פרטים רגישים.
          </p>
        </div>

      </div>
    </div>
  );
}
