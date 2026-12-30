import { useState } from "react";
import "./landing.css";

type Page = "home" | "process" | "science" | "help" | "contact" | "join";
type ViewKey = "chat" | "insight" | "photo" | "card";

const showcaseViews: Record<ViewKey, { screen?: string; art?: string; title: string; alt?: string; line?: string }> = {
  chat: { screen: "/landing/shot2.webp", title: "מתוך האפליקציה · שיחת היכרות", alt: "דוגמה לשיחת היכרות ב-One" },
  insight: { screen: "/landing-insights.jpeg", title: "מתוך האפליקציה · תובנות על עצמי", alt: "תובנות אישיות ב-One" },
  photo: { art: "/landing/together.webp", title: "הטעם שלך", line: "פתוחה להכיר אותה?" },
  card: { screen: "/landing/shot7.webp", title: "מתוך האפליקציה · כרטיס התאמה", alt: "כרטיס ההתאמה לדוגמה של גל וגאיה" },
};

interface Props {
  onContinueToBrowser: () => void;
  entryPoint?: string | null;
  onEntryPointChange?: (ep: string) => void;
}

export default function LandingPage({ onContinueToBrowser, entryPoint, onEntryPointChange }: Props) {
  const [page, setPage] = useState<Page>("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeStep, setActiveStep] = useState<ViewKey>("chat");
  const [showCardDialog, setShowCardDialog] = useState(false);
  const [formStatus, setFormStatus] = useState("");

  const playStoreUrl = "https://play.google.com/store/apps/details?id=io.joinone.app";

  function nav(p: Page) { setPage(p); setMenuOpen(false); window.scrollTo({ top: 0 }); }
  function scrollTo(id: string) { setMenuOpen(false); const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: "smooth" }); }

  const view = showcaseViews[activeStep];

  // ══════════════════════════════════════════════════
  // SHARED: Header + Footer
  // ══════════════════════════════════════════════════

  const navLinks: { label: string; page?: Page; hash?: string }[] = [
    { label: "בית", page: "home" },
    { label: "איך זה עובד", page: "process" },
    { label: "מאחורי הקלעים", page: "science" },
    { label: "שאלות נפוצות", page: "home", hash: "faq" },
    { label: "עזרה", page: "help" },
  ];

  function Header() {
    return (
      <header>
        <div className="wrap head">
          <a className="brand" onClick={() => nav("home")}><img src="/landing/logo.webp" alt="One" /></a>
          <nav className={menuOpen ? "open" : ""} id="main-nav">
            {navLinks.map((l, i) => (
              <a key={i} className={page === l.page && !l.hash ? "active" : ""} onClick={() => { if (l.hash && l.page === "home" && page === "home") { scrollTo(l.hash); } else { nav(l.page || "home"); if (l.hash) setTimeout(() => scrollTo(l.hash), 100); } }}>
                {l.label}
              </a>
            ))}
          </nav>
          <a className="headjoin" onClick={() => nav("join")}>להצטרפות</a>
          <button className="menu-btn" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-label={menuOpen ? "סגירת תפריט" : "פתיחת תפריט"}>
            <span /><span />
          </button>
        </div>
      </header>
    );
  }

  function FooterEl() {
    return (
      <footer>
        <div className="wrap foot">
          <a className="footbrand" onClick={() => nav("home")}><img src="/landing/logo.webp" alt="One" /></a>
          <span>היכרויות בין נשים</span>
          <div className="footlinks">
            <a onClick={() => nav("help")}>עזרה</a>
            <a onClick={() => nav("contact")}>יצירת קשר</a>
            <a onClick={() => nav("join")}>להצטרפות</a>
          </div>
        </div>
      </footer>
    );
  }

  // ══════════════════════════════════════════════════
  // HOME PAGE
  // ══════════════════════════════════════════════════

  function HomePage() {
    return (
      <>
        <section className="hero" id="home">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <div className="topic"><i className="rings" aria-hidden="true" /> היכרויות בין נשים</div>
              <h1>להכיר מישהי<br /><em>בראש שלך.</em></h1>
              <p>את מספרת על עצמך בשיחה עם ה-AI של One. אנחנו לומדות מה חשוב לך ומחפשות עבורך מישהי שתשמחי להכיר.</p>
              <div className="actions">
                <a className="btn primary" onClick={() => nav("join")}>להצטרפות ל-One</a>
                <a className="btn secondary" onClick={() => nav("process")}>איך זה עובד?</a>
              </div>
            </div>
            <div className="art" role="img" aria-label="איור של שתי נשים">
              <div className="arch back" /><div className="arch front"><div className="orb" /><div className="archline" /><div className="archline two" /><img src="/landing/couple.webp" alt="" /></div>
              <i className="spark s1">✦</i><i className="spark s2">✧</i><i className="spark s3">✦</i>
            </div>
          </div>
        </section>

        <div className="ribbon"><div>
          <a onClick={() => { setActiveStep("chat"); scrollTo("step-chat"); }}>שיחת היכרות</a> <b aria-hidden="true">✧</b>
          <a onClick={() => { setActiveStep("insight"); scrollTo("step-insight"); }}>תובנות על עצמי</a> <b aria-hidden="true">✧</b>
          <a onClick={() => { setActiveStep("photo"); scrollTo("step-photo"); }}>אישור תמונה</a> <b aria-hidden="true">✧</b>
          <a onClick={() => { setActiveStep("card"); scrollTo("step-card"); }}>כרטיס התאמה</a>
        </div></div>

        <section className="wrap section" id="process-section">
          <div className="section-heading">
            <div className="kicker">איך זה עובד</div>
            <h2>משיחה אחת <em>להיכרות חדשה.</em></h2>
            <p>כך נראית הדרך שלכן זו אל זו, מהשאלה הראשונה ועד הרגע שבו אתן מתחילות לדבר.</p>
          </div>
          <div className="process-layout">
            <div className="steps">
              {([["chat","מתחילות בשיחה","מה מצחיק אותך? איך את אוהבת להעביר ערב עם מישהי? הצ׳אט שואל ומתעניין גם במה שעולה תוך כדי. יש לך מקום לענות במילים שלך, גם כשהתשובה היא ״זה תלוי״."],["insight","מגלות מה עלה מהשיחה","ב״תובנות על עצמי״ את יכולה לקרוא מה One הבינה עלייך, להעמיק בנושאים שמעניינים אותך ולדייק את מה שחשוב לך שניקח בחשבון."],["photo","בודקות גם את המשיכה","כשעולה אפשרות רלוונטית, כל אחת מקבלת תמונה ומסמנת אם היא פתוחה להיכרות. גם הטעם שלך וגם הבחירה שלה מקבלים מקום לפני שמתקדמות."],["card","מקבלות כרטיס התאמה","כשאנחנו מציעות לכן להכיר, שתיכן מקבלות כרטיס אישי שמספר קצת על כל אחת ועל מה שעשוי לחבר ביניכן. משם אפשר לפתוח שיחה משלכן."]] as const).map(([key, title, text]) => (
                <details key={key} id={`step-${key}`} open={activeStep === key} onClick={(e) => { e.preventDefault(); setActiveStep(key); }}>
                  <summary><span>{title}</span><i /></summary>
                  {activeStep === key && <p>{text}{key === "card" && <><br /><button className="textbtn" onClick={(e) => { e.stopPropagation(); setShowCardDialog(true); }}>לכרטיס לדוגמה של גל וגאיה</button></>}</p>}
                </details>
              ))}
            </div>
            <div className="showcase">
              <div className="show-caption">{view.title}</div>
              {view.screen ? <div className="device"><img src={view.screen} alt={view.alt || ""} /></div> : <div className="illustrated"><img src={view.art} alt="" /><strong>{view.line}</strong></div>}
            </div>
          </div>
          <div className="readmore" style={{ textAlign: "center" }}><a className="btn secondary" onClick={() => nav("process")}>לכל שלבי ההיכרות</a></div>
        </section>

        <section id="psych" className="psych">
          <div className="wrap">
            <div className="kicker">הפסיכולוגיה שמאחורי ההתאמה</div>
            <h2>מה אפשר ללמוד <em>משיחה?</em></h2>
            <p className="intro">איך את מתנהלת ביום-יום, מה חשוב לך ואיך את מרגישה קרובה למישהי. הנה שלוש זוויות שעוזרות לנו לקרוא את השיחה ולחשוב את מי כדאי להכיר לך.</p>
            <div className="psych-grid">
              {[{ img:"thinking", t:"אישיות וקצב חיים", s:"מודל חמש התכונות הגדולות", p:"אחת נטענת מערב עם הרבה אנשים, ואחרת מחכה לשיחה שקטה בשתיים. תכונות כמו מוחצנות ופתיחות עוזרות להבין איך עשוי להיראות הזמן שלכן יחד." },
                { img:"values", t:"מה באמת חשוב לך", s:"מודל הערכים של שוורץ", p:"אם קיבלת הזדמנות לעבור לעיר חדשה, מה יכריע את הכף? התשובה יכולה ללמד כמה משקל את נותנת לעצמאות, לביטחון או לקרבה למשפחה." },
                { img:"together", t:"קרבה ומרחב", s:"תיאוריית ההתקשרות", p:"כשעובר עלייך יום קשה, את רוצה לדבר מיד או צריכה ערב לעצמך? השיחה על הרגעים האלה עוזרת להבין מה נותן לך ביטחון בקשר." }].map((a, i) => (
                <article key={i}><div className="mini"><img src={`/landing/${a.img}.webp`} alt="" /></div><div><h3>{a.t}</h3><span>{a.s}</span><p>{a.p}</p></div></article>
              ))}
            </div>
            <div className="readmore"><a className="btn secondary" onClick={() => nav("science")}>עוד על הפסיכולוגיה של ההתאמה</a></div>
          </div>
        </section>

        <section id="faq" className="wrap faq section">
          <div><div className="kicker">שאלות נפוצות</div><h2>אולי גם את<br /><em>שאלת את עצמך.</em></h2></div>
          <div className="answers">
            {[["כמה זה עולה, ועל מה משלמות?","בשלב הבטא ההצטרפות בחינם. בהמשך מתוכנן תשלום חד-פעמי על הכניסה למאגר ועל החיפוש האישי עבורך. המחיר והתנאים יוצגו לפני ההצטרפות למסלול בתשלום."],["איך מתחשבות בטעם שלי בנשים?","בשיחת ההיכרות אפשר לספר מה מושך אותך. כשעולה מועמדת רלוונטית, את רואה תמונה ובוחרת ״כן״, ״אפשרי״ או ״לא״. גם היא מקבלת הזדמנות לבחור."],["אישרתי תמונה. יש לי התאמה?","אישור תמונה אומר שאת פתוחה לאפשרות. הוא חלק מהחיפוש. כשתהיה הצעה בפועל, יגיע כרטיס התאמה משותף לשתיכן."],["מה היא תראה בכרטיס ההתאמה?","שתיכן רואות את אותו כרטיס. הוא מציג אתכן זו לזו ומספר מה חיבר ביניכן, למשל שפה משותפת או משהו ששתיכן מחפשות בקשר."],["מתי אקבל הצעה להיכרות?","זה תלוי במי שנמצאת כרגע במאגר ובהעדפות של שתיכן. החיפוש ממשיך ברקע גם כשאת מחוץ לאפליקציה, ונעדכן אותך כשתהיה הצעה רלוונטית."]].map(([q,a], i) => (
              <details key={i} open={i === 0}><summary>{q}<i /></summary><p>{a}</p></details>
            ))}
            <div className="readmore"><a onClick={() => nav("help")}>למרכז העזרה</a></div>
          </div>
        </section>
      </>
    );
  }

  // ══════════════════════════════════════════════════
  // PROCESS PAGE
  // ══════════════════════════════════════════════════

  function ProcessPage() {
    const chapters = [
      { id:"part-1", title:"היכרות לעומק", ps:["אנחנו מתחילות בשיחה דינמית כדי להבין מה חשוב לך, איך את מעבדת מידע, מה מניע אותך ומה את מצפה למצוא בקשר. יש מקום לפרטים שקשה לסכם בשורה בפרופיל.","לשיחה שלושה חלקים. מתחילות בהיכרות כללית ובדפוסי האישיות שלך, ממשיכות לסימולציות שעוזרות להבין איך את חושבת, ומסיימות בטעם האישי שלך ובמה שאת מחפשת באישה שתכירי."] },
      { id:"part-2", title:"מיפוי אישיותי", ps:["מתוך השיחה One בונה תמונה של ערכי הליבה שלך, תכונות האופי, הדרך שבה את מתקשרת ומה עוזר לך להתמודד עם רגשות. הדוגמאות והניואנסים שאת משתפת עוזרים לנו לדייק את התמונה.","באזור ״תובנות על עצמי״ תוכלי לקרוא מה עלה מהשיחה ולדייק את מה שחשוב שנבין עלייך."] },
      { id:"part-3", title:"כניסה למאגר ההתאמות", ps:["כשתמונת המצב מספיק מלאה, המאפיינים שלך נכנסים למאגר הפעיל. האלגוריתם משווה בינך לבין נשים במאגר, תוך התחשבות בהעדפות וברצונות של שתיכן. החיפוש ממשיך גם כשאת מחוץ לאפליקציה."] },
      { id:"part-4", title:"בדיקת המשיכה ההדדית", ps:["כשעולה התאמה פסיכולוגית גבוהה, כל אחת מקבלת באופן דיסקרטי את התמונה, השם והגיל של השנייה. את יכולה לסמן ״כן״, ״אפשרי״ או ״לא״.","התמונות נשלחות למועמדת הרלוונטית בשלב האישור. התשובות של שתיכן עוזרות לדייק את ציון ההתאמה הסופי. אישור תמונה הוא שלב בדרך, ואת ההצעה להכיר תקבלי בנפרד."] },
      { id:"part-5", title:"קבלת ההתאמה", ps:["One מציעה לך היכרות אחת בכל פעם. אנחנו מחכות למישהי שיש איתה פוטנציאל לחיבור משמעותי. החיפוש עשוי לקחת זמן, במיוחד כשהמאגר עוד גדל.","כשתימצא התאמה, תקבלי הודעה. שתיכן תראו את אותו כרטיס אישי, עם היכרות קצרה והסבר על מה שעשוי לחבר ביניכן. משם תוכלו להתחיל לדבר בצ׳אט משותף."] },
      { id:"part-6", title:"ואם החיבור לא הצליח?", ps:["אם ניסיתן וגיליתן שזה לא מתאים, נערוך שיחת דיוק קצרה כדי להבין מה עבד ומה פחות, ותחזרו למאגר להמשך החיפוש.","הפידבק שלכן עוזר ל-One להכיר את ההעדפות של כל אחת טוב יותר. ככל שמצטברים משובים מהיכרויות נוספות, אפשר ללמוד גם אילו שיקולים כדאי לשקלל אחרת בהתאמות הבאות."] },
    ];
    return (
      <>
        <section className="subhero"><div className="wrap subgrid"><div>
          <p className="trail"><span onClick={() => nav("home")}>בית</span> / איך זה עובד</p>
          <h1>איך זה <em>עובד?</em></h1>
          <p className="sublead">מהשיחה שבה אנחנו לומדות להכיר אותך, דרך הבחירה בתמונה ועד לכרטיס שאתן מקבלות יחד.</p>
        </div><div className="subart"><img src="/landing/together.webp" alt="" /></div></div></section>
        <div className="wrap reading">
          <aside><p>בעמוד הזה</p><ul>{chapters.map(c => <li key={c.id}><span onClick={() => scrollTo(c.id)}>{c.title}</span></li>)}</ul></aside>
          <div className="chapters">
            {chapters.map(c => <section className="chapter" id={c.id} key={c.id}><h2>{c.title}</h2>{c.ps.map((p,i) => <p key={i}>{p}</p>)}</section>)}
            <div className="readmore"><a className="btn secondary" onClick={() => nav("science")}>לפסיכולוגיה שמאחורי ההתאמה</a></div>
          </div>
        </div>
      </>
    );
  }

  // ══════════════════════════════════════════════════
  // SCIENCE PAGE
  // ══════════════════════════════════════════════════

  function SciencePage() {
    const chapters = [
      { id:"part-1", title:"מודל חמש התכונות הגדולות", ps:["מודל ה-Big Five מתאר אישיות לאורך חמישה ממדים - מוחצנות, מצפוניות, נעימות, פתיחות לחוויות ויציבות רגשית. הם נותנים לנו שפה לדבר על הרגלים והעדפות ביומיום.","למשל, כששתיכן אומרות שאתן אוהבות לצאת, אחת עשויה לדמיין ערב עם חבורה גדולה והשנייה שולחן קטן לשתיים. השיחה עוזרת להבין מה כל אחת אוהבת ביציאה."] },
      { id:"part-2", title:"תיאוריית הערכים של שוורץ", ps:["המודל של שוורץ עוסק בערכי הליבה שמנחים בחירות, ובהם עצמאות, ביטחון, הישגיות ונדיבות. דרך הבחירות שאת מתארת אפשר להבין מה מקבל אצלך עדיפות כששני דברים חשובים מתנגשים.","למשל, הזדמנות לעבור לעיר חדשה יכולה לעורר התלהבות מהחופש שבשינוי, לצד רצון לשמור על קרבה למשפחה. בהתאמה אנחנו מסתכלות על סדר העדיפויות של שתיכן."] },
      { id:"part-3", title:"סגנונות תקשורת ו-MBTI", ps:["אנחנו נעזרות ב-MBTI כתוספת למודלים האחרים. הוא מציע דרך לתאר העדפות בעיבוד מידע וקבלת החלטות. למשל, האם את אוהבת להתחיל בפרטים הקטנים, או להבין קודם את התמונה הגדולה?"] },
      { id:"part-4", title:"חשיבה, רגש והקשר תרבותי", ps:["הניתוח כולל גם את סגנון החשיבה ועיבוד המידע שלך, את האופן שבו את מווסתת רגשות ואת הדרך שבה את מתקשרת כשיש אי-הסכמה. תיאוריית ההתקשרות מוסיפה זווית להבנת הצורך בקרבה ובמרחב.","גם לשפה, להומור ולהקשר החברתי והתרבותי יש מקום. הם עוזרים להבין איך שיחה ביניכן עשויה להרגיש בפועל."] },
      { id:"part-5", title:"איך מחברות את הכול?", ps:["אנחנו מחפשות שילוב של דמיון והשלמה. ערכי ליבה קרובים יכולים לתת בסיס משותף, ותכונות שונות יכולות לאזן זו את זו. לצד אלה, אנחנו משקללות את הטעם האישי, את הרצונות שהגדרת ואת המשוב של שתיכן בשלב התמונות.","כדי לכייל את המשקל שניתן למאפיינים השונים, האלגוריתם אומן על נתונים של זוגות אמיתיים. ההצעה שתקבלי תכלול הסבר אישי על נקודות החיבור שנמצאו ביניכן."] },
    ];
    return (
      <>
        <section className="subhero"><div className="wrap subgrid"><div>
          <p className="trail"><span onClick={() => nav("home")}>בית</span> / מאחורי הקלעים</p>
          <h1>מה עומד מאחורי <em>ההתאמה?</em></h1>
          <p className="sublead">ה-AI מנתח את שיחת ההיכרות ומחלץ ממנה מאפיינים. אלגוריתם ההתאמה משווה בין המאפיינים של שתיכן ומשקלל גם את הטעם, הרצונות והבחירות של כל אחת.</p>
        </div><div className="subart"><img src="/landing/thinking.webp" alt="" /></div></div></section>
        <div className="wrap reading">
          <aside><p>בעמוד הזה</p><ul>{chapters.map(c => <li key={c.id}><span onClick={() => scrollTo(c.id)}>{c.title}</span></li>)}</ul></aside>
          <div className="chapters">
            {chapters.map(c => <section className="chapter" id={c.id} key={c.id}><h2>{c.title}</h2>{c.ps.map((p,i) => <p key={i}>{p}</p>)}</section>)}
            <div className="readmore"><a className="btn secondary" onClick={() => nav("process")}>לשלבי ההיכרות ב-One</a></div>
          </div>
        </div>
      </>
    );
  }

  // ══════════════════════════════════════════════════
  // HELP PAGE
  // ══════════════════════════════════════════════════

  function HelpPage() {
    return (
      <>
        <section className="subhero"><div className="wrap subgrid"><div>
          <p className="trail"><span onClick={() => nav("home")}>בית</span> / עזרה</p>
          <h1>איך אפשר <em>לעזור?</em></h1>
          <p className="sublead">יש לך שאלה על התהליך, משהו שהיית רוצה לשפר או תקלה שנתקלת בה? בחרי מאיפה להתחיל.</p>
        </div><div className="subart"><img src="/landing/values.webp" alt="" /></div></div></section>
        <div className="wrap help-grid">
          <article>
            <h2>שאלות נפוצות</h2>
            <p>תשובות על מחיר, אישור תמונות, זמן ההמתנה וכרטיס ההתאמה.</p>
            <div className="readmore"><a className="btn secondary" onClick={() => { nav("home"); setTimeout(() => scrollTo("faq"), 100); }}>לשאלות ולתשובות</a></div>
          </article>
          <article>
            <h2>לדבר איתנו</h2>
            <p>כתבי לנו משוב, ספרי על תקלה או פני ישירות לצוות בוואטסאפ ובמייל.</p>
            <a className="btn primary" onClick={() => nav("contact")}>למשוב וליצירת קשר</a>
          </article>
        </div>
      </>
    );
  }

  // ══════════════════════════════════════════════════
  // CONTACT PAGE
  // ══════════════════════════════════════════════════

  function ContactPage() {
    return (
      <>
        <section className="subhero"><div className="wrap subgrid"><div>
          <p className="trail"><span onClick={() => nav("home")}>בית</span> / משוב ויצירת קשר</p>
          <h1>אנחנו <em>מקשיבות.</em></h1>
          <p className="sublead">אם משהו עבד לך במיוחד, אם משהו הרגיש פחות מדויק או אם את צריכה עזרה, נשמח לשמוע.</p>
        </div><div className="subart"><img src="/landing/together.webp" alt="" /></div></div></section>
        <div className="wrap contact-grid">
          <section>
            <h2>שליחת משוב</h2>
            <form onSubmit={(e) => {
              e.preventDefault();
              const form = e.target as HTMLFormElement;
              const subject = (form.querySelector("#subject") as HTMLSelectElement).value;
              const message = (form.querySelector("#message") as HTMLTextAreaElement).value;
              const reply = (form.querySelector("#reply") as HTMLInputElement).value;
              const mailto = `mailto:one-support@googlegroups.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message + (reply ? `\n\nמייל לחזרה: ${reply}` : ""))}`;
              window.open(mailto, "_self");
              setFormStatus("הודעתך תישלח דרך תוכנת המייל שלך.");
            }}>
              <label htmlFor="subject">על מה תרצי לכתוב?</label>
              <select id="subject" required><option value="">בחרי נושא</option><option>משוב על חוויית השימוש</option><option>שאלה על ההתאמות</option><option>דיווח על תקלה</option><option>משהו אחר</option></select>
              <label htmlFor="message">ההודעה שלך</label>
              <textarea id="message" required rows={5} maxLength={4000} />
              <label htmlFor="reply">מייל לחזרה <small>(רשות)</small></label>
              <input id="reply" type="email" dir="ltr" autoComplete="email" />
              <button className="btn primary" type="submit">שליחה</button>
              {formStatus && <p role="status">{formStatus}</p>}
            </form>
          </section>
          <aside className="direct">
            <h2>פנייה ישירה</h2>
            <p>בחרי איך נוח לך לדבר עם הצוות.</p>
            <a className="channel" href="https://wa.me/972549037400" target="_blank" rel="noopener noreferrer">פנייה ב-WhatsApp</a>
            <a className="channel" href="mailto:one-support@googlegroups.com">כתיבה במייל</a>
          </aside>
        </div>
      </>
    );
  }

  // ══════════════════════════════════════════════════
  // JOIN PAGE
  // ══════════════════════════════════════════════════

  function JoinPage() {
    return (
      <>
        <section className="subhero"><div className="wrap subgrid"><div>
          <p className="trail"><span onClick={() => nav("home")}>בית</span> / הצטרפות</p>
          <h1>מצטרפת <em>ל-One?</em></h1>
          <p className="sublead">הורידי את האפליקציה למכשיר שלך והתחילי בשיחת היכרות.</p>
        </div><div className="subart"><img src="/landing/couple.webp" alt="" /></div></div></section>
        <div className="wrap joinbox">
          <h2>הורדת האפליקציה</h2>
          <div className="stores">
            <div className="disabled">
              <span>הורדה לאייפון</span>
              <strong>App Store</strong>
              <span style={{ fontSize: ".75rem", opacity: .7 }}>בקרוב</span>
            </div>
            <a href={playStoreUrl} target="_blank" rel="noopener noreferrer">
              <span>הורדה לאנדרואיד</span>
              <strong>Google Play</strong>
            </a>
          </div>
          <button className="browserlink" onClick={onContinueToBrowser}>המשיכי בדפדפן</button>
        </div>
      </>
    );
  }

  // ══════════════════════════════════════════════════
  // RENDER
  // ══════════════════════════════════════════════════

  return (
    <div className="landing">
      <Header />
      <main>
        {page === "home" && <HomePage />}
        {page === "process" && <ProcessPage />}
        {page === "science" && <SciencePage />}
        {page === "help" && <HelpPage />}
        {page === "contact" && <ContactPage />}
        {page === "join" && <JoinPage />}
      </main>
      <FooterEl />

      {showCardDialog && (
        <div className="dialog-overlay" onClick={() => setShowCardDialog(false)}>
          <div className="dialog-box" onClick={(e) => e.stopPropagation()}>
            <div className="dialogbar"><strong>כרטיס התאמה לדוגמה</strong><button onClick={() => setShowCardDialog(false)}>×</button></div>
            <img src="/landing/shot7.webp" alt="כרטיס ההתאמה של גל וגאיה" />
          </div>
        </div>
      )}
    </div>
  );
}
