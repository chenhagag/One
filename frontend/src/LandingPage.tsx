import { useState, useEffect, useRef } from "react";
import "./landing.css";

interface LandingPageProps {
  onContinueToBrowser: () => void;
  entryPoint?: string | null;
  onEntryPointChange?: (ep: string) => void;
}

type ViewKey = "chat" | "insight" | "photo" | "card";
const showcaseViews: Record<ViewKey, { screen?: string; art?: string; title: string; alt?: string; line?: string }> = {
  chat: { screen: "/landing/shot2.webp", title: "מתוך האפליקציה · שיחת היכרות", alt: "דוגמה לשיחת היכרות ב-One" },
  insight: { screen: "/landing-insights.jpeg", title: "מתוך האפליקציה · תובנות על עצמי", alt: "תובנות אישיות ב-One" },
  photo: { art: "/landing/together.webp", title: "הטעם שלך", line: "פתוחה להכיר אותה?" },
  card: { screen: "/landing/shot7.webp", title: "מתוך האפליקציה · כרטיס התאמה", alt: "כרטיס ההתאמה לדוגמה של גל וגאיה" },
};

export default function LandingPage({ onContinueToBrowser, entryPoint, onEntryPointChange }: LandingPageProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeStep, setActiveStep] = useState<ViewKey>("chat");
  const [showCardDialog, setShowCardDialog] = useState(false);

  const playStoreUrl = "https://play.google.com/store/apps/details?id=io.joinone.app";

  function toggleStep(key: ViewKey) {
    setActiveStep(key);
  }

  const view = showcaseViews[activeStep];

  return (
    <div className="landing">
      {/* ══ HEADER ══ */}
      <header>
        <div className="wrap head">
          <a className="brand" href="#home" onClick={(e) => { e.preventDefault(); document.getElementById("home")?.scrollIntoView({ behavior: "smooth" }); }}>
            <img src="/landing/logo.webp" alt="One" />
          </a>
          <nav className={menuOpen ? "open" : ""}>
            <a href="#home" onClick={() => setMenuOpen(false)}>בית</a>
            <a href="#process" onClick={() => setMenuOpen(false)}>איך זה עובד</a>
            <a href="#psych" onClick={() => setMenuOpen(false)}>הפסיכולוגיה</a>
            <a href="#faq" onClick={() => setMenuOpen(false)}>שאלות נפוצות</a>
          </nav>
          <a className="headjoin" href="#join" onClick={(e) => { e.preventDefault(); onContinueToBrowser(); }}>להצטרפות</a>
          <button className="menu-btn" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-label={menuOpen ? "סגירת תפריט" : "פתיחת תפריט"}>
            <span /><span /><span />
          </button>
        </div>
      </header>

      <main>
        {/* ══ HERO ══ */}
        <section className="hero" id="home">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <div className="topic">
                <i className="rings" aria-hidden="true" /> היכרויות בין נשים
              </div>
              <h1>להכיר מישהי<br /><em>בראש שלך.</em></h1>
              <p>את מספרת על עצמך בשיחה עם ה-AI של One. אנחנו לומדות מה חשוב לך ומחפשות עבורך מישהי שתשמחי להכיר.</p>
              <div className="actions" id="join">
                <a className="btn primary" href={playStoreUrl} target="_blank" rel="noopener noreferrer">
                  <i className="play" aria-hidden="true" />הורדה לאנדרואיד
                </a>
                <a className="btn secondary" href="#" onClick={(e) => { e.preventDefault(); onContinueToBrowser(); }}>
                  <i className="globe" aria-hidden="true" />הצטרפות מהדפדפן
                </a>
              </div>
              <small>עם אייפון? עד שהאפליקציה תגיע ל-App Store, אפשר להצטרף מהדפדפן.</small>
            </div>
            <div className="art" role="img" aria-label="איור של שתי נשים יושבות קרוב ומביטות זו בזו">
              <div className="arch back" />
              <div className="arch front">
                <div className="orb" />
                <div className="archline" />
                <div className="archline two" />
                <img src="/landing/couple.webp" alt="" />
              </div>
              <i className="spark s1">✦</i>
              <i className="spark s2">✧</i>
              <i className="spark s3">✦</i>
            </div>
          </div>
        </section>

        {/* ══ RIBBON ══ */}
        <div className="ribbon">
          <div>
            <a href="#step-chat" onClick={() => toggleStep("chat")}>שיחת היכרות</a>
            <b aria-hidden="true">✧</b>
            <a href="#step-insight" onClick={() => toggleStep("insight")}>תובנות על עצמי</a>
            <b aria-hidden="true">✧</b>
            <a href="#step-photo" onClick={() => toggleStep("photo")}>אישור תמונה</a>
            <b aria-hidden="true">✧</b>
            <a href="#step-card" onClick={() => toggleStep("card")}>כרטיס התאמה</a>
          </div>
        </div>

        {/* ══ PROCESS ══ */}
        <section className="wrap section" id="process">
          <div className="section-heading">
            <div className="kicker">איך זה עובד</div>
            <h2>משיחה אחת <em>להיכרות חדשה.</em></h2>
            <p>כך נראית הדרך שלכן זו אל זו, מהשאלה הראשונה ועד הרגע שבו אתן מתחילות לדבר.</p>
          </div>
          <div className="process-layout">
            <div className="steps">
              <details open={activeStep === "chat"} onClick={(e) => { e.preventDefault(); toggleStep("chat"); }}>
                <summary><span>מתחילות בשיחה</span><i /></summary>
                {activeStep === "chat" && <p>מה מצחיק אותך? איך את אוהבת להעביר ערב עם מישהי? הצ׳אט שואל ומתעניין גם במה שעולה תוך כדי. יש לך מקום לענות במילים שלך, גם כשהתשובה היא ״זה תלוי״.</p>}
              </details>
              <details open={activeStep === "insight"} onClick={(e) => { e.preventDefault(); toggleStep("insight"); }}>
                <summary><span>מגלות מה עלה מהשיחה</span><i /></summary>
                {activeStep === "insight" && <p>ב״תובנות על עצמי״ את יכולה לקרוא מה One הבינה עלייך, להעמיק בנושאים שמעניינים אותך ולדייק את מה שחשוב לך שניקח בחשבון.</p>}
              </details>
              <details open={activeStep === "photo"} onClick={(e) => { e.preventDefault(); toggleStep("photo"); }}>
                <summary><span>בודקות גם את המשיכה</span><i /></summary>
                {activeStep === "photo" && <p>כשעולה אפשרות רלוונטית, כל אחת מקבלת תמונה ומסמנת אם היא פתוחה להיכרות. גם הטעם שלך וגם הבחירה שלה מקבלים מקום לפני שמתקדמות.</p>}
              </details>
              <details open={activeStep === "card"} onClick={(e) => { e.preventDefault(); toggleStep("card"); }}>
                <summary><span>מקבלות כרטיס התאמה</span><i /></summary>
                {activeStep === "card" && (
                  <p>כשאנחנו מציעות לכן להכיר, שתיכן מקבלות כרטיס אישי שמספר קצת על כל אחת ועל מה שעשוי לחבר ביניכן. משם אפשר לפתוח שיחה משלכן.
                    <br /><button className="textbtn" onClick={(e) => { e.stopPropagation(); setShowCardDialog(true); }}>לכרטיס לדוגמה של גל וגאיה</button>
                  </p>
                )}
              </details>
            </div>
            <div className="showcase">
              <div className="show-caption">{view.title}</div>
              {view.screen ? (
                <div className="device">
                  <img src={view.screen} alt={view.alt || ""} />
                </div>
              ) : (
                <div className="illustrated">
                  <img src={view.art} alt="" />
                  <strong>{view.line}</strong>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ══ PSYCHOLOGY ══ */}
        <section id="psych" className="psych">
          <div className="wrap">
            <div className="kicker">הפסיכולוגיה שמאחורי ההתאמה</div>
            <h2>מה אפשר ללמוד <em>משיחה?</em></h2>
            <p className="intro">איך את מתנהלת ביום-יום, מה חשוב לך ואיך את מרגישה קרובה למישהי. הנה שלוש זוויות שעוזרות לנו לקרוא את השיחה ולחשוב את מי כדאי להכיר לך.</p>
            <div className="psych-grid">
              <article>
                <div className="mini"><img src="/landing/thinking.webp" alt="" /></div>
                <div>
                  <h3>אישיות וקצב חיים</h3>
                  <span>מודל חמש התכונות הגדולות</span>
                  <p>אחת נטענת מערב עם הרבה אנשים, ואחרת מחכה לשיחה שקטה בשתיים. תכונות כמו מוחצנות ופתיחות עוזרות להבין איך עשוי להיראות הזמן שלכן יחד.</p>
                </div>
              </article>
              <article>
                <div className="mini"><img src="/landing/values.webp" alt="" /></div>
                <div>
                  <h3>מה באמת חשוב לך</h3>
                  <span>מודל הערכים של שוורץ</span>
                  <p>אם קיבלת הזדמנות לעבור לעיר חדשה, מה יכריע את הכף? התשובה יכולה ללמד כמה משקל את נותנת לעצמאות, לביטחון או לקרבה למשפחה.</p>
                </div>
              </article>
              <article>
                <div className="mini"><img src="/landing/together.webp" alt="" /></div>
                <div>
                  <h3>קרבה ומרחב</h3>
                  <span>תיאוריית ההתקשרות</span>
                  <p>כשעובר עלייך יום קשה, את רוצה לדבר מיד או צריכה ערב לעצמך? השיחה על הרגעים האלה עוזרת להבין מה נותן לך ביטחון בקשר.</p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* ══ FAQ ══ */}
        <section id="faq" className="wrap faq section">
          <div>
            <div className="kicker">שאלות נפוצות</div>
            <h2>אולי גם את<br /><em>שאלת את עצמך.</em></h2>
          </div>
          <div className="answers">
            <details open>
              <summary>כמה זה עולה, ועל מה משלמות?<i /></summary>
              <p>בשלב הבטא ההצטרפות בחינם. בהמשך מתוכנן תשלום חד-פעמי על הכניסה למאגר ועל החיפוש האישי עבורך. המחיר והתנאים יוצגו לפני ההצטרפות למסלול בתשלום.</p>
            </details>
            <details>
              <summary>איך מתחשבות בטעם שלי בנשים?<i /></summary>
              <p>בשיחת ההיכרות אפשר לספר מה מושך אותך. כשעולה מועמדת רלוונטית, את רואה תמונה ובוחרת ״כן״, ״אפשרי״ או ״לא״. גם היא מקבלת הזדמנות לבחור.</p>
            </details>
            <details>
              <summary>אישרתי תמונה. יש לי התאמה?<i /></summary>
              <p>אישור תמונה אומר שאת פתוחה לאפשרות. הוא חלק מהחיפוש. כשתהיה הצעה בפועל, יגיע כרטיס התאמה משותף לשתיכן.</p>
            </details>
            <details>
              <summary>מה היא תראה בכרטיס ההתאמה?<i /></summary>
              <p>שתיכן רואות את אותו כרטיס. הוא מציג אתכן זו לזו ומספר מה חיבר ביניכן, למשל שפה משותפת או משהו ששתיכן מחפשות בקשר.</p>
              <button className="textbtn" onClick={() => setShowCardDialog(true)}>לכרטיס לדוגמה של גל וגאיה</button>
            </details>
            <details>
              <summary>מתי אקבל הצעה להיכרות?<i /></summary>
              <p>זה תלוי במי שנמצאת כרגע במאגר ובהעדפות של שתיכן. החיפוש ממשיך ברקע גם כשאת מחוץ לאפליקציה, ונעדכן אותך כשתהיה הצעה רלוונטית.</p>
            </details>
          </div>
        </section>
      </main>

      {/* ══ CONTACT ══ */}
      <section className="wrap section" id="contact" style={{ paddingBlock: "50px 60px" }}>
        <div className="section-heading">
          <div className="kicker">צרי קשר</div>
          <h2>נשמח <em>לשמוע ממך.</em></h2>
          <p>שאלה, רעיון, או סתם רוצה לספר לנו משהו - אנחנו כאן.</p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 480, margin: "2rem auto 0", direction: "rtl" }}>
          <input
            id="contact-name"
            type="text"
            placeholder="השם שלך"
            style={{ padding: "12px 16px", borderRadius: 10, border: "1px solid var(--line)", fontSize: "1rem", fontFamily: "inherit", background: "#fff" }}
          />
          <input
            id="contact-email"
            type="email"
            placeholder="כתובת מייל"
            style={{ padding: "12px 16px", borderRadius: 10, border: "1px solid var(--line)", fontSize: "1rem", fontFamily: "inherit", background: "#fff", direction: "ltr", textAlign: "right" }}
          />
          <textarea
            id="contact-msg"
            placeholder="מה רצית לשתף?"
            rows={4}
            style={{ padding: "12px 16px", borderRadius: 10, border: "1px solid var(--line)", fontSize: "1rem", fontFamily: "inherit", background: "#fff", resize: "vertical" }}
          />
          <button
            className="btn primary"
            style={{ alignSelf: "center" }}
            onClick={() => {
              const name = (document.getElementById("contact-name") as HTMLInputElement).value.trim();
              const email = (document.getElementById("contact-email") as HTMLInputElement).value.trim();
              const msg = (document.getElementById("contact-msg") as HTMLTextAreaElement).value.trim();
              if (!msg) return;
              const subject = encodeURIComponent("פנייה מדף הנחיתה" + (name ? ` - ${name}` : ""));
              const body = encodeURIComponent((name ? `שם: ${name}\n` : "") + (email ? `מייל: ${email}\n\n` : "\n") + msg);
              window.open(`mailto:one-support@googlegroups.com?subject=${subject}&body=${body}`, "_self");
            }}
          >
            שליחה
          </button>
          <div style={{ display: "flex", justifyContent: "center", gap: 24, marginTop: 8 }}>
            <a href="mailto:one-support@googlegroups.com" style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--muted)", fontSize: ".9rem" }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
              מייל
            </a>
            <a href="https://wa.me/972549037400" target="_blank" rel="noopener noreferrer" style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--muted)", fontSize: ".9rem" }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#25D366"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* ══ FOOTER ══ */}
      <footer>
        <div className="wrap foot">
          <img src="/landing/logo.webp" alt="One" />
          <span>היכרויות בין נשים</span>
          <div style={{ marginInlineStart: "auto", display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <a className="btn primary" href={playStoreUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: ".85rem", minHeight: 42, padding: ".4rem 1rem" }}>
              <i className="play" aria-hidden="true" />Google Play
            </a>
            <a className="btn secondary" href="#" onClick={(e) => { e.preventDefault(); onContinueToBrowser(); }} style={{ fontSize: ".85rem", minHeight: 42, padding: ".4rem 1rem" }}>
              <i className="globe" aria-hidden="true" />המשך מהדפדפן
            </a>
          </div>
        </div>
      </footer>

      {/* ══ CARD DIALOG ══ */}
      {showCardDialog && (
        <div className="dialog-overlay" onClick={() => setShowCardDialog(false)}>
          <div className="dialog-box" onClick={(e) => e.stopPropagation()}>
            <div className="dialogbar">
              <strong>כרטיס התאמה לדוגמה</strong>
              <button onClick={() => setShowCardDialog(false)} aria-label="סגירה">×</button>
            </div>
            <img src="/landing/shot7.webp" alt="כרטיס ההתאמה של גל וגאיה" />
          </div>
        </div>
      )}
    </div>
  );
}
