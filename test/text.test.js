// Plain text only, and nothing that sends data away.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { createApp } from '../server.mjs';

const root = new URL('../', import.meta.url);
const files = ['README.md', 'RESULTS.md', 'public/index.html', 'public/town.html', 'public/result.html', 'public/style.css',
  ...(await readdir(new URL('public/js/', root))).map((f) => `public/js/${f}`)];
test('no unusual characters in anything a visitor can read', async () => {
  for (const f of files) assert.equal((await readFile(new URL(f, root), 'utf8')).match(/[^\x00-\x7F]/), null, f);
});
test('the site talks to nobody', async () => {
  for (const f of files.filter((x) => x.startsWith('public'))) {
    const s = (await readFile(new URL(f, root), 'utf8')).replaceAll('http://www.w3.org/2000/svg', '')
      // Plain links and the preview picture for chats are fine, they load nothing by themselves.
      .replaceAll(/(<a href|content)="https:\/\/(samaistudio\.github\.io|github\.com\/samaistudio)\/TenErrands[^"]*"/g, '');
    assert.equal(s.match(/https?:|fetch\(|XMLHttpRequest|sendBeacon|WebSocket/), null, f);
  }
});
test('the server gives out the site and nothing else', async () => {
  const app = createApp();
  await new Promise((r) => app.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${app.address().port}`;
  assert.equal((await fetch(base + '/')).status, 200);
  assert.equal((await fetch(base + '/town.html')).status, 200);
  for (const p of ['/..%2fpackage.json', '/%2e%2e/server.mjs', '/nothing', '/%']) assert.equal((await fetch(base + p)).status, 404, p);
  app.close();
});
