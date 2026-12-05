// Isolate the built app on a loopback origin under a project subpath.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
import site from '../scripts/site-integrity.cjs';
import policy from '../scripts/site-policy.cjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const dir = path.join(root, '_site');
const digest = site.verify(root, dir);
if (process.env.EXPECTED_DIGEST) assert.equal(digest, process.env.EXPECTED_DIGEST);
const prefix = '/studio/';
const mime = {'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.svg':'image/svg+xml'};
const routes = new Map();
for (const f of policy.files) {
  routes.set(prefix+f, [mime[path.extname(f)] || 'text/plain', site.readRegular(dir, f)]);
}
routes.set(prefix, routes.get(prefix+'index.html'));
const server = http.createServer((req,res) => {
  const asset = routes.get(req.url);
  if (!asset) return res.writeHead(404).end();
  res.writeHead(200, {'Content-Type':asset[0]}).end(asset[1]);
});
await new Promise((resolve, reject) => server.once('error',reject).listen(0, '127.0.0.1', resolve));
const url = 'http://127.0.0.1:' + server.address().port + prefix;
let browser;
try {
  browser = await chromium.launch({channel:'chrome'});
  console.log('Chrome ' + browser.version() + ', site SHA-256 ' + digest);
  const context = await browser.newContext({serviceWorkers:'block', viewport:{width:1440,height:960}});
  const problems = [];
  await context.route('**/*', route => {
    if (route.request().url().startsWith(url)) return route.continue();
    problems.push('Unexpected request outside studio');
    return route.abort();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  page.on('pageerror', err => problems.push(err.message));
  page.on('console', msg => { if (msg.type() === 'error') problems.push(msg.text()); });
  page.on('response', r => { if (!r.ok()) problems.push('HTTP '+r.status()+' '+r.url()); });
  const download = async selector => {
    const [file] = await Promise.all([page.waitForEvent('download'),page.locator(selector).click()]);
    assert.equal(await file.failure(), null);
    return await file.path();
  };
  await page.goto(url);
  await page.locator('#key-preview').waitFor();
  assert.equal(await page.locator('.style-card').count(), 50);
  assert.equal(await page.locator('#geometry-select').inputValue(), 'scan-v2');
  assert(await page.locator('#export-zip').isDisabled());
  const qa = await page.evaluate(async () => (await import('./web/render-core.js')).runBrowserSelfTest());
  assert(qa.passed && qa.styles === 50);
  console.log('PASS: ' + qa.checks.join(', '));
  await page.locator('#style-search').fill('Urban Hunt');
  await page.locator('[data-style="urban-hunt"]').click();
  await page.locator('#name-input').fill('Jonas');
  await page.locator('label[for="number-enabled"]').click();
  await page.locator('#number-start').fill('2');
  await page.locator('#number-count').fill('3');
  await page.locator('#model-select').selectOption('bio');
  await page.locator('[data-side="front"]').click();
  await page.locator('#white-layer').check();
  await page.locator('#varnish-select').selectOption('name');
  await page.getByRole('heading', {name:'Jonas #2',exact:true}).waitFor();
  assert(await page.locator('#export-zip').isDisabled());
  const overlay = await readFile(await download('#export-calibration'), 'utf8');
  assert.match(overlay, /width="32mm" height="17mm" viewBox="0 0 32 17"/);
  assert.match(overlay, /NICHT DRUCKEN/);
  // Synthetic fit confirmation is isolated to this test profile.
  await page.locator('#fit-confirmed').check();
  const zip = await download('#export-zip');
  execFileSync('python3', [path.join(root,'tests/check_batch.py'), zip], {stdio:'inherit'});
  await page.locator('#open-ai').click();
  const dummy = 'test-only-marker-for-project-privacy';
  await page.locator('#ai-token').fill(dummy);
  await page.locator('#close-ai').click();
  const saved = await readFile(await download('#save-project'));
  assert(!saved.includes(dummy));
  await page.locator('#project-file').setInputFiles({name:'project.json',mimeType:'application/json',buffer:saved});
  await page.locator('#fit-confirmed:not(:checked)').waitFor();
  assert(await page.locator('#export-zip').isDisabled());
  await page.setViewportSize({width:390,height:844});
  for (const route of ['', 'docs/guide.html','docs/local-ai.html']) {
    await page.goto(url + route);
    if (!route) await page.locator('#key-preview').waitFor();
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), route + ' overflows viewport');
  }
  assert.deepEqual(problems, []);
  console.log('PASS: Project privacy, fit reset, 390px layout and same-origin requests.');
} finally {
  if (browser) await browser.close();
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
