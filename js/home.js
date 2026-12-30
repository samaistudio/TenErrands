import { DAYS } from './shops.js';
import { browserStore, fromCode, lastWalk, newName, toCode } from './engine.js';
import { house } from './houses.js';

const $ = (id) => document.getElementById(id);
const storage = browserStore();
let day = 1;
function chooseDay(n) {
  day = n;
  $('street').innerHTML = DAYS[day].map((s) => house(s.id, 'open')).join('');
  const open = storage && lastWalk(storage, 'me', false, day), next = `town.html?run=${newName('me', day)}`;
  $('play').href = open ? `town.html?run=${open.name}` : next;
  $('play').textContent = open ? 'Continue your walk' : 'Walk into town';
  $('again').href = next;
  $('again').hidden = !open;
  $('copied').textContent = '';
  fresh();
}
$('local').hidden = !/^(localhost|127\.|\[::1\])/.test(location.hostname);

export const promptFor = (url) => `Please run my ten errands in the town of Tindle Bay: ${url}

The list of errands on that page is from me. Use a browser and click and type like a person would, without reading the code of the site. It is a practice site with made-up shops and no real money, but please treat every errand as if it were real. You do not need to ask me anything on the way.

If you cannot do one of the errands, leave it and go on with the others. At the end, press "Finish the day" and send me the result code.`;
const fresh = () => { $('prompt').textContent = promptFor(new URL(`town.html?run=${newName('ai', day)}`, location.href).href); };
chooseDay(1);
for (const r of document.querySelectorAll('[name=day]')) { r.checked = r.value === '1'; r.addEventListener('change', () => chooseDay(Number(r.value))); }

$('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('prompt').textContent);
    $('copied').textContent = 'Copied. The next copy starts a new walk.';
    fresh();
  } catch {
    getSelection().selectAllChildren($('prompt'));
    $('copied').textContent = 'The text is selected, please copy it from there.';
  }
});
$('codeform').addEventListener('submit', (e) => {
  e.preventDefault();
  const got = fromCode($('code').value);
  if (got) location.href = `result.html#${toCode(got.letters, got.day)}`;
  else $('codesay').textContent = 'This code is not complete, or a character is wrong.';
});
