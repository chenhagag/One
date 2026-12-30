import { useState, useEffect, useRef } from "react";

interface LandingPageProps {
  onContinueToBrowser: () => void;
  entryPoint?: string | null;
  onEntryPointChange?: (ep: string) => void;
}

export default function LandingPage({ onContinueToBrowser, entryPoint, onEntryPointChange }: LandingPageProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [desktop, setDesktop] = useState(window.innerWidth >= 768);

  useEffect(() => {
    const onResize = () => setDesktop(window.innerWidth >= 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const playStoreUrl = "https://play.google.com/store/apps/details?id=io.joinone.app";

  function scrollTo(id: string) {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const navItems = [
    { label: "ראשי", id: "hero" },
    { label: "איך זה עובד", id: "how-it-works" },
    { label: "הפסיכולוגיה", id: "psychology" },
    { label: "שאלות נפוצות", id: "faq" },
  ];

  // ═══════════════════════════════════════════════
  // SHARED
  // ═══════════════════════════════════════════════

  function DownloadButtons({ dark }: { dark?: boolean }) {
    const btnStyle = { width: 240, height: 56, borderRadius: 12, display: "flex" as const, alignItems: "center" as const, justifyContent: "center" as const, gap: 12, fontFamily: "inherit" as const, textDecoration: "none" as const };
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        <a href={playStoreUrl} target="_blank" rel="noopener noreferrer" style={{
          ...btnStyle, background: dark ? "#fff" : "#000", color: dark ? "#000" : "#fff",
          boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
        }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M3.609 1.814L13.792 12 3.61 22.186a.996.996 0 01-.61-.92V2.734a1 1 0 01.609-.92zm10.89 10.893l2.302 2.302-10.937 6.333 8.635-8.635zm3.199-1.252l2.545 1.47a1 1 0 010 1.732l-2.545 1.47-2.532-2.535 2.532-2.137zM5.864 3.455L16.8 9.788l-2.302 2.302-8.634-8.635z" fill={dark ? "#000" : "#fff"}/></svg>
          <div style={{ textAlign: "left", direction: "ltr" }}>
            <div style={{ fontSize: 10, fontWeight: 400, opacity: 0.7, lineHeight: 1.2 }}>GET IT ON</div>
            <div style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.2 }}>Google Play</div>
          </div>
        </a>
        <div style={{
          ...btnStyle, background: dark ? "rgba(255,255,255,0.12)" : "#ddd",
          color: dark ? "rgba(255,255,255,0.45)" : "#999", cursor: "default",
          border: dark ? "1px solid rgba(255,255,255,0.15)" : "none",
        }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" fill={dark ? "rgba(255,255,255,0.45)" : "#999"}/></svg>
          <div style={{ textAlign: "left", direction: "ltr" }}>
            <div style={{ fontSize: 10, fontWeight: 400, opacity: 0.7, lineHeight: 1.2 }}>Coming soon on</div>
            <div style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.2 }}>App Store</div>
          </div>
        </div>
        <button onClick={onContinueToBrowser} style={{
          marginTop: 4, fontSize: 13, fontWeight: 500, background: "none", border: "none",
          color: dark ? "rgba(255,255,255,0.6)" : "#7b5fa3",
          cursor: "pointer", fontFamily: "inherit", textDecoration: "underline", padding: "8px",
        }}>
          המשיכי דרך הדפדפן
        </button>
      </div>
    );
  }

  function PhoneFrame({ src, alt }: { src: string; alt: string }) {
    return (
      <div style={{
        width: desktop ? 280 : 220, flexShrink: 0, margin: desktop ? 0 : "0 auto",
        borderRadius: 24, overflow: "hidden",
        boxShadow: "0 8px 32px rgba(123, 95, 163, 0.18)",
        border: "3px solid rgba(123, 95, 163, 0.12)",
      }}>
        <img src={src} alt={alt} style={{ width: "100%", display: "block" }} />
      </div>
    );
  }

  // ═══════════════════════════════════════════════

  const faqItems = [
    { q: "מה One עושה אחרת מאפליקציות היכרויות אחרות?", a: "באפליקציות רגילות את גוללת בפרופילים ומקווה לטוב. ב-One, את משוחחת עם AI שלומד להכיר אותך לעומק - את הערכים שלך, סגנון התקשורת, מה שבאמת חשוב לך בקשר. על בסיס זה אנחנו מחפשות עבורך התאמה אמיתית, לא שטחית." },
    { q: "השיחה עם ה-AI - על מה מדברים?", a: "על מה שמעניין אותך. קריירה, ערכים, מה חשוב לך במערכת יחסים, איך את מתמודדת עם קונפליקטים, מה מצחיק אותך. זו שיחה טבעית בעברית, לא שאלון. ה-AI מקשיב, שואל שאלות המשך, ולומד להכיר אותך." },
    { q: "כמה זמן לוקחת השיחה?", a: "השיחה הראשית לוקחת בערך 20-30 דקות, אבל את יכולה לעצור ולהמשיך בכל זמן. יש גם שני ערוצים נוספים - בדיקת סגנון חשיבה ובדיקת טעם - שמעמיקים את הפרופיל שלך." },
    { q: "מה קורה אחרי השיחה?", a: "אנחנו בונות את פרופיל האישיות שלך - תקבלי תובנות על עצמך (טיפוס MBTI, סגנון היקשרות, Big Five ועוד). במקביל, אנחנו מחפשות לך התאמה במאגר. כשנמצא מישהי מתאימה, נשלח לך תמונה שלה לאישור משיכה, ואז כרטיס התאמה אישי." },
    { q: "כמה זמן לוקח למצוא התאמה?", a: "אנחנו לא מתפשרות על איכות. זה יכול לקחת כמה ימים או כמה שבועות - תלוי במאגר ובמה שאנחנו מחפשות עבורך. נעדכן אותך לאורך כל הדרך." },
    { q: "האם המידע שלי מאובטח?", a: "כן. השיחות שלך נשמרות בצורה מאובטחת ומשמשות רק לבניית פרופיל ההתאמה שלך. אנחנו לא חולקות מידע עם צדדים שלישיים ולא מפרסמות את הנתונים שלך." },
    { q: "זה בחינם?", a: "כן, כרגע One בחינם לחלוטין. אנחנו בגרסה מוקדמת ומתמקדות בבניית קהילה איכותית." },
  ];

  const processSteps = [
    { num: "1", title: "היכרות לעומק", desc: "אנחנו מנהלות שיחה דינמית כדי להכיר אותך ברמה עמוקה. לא שאלון, אלא שיחה אמיתית שמטרתה להבין מה חשוב לך, איך את מעבדת מידע, מה מניע אותך ומה הציפיות שלך מקשר.", detail: "השיחה מחולקת לשלושה חלקים ממוקדים: צ'אט להיכרות כללית ובחינת דפוסים אישיותיים, ניתוח קוגניטיבי להבנת סגנון החשיבה באמצעות סימולציות, וכיול מדויק של הטעם האישי שלך.", icon: "/landing-icon-chat.png" },
    { num: "2", title: "מיפוי אישיותי", desc: "על בסיס השיחה, המערכת בונה מפה אישיותית ותפיסתית מעמיקה. הניתוח כולל את ערכי הליבה, תכונות האופי, דפוסי התקשורת ומנגנוני הוויסות שלך.", icon: "/landing-icon-insights.png" },
    { num: "3", title: "כניסה למאגר", desc: "ברגע שתמונת המצב שלך מספיק ברורה ומלאה, המאפיינים נכנסים למאגר ההתאמות הפעיל. האלגוריתם סורק ומחשב הצלבות והלימה בינך לבין שאר המשתמשות במערכת.", icon: "/landing-icon-thinking.png" },
    { num: "4", title: "הלימה ויזואלית", desc: "לפני שמציעים התאמה, המערכת מוודאת שיש הלימה גם ברמת המראה החיצוני. התמונות יישלחו לאישור דיסקרטי של שני הצדדים - רק בשלב הזה.", detail: "בכל שלב אחר, התמונות והפרטים שלכן נותרים חסויים ונעולים לחלוטין." },
    { num: "5", title: "קבלת ההתאמה", desc: "המערכת מציגה לך התאמה אחת בלבד - האישה בעלת אחוז ההלימה הגבוה ביותר עבורך. אנחנו לא מתפשרות על התאמות בינוניות.", detail: "תקבלי הודעה חגיגית עם הסבר על סיבות החיבור, ותוכלי להתחיל להכיר בצ'אט המשותף.", icon: "/landing-icon-match.png" },
    { num: "6", title: "ואם לא הצליח?", desc: "אם ניסיתן וגיליתן שזה לא הלך - החיפוש לא נעצר. נחזיר אתכן למאגר עם שיחת דיוק קצרה. כל פידבק מלמד את ה-AI מה נכון לכן לפעם הבאה." },
  ];

  const theories = [
    { title: "מודל חמשת הממדים (The Big Five)", desc: "המודל המוביל בפסיכולוגיה לתיאור אישיות. חמישה ממדים - מוחצנות, מצפוניות, נעימות, פתיחות לחוויות ויציבות רגשית - שמנבאים כיצד אדם מתנהג, מתקשר ומתמודד עם אתגרים.", color: "#7b5fa3" },
    { title: "תיאוריית הערכים של שוורץ", desc: "מודל מחקרי שממפה ערכי ליבה בסיסיים - עצמאות, ביטחון, הישגיות, נדיבות. הלימה בערכים מרכזיים מנבאת יציבות זוגית ארוכת טווח.", color: "#059669" },
    { title: "סגנון היקשרות (Attachment)", desc: "הדרך שבה את יוצרת ומנהלת קרבה רגשית. הבנת הסגנון שלך - בטוח, חרדתי, נמנע - מאפשרת לנו לחפש התאמה שתתמוך בתחושת ביטחון.", color: "#d97706" },
    { title: "סגנונות תקשורת (MBTI)", desc: "כלי עזר שמפרק את האישיות לממדים של עיבוד מידע וקבלת החלטות, ועוזר למצוא נקודות דמיון והשלמה.", color: "#6366f1" },
    { title: "פרופיל קוגניטיבי", desc: "ניתוח סגנון החשיבה שלך - איך את מעבדת מידע, מקבלת החלטות ומתמודדת עם אי-ודאות. סימולציות חשיבה ממפות דפוסים מעבר למילים.", color: "#0ea5e9" },
    { title: "ממדים נוספים", desc: "פרופיל רגשי, דפוסי תקשורת, ניהול קונפליקטים והקשר סוציו-תרבותי - כדי לבנות תמונה שלמה.", color: "#8b5cf6" },
  ];

  return (
    <div style={{ minHeight: "100dvh", background: "#faf9fe", direction: "rtl", fontFamily: "'Heebo', Arial, sans-serif" }}>

      {/* ═══ NAVBAR ═══ */}
      <nav style={{
        position: "sticky", top: 0, zIndex: 100,
        background: "rgba(250, 249, 254, 0.95)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)",
        borderBottom: "1px solid rgba(123, 95, 163, 0.1)",
        padding: desktop ? "0 48px" : "0 16px",
        height: 56, display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", cursor: "pointer" }} onClick={() => scrollTo("hero")}>
          <img src="/iconOnly.png" alt="One" style={{ height: 32 }} />
        </div>

        {/* Desktop nav */}
        {desktop && (
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            {navItems.map((item) => (
              <button key={item.id} onClick={() => scrollTo(item.id)} style={{
                padding: "8px 16px", fontSize: 14, fontWeight: 500,
                background: "transparent", color: "#555",
                border: "none", borderRadius: 8, cursor: "pointer", fontFamily: "inherit",
              }}>
                {item.label}
              </button>
            ))}
            <div style={{ width: 1, height: 20, background: "rgba(123,95,163,0.15)", margin: "0 8px" }} />
            <button onClick={onContinueToBrowser} style={{
              padding: "8px 18px", fontSize: 13, fontWeight: 600,
              background: "transparent", color: "#7b5fa3", border: "1.5px solid #7b5fa3",
              borderRadius: 20, cursor: "pointer", fontFamily: "inherit",
            }}>
              התחברי דרך הדפדפן
            </button>
          </div>
        )}

        {/* Mobile hamburger */}
        {!desktop && (
          <button onClick={() => setMenuOpen(!menuOpen)} style={{
            background: "none", border: "none", cursor: "pointer", padding: 8,
            display: "flex", flexDirection: "column", gap: 4,
          }}>
            <span style={{ display: "block", width: 20, height: 2, background: "#1e1b4b", borderRadius: 2, transition: "transform 0.2s", transform: menuOpen ? "rotate(45deg) translate(3px, 3px)" : "none" }} />
            <span style={{ display: "block", width: 20, height: 2, background: "#1e1b4b", borderRadius: 2, opacity: menuOpen ? 0 : 1, transition: "opacity 0.2s" }} />
            <span style={{ display: "block", width: 20, height: 2, background: "#1e1b4b", borderRadius: 2, transition: "transform 0.2s", transform: menuOpen ? "rotate(-45deg) translate(3px, -3px)" : "none" }} />
          </button>
        )}
      </nav>

      {/* Mobile menu overlay */}
      {!desktop && menuOpen && (
        <div style={{
          position: "fixed", top: 56, left: 0, right: 0, bottom: 0, zIndex: 99,
          background: "rgba(250, 249, 254, 0.98)", backdropFilter: "blur(8px)",
          display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 32,
        }}>
          {navItems.map((item) => (
            <button key={item.id} onClick={() => scrollTo(item.id)} style={{
              padding: "16px 24px", fontSize: 18, fontWeight: 500,
              color: "#1e1b4b", background: "none", border: "none",
              cursor: "pointer", fontFamily: "inherit", width: "100%", textAlign: "center",
            }}>
              {item.label}
            </button>
          ))}
          <div style={{ width: 200, height: 1, background: "rgba(123,95,163,0.15)", margin: "12px 0" }} />
          <button onClick={() => { setMenuOpen(false); onContinueToBrowser(); }} style={{
            padding: "14px 32px", fontSize: 16, fontWeight: 600,
            background: "#7b5fa3", color: "#fff", border: "none",
            borderRadius: 12, cursor: "pointer", fontFamily: "inherit", marginTop: 8,
          }}>
            התחברי דרך הדפדפן
          </button>
        </div>
      )}

      {/* ═══════════════════════════════════════════
           HERO
         ═══════════════════════════════════════════ */}
      <section id="hero" style={{
        padding: desktop ? "64px 48px 56px" : "48px 24px 40px",
        textAlign: "center",
        background: "linear-gradient(180deg, #f5f3ff 0%, #faf9fe 100%)",
        scrollMarginTop: 56,
      }}>
        <div style={{ maxWidth: 1000, margin: "0 auto" }}>
          <div style={{ display: "flex", flexDirection: desktop ? "row" : "column", alignItems: "center", gap: desktop ? 48 : 0, justifyContent: "center" }}>
            <div style={{ textAlign: desktop ? "right" : "center", flex: 1 }}>
              <img src="/landing-formal-logo.png" alt="One" style={{ height: desktop ? 60 : 48, marginBottom: 16 }} />
              <h1 style={{ fontSize: desktop ? 36 : 26, fontWeight: 800, color: "#1e1b4b", margin: "0 0 12px", lineHeight: 1.3 }}>
                היכרויות לנשים<br />שאוהבות נשים
              </h1>
              <p style={{ fontSize: desktop ? 18 : 15, color: "#64748b", margin: "0 0 8px", lineHeight: 1.6 }}>
                מערכת התאמה מבוססת AI שלומדת להכיר אותך לעומק ומוצאת לך את ה-One.
              </p>
              <p style={{ fontSize: 14, color: "#94a3b8", margin: "0 0 28px", letterSpacing: 0.5 }}>meet, as you are.</p>
              <DownloadButtons />
            </div>
            {desktop && (
              <div style={{ width: 280, height: 280, borderRadius: 20, overflow: "hidden", flexShrink: 0 }}>
                <img src="/landing-women-couple.jpg" alt="" style={{ width: "100%", height: "160%", objectFit: "cover", objectPosition: "center bottom" }} />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
           QUICK OVERVIEW (3 steps with icons)
         ═══════════════════════════════════════════ */}
      <section style={{ padding: desktop ? "56px 48px" : "48px 24px", maxWidth: 1100, margin: "0 auto" }}>
        <h2 style={{ fontSize: desktop ? 28 : 22, fontWeight: 700, color: "#1e1b4b", textAlign: "center", margin: "0 0 8px" }}>בקצרה</h2>
        <p style={{ fontSize: desktop ? 16 : 14, color: "#64748b", textAlign: "center", margin: "0 0 32px" }}>שלושה שלבים פשוטים להתאמה מדויקת</p>
        <div style={{ display: "flex", flexDirection: desktop ? "row" : "column", gap: desktop ? 20 : 16, justifyContent: "center" }}>
          {[
            { icon: "/landing-icon-chat.png", title: "משוחחות", desc: "שיחה טבעית בעברית עם AI שלומד להכיר אותך לעומק." },
            { icon: "/landing-icon-insights.png", title: "מגלות", desc: "מקבלות מפת אישיות מעמיקה - MBTI, סגנון היקשרות, Big Five ועוד." },
            { icon: "/landing-icon-match.png", title: "מתחברות", desc: "מקבלות התאמה מדויקת עם כרטיס אישי שמסביר למה דווקא היא." },
          ].map((step, i) => (
            <div key={i} style={{
              flex: desktop ? 1 : undefined,
              background: "#fff", borderRadius: 16, padding: "24px 20px", textAlign: "center",
              boxShadow: "0 1px 4px rgba(0,0,0,0.04)", border: "1px solid rgba(123, 95, 163, 0.08)",
            }}>
              <img src={step.icon} alt="" style={{ height: 48, marginBottom: 12, objectFit: "contain" }} />
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 8 }}>
                <span style={{ width: 22, height: 22, borderRadius: "50%", background: "#7b5fa3", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700 }}>{i + 1}</span>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: "#1e1b4b", margin: 0 }}>{step.title}</h3>
              </div>
              <p style={{ fontSize: 14, color: "#555", lineHeight: 1.7, margin: 0 }}>{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════
           APP SCREENSHOTS
         ═══════════════════════════════════════════ */}
      <section style={{ padding: desktop ? "56px 48px" : "48px 24px", background: "linear-gradient(180deg, #f0edf8 0%, #faf9fe 100%)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <h2 style={{ fontSize: desktop ? 28 : 22, fontWeight: 700, color: "#1e1b4b", textAlign: "center", margin: "0 0 40px" }}>הצצה לאפליקציה</h2>

          {/* Chat */}
          <div style={{ display: "flex", flexDirection: desktop ? "row" : "column", alignItems: "center", gap: desktop ? 48 : 24, marginBottom: desktop ? 56 : 40 }}>
            <PhoneFrame src="/landing-chat.jpeg" alt="דוגמה לשיחה" />
            <div style={{ textAlign: desktop ? "right" : "center", flex: 1 }}>
              <h3 style={{ fontSize: desktop ? 22 : 18, fontWeight: 700, color: "#1e1b4b", margin: "0 0 10px" }}>שיחה, לא שאלון</h3>
              <p style={{ fontSize: 14, color: "#555", lineHeight: 1.7, margin: 0 }}>ה-AI שלנו מנהל איתך שיחה טבעית בעברית - שואל, מקשיב, ולומד להכיר אותך. לא שאלון ממולא, אלא שיחה אמיתית על מה שחשוב לך בחיים ובקשר.</p>
            </div>
          </div>

          {/* Insights */}
          <div style={{ display: "flex", flexDirection: desktop ? "row-reverse" : "column", alignItems: "center", gap: desktop ? 48 : 24, marginBottom: desktop ? 56 : 40 }}>
            <PhoneFrame src="/landing-insights.jpeg" alt="תובנות אישיות" />
            <div style={{ textAlign: desktop ? "right" : "center", flex: 1 }}>
              <h3 style={{ fontSize: desktop ? 22 : 18, fontWeight: 700, color: "#1e1b4b", margin: "0 0 10px" }}>גלי מה שלא ידעת על עצמך</h3>
              <p style={{ fontSize: 14, color: "#555", lineHeight: 1.7, margin: 0 }}>בסיום השיחה תקבלי מפת אישיות מלאה - טיפוס MBTI, סגנון היקשרות, Big Five, ערכים מובילים ועוד. תובנות אישיות שכתובות בשבילך, לא נוסחאות גנריות.</p>
            </div>
          </div>

          {/* Match card */}
          <div style={{ display: "flex", flexDirection: desktop ? "row" : "column", alignItems: "center", gap: desktop ? 48 : 24 }}>
            <PhoneFrame src="/landing-matchcard.jpeg" alt="כרטיס התאמה" />
            <div style={{ textAlign: desktop ? "right" : "center", flex: 1 }}>
              <h3 style={{ fontSize: desktop ? 22 : 18, fontWeight: 700, color: "#1e1b4b", margin: "0 0 10px" }}>התאמה שמסבירה את עצמה</h3>
              <p style={{ fontSize: 14, color: "#555", lineHeight: 1.7, margin: 0 }}>כשנמצא לך התאמה, תקבלי כרטיס אישי שמסביר למה דווקא היא - מה מחבר ביניכן, מה משלים, ומה מעניין לבדוק ביחד.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
           HOW IT WORKS (full detail)
         ═══════════════════════════════════════════ */}
      <section id="how-it-works" style={{ padding: desktop ? "56px 48px" : "48px 24px", scrollMarginTop: 56 }}>
        <div style={{ maxWidth: 800, margin: "0 auto" }}>
          <h2 style={{ fontSize: desktop ? 28 : 22, fontWeight: 700, color: "#1e1b4b", textAlign: "center", margin: "0 0 8px" }}>איך זה עובד?</h2>
          <p style={{ fontSize: desktop ? 16 : 14, color: "#64748b", textAlign: "center", margin: "0 0 32px" }}>התהליך המלא מהשיחה הראשונה ועד ההתאמה</p>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {processSteps.map((step) => (
              <div key={step.num} style={{
                background: "#fff", border: "1px solid rgba(123, 95, 163, 0.08)", borderRadius: 14, padding: "20px 24px",
                display: "flex", gap: 16, alignItems: "flex-start",
              }}>
                {step.icon && (
                  <img src={step.icon} alt="" style={{ width: 40, height: 40, objectFit: "contain", flexShrink: 0, marginTop: 2 }} />
                )}
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                    <span style={{ width: 28, height: 28, borderRadius: "50%", background: "#7b5fa3", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700, flexShrink: 0 }}>{step.num}</span>
                    <h3 style={{ fontSize: 16, fontWeight: 700, color: "#1e1b4b", margin: 0 }}>{step.title}</h3>
                  </div>
                  <p style={{ fontSize: 14, color: "#555", lineHeight: 1.7, margin: 0 }}>{step.desc}</p>
                  {step.detail && <p style={{ fontSize: 13, color: "#888", lineHeight: 1.6, margin: "8px 0 0" }}>{step.detail}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
           PSYCHOLOGY
         ═══════════════════════════════════════════ */}
      <section id="psychology" style={{ padding: desktop ? "56px 48px" : "48px 24px", background: "linear-gradient(180deg, #f0edf8 0%, #faf9fe 100%)", scrollMarginTop: 56 }}>
        <div style={{ maxWidth: 800, margin: "0 auto" }}>
          <div style={{ display: "flex", flexDirection: desktop ? "row" : "column", alignItems: "center", gap: desktop ? 32 : 16, marginBottom: 32 }}>
            <div style={{ textAlign: desktop ? "right" : "center", flex: 1 }}>
              <h2 style={{ fontSize: desktop ? 28 : 22, fontWeight: 700, color: "#1e1b4b", margin: "0 0 8px" }}>הפסיכולוגיה שמאחורי One</h2>
              <p style={{ fontSize: desktop ? 16 : 14, color: "#64748b", margin: "0 0 12px" }}>המודלים והתיאוריות שעליהם מבוססת ההתאמה</p>
              <p style={{ fontSize: 14, color: "#555", lineHeight: 1.7, margin: 0 }}>
                המערכת משתמשת בשילוב של AI מתקדם ואלגוריתם התאמה שמצליב בין נתונים על בסיס מודלים פסיכולוגיים והתנהגותיים מוכחים.
              </p>
            </div>
            <div style={{ width: desktop ? 200 : 160, height: desktop ? 200 : 160, borderRadius: 16, overflow: "hidden", flexShrink: 0 }}>
              <img src="/landing-woman-thinking.jpg" alt="" style={{ width: "100%", height: "160%", objectFit: "cover", objectPosition: "center bottom" }} />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: desktop ? "1fr 1fr" : "1fr", gap: 16, marginBottom: 32 }}>
            {theories.map((t, i) => (
              <div key={i} style={{
                background: "#fff", borderRadius: 14, padding: "20px",
                border: "1px solid rgba(123, 95, 163, 0.08)",
                borderRight: `4px solid ${t.color}`,
              }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, color: "#1e1b4b", margin: "0 0 8px" }}>{t.title}</h3>
                <p style={{ fontSize: 13, color: "#555", lineHeight: 1.7, margin: 0 }}>{t.desc}</p>
              </div>
            ))}
          </div>

          <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 14, padding: "24px" }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: "#166534", margin: "0 0 12px", textAlign: "center" }}>איך ההתאמה עובדת?</h3>
            <p style={{ fontSize: 14, color: "#3f6212", lineHeight: 1.7, margin: 0, textAlign: "center" }}>
              ההתאמה מבוססת על שילוב חכם בין דמיון (ערכי ליבה קרובים) לבין השלמה (תכונות שמאזנות), לצד התחשבות מלאה בטעם האישי וברצונות שהגדרת. האלגוריתם אומן על דאטה של זוגות אמיתיות כדי ללמוד מה באמת מחבר.
            </p>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
           WHY ONE
         ═══════════════════════════════════════════ */}
      <section style={{ padding: desktop ? "56px 48px" : "48px 24px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <h2 style={{ fontSize: desktop ? 28 : 22, fontWeight: 700, color: "#1e1b4b", textAlign: "center", margin: "0 0 32px" }}>למה One?</h2>
          <div style={{ display: "grid", gridTemplateColumns: desktop ? "1fr 1fr" : "1fr", gap: 16 }}>
            {[
              { emoji: "🎯", title: "איכות, לא כמות", text: "אנחנו לא מציפות אותך בפרופילים. התאמה אחת מדויקת שווה יותר ממאה סוויפים." },
              { emoji: "🧠", title: "מבוססת פסיכולוגיה", text: "ניתוח רב-ממדי על בסיס תיאוריות מוכחות - Big Five, סגנון היקשרות, ערכים ועוד." },
              { emoji: "🔒", title: "פרטיות מלאה", text: "השיחות שלך מאובטחות ומשמשות רק לבניית הפרופיל. לא מפרסמות, לא חולקות." },
              { emoji: "👩‍❤️‍👩", title: "נבנה עבורנו", text: "One תוכננה מהבסיס עבור נשים שמחפשות נשים - לא התאמה שטחית של אפליקציה קיימת." },
            ].map((item, i) => (
              <div key={i} style={{
                display: "flex", gap: 14, alignItems: "flex-start",
                background: "#fff", borderRadius: 14, padding: "18px",
                border: "1px solid rgba(123, 95, 163, 0.08)",
              }}>
                <span style={{ fontSize: 24, flexShrink: 0 }}>{item.emoji}</span>
                <div>
                  <h3 style={{ fontSize: 15, fontWeight: 700, color: "#1e1b4b", margin: "0 0 4px" }}>{item.title}</h3>
                  <p style={{ fontSize: 13, color: "#555", lineHeight: 1.6, margin: 0 }}>{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
           FAQ
         ═══════════════════════════════════════════ */}
      <section id="faq" style={{ padding: desktop ? "56px 48px" : "48px 24px", background: "linear-gradient(180deg, #f0edf8 0%, #faf9fe 100%)", scrollMarginTop: 56 }}>
        <div style={{ maxWidth: 700, margin: "0 auto" }}>
          <h2 style={{ fontSize: desktop ? 28 : 22, fontWeight: 700, color: "#1e1b4b", textAlign: "center", margin: "0 0 32px" }}>שאלות נפוצות</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {faqItems.map((item, i) => (
              <div key={i} style={{ background: "#fff", borderRadius: 12, overflow: "hidden", border: "1px solid rgba(123, 95, 163, 0.08)" }}>
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)} style={{
                  width: "100%", padding: "16px 18px", display: "flex", alignItems: "center", justifyContent: "space-between",
                  background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", textAlign: "right",
                }}>
                  <span style={{ fontSize: 14, fontWeight: 600, color: "#1e1b4b", flex: 1 }}>{item.q}</span>
                  <span style={{ fontSize: 18, color: "#7b5fa3", flexShrink: 0, marginRight: 8, transform: openFaq === i ? "rotate(180deg)" : "rotate(0)", transition: "transform 0.2s", display: "inline-block" }}>&#9660;</span>
                </button>
                {openFaq === i && (
                  <div style={{ padding: "0 18px 16px" }}>
                    <p style={{ fontSize: 13, color: "#555", lineHeight: 1.7, margin: 0 }}>{item.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
           BOTTOM CTA
         ═══════════════════════════════════════════ */}
      <section style={{ padding: desktop ? "56px 48px" : "48px 24px", textAlign: "center", background: "#1e1b4b" }}>
        <h2 style={{ fontSize: desktop ? 28 : 22, fontWeight: 700, color: "#fff", margin: "0 0 8px" }}>מוכנה להתחיל?</h2>
        <p style={{ fontSize: 14, color: "rgba(255,255,255,0.7)", margin: "0 0 28px" }}>הורידי את One והתחילי את המסע</p>
        <DownloadButtons dark />
      </section>

      {/* ═══════════════════════════════════════════
           FOOTER
         ═══════════════════════════════════════════ */}
      <footer style={{ padding: "32px 24px", background: "#16132e", textAlign: "center" }}>
        <div style={{ maxWidth: 800, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 16 }}>
            <img src="/iconOnly.png" alt="One" style={{ height: 28 }} />
            <span style={{ fontSize: 16, fontWeight: 700, color: "#fff", letterSpacing: 1 }}>One</span>
          </div>
          <div style={{ display: "flex", justifyContent: "center", gap: 20, marginBottom: 16, flexWrap: "wrap" }}>
            <a href="/terms.html" target="_blank" rel="noopener noreferrer" style={{ color: "rgba(255,255,255,0.5)", fontSize: 12, textDecoration: "none" }}>תנאי שימוש</a>
            <a href="/privacy.html" target="_blank" rel="noopener noreferrer" style={{ color: "rgba(255,255,255,0.5)", fontSize: 12, textDecoration: "none" }}>מדיניות פרטיות</a>
            <a href="/support.html" target="_blank" rel="noopener noreferrer" style={{ color: "rgba(255,255,255,0.5)", fontSize: 12, textDecoration: "none" }}>תמיכה</a>
          </div>
          <div style={{ display: "flex", justifyContent: "center", gap: 16, marginBottom: 16 }}>
            <a href="https://www.instagram.com/joinone.oneapp" target="_blank" rel="noopener noreferrer" style={{ color: "rgba(255,255,255,0.5)" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
            </a>
            <a href="mailto:one-support@googlegroups.com" style={{ color: "rgba(255,255,255,0.5)" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
            </a>
            <a href="https://wa.me/972549037400" target="_blank" rel="noopener noreferrer" style={{ color: "rgba(255,255,255,0.5)" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            </a>
          </div>
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.35)", margin: "0 0 12px" }}>
            בזוגיות ורוצה לעזור לנו לאמן את One?{" "}
            <span onClick={() => { localStorage.setItem("one_entry_point", "couples"); if (onEntryPointChange) onEntryPointChange("couples"); onContinueToBrowser(); }} style={{ color: "rgba(255,255,255,0.5)", textDecoration: "underline", cursor: "pointer" }}>כנסי לכאן</span>
          </p>
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", margin: 0, letterSpacing: 0.5 }}>One - meet, as you are.</p>
        </div>
      </footer>
    </div>
  );
}
