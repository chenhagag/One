import { useState } from "react";
import "./landing.css";

type Page = "home" | "process" | "science" | "help" | "contact" | "join" | "matchcard";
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
  const [formStatus, setFormStatus] = useState("");

  const playStoreUrl = "https://play.google.com/store/apps/details?id=io.joinone.app";
  const appStoreUrl = "https://apps.apple.com/il/app/one-%D7%94%D7%99%D7%9B%D7%A8%D7%95%D7%99%D7%95%D7%AA-%D7%9C%D7%A0%D7%A9%D7%99%D7%9D/id6831169126";

  function nav(p: Page) { setPage(p); setMenuOpen(false); window.scrollTo({ top: 0 }); }
  function scrollTo(id: string) { setMenuOpen(false); const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: "smooth" }); }

  const view = showcaseViews[activeStep];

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
          <nav className={menuOpen ? "open" : ""}>
            {navLinks.map((l, i) => (
              <a key={i} className={page === l.page && !l.hash ? "active" : ""} onClick={() => { if (l.hash && l.page === "home" && page === "home") scrollTo(l.hash); else { nav(l.page || "home"); if (l.hash) setTimeout(() => scrollTo(l.hash), 100); } }}>{l.label}</a>
            ))}
          </nav>
          <div className="download-links" role="group" aria-label="הורדת האפליקציה">
            <span className="download-label">הורדה</span>
            <a href={appStoreUrl} target="_blank" rel="noopener noreferrer" aria-label="הורדת One לאייפון"><img className="store-symbol" src="/landing/apple.svg" width="18" height="18" alt="" />לאייפון</a>
            <a href={playStoreUrl} target="_blank" rel="noopener noreferrer" aria-label="הורדת One לאנדרואיד"><img className="store-symbol" src="/landing/google-play.svg" width="18" height="18" alt="" />לאנדרואיד</a>
          </div>
          <button className="menu-btn" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-label={menuOpen ? "סגירת תפריט" : "פתיחת תפריט"}><span /><span /></button>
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

  // ══ HOME ══
  function HomePage() {
    return (
      <>
        <section className="hero" id="home"><div className="wrap hero-grid"><div className="hero-copy">
          <div className="topic"><i className="rings" aria-hidden="true" /> היכרויות בין נשים</div>
          <h1>להכיר מישהי<br /><em>בראש שלך.</em></h1>
          <p>בשיחת היכרות עם ה-AI של One את מספרת מי את ומה את מחפשת בבת זוג. אנחנו בוחנות את האישיות, הערכים, סגנון החיים וההעדפות של שתיכן, ומציעות היכרות כשיש בסיס להתאמה הדדית.</p>
          <div className="actions"><a className="btn primary" onClick={() => nav("join")}>להצטרפות ל-One</a><a className="btn secondary" onClick={() => nav("process")}>איך זה עובד?</a></div>
        </div><div className="art portrait" role="img" aria-label="שתי נשים מביטות זו בזו, עם טבעת One ברקע"><div className="arch back" /><img className="portrait-ring" src="/landing/one-ring.webp" width="775" height="797" alt="" /><div className="arch front"><i className="portrait-orbit" /><img src="/landing/couple.webp" alt="" width="580" height="376" /></div></div></div></section>

        <div className="ribbon"><div>
          <a onClick={() => { setActiveStep("chat"); scrollTo("step-chat"); }}>שיחת היכרות</a> <b className="divider" aria-hidden="true" />
          <a onClick={() => { setActiveStep("insight"); scrollTo("step-insight"); }}>תובנות על עצמי</a> <b className="divider" aria-hidden="true" />
          <a onClick={() => { setActiveStep("photo"); scrollTo("step-photo"); }}>אישור תמונה</a> <b className="divider" aria-hidden="true" />
          <a onClick={() => { setActiveStep("card"); scrollTo("step-card"); }}>כרטיס התאמה</a>
        </div></div>

        <section className="wrap section" id="process-section"><div className="section-heading">
          <div className="kicker">איך זה עובד</div>
          <h2>קודם נכיר אותך. <em>אחר כך נכיר ביניכן</em></h2>
          <p>ארבעה שלבים, משיחת ההיכרות האישית ועד להצעה להכיר.</p>
        </div><div className="process-layout"><div className="steps">
          {([
            ["chat","מתחילות בשיחה","בהתחלה נדבר על מה שחשוב לך בקשר ועל האופן שבו את מתנהלת בתוכו. בהמשך נציג מצבים לדוגמה ונשאל איך היית ניגשת אליהם ומה היית לוקחת בחשבון. בחלק האחרון נתמקד בטעם שלך בנשים, במה שאת מחפשת בבת זוג ובמה שמבחינתך הכרחי לקשר."],
            ["insight","מגלות מה עלה מהשיחה","ב״תובנות על עצמי״ את יכולה לקרוא מה One הבינה עלייך, להעמיק בנושאים שמעניינים אותך ולדייק את מה שחשוב לך שניקח בחשבון."],
            ["photo","בודקות גם את המשיכה","ההתאמה מתחילה באישיות, אבל אי אפשר לוותר גם על המשיכה. לפני שנציע לכן להכיר, כל אחת מכן תראה תמונה של השנייה ותוכל לסמן אם היא פתוחה להיכרות. נתקדם רק כשיש עניין משני הצדדים."],
            ["card","מקבלות כרטיס התאמה","אם בחרתן בכרטיס אישי, שתיכן מקבלות אותו יחד עם ההצעה להכיר. הוא מספר קצת על כל אחת ועל מה שעשוי לחבר ביניכן. אפשר גם לקבל היכרות עם הודעה כללית."],
          ] as const).map(([key, title, text]) => (
            <details key={key} id={`step-${key}`} open={activeStep === key} onClick={(e) => { e.preventDefault(); setActiveStep(key); }}>
              <summary><span>{title}</span><i /></summary>
              {activeStep === key && <p>{text}{key === "card" && <> <a className="inline-link" onClick={(e) => { e.stopPropagation(); nav("matchcard"); }}>איך עובד האישור לכרטיס?</a></>}</p>}
            </details>
          ))}
        </div><div className="showcase">
          <div className="show-caption">{view.title}</div>
          {view.screen ? <div className="device"><img src={view.screen} alt={view.alt || ""} /></div> : <div className="illustrated"><img src={view.art} alt="" /><strong>{view.line}</strong></div>}
        </div></div><div className="readmore" style={{ textAlign: "center" }}><a className="btn secondary" onClick={() => nav("process")}>לכל שלבי ההיכרות</a></div></section>

        {/* STORY */}
        <section className="story wrap" aria-labelledby="story-title"><div>
          <div className="kicker">למה בנינו את One</div>
          <h2 id="story-title">הלוואי שמישהי<br /><em>הייתה מכירה בינינו.</em></h2>
        </div><div>
          <p>בקהילה קטנה קל להגיע לרגע שבו נדמה שכבר ראית את כולן. אבל גם אם הפנים שלה מוכרות לך, כמה את כבר יודעת על מי שהיא?</p>
          <p>הרעיון ל-One נולד בהשראת ״חתונה ממבט ראשון״. רצינו להכיר כל אחת לעומק, ואז לבחון כל חיבור משני הצדדים. יכול להיות שיש בה בדיוק את מה שאת מחפשת. חשוב לנו לבדוק גם מה היא מבקשת בבת זוג, ומה מתוך זה היא יכולה למצוא אצלך.</p>
          <p>לשם כך העמקנו במחקר על אישיות, ערכים ודפוסי התקשרות. המודלים האלה מנחים את השאלות שלנו ואת האופן שבו אנחנו משוות בין שתי שיחות היכרות. אנחנו בודקות, למשל, איך כל אחת מכן אוהבת לתקשר, אילו החלטות בחיים עומדות לפניה ומה מבחינתה הכרחי בקשר. כך, כשאנחנו מציעות לכן להכיר, אנחנו יכולות גם להסביר למה דווקא אתן.</p>
        </div></section>

        {/* PSYCH */}
        <section id="psych" className="psych"><div className="wrap">
          <div className="kicker">הפסיכולוגיה שמאחורי ההתאמה</div>
          <h2>מה אפשר ללמוד <em>משיחה?</em></h2>
          <p className="intro">איך את מתנהלת ביום-יום, מה חשוב לך ואיך את מרגישה קרובה למישהי. שלוש זוויות מחקריות עוזרות לנו להבין מה עומד מאחורי התשובות שלך. בפיתוח של One הזמנו זוגות אמיתיים להשתמש במערכת כאילו הם מחפשים זוגיות, ובדקנו אם היא תציע להכיר ביניהם.</p>
          <div className="psych-grid">
            {[{ img:"thinking", t:"אישיות וקצב חיים", s:"מודל חמש התכונות הגדולות", p:"אחת נטענת מערב עם הרבה אנשים, ואחרת מחכה לשיחה שקטה בשתיים. תכונות כמו מוחצנות ופתיחות עוזרות להבין איך עשוי להיראות הזמן שלכן יחד." },
              { img:"values", t:"מה באמת חשוב לך", s:"מודל הערכים של שוורץ", p:"אם קיבלת הזדמנות לעבור לעיר חדשה, מה יכריע את הכף? התשובה יכולה ללמד כמה משקל את נותנת לעצמאות, לביטחון או לקרבה למשפחה." },
              { img:"together", t:"קרבה ומרחק", s:"תיאוריית ההתקשרות", p:"כשעובר עלייך יום קשה, את רוצה לדבר מיד או צריכה ערב לעצמך? השיחה על הרגעים האלה עוזרת להבין מה נותן לך ביטחון בקשר." }].map((a, i) => (
              <article key={i}><div className="mini"><img src={`/landing/${a.img}.webp`} alt="" /></div><div><h3>{a.t}</h3><span>{a.s}</span><p>{a.p}</p></div></article>
            ))}
          </div>
          <div className="readmore"><a className="btn secondary" onClick={() => nav("science")}>עוד על שיטת ההתאמה של One</a></div>
        </div></section>

        {/* FAQ */}
        <section id="faq" className="wrap faq section"><div><div className="kicker">שאלות נפוצות</div><h2>מה חשוב <em>לדעת?</em></h2></div><div className="answers">
          {[
            ["כמה עולה להצטרף ל-One?","כרגע ההצטרפות והחיפוש בחינם. בהמשך אנחנו מתכננות דמי כניסה חד-פעמיים למאגר, עם תחילת החיפוש האישי. התשלום יממן את ניתוח שיחת ההיכרות ואת החיפוש המתמשך בעזרת AI. כך נוכל להפעיל את One בלי פרסומות ולהציע לכולן את אותן אפשרויות היכרות."],
            ["כמה זמן לוקח לקבל התאמה?","משך ההמתנה תלוי במי שפנויה להיכרות עכשיו, במה שחשוב לכל אחת מכן ובטווחי הגיל והמרחק שמתאימים לשתיכן. יש מי שכבר קיבלה כמה הצעות ויש מי שעדיין מחכה לראשונה. אנחנו ממשיכות לחפש גם בשבוע שקט. חשוב לנו לא להציע היכרות סתם, אלא רק כשיש בסיס אמיתי לחיבור - ולכן לפעמים צריך קצת סבלנות. אנחנו עובדות כל הזמן על להגדיל את המאגר שלנו. בינתיים, אם נוח לך להכיר בטווח גילאים או מרחק רחב יותר, עדכון ההעדפות יכול לשפר את הסיכויים למצוא התאמה."],
            ["מה קורה כשאני מחוץ לאפליקציה?","החיפוש ממשיך מדי יום. כשעולה כיוון לפי האישיות שלכן, אנחנו בודקות גם את שלב החיים ואת הדברים שכל אחת הגדירה כחשובים לה. כשהכיוון מתאים, נתקדם לבדיקת התמונות."],
            ["באילו ימים אקבל עדכון?","בכל יום אנחנו בודקות אם עלה כיוון חדש עבורך. בימי שלישי אנחנו שולחות תמונה לבדיקת עניין למי שיש לה כיוון רלוונטי. בימי חמישי אנחנו מציעות היכרות למי שההתאמה שלה הבשילה. לכן ייתכנו גם שבועות בלי הודעה."],
            ["למה לפעמים אני מקבלת תמונה של מישהי שפחות לטעמי?","גם הטעם שלך נכנס לשיקולים. יש נשים שבוחרות שלא לאפשר ניתוח של המראה שלהן, ולפעמים אין לנו מספיק מידע כדי לדעת אם מישהי תהיה לטעמך. כשיש בסיס טוב להיכרות, אנחנו מעדיפות לתת לך להחליט."],
            ["אישרתי תמונה. למה בסוף לא קיבלתי התאמה?","סימון ״כן״ אומר שאת פתוחה להיכרות. לפעמים מתברר פער במשהו שחשוב לאחת מכן, לפעמים השנייה כבר בהיכרות אחרת, ולפעמים היא פשוט עוד לא נכנסה לענות."],
            ["מי רואה את השיחות שלי?","השיחה שלך עם ה-AI אישית. משתמשות אחרות לא יכולות לקרוא אותה. One מנתחת את מה שאת משתפת כדי להבין מה חשוב לך ולחפש עבורך התאמה. אם אישרת כרטיס התאמה אישי, נשתמש בפרטים רלוונטיים מהשיחה כדי להציג אתכן זו לזו. מדי פעם חלקים מהשיחה עשויים להגיע לצוות One לבדיקה, למשל כשה-AI מסמן תוכן שמצריך תשומת לב אנושית."],
            ["מי יכולה לראות את התמונה שלי?","כשיש כיוון להיכרות, כל אחת מכן רואה רק את התמונה של השנייה. אין ב-One קטלוג פרופילים שאפשר לדפדף בו."],
            ["מהו כרטיס התאמה, ומה אני מאשרת?","הכרטיס מציג אתכן זו לזו ומספר למה חשבנו שכדאי לכן להכיר. את בוחרת מראש אם להשתמש בפרטים משיחת ההיכרות לצורך הכרטיס. אם את לא מרגישה בנוח עם זה, אפשר לקבל התאמה גם בלעדיו."],
          ].map(([q,a], i) => (
            <details key={i} open={i === 0}><summary>{q}<i /></summary><p>{a}{i === 8 && <> <a className="inline-link" onClick={() => nav("matchcard")}>מה משתפים בכרטיס ואיך הבחירה שלך משפיעה?</a></>}</p></details>
          ))}
          <div className="readmore"><a onClick={() => nav("help")}>למרכז העזרה</a></div>
        </div></section>
      </>
    );
  }

  // ══ PROCESS ══
  function ProcessPage() {
    const chapters = [
      { id:"part-1", title:"היכרות לעומק", ps:["אנחנו מתחילות בשיחה דינמית כדי להבין מה חשוב לך, איך את מעבדת מידע, מה מניע אותך ומה את מצפה למצוא בקשר. יש מקום לפרטים שקשה לסכם בשורה בפרופיל.","לשיחה שלושה חלקים. מתחילות בהיכרות כללית ובדפוסי האישיות שלך, ממשיכות לסימולציות שעוזרות להבין איך את חושבת, ומסיימות בטעם האישי שלך ובמה שאת מחפשת באישה שתכירי."] },
      { id:"part-2", title:"מיפוי אישיותי", ps:["מתוך השיחה One בונה תמונה של ערכי הליבה שלך, תכונות האופי, הדרך שבה את מתקשרת ומה עוזר לך להתמודד עם רגשות. הדוגמאות והניואנסים שאת משתפת עוזרים לנו לדייק את התמונה.","באזור ״תובנות על עצמי״ תוכלי לקרוא מה עלה מהשיחה ולדייק את מה שחשוב שנבין עלייך."] },
      { id:"part-3", title:"כניסה למאגר ההתאמות", ps:["כשתמונת המצב מספיק מלאה, המאפיינים שלך נכנסים למאגר הפעיל. האלגוריתם משווה בינך לבין נשים במאגר, תוך התחשבות בהעדפות וברצונות של שתיכן. החיפוש רץ בכל יום גם כשאת מחוץ לאפליקציה. כשעולה כיוון אישיותי, נבדוק את שלב החיים שלכן ואת התנאים שחשובים לכל אחת. אם חסר פרט שיכול להשפיע, נשלח שאלה ממוקדת לפני שנציע להתקדם."] },
      { id:"part-4", title:"בדיקת המשיכה ההדדית", ps:["גם כשיש בסיס טוב להתאמה באישיות ובערכים, חשוב לנו לתת מקום לטעם של כל אחת מכן. בימי שלישי, אם יש כיוון רלוונטי, כל אחת מקבלת באופן דיסקרטי את התמונה, השם והגיל של השנייה. את יכולה לסמן ״כן״, ״אפשרי״ או ״לא״.","התמונות נשלחות למועמדת הרלוונטית בשלב האישור. התשובות של שתיכן עוזרות לדייק את ציון ההתאמה הסופי. אישור תמונה הוא שלב בדרך, ואת ההצעה להכיר תקבלי בנפרד."] },
      { id:"part-5", title:"קבלת ההתאמה", ps:["One מציעה לך היכרות אחת בכל פעם. אנחנו מחכות למישהי שיש איתה פוטנציאל לחיבור משמעותי. החיפוש עשוי לקחת זמן, במיוחד כשהמאגר עוד גדל.","בימי חמישי, כשיש התאמה שמוכנה להצגה, שתיכן מקבלות את ההצעה יחד. אם בחרתן בכרטיס אישי הוא יצורף להודעה. אם בחרת לוותר עליו, תקבלו הודעה כללית ותוכלו להכיר בצ׳אט."] },
      { id:"part-6", title:"ואם החיבור לא הצליח?", ps:["אם ניסיתן וגיליתן שזה לא מתאים, נערוך שיחת דיוק קצרה כדי להבין מה עבד ומה פחות, ותחזרו למאגר להמשך החיפוש.","הפידבק שלכן עוזר ל-One להכיר את ההעדפות של כל אחת טוב יותר. ככל שמצטברים משובים מהיכרויות נוספות, אפשר ללמוד גם אילו שיקולים כדאי לשקלל אחרת בהתאמות הבאות."] },
    ];
    return (<><section className="subhero"><div className="wrap subgrid"><div>
      <p className="trail"><span onClick={() => nav("home")}>בית</span> / איך זה עובד</p>
      <h1>איך זה <em>עובד?</em></h1>
      <p className="sublead">מהשיחה שבה אנחנו לומדות להכיר אותך, דרך הבחירה בתמונה ועד להצעה להכיר.</p>
    </div><div className="subart"><img src="/landing/together.webp" alt="" /></div></div></section>
    <div className="wrap reading"><aside><p>בעמוד הזה</p><ul>{chapters.map(c => <li key={c.id}><span onClick={() => scrollTo(c.id)}>{c.title}</span></li>)}</ul></aside>
    <div className="chapters">
      {chapters.map(c => <section className="chapter" id={c.id} key={c.id}><h2>{c.title}</h2>{c.ps.map((p,i) => <p key={i}>{p}{c.id === "part-5" && i === 1 && <> <a className="inline-link" onClick={() => nav("matchcard")}>קראי על כרטיס ההתאמה ועל האישור לשיתוף.</a></>}</p>)}</section>)}
      <div className="readmore"><a className="btn secondary" onClick={() => nav("science")}>לפסיכולוגיה שמאחורי ההתאמה</a></div>
    </div></div></>);
  }

  // ══ SCIENCE ══
  function SciencePage() {
    return (<><section className="subhero"><div className="wrap subgrid"><div>
      <p className="trail"><span onClick={() => nav("home")}>בית</span> / מאחורי הקלעים</p>
      <h1>מה עומד מאחורי <em>ההתאמה?</em></h1>
      <p className="sublead">איך עוברים ממשהו שסיפרת בשיחה להחלטה את מי להציע לך להכיר? בבניית One שילבנו מחקר על אישיות וקשרים, ניתוח של שפה חופשית ובדיקה עם זוגות אמיתיים. לכל אחד מהם תפקיד אחר בהחלטה.</p>
    </div><div className="subart"><img src="/landing/thinking.webp" alt="" /></div></div></section>
    <div className="wrap reading"><aside><p>בעמוד הזה</p><ul>
      {[["conversation","איך מנתחות שיחה אחת?"],["personality","אישיות וערכים: שתי שאלות שונות"],["closeness","קרבה, מרחק והתמודדות עם מתח"],["thinking","סגנון חשיבה, שפה ותקשורת"],["decision","איך המאפיינים משפיעים על ההצעה?"],["couples","מה בדקנו עם זוגות אמיתיים?"],["sources","מקורות לקריאה"]].map(([id,t]) => <li key={id}><span onClick={() => scrollTo(id)}>{t}</span></li>)}
    </ul></aside><div className="chapters">

      <section className="chapter" id="conversation"><h2>איך מנתחות שיחה אחת?</h2>
        <p>שיחת ההיכרות נבנתה כך שכל חלק בה עונה על שאלה אחרת. שיחה פתוחה על היומיום נותנת הקשר לאישיות ולערכים שלך. בסימולציות אנחנו יכולות לראות איך את ניגשת למצב חדש ואילו שיקולים את מביאה להחלטה. השיחה על הטעם והציפיות מבררת את מי את רוצה להכיר. ההבחנה בין מי שאת לבין מה שאת מחפשת בבת זוג חשובה לאורך כל הניתוח.</p>
        <p>את השיחה קוראים כמה רכיבי ניתוח, כל אחד מזווית אחרת. המערכת מעריכה בנפרד כל מאפיין שעולה מהשיחה ואת מידת הביטחון בהערכה שלו. כך אנחנו יכולות לבסס את ההתאמה על הדברים שיש לגביהם מספיק מידע, וכשמשהו חשוב נשאר פתוח, לחזור אלייך עם שאלה ממוקדת.</p>
      </section>

      <section className="chapter" id="personality"><h2>אישיות וערכים: שתי שאלות שונות</h2>
        <p><strong>חמש התכונות הגדולות (Big Five).</strong> המודל מתאר הבדלים בין אנשים לאורך חמישה רצפים: מוחצנות, פתיחות לחוויות, מצפוניות, נעימות ויציבות רגשית. כל רצף כולל כמה היבטים. למשל, גם חברותיות וגם אסרטיביות קשורות למוחצנות, ואישה יכולה ליהנות מחברה ובכל זאת להעדיף שמישהי אחרת תיזום.</p>
        <p><strong>תיאוריית הערכים של שוורץ.</strong> ערכים מתארים את המטרות שמנחות את הבחירות שלנו. אצל שוורץ יש משמעות גם ליחסים בין הערכים: חלקם תומכים זה בזה, ואחרים מושכים לכיוונים שונים.</p>
        <p>קחי למשל הצעת עבודה בעיר אחרת. שתיכן יכולות לאהוב חידושים, ובכל זאת אחת תבחר לעבור בזכות העצמאות שהמעבר מציע, והשנייה תעדיף להישאר קרובה למשפחה. עבור One, הפתיחות של שתיכן וההבדל בסדר העדיפויות הם שני פרטי מידע נפרדים.</p>
      </section>

      <section className="chapter" id="closeness"><h2>קרבה, מרחק והתמודדות עם מתח</h2>
        <p>במחקר על התקשרות בבגרות מקובל לבחון שני ממדים: עד כמה עולה חשש שדמות קרובה לא תהיה זמינה כשנצטרך אותה, ועד כמה נוח להישען על אדם אחר ולהתקרב אליו.</p>
        <p>אחרי ויכוח, למשל, אחת עשויה לבקש חצי שעה לעצמה כדי להירגע, והשנייה צריכה לדעת שהשיחה תימשך. השאלה המעניינת להתאמה היא מה כל אחת זקוקה לשמוע באותו רגע.</p>
      </section>

      <section className="chapter" id="thinking"><h2>סגנון חשיבה, שפה ותקשורת</h2>
        <p>גם כשיש לשתיכן תחומי עניין דומים, יש משמעות לאופן שבו אתן חושבות ומשוחחות. דרך שיחת ההיכרות והסימולציות אנחנו מקבלות תמונה של סגנון החשיבה שלך ושל הדרך שבה נוח לך להחליף רעיונות עם מישהי אחרת.</p>
        <p>אנחנו נעזרות גם במודל MBTI, שמציע שפה לתיאור העדפות באופן שבו אנשים מעבדים מידע ומקבלים החלטות. לצד זה, אנחנו מביאות בחשבון דברים שמורגשים בשיחה עצמה: ההומור שמדבר אלייך, מידת הישירות שנעימה לך והקצב שבו את אוהבת לעבור משיחה קלילה לשיחה אישית יותר. אלה חלק מהשיקולים כשאנחנו בוחנות אם לשתיכן יכולה להיות שפה משותפת.</p>
      </section>

      <section className="chapter" id="decision"><h2>איך המאפיינים משפיעים על ההצעה?</h2>
        <p>הפרופיל שנבנה מהשיחה הוא רק מחצית מהשאלה. כשבודקות שתי נשים, אנחנו משוות בין המאפיינים שעלו בביטחון מספיק, ובוחנות גם מה כל אחת אמרה שחשוב לה אצל בת הזוג.</p>
        <p>יש הבדל בין העדפה שאפשר להתגמש בה לבין תנאי לקשר. גם כשיש שפה משותפת והומור דומה, שאלה לא פתורה על הרצון בילדים מצריכה בירור.</p>
      </section>

      <section className="chapter couples-study" id="couples"><h2>מה בדקנו עם זוגות אמיתיים?</h2>
        <p>הזמנו זוגות שכבר נמצאים בקשר לעבור את תהליך ההיכרות ב-One. כל משתתפת ומשתתף השתמשו במערכת כאילו הם רווקים שמחפשים זוגיות.</p>
        <p><strong>השאלה שבדקנו הייתה פשוטה: האם One תציע להכיר בין שני אנשים שכבר נמצאים בזוגיות זה עם זה?</strong></p>
        <p><strong>מה חסר בחישוב?</strong> בעבודה עם הזוגות זיהינו פרמטרים שהגרסה הראשונה של מנגנון ההתאמה עדיין לא הביאה בחשבון. המקרים האלה עזרו לנו להרחיב את הדברים שאנחנו בוחנות.</p>
        <p><strong>כמה משקל לתת לכל פרמטר?</strong> ההשוואה לזוגות הקיימים עזרה לנו לכייל את המשקל היחסי של המאפיינים. כך הבדיקה השפיעה גם על מה שנכנס לחישוב וגם על ההחלטה למי להציע להכיר.</p>
        <p>בזוגיות ורוצה לעזור לנו לאמן את One? <a className="inline-link" href="/couples" onClick={(e) => { e.preventDefault(); onContinueToBrowser(); localStorage.setItem("one_entry_point", "couples"); if (onEntryPointChange) onEntryPointChange("couples"); }}>הצטרפי כזוג</a></p>
      </section>

      <section className="chapter" id="sources"><h2>לקריאה על המודלים</h2>
        <ul className="research-refs">
          <li><a className="inline-link" href="https://www.ocf.berkeley.edu/~johnlab/bfi.html" target="_blank" rel="noopener noreferrer">חמש התכונות הגדולות ומדדי המשנה שלהן</a><small>מעבדת האישיות, אוניברסיטת ברקלי</small></li>
          <li><a className="inline-link" href="https://scholarworks.gvsu.edu/orpc/vol2/iss1/11/" target="_blank" rel="noopener noreferrer">תיאוריית ערכי היסוד</a><small>שלום שוורץ, סקירה של המודל</small></li>
          <li><a className="inline-link" href="https://labs.psychology.illinois.edu/~rcfraley/attachment" target="_blank" rel="noopener noreferrer">התקשרות בבגרות ובקשרים רומנטיים</a><small>כריס פריילי, אוניברסיטת אילינוי</small></li>
          <li><a className="inline-link" href="https://www.myersbriggs.org/my-mbti-personality-type/the-mbti-preferences/" target="_blank" rel="noopener noreferrer">העדפות בעיבוד מידע ובקבלת החלטות</a><small>קרן Myers & Briggs</small></li>
        </ul>
      </section>

      <div className="readmore"><a className="btn secondary" onClick={() => nav("process")}>לשלבי ההיכרות ב-One</a></div>
    </div></div></>);
  }

  // ══ MATCH CARD ══
  function MatchCardPage() {
    return (<><section className="subhero"><div className="wrap subgrid"><div>
      <p className="trail"><span onClick={() => nav("home")}>בית</span> / <span onClick={() => nav("process")}>איך זה עובד</span> / כרטיס ההתאמה</p>
      <h1>למה חשבנו <em>שתתאימו?</em></h1>
      <p className="sublead">כרטיס ההתאמה הוא הדרך שלנו להכיר ביניכן. הוא נכתב במיוחד לשתיכן, מספר מה משך את תשומת הלב שלנו בחיבור הזה ונותן לכן משהו להתחיל ממנו את השיחה.</p>
    </div><div className="subart"><img src="/landing/together.webp" alt="" /></div></div></section>
    <div className="wrap faq section"><div><div className="kicker">כרטיס ההתאמה</div><h2>מה תרצי <em>לשתף?</em></h2></div><div className="answers">
      <details open><summary>מה היא תוכל לקרוא עליי?<i /></summary><p>הכרטיס מציג היכרות קצרה עם כל אחת מכן וכמה נקודות שעשויות לחבר ביניכן. למשל, אם סיפרתן שאתן אוהבות שיחות ארוכות על אוכל, זו יכולה להיות נקודת פתיחה לשיחה. היא לא מקבלת גישה לתמליל הצ׳אט שלך.</p></details>
      <details><summary>למה מבקשות את האישור שלי?<i /></summary><p>משהו שסיפרת לנו בשיחה אישית יכול להיות רלוונטי גם להיכרות. לכן אנחנו מבקשות מראש את רשותך להשתמש בפרטים מהשיחה כשנכתוב כרטיס למישהי שנציע לך להכיר. האישור הזה נפרד מאישור תמונה.</p></details>
      <details><summary>למה אי אפשר לקרוא ולאשר את הנוסח לפני השליחה?<i /></summary><p>לכל התאמה נכתב כרטיס משלה. הוא כולל פרטים על שתיכן ומסביר מה מחבר ביניכן, כך שתצוגה מוקדמת לאחת כבר חושפת בפניה את ההיכרות. לכן האישור הוא לשימוש במידע לצורך הכרטיס, ואת הנוסח שתיכן רואות לראשונה באותו זמן.</p></details>
      <details><summary>אפשר לבקש שמשהו מסוים יישאר מחוץ לכרטיס?<i /></summary><p>כן. את יכולה לכתוב לנו מה תרצי שנזכיר ומה תעדיפי להשאיר לשיחה ביניכן. למשל, ״אפשר לכתוב שאני עובדת בחינוך, אבל את מקום העבודה שלי אני מעדיפה לספר בעצמי״. ניקח את הבקשה שלך בחשבון בכתיבת הכרטיס. <a className="inline-link" onClick={() => nav("contact")}>לכתיבה לצוות One</a></p></details>
      <details><summary>ואם אבחר לוותר על הכרטיס?<i /></summary><p>החיפוש ממשיך כרגיל. כשתגיע התאמה, שתיכן תקבלו הודעה כללית שמזמינה אתכן להכיר. משם תוכלו להתחיל לדבר ולבחור בעצמכן מה לספר ומתי.</p></details>
      <div className="readmore"><a onClick={() => { nav("home"); setTimeout(() => scrollTo("faq"), 100); }}>בחזרה לשאלות הנפוצות</a></div>
    </div></div></>);
  }

  // ══ HELP ══
  function HelpPage() {
    return (<><section className="subhero"><div className="wrap subgrid"><div>
      <p className="trail"><span onClick={() => nav("home")}>בית</span> / עזרה</p>
      <h1>איך אפשר <em>לעזור?</em></h1>
      <p className="sublead">יש לך שאלה על התהליך, משהו שהיית רוצה לשפר או תקלה שנתקלת בה? בחרי מאיפה להתחיל.</p>
    </div><div className="subart"><img src="/landing/values.webp" alt="" /></div></div></section>
    <div className="wrap help-grid">
      <article><h2>שאלות נפוצות</h2><p>תשובות על מחיר, אישור תמונות, זמן ההמתנה וכרטיס ההתאמה.</p><div className="readmore"><a className="btn secondary" onClick={() => { nav("home"); setTimeout(() => scrollTo("faq"), 100); }}>לשאלות ולתשובות</a></div></article>
      <article><h2>לדבר איתנו</h2><p>כתבי לנו משוב, ספרי על תקלה או פני ישירות לצוות בוואטסאפ.</p><a className="btn primary" onClick={() => nav("contact")}>למשוב וליצירת קשר</a></article>
    </div></>);
  }

  // ══ CONTACT ══
  function ContactPage() {
    return (<><section className="subhero"><div className="wrap subgrid"><div>
      <p className="trail"><span onClick={() => nav("home")}>בית</span> / משוב ויצירת קשר</p>
      <h1>אנחנו <em>מקשיבות.</em></h1>
      <p className="sublead">אם משהו עבד לך במיוחד, אם משהו הרגיש פחות מדויק או אם את צריכה עזרה, נשמח לשמוע.</p>
    </div><div className="subart"><img src="/landing/together.webp" alt="" /></div></div></section>
    <div className="wrap contact-grid"><section><h2>שליחת משוב</h2>
      <form onSubmit={async (e) => {
        e.preventDefault(); setFormStatus("");
        const form = e.target as HTMLFormElement;
        const subject = (form.querySelector("#subject") as HTMLSelectElement).value;
        const message = (form.querySelector("#message") as HTMLTextAreaElement).value;
        const reply = (form.querySelector("#reply") as HTMLInputElement).value;
        const full = `[landing-${subject}]${reply ? ` (${reply})` : ""} ${message}`;
        try {
          const r = await fetch("/api/report-bug", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ report_text: full }) });
          if (r.ok) { setFormStatus("המשוב התקבל, תודה! נחזור אלייך בהקדם."); form.reset(); }
          else { setFormStatus("משהו השתבש, אפשר לנסות שוב או לפנות אלינו בוואטסאפ."); }
        } catch { setFormStatus("שגיאת תקשורת, אפשר לנסות שוב או לפנות אלינו בוואטסאפ."); }
      }}>
        <label htmlFor="subject">על מה תרצי לכתוב?</label>
        <select id="subject" required><option value="">בחרי נושא</option><option value="משוב">משוב על חוויית השימוש</option><option value="שאלה">שאלה על ההתאמות</option><option value="תקלה">דיווח על תקלה</option><option value="אחר">משהו אחר</option></select>
        <label htmlFor="message">ההודעה שלך</label>
        <textarea id="message" required rows={5} maxLength={4000} />
        <label htmlFor="reply">מייל לחזרה <small>(רשות)</small></label>
        <input id="reply" type="email" dir="ltr" autoComplete="email" />
        <button className="btn primary" type="submit">שליחה</button>
        {formStatus && <p role="status">{formStatus}</p>}
      </form>
    </section>
    <aside className="direct"><h2>פנייה ישירה</h2>
      <p>אפשר לדבר איתנו ישירות גם בוואטסאפ</p>
      <a className="channel" href="https://wa.me/972549037400" target="_blank" rel="noopener noreferrer" style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="#25D366"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
        פנייה ב-WhatsApp
      </a>
    </aside></div></>);
  }

  // ══ JOIN ══
  function JoinPage() {
    return (<><section className="subhero"><div className="wrap subgrid"><div>
      <p className="trail"><span onClick={() => nav("home")}>בית</span> / הצטרפות</p>
      <h1>מצטרפת <em>ל-One?</em></h1>
      <p className="sublead">הורידי את האפליקציה למכשיר שלך והתחילי בשיחת היכרות.</p>
    </div><div className="subart"><img src="/landing/couple.webp" alt="" /></div></div></section>
    <div className="wrap joinbox"><h2>הורדת האפליקציה</h2>
      <div className="stores">
        <a href={appStoreUrl} target="_blank" rel="noopener noreferrer"><span>הורדה לאייפון</span><strong><img className="store-symbol" src="/landing/apple.svg" width="22" height="22" alt="" />App Store</strong></a>
        <a href={playStoreUrl} target="_blank" rel="noopener noreferrer"><span>הורדה לאנדרואיד</span><strong><img className="store-symbol" src="/landing/google-play.svg" width="22" height="22" alt="" />Google Play</strong></a>
      </div>
      <button className="browserlink" onClick={onContinueToBrowser}>המשיכי בדפדפן</button>
    </div></>);
  }

  // ══ RENDER ══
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
        {page === "matchcard" && <MatchCardPage />}
      </main>
      <FooterEl />
    </div>
  );
}
