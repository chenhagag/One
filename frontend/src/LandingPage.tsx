import { useState } from "react";

interface LandingPageProps {
  onContinueToBrowser: () => void;
  entryPoint?: string | null;
  onEntryPointChange?: (ep: string) => void;
}

export default function LandingPage({ onContinueToBrowser, entryPoint, onEntryPointChange }: LandingPageProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const isAndroid = /android/i.test(navigator.userAgent);
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);

  const playStoreUrl = "https://play.google.com/store/apps/details?id=io.joinone.app";

  const faqItems = [
    {
      q: "מה One עושה אחרת מאפליקציות היכרויות אחרות?",
      a: "באפליקציות רגילות את גוללת בפרופילים ומקווה לטוב. ב-One, את משוחחת עם AI שלומד להכיר אותך לעומק — את הערכים שלך, סגנון התקשורת, מה שבאמת חשוב לך בקשר. על בסיס זה אנחנו מחפשות עבורך התאמה אמיתית, לא שטחית."
    },
    {
      q: "השיחה עם ה-AI — על מה מדברים?",
      a: "על מה שמעניין אותך. קריירה, ערכים, מה חשוב לך במערכת יחסים, איך את מתמודדת עם קונפליקטים, מה מצחיק אותך. זו שיחה טבעית בעברית, לא שאלון. ה-AI מקשיב, שואל שאלות המשך, ולומד להכיר אותך."
    },
    {
      q: "כמה זמן לוקחת השיחה?",
      a: "השיחה הראשית לוקחת בערך 20-30 דקות, אבל את יכולה לעצור ולהמשיך בכל זמן. יש גם שני ערוצים נוספים — בדיקת סגנון חשיבה ובדיקת טעם — שמעמיקים את הפרופיל שלך."
    },
    {
      q: "מה קורה אחרי השיחה?",
      a: "אנחנו בונות את פרופיל האישיות שלך — תקבלי תובנות על עצמך (טיפוס MBTI, סגנון היקשרות, Big Five ועוד). במקביל, אנחנו מחפשות לך התאמה במאגר. כשנמצא מישהי מתאימה, נשלח לך תמונה שלה לאישור משיכה, ואז כרטיס התאמה אישי."
    },
    {
      q: "כמה זמן לוקח למצוא התאמה?",
      a: "אנחנו לא מתפשרות על איכות. זה יכול לקחת כמה ימים או כמה שבועות — תלוי במאגר ובמה שאנחנו מחפשות עבורך. נעדכן אותך לאורך כל הדרך."
    },
    {
      q: "האם המידע שלי מאובטח?",
      a: "כן. השיחות שלך נשמרות בצורה מאובטחת ומשמשות רק לבניית פרופיל ההתאמה שלך. אנחנו לא חולקות מידע עם צדדים שלישיים ולא מפרסמות את הנתונים שלך."
    },
    {
      q: "זה בחינם?",
      a: "כן, כרגע One בחינם לחלוטין. אנחנו בגרסה מוקדמת ומתמקדות בבניית קהילה איכותית."
    },
  ];

  const steps = [
    {
      icon: (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#7b5fa3" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
        </svg>
      ),
      title: "משוחחות",
      desc: "שיחה טבעית בעברית עם AI שלומד להכיר אותך — ערכים, סגנון תקשורת, מה חשוב לך בקשר."
    },
    {
      icon: (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#7b5fa3" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4M12 8h.01" />
        </svg>
      ),
      title: "מגלות",
      desc: "מקבלות מפת אישיות מעמיקה — טיפוס MBTI, סגנון היקשרות, ערכים, Big Five ועוד."
    },
    {
      icon: (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#7b5fa3" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
        </svg>
      ),
      title: "מתחברות",
      desc: "מקבלות התאמה מדויקת — פנימית וחיצונית — עם כרטיס אישי שמסביר למה דווקא היא."
    },
  ];

  return (
    <div style={{ minHeight: "100dvh", background: "#faf9fe", direction: "rtl", fontFamily: "Arial, sans-serif" }}>

      {/* ═══ NAVBAR ═══ */}
      <nav style={{
        position: "sticky", top: 0, zIndex: 100,
        background: "rgba(250, 249, 254, 0.92)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)",
        borderBottom: "1px solid rgba(123, 95, 163, 0.08)",
        padding: "12px 20px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <img src="/iconOnly.png" alt="One" style={{ height: 32 }} />
          <span style={{ fontSize: 18, fontWeight: 700, color: "#1e1b4b", letterSpacing: 1 }}>One</span>
        </div>
        <button
          onClick={onContinueToBrowser}
          style={{
            padding: "8px 18px", fontSize: 13, fontWeight: 600,
            background: "transparent", color: "#7b5fa3", border: "1.5px solid #7b5fa3",
            borderRadius: 20, cursor: "pointer", fontFamily: "inherit",
          }}
        >
          התחברי דרך הדפדפן
        </button>
      </nav>

      {/* ═══ HERO ═══ */}
      <section style={{
        padding: "48px 24px 40px",
        textAlign: "center",
        background: "linear-gradient(180deg, #f5f3ff 0%, #faf9fe 100%)",
      }}>
        <img src="/iconOnly.png" alt="One" style={{ height: 72, marginBottom: 20 }} />
        <h1 style={{ fontSize: 28, fontWeight: 800, color: "#1e1b4b", margin: "0 0 12px", lineHeight: 1.3 }}>
          שידוכים שמבינים אותך
        </h1>
        <p style={{ fontSize: 16, color: "#64748b", margin: "0 auto 8px", maxWidth: 360, lineHeight: 1.6 }}>
          מערכת התאמה מבוססת AI, עבור נשים שמחפשות נשים.
        </p>
        <p style={{ fontSize: 14, color: "#94a3b8", margin: "0 0 32px", letterSpacing: 0.5 }}>
          meet, as you are.
        </p>

        {/* Download buttons */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          {/* Google Play */}
          <a
            href={playStoreUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
              width: "100%", maxWidth: 280, padding: "14px 24px", fontSize: 16, fontWeight: 700,
              background: "#1e1b4b", color: "#fff", border: "none", borderRadius: 14,
              cursor: "pointer", fontFamily: "inherit", textDecoration: "none",
              boxShadow: "0 4px 14px rgba(30, 27, 75, 0.25)",
            }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M3.609 1.814L13.792 12 3.61 22.186a.996.996 0 01-.61-.92V2.734a1 1 0 01.609-.92zm10.89 10.893l2.302 2.302-10.937 6.333 8.635-8.635zm3.199-1.252l2.545 1.47a1 1 0 010 1.732l-2.545 1.47-2.532-2.535 2.532-2.137zM5.864 3.455L16.8 9.788l-2.302 2.302-8.634-8.635z" fill="#fff"/>
            </svg>
            הורידי מ-Google Play
          </a>

          {/* Apple — disabled */}
          <div
            style={{
              display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
              width: "100%", maxWidth: 280, padding: "14px 24px", fontSize: 16, fontWeight: 700,
              background: "#e2e0ea", color: "#94a3b8", border: "none", borderRadius: 14,
              fontFamily: "inherit", cursor: "default", position: "relative",
            }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" fill="#94a3b8"/>
            </svg>
            App Store — בקרוב
          </div>

          {/* Browser link */}
          <button
            onClick={onContinueToBrowser}
            style={{
              marginTop: 4, fontSize: 13, fontWeight: 500,
              background: "none", border: "none", color: "#7b5fa3",
              cursor: "pointer", fontFamily: "inherit", textDecoration: "underline",
              padding: "8px",
            }}
          >
            או התחברי דרך הדפדפן
          </button>
        </div>
      </section>

      {/* ═══ HOW IT WORKS ═══ */}
      <section style={{ padding: "48px 24px", maxWidth: 600, margin: "0 auto" }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: "#1e1b4b", textAlign: "center", margin: "0 0 8px" }}>
          איך זה עובד?
        </h2>
        <p style={{ fontSize: 14, color: "#64748b", textAlign: "center", margin: "0 0 32px" }}>
          שלושה שלבים פשוטים להתאמה מדויקת
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          {steps.map((step, i) => (
            <div key={i} style={{
              display: "flex", gap: 16, alignItems: "flex-start",
              background: "#fff", borderRadius: 16, padding: "20px",
              boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
              border: "1px solid rgba(123, 95, 163, 0.08)",
            }}>
              <div style={{
                width: 52, height: 52, borderRadius: 14,
                background: "#f5f3ff", display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0,
              }}>
                {step.icon}
              </div>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                  <span style={{
                    width: 22, height: 22, borderRadius: "50%", background: "#7b5fa3", color: "#fff",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 12, fontWeight: 700,
                  }}>{i + 1}</span>
                  <h3 style={{ fontSize: 16, fontWeight: 700, color: "#1e1b4b", margin: 0 }}>{step.title}</h3>
                </div>
                <p style={{ fontSize: 14, color: "#555", lineHeight: 1.7, margin: 0 }}>{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══ CHAT DEMO ═══ */}
      <section style={{
        padding: "48px 24px",
        background: "linear-gradient(180deg, #f0edf8 0%, #faf9fe 100%)",
      }}>
        <div style={{ maxWidth: 600, margin: "0 auto", textAlign: "center" }}>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: "#1e1b4b", margin: "0 0 8px" }}>
            שיחה, לא שאלון
          </h2>
          <p style={{ fontSize: 14, color: "#64748b", margin: "0 0 28px", lineHeight: 1.6 }}>
            ה-AI שלנו מנהל איתך שיחה טבעית בעברית — שואל, מקשיב, ומגלה את מה שבאמת חשוב לך.
          </p>
          <div style={{
            maxWidth: 300, margin: "0 auto",
            borderRadius: 24, overflow: "hidden",
            boxShadow: "0 8px 32px rgba(123, 95, 163, 0.18)",
            border: "3px solid rgba(123, 95, 163, 0.12)",
          }}>
            <img
              src="/landing-chat.jpeg"
              alt="דוגמה לשיחה עם One"
              style={{ width: "100%", display: "block" }}
            />
          </div>
        </div>
      </section>

      {/* ═══ INSIGHTS ═══ */}
      <section style={{ padding: "48px 24px" }}>
        <div style={{ maxWidth: 600, margin: "0 auto", textAlign: "center" }}>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: "#1e1b4b", margin: "0 0 8px" }}>
            גלי מה שלא ידעת על עצמך
          </h2>
          <p style={{ fontSize: 14, color: "#64748b", margin: "0 0 28px", lineHeight: 1.6 }}>
            בסיום השיחה תקבלי מפת אישיות מלאה — טיפוס MBTI, סגנון היקשרות, Big Five, ערכים מובילים, ועוד.
          </p>
          <div style={{
            maxWidth: 300, margin: "0 auto",
            borderRadius: 24, overflow: "hidden",
            boxShadow: "0 8px 32px rgba(123, 95, 163, 0.18)",
            border: "3px solid rgba(123, 95, 163, 0.12)",
          }}>
            <img
              src="/landing-insights.jpeg"
              alt="תובנות אישיות ב-One"
              style={{ width: "100%", display: "block" }}
            />
          </div>
        </div>
      </section>

      {/* ═══ MATCH CARD ═══ */}
      <section style={{
        padding: "48px 24px",
        background: "linear-gradient(180deg, #f0edf8 0%, #faf9fe 100%)",
      }}>
        <div style={{ maxWidth: 600, margin: "0 auto", textAlign: "center" }}>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: "#1e1b4b", margin: "0 0 8px" }}>
            התאמה שמסבירה את עצמה
          </h2>
          <p style={{ fontSize: 14, color: "#64748b", margin: "0 0 28px", lineHeight: 1.6 }}>
            כשנמצא לך התאמה, תקבלי כרטיס אישי שמסביר למה דווקא היא — מה מחבר ביניכן ומה מעניין לבדוק.
          </p>
          <div style={{
            maxWidth: 300, margin: "0 auto",
            borderRadius: 24, overflow: "hidden",
            boxShadow: "0 8px 32px rgba(123, 95, 163, 0.18)",
            border: "3px solid rgba(123, 95, 163, 0.12)",
          }}>
            <img
              src="/landing-matchcard.jpeg"
              alt="כרטיס התאמה ב-One"
              style={{ width: "100%", display: "block" }}
            />
          </div>
        </div>
      </section>

      {/* ═══ WHY ONE — value props ═══ */}
      <section style={{ padding: "48px 24px" }}>
        <div style={{ maxWidth: 600, margin: "0 auto" }}>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: "#1e1b4b", textAlign: "center", margin: "0 0 32px" }}>
            למה One?
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {[
              { emoji: "🎯", title: "איכות, לא כמות", text: "אנחנו לא מציפות אותך בפרופילים. התאמה אחת מדויקת שווה יותר ממאה סוויפים." },
              { emoji: "🧠", title: "מבוססת פסיכולוגיה", text: "ניתוח אישיות רב-ממדי על בסיס תיאוריות מוכחות — Big Five, סגנון היקשרות, ערכים ועוד." },
              { emoji: "🔒", title: "פרטיות מלאה", text: "השיחות שלך מאובטחות ומשמשות רק לבניית הפרופיל שלך. לא מפרסמות, לא חולקות." },
              { emoji: "👩‍❤️‍👩", title: "נבנה עבורנו", text: "One תוכננה מהבסיס עבור נשים שמחפשות נשים — לא התאמה שטחית של אפליקציה קיימת." },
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

      {/* ═══ FAQ ═══ */}
      <section style={{
        padding: "48px 24px",
        background: "linear-gradient(180deg, #f0edf8 0%, #faf9fe 100%)",
      }}>
        <div style={{ maxWidth: 600, margin: "0 auto" }}>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: "#1e1b4b", textAlign: "center", margin: "0 0 32px" }}>
            שאלות נפוצות
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {faqItems.map((item, i) => (
              <div key={i} style={{
                background: "#fff", borderRadius: 12, overflow: "hidden",
                border: "1px solid rgba(123, 95, 163, 0.08)",
              }}>
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  style={{
                    width: "100%", padding: "16px 18px",
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    background: "none", border: "none", cursor: "pointer",
                    fontFamily: "inherit", textAlign: "right",
                  }}
                >
                  <span style={{ fontSize: 14, fontWeight: 600, color: "#1e1b4b", flex: 1 }}>{item.q}</span>
                  <span style={{
                    fontSize: 18, color: "#7b5fa3", flexShrink: 0, marginRight: 8,
                    transform: openFaq === i ? "rotate(180deg)" : "rotate(0)",
                    transition: "transform 0.2s ease",
                    display: "inline-block",
                  }}>&#9660;</span>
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

      {/* ═══ BOTTOM CTA ═══ */}
      <section style={{
        padding: "48px 24px",
        textAlign: "center",
        background: "#1e1b4b",
      }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: "#fff", margin: "0 0 8px" }}>
          מוכנה להתחיל?
        </h2>
        <p style={{ fontSize: 14, color: "rgba(255,255,255,0.7)", margin: "0 0 28px" }}>
          הורידי את One והתחילי את המסע
        </p>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          <a
            href={playStoreUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
              width: "100%", maxWidth: 280, padding: "14px 24px", fontSize: 16, fontWeight: 700,
              background: "#7b5fa3", color: "#fff", border: "none", borderRadius: 14,
              cursor: "pointer", fontFamily: "inherit", textDecoration: "none",
              boxShadow: "0 4px 14px rgba(123, 95, 163, 0.4)",
            }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M3.609 1.814L13.792 12 3.61 22.186a.996.996 0 01-.61-.92V2.734a1 1 0 01.609-.92zm10.89 10.893l2.302 2.302-10.937 6.333 8.635-8.635zm3.199-1.252l2.545 1.47a1 1 0 010 1.732l-2.545 1.47-2.532-2.535 2.532-2.137zM5.864 3.455L16.8 9.788l-2.302 2.302-8.634-8.635z" fill="#fff"/>
            </svg>
            הורידי מ-Google Play
          </a>
          <div
            style={{
              display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
              width: "100%", maxWidth: 280, padding: "14px 24px", fontSize: 16, fontWeight: 700,
              background: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.4)", border: "1px solid rgba(255,255,255,0.15)",
              borderRadius: 14, fontFamily: "inherit", cursor: "default",
            }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" fill="rgba(255,255,255,0.4)"/>
            </svg>
            App Store — בקרוב
          </div>
          <button
            onClick={onContinueToBrowser}
            style={{
              marginTop: 4, fontSize: 13, fontWeight: 500,
              background: "none", border: "none", color: "rgba(255,255,255,0.6)",
              cursor: "pointer", fontFamily: "inherit", textDecoration: "underline",
              padding: "8px",
            }}
          >
            או התחברי דרך הדפדפן
          </button>
        </div>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer style={{
        padding: "32px 24px",
        background: "#16132e",
        textAlign: "center",
      }}>
        <div style={{ maxWidth: 600, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 16 }}>
            <img src="/iconOnly.png" alt="One" style={{ height: 28 }} />
            <span style={{ fontSize: 16, fontWeight: 700, color: "#fff", letterSpacing: 1 }}>One</span>
          </div>

          <div style={{ display: "flex", justifyContent: "center", gap: 20, marginBottom: 16, flexWrap: "wrap" }}>
            <a href="/terms.html" target="_blank" rel="noopener noreferrer" style={{ color: "rgba(255,255,255,0.5)", fontSize: 12, textDecoration: "none" }}>
              תנאי שימוש
            </a>
            <a href="/privacy.html" target="_blank" rel="noopener noreferrer" style={{ color: "rgba(255,255,255,0.5)", fontSize: 12, textDecoration: "none" }}>
              מדיניות פרטיות
            </a>
            <a href="/support.html" target="_blank" rel="noopener noreferrer" style={{ color: "rgba(255,255,255,0.5)", fontSize: 12, textDecoration: "none" }}>
              תמיכה
            </a>
          </div>

          {/* Social */}
          <div style={{ display: "flex", justifyContent: "center", gap: 16, marginBottom: 16 }}>
            <a
              href="https://www.instagram.com/joinone.oneapp"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "rgba(255,255,255,0.5)" }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
            </a>
            <a
              href="mailto:one-support@googlegroups.com"
              style={{ color: "rgba(255,255,255,0.5)" }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
            </a>
            <a
              href="https://wa.me/972549037400"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "rgba(255,255,255,0.5)" }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
            </a>
          </div>

          {/* Couples link */}
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.35)", margin: "0 0 12px" }}>
            בזוגיות ורוצה לעזור לנו לאמן את One?{" "}
            <span
              onClick={() => {
                localStorage.setItem("one_entry_point", "couples");
                if (onEntryPointChange) onEntryPointChange("couples");
                onContinueToBrowser();
              }}
              style={{ color: "rgba(255,255,255,0.5)", textDecoration: "underline", cursor: "pointer" }}
            >כנסי לכאן</span>
          </p>

          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", margin: 0, letterSpacing: 0.5 }}>
            One — meet, as you are.
          </p>
        </div>
      </footer>
    </div>
  );
}
