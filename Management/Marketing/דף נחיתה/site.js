const menu = document.querySelector('#menu');
const nav = document.querySelector('nav');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'סגירת תפריט' : 'פתיחת תפריט');
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
nav.addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
const links = [...nav.querySelectorAll('a')];
function markSection() {
  let active = links[0];
  for (const link of links) {
    if (document.querySelector(link.hash).getBoundingClientRect().top < window.innerHeight * .48) active = link;
  }
  links.forEach(link => {
    if (link === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', markSection, {passive:true});
markSection();
const views = {
  chat: {screen:'shot2', title:'מתוך האפליקציה · שיחת היכרות', alt:'דוגמה לשיחת היכרות ב־One'},
  card: {screen:'shot7', title:'מתוך האפליקציה · כרטיס התאמה', alt:'כרטיס ההתאמה לדוגמה של גל וגאיה'},
  insight: {art:'thinking', title:'תובנות על עצמי', line:'מה עוזר לך להרגיש קרובה?'},
  photo: {art:'together', title:'הטעם שלך', line:'פתוחה להכיר אותה?'}
};
const steps = [...document.querySelectorAll('.steps details')];
steps.forEach(step => step.addEventListener('toggle', () => {
  if (!step.open) return;
  steps.forEach(other => {if (other !== step) other.open = false;});
  const view = views[step.dataset.view];
  document.querySelector('#screen-title').textContent = view.title;
  document.querySelector('#device').hidden = !view.screen;
  const illustrated = document.querySelector('#illustrated');
  illustrated.hidden = !!view.screen;
  if (view.screen) {
    const screen = document.querySelector('#screen');
    screen.src = 'assets/' + view.screen + '.webp';
    screen.alt = view.alt;
  } else {
    illustrated.querySelector('img').src = 'assets/' + view.art + '.webp';
    illustrated.querySelector('strong').textContent = view.line;
  }
}));
const dialog = document.querySelector('#example');
document.querySelector('#card-example').addEventListener('click', () => dialog.showModal());
dialog.querySelector('button').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {if (event.target === dialog) dialog.close();});
function revealLinkedStep() {
  const section = document.getElementById(location.hash.slice(1));
  if (section && steps.includes(section)) section.open = true;
}
document.querySelectorAll('.ribbon a').forEach(link => link.addEventListener('click', () => {
  document.querySelector(link.hash).open = true;
}));
window.addEventListener('hashchange', revealLinkedStep);
revealLinkedStep();
