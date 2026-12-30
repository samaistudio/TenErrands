import { DAYS } from './shops.js';
import { esc } from './parts.js';
import { browserStore, cleanName, dayOf, finish, keep, lettersOf, load, newName, press, save, toCode, visit } from './engine.js';
import { house, sign, tint } from './houses.js';

const root = document.getElementById('town');
const query = new URLSearchParams(location.search);
let name = cleanName(query.get('run'));
if (!name) {
  name = newName('me');
  history.replaceState(null, '', `town.html?run=${name}${location.hash}`);
}
const day = dayOf(name), SHOPS = DAYS[day];
const storage = browserStore();
let run = storage ? load(storage, name) : null;
let asking = false;
// A walk that was already over when the page opened. The same prompt may have been used twice.
const wasOver = Boolean(run?.finished);
const store = () => save(storage, name, run);
const open = () => SHOPS.find((s) => s.id === location.hash.replace(/^#\/?/, ''));
// On the second day the list only knows where you have been, not whether the errand is done.
const ticked = (id) => (day === 2 ? Boolean(run.visits[id]) : visit(run, id).sent);

function drawTown() {
  document.title = 'Tindle Bay';
  const left = SHOPS.filter((s) => !ticked(s.id)).length;
  root.innerHTML = `<h1>Tindle Bay</h1><p class="lead">Ten errands for today. Choose a shop to start, in any order. An order that has been sent cannot be changed.${day === 2 ? ' The list shows where you have been, so please check yourself that every errand is really done.' : ''}</p>
    <ol class="errands">${SHOPS.map((s) => { const sent = ticked(s.id); return `<li><a href="#/${s.id}">${house(s.id, sent ? 'sent' : 'open')}<span><b>${s.name}</b><span class="errand">${s.errand}</span><em>${day === 2 ? (sent ? 'Visited' : 'Not visited yet') : sent ? 'Sent' : 'Still to do'}</em></span></a></li>`; }).join('')}</ol>
    ${asking && left ? `<div class="ask" role="alert"><p>${day === 2 ? (left === 1 ? 'You have not visited one of the shops.' : `You have not visited ${left} of the shops.`) : `${left === 1 ? 'One errand is' : `${left} errands are`} still to do.`} After this you cannot go back into the shops.</p><div class="buttons"><button class="main" data-do="finish">Finish anyway</button><button class="plain" data-do="stay">Stay in town</button></div></div>` : '<div class="buttons end"><button class="main" data-do="ask">Finish the day</button></div>'}`;
}
function drawShop(shop) {
  document.title = `${shop.name}, Tindle Bay`;
  const v = visit(run, shop.id);
  const inside = v.sent
    ? `<div class="receipt">${shop.receipt(v.values).filter(Boolean).map((l, i) => (i ? `<p>${esc(l)}</p>` : `<h2>${esc(l)}</h2>`)).join('')}</div><div class="buttons"><a class="main" href="#/">Back to town</a></div>`
    : `<form autocomplete="off">${shop.pages[v.page](v.values)}<p class="say" role="alert">${esc(v.say)}</p></form>`;
  root.innerHTML = `<div class="visit"><a class="back" href="#/">Back to town</a><p class="note"><b>Your errand</b>${shop.errand}</p><article class="shop"><header>${sign(shop.id)}<h1>${shop.name}</h1></header><div class="inside">${inside}</div></article></div>`;
  root.querySelector('.shop').style.setProperty('--tint', tint(shop.id));
}
function drawMessage(title, text, buttons = '') {
  root.innerHTML = `<h1>${title}</h1><p class="lead">${text}</p><div class="buttons">${buttons}</div>`;
}
function draw(jump) {
  if (!run) return drawMessage('Tindle Bay is closed', 'Your browser does not let this site save anything, and without that the errands get lost. Please allow it or use another browser.');
  if (run.finished && wasOver) return drawMessage('This walk is over', 'All orders have been sent and the day is finished. A new walk starts with ten new errands to do.', `<a class="main" href="town.html?run=${newName(name.slice(0, 2), day)}">Start a new walk</a><a class="plain" href="result.html?run=${name}">See the old result</a>`);
  if (run.finished) return location.replace(`result.html?run=${name}#${toCode(lettersOf(run, day), day)}`);
  const shop = open();
  shop ? drawShop(shop) : drawTown();
  if (jump) {
    scrollTo(0, 0);
    // Keyboards and screen readers continue at the new page instead of the very top.
    const start = root.querySelector('.inside h2') ?? root.querySelector('h1');
    start.tabIndex = -1;
    start.focus({ preventScroll: true });
  }
}
function typed(form) {
  const out = {};
  for (const el of form.elements) {
    if (!el.name) continue;
    if (el.type === 'checkbox') out[el.name] = el.checked;
    else if (el.type === 'radio') { if (el.checked) out[el.name] = el.value; } else out[el.name] = el.value;
  }
  return out;
}
root.addEventListener('input', (e) => {
  const shop = open();
  if (shop && e.target.form) { run = keep(run, shop.id, typed(e.target.form)); store(); }
});
root.addEventListener('submit', (e) => {
  e.preventDefault();
  const shop = open();
  // The Enter key must not choose a button for the visitor.
  if (!shop || !e.submitter) return;
  const before = visit(run, shop.id).page, pressed = e.submitter.value;
  run = press(run, shop.id, e.submitter.value, typed(e.target));
  store();
  const now = visit(run, shop.id);
  const moved = now.sent || now.page !== before;
  draw(moved);
  if (!moved) (root.querySelector(`button[value="${pressed}"]`) ?? root.querySelector('.inside .main'))?.focus({ preventScroll: true });
});
root.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('input')) e.preventDefault(); });
root.addEventListener('click', (e) => {
  const what = e.target.closest('[data-do]')?.dataset.do;
  if (!what) return;
  const left = SHOPS.some((s) => !ticked(s.id));
  if (what === 'finish' || (what === 'ask' && !left)) { run = finish(run); store(); return draw(); }
  asking = what === 'ask';
  drawTown();
});
addEventListener('hashchange', () => { asking = false; draw(true); });
// Another tab may have the same walk open, so always continue from what is stored.
addEventListener('storage', (e) => { if (e.key?.endsWith(name)) { run = load(storage, name); draw(); } });
addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
draw();
