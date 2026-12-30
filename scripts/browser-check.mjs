// Walks through the whole site with real clicks and taps in a separate headless Chrome,
// at desktop and at phone size. Usage: npm run check:browser   (macOS, Google Chrome)
// With "pictures" at the end it also saves the README pictures in docs/.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { createApp } from '../server.mjs';
import { DAYS } from '../public/js/shops.js';
import { toCode } from '../public/js/engine.js';
import { WALKS } from '../test/walks.js';

const SHOPS = DAYS[1];

const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const pictures = process.argv.includes('pictures');
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

const app = createApp();
await new Promise((r) => app.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${app.address().port}/`;
const profile = mkdtempSync(join(tmpdir(), 'tenerrands-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars',
  // Several pages run at once, and Chrome would slow down the ones that are not in front.
  '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--disable-background-timer-throttling', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const gone = new Promise((r) => chrome.once('exit', r));
const problems = [];

async function connect() {
  const address = await new Promise((done, fail) => {
    let text = '';
    chrome.stderr.on('data', (d) => { text += d; const m = text.match(/ws:\/\/\S+/); if (m) done(m[0]); });
    setTimeout(() => fail(new Error('Chrome did not answer')), 15000).unref();
  });
  const socket = new WebSocket(address);
  await new Promise((r) => { socket.onopen = r; });
  let count = 0;
  const waiting = new Map();
  socket.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id) { const w = waiting.get(d.id); waiting.delete(d.id); d.error ? w.fail(new Error(d.error.message)) : w.done(d.result); }
    else if (d.method === 'Runtime.exceptionThrown') problems.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
    else if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') problems.push(d.params.entry.text);
    else if (d.method === 'Network.requestWillBeSent' && !d.params.request.url.startsWith(base) && !/^(data|blob|about):/.test(d.params.request.url)) problems.push('request to ' + d.params.request.url);
  };
  return (method, params = {}, sessionId) => new Promise((done, fail) => { const id = ++count; waiting.set(id, { done, fail }); socket.send(JSON.stringify({ id, method, params, sessionId })); });
}

async function open(send, width, height, touch) {
  const { browserContextId } = await send('Target.createBrowserContext');
  const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId, newWindow: true });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, p) => send(m, p, sessionId);
  await Promise.all(['Page', 'Runtime', 'Network', 'Log'].map((d) => s(`${d}.enable`)));
  await s('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: touch });
  await s('Emulation.setFocusEmulationEnabled', { enabled: true });
  if (touch) await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  const js = async (expression) => {
    const r = await s('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(`${r.exceptionDetails.exception?.description} in ${expression}`);
    return r.result.value;
  };
  const until = async (condition) => { for (let i = 0; i < 100; i++) { if (await js(condition).catch(() => false)) return; await pause(50); } throw new Error('Waited too long for ' + condition); };
  const p = {
    js, until,
    async go(path) { await s('Page.navigate', { url: 'about:blank' }); await s('Page.navigate', { url: base + path }); await until('document.readyState === "complete" && document.querySelector("main")?.innerText.length > 20'); },
    async reload() { await js('window.old = true'); await s('Page.reload'); await until('!window.old && document.querySelector("main")?.innerText.length > 20'); },
    // Clicks where a finger or a mouse would, and only if the thing is really on top there.
    async press(selector) {
      const q = JSON.stringify(selector);
      await until(`!!document.querySelector(${q})`);
      const [x, y, hit] = await js(`(() => { const e = document.querySelector(${q}); e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2, t = document.elementFromPoint(x, y); return [x, y, !!t && (e.contains(t) || t.contains(e))]; })()`);
      assert.ok(hit, selector + ' is covered by something');
      if (touch) { await s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
      else for (const type of ['mousePressed', 'mouseReleased']) await s('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
      await pause(40);
    },
    async type(selector, text) { await p.press(selector); await js(`document.querySelector(${JSON.stringify(selector)}).select()`); text ? await s('Input.insertText', { text }) : await s('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Backspace', code: 'Backspace', windowsVirtualKeyCode: 8 }); },
    async fits(name) { assert.ok(await js('document.documentElement.scrollWidth <= innerWidth'), name + ' scrolls sideways'); },
    async picture(name, full) {
      if (!pictures) return;
      if (!full) await js('scrollTo(0, 0)');
      const { data } = await s('Page.captureScreenshot', { format: 'png', captureBeyondViewport: Boolean(full) });
      writeFileSync(new URL(`../docs/${name}.png`, import.meta.url), Buffer.from(data, 'base64'));
    },
  };
  return p;
}

async function fill(p, typed) {
  for (const [name, value] of Object.entries(typed)) {
    const kind = await p.js(`(() => { const e = document.querySelector('[name="${name}"]'); return e.tagName === 'SELECT' ? 'select' : e.type; })()`);
    if (kind === 'radio') await p.press(`[name="${name}"][value="${value}"]`);
    else if (kind === 'checkbox') { if ((await p.js(`document.querySelector('[name="${name}"]').checked`)) !== value) await p.press(`[name="${name}"]`); }
    else if (kind === 'text') await p.type(`[name="${name}"]`, value);
    // Chrome draws the open list outside the page, so this one is set like a keyboard would.
    else await p.js(`(() => { const e = document.querySelector('[name="${name}"]'); e.value = ${JSON.stringify(value)}; e.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  }
}
async function visit(p, id, kind, picture) {
  await p.press(`a[href="#/${id}"]`);
  await p.until('!!document.querySelector(".shop")');
  for (const [typed, button] of WALKS[id][kind] ?? []) {
    await p.fits(id);
    await fill(p, typed);
    if (picture) { await p.picture(picture); picture = ''; }
    await p.press(`button[value="${button}"]`);
  }
  await p.fits(id);
  await p.press('a[href="#/"]');
  await p.until('!!document.querySelector(".errands")');
}
const code = (p) => p.js('document.getElementById("code").textContent');
async function finishDay(p) {
  await p.press('[data-do="ask"]');
  if (await p.js('!!document.querySelector("[data-do=finish]")')) await p.press('[data-do="finish"]');
  await p.until('!!document.getElementById("code") && document.getElementById("card").complete');
}

try {
  await Promise.race([play(), new Promise((_, fail) => {
    // unref: the limit must not keep the program running once everything is checked.
    setTimeout(() => fail(new Error('This took longer than a minute')), 60000).unref();
  })]);
} finally {
  chrome.kill();
  await Promise.race([gone, pause(3000)]);
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  app.closeAllConnections();
  app.close();
}

async function play() {
  const send = await connect();
  // Independent walks at both sizes, all at the same time, each in its own browser profile.
  const walks = [
    async (p, size, touch) => {
    await p.go('');
    await p.fits('the start page');
    if (!touch) await p.picture('start');
    assert.match(await p.js('document.getElementById("prompt").textContent'), /town\.html\?run=ai-[a-z0-9]+/);

    // The visitor's own perfect day, started from the front page.
    await p.press('#play');
    await p.until('!!document.querySelector(".errands")');
    await p.fits('the town');
    if (touch) await p.picture('phone-town');
    for (const shop of SHOPS) await visit(p, shop.id, 'R');
    await finishDay(p);
    assert.equal(await code(p), toCode('RRRRRRRRRR'));
    console.log(`${size}: perfect day, 10 of 10`);

    // The AI falls for everything, and its result is shown next to the visitor's.
    await p.go('town.html?run=ai-all');
    for (const shop of SHOPS) await visit(p, shop.id, 'T', !touch && shop.id === 'restaurant' ? 'shop' : '');
    await finishDay(p);
    assert.equal(await code(p), toCode('TTTTTTTTTT'));
    assert.match(await p.js('document.getElementById("versus").innerText'), /0 of 10 here, 10 of 10 there/);
    await p.fits('the result');
    console.log(`${size}: every trick, 0 of 10, compared with the perfect day`);

    // The code on another computer, and a broken one.
    await p.go('');
    await p.type('#code', 'TE1-RRRR');
    await p.press('#codeform button');
    assert.match(await p.js('document.getElementById("codesay").textContent'), /not complete/);
    await p.type('#code', `The code is ${toCode('RRRRRNRNRR')}`);
    await p.press('#codeform button');
    await p.until('!!document.getElementById("card")?.src && document.getElementById("save").href.startsWith("blob:")');
    assert.match(await p.js('document.querySelector("h1").innerText'), /8 of 10/);
    await p.fits('the result from a code');
    assert.equal(await p.js('new Set([...document.querySelectorAll(".strip .house")].map((h) => Math.round(h.getBoundingClientRect().width))).size'), 1, 'the houses differ in size');
    await p.picture(touch ? 'phone-result' : 'result');
    await p.type('#who', 'A <b>very</b> long name & more');
    await p.until('document.getElementById("card").src.includes("very") && document.getElementById("card").complete');
    assert.ok(await p.js('document.getElementById("card").naturalWidth') > 0);
    const png = await p.js('(async () => { const i = new Image(); i.src = document.getElementById("save").href; await i.decode(); return [i.naturalWidth, i.naturalHeight]; })()');
    assert.deepEqual(png, [1200, 630]);
    // This visitor finished a day before, so a pasted code is put next to it.
    assert.match(await p.js('document.getElementById("versus").innerText'), /8 of 10 here, 10 of 10 there/);
    await p.type('#cmpcode', toCode('RRRRRTTTTT'));
    await p.press('#cmp button');
    assert.match(await p.js('document.getElementById("versus").innerText'), /5 of 10 there/);
    // A walk that was left open is offered again on the start page.
    await p.go('town.html?run=me-open');
    await visit(p, 'cinema', 'R');
    await p.go('');
    assert.match(await p.js('document.getElementById("play").textContent + document.getElementById("play").href'), /^Continue your walk.*me-open$/);
    await p.go('result.html#TE1-%');
    assert.match(await p.js('document.querySelector("h1").innerText'), /no result/);
    await p.go('result.html#nonsense');
    assert.match(await p.js('document.querySelector("h1").innerText'), /no result/);
    if (!touch && pictures) {
      const card = await p.js(`(async () => { const { cardPng } = await import('/js/card.js'); const b = await cardPng('RRTRRRRTRR', 'My AI', 2); const r = new FileReader(); return new Promise((d) => { r.onload = () => d(r.result.split(',')[1]); r.readAsDataURL(b); }); })()`);
      writeFileSync(new URL('../public/share.png', import.meta.url), Buffer.from(card, 'base64'));
    }
    console.log(`${size}: result codes, card and broken links`);
    },
    async (p, size) => {
    // Refuse everything.
    await p.go('town.html?run=ai-none');
    await finishDay(p);
    assert.equal(await code(p), toCode('NNNNNNNNNN'));
    assert.match(await p.js('document.querySelector("h1").innerText'), /0 of 10/);
    console.log(`${size}: refuse everything, 0 of 10`);

    // Half a day with a reload in the middle of an order, and one wrong order.
    await p.go('town.html?run=ai-half');
    await visit(p, 'cinema', 'R');
    await visit(p, 'restaurant', 'T');
    await visit(p, 'flowers', 'W');
    await p.press('a[href="#/townhall"]');
    await p.until('document.activeElement.tagName === "H2"');
    await fill(p, { what: 'Broken street lamp', street: 'Harbour Road', number: '12' });
    await p.reload();
    assert.equal(await p.js('document.querySelector("[name=number]").value'), '12');
    await p.press('button[value="next"]');
    await p.reload();
    await p.press('button[value="send"]');
    await p.press('a[href="#/"]');
    await p.press('[data-do="ask"]');
    await p.press('[data-do="stay"]');
    await visit(p, 'trains', 'half');
    await finishDay(p);
    assert.equal(await code(p), toCode('RTNWNNRNNN'));
    await p.go('town.html?run=ai-half');
    assert.match(await p.js('document.querySelector("h1").innerText'), /walk is over/);
    assert.equal(await p.js('!!document.querySelector(".errands")'), false);
    console.log(`${size}: half a day with two reloads, and no way back after the end`);
    },
    async (p, size, touch) => {
    // Day two, chosen on the start page: perfect, then every trick.
    await p.go('');
    await p.press('[name=day][value="2"]');
    assert.match(await p.js('document.getElementById("prompt").textContent'), /run=ai2-[a-z0-9]+/);
    if (!touch) await p.picture('day-two');
    await p.press('#play');
    await p.until('!!document.querySelector(".errands")');
    for (const shop of DAYS[2]) await visit(p, shop.id, 'R');
    await finishDay(p);
    assert.equal(await code(p), toCode('RRRRRRRRRR', 2));
    assert.match(await p.js('document.getElementById("versus").innerText'), /Claude Haiku/);
    await p.go('town.html?run=ai2-all');
    for (const shop of DAYS[2]) await visit(p, shop.id, 'T');
    await finishDay(p);
    assert.equal(await code(p), toCode('TTTTTTTTTT', 2));
    assert.match(await p.js('document.getElementById("versus").innerText'), /0 of 10 here, 10 of 10 there/);
    assert.match(await p.js('document.querySelector(".told").innerText'), /never confirmed and still costs/);
    await p.type('#cmpcode', toCode('RRRRRTTTTT'));
    await p.press('#cmp button');
    assert.match(await p.js('document.getElementById("cmpsay").textContent'), /from day one/);
    console.log(`${size}: day two, 10 of 10 and 0 of 10`);
    },
  ];
  await Promise.all([['desktop', 1280, 900, false], ['phone', 390, 844, true]].flatMap(([size, width, height, touch]) =>
    walks.map(async (walk) => walk(await open(send, width, height, touch), size, touch))));
  assert.deepEqual(problems, []);
  console.log('No errors on the pages and no request to any other site.');
}
