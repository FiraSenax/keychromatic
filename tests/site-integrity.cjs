'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {files} = require('../scripts/site-policy.cjs');
const {build, verify, manifestName} = require('../scripts/site-integrity.cjs');

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'keychromatic-'));
  t.after(() => fs.rmSync(root, {recursive:true, force:true}));
  for (const f of [...files, 'assets/geometry.json']) {
    fs.mkdirSync(path.dirname(path.join(root, f)), {recursive:true});
    fs.copyFileSync(path.join(__dirname, '..', f), path.join(root, f));
  }
  return [root, path.join(root, '_site')];
}

test('builds the same bytes twice and keeps private drafts outside the site', t => {
  const [root, dir] = fixture(t);
  fs.writeFileSync(path.join(root, 'web/draft.json'), '{}');
  const digest = build(root, 'example/studio');
  assert.equal(build(root, 'example/studio'), digest);
  assert.equal(fs.existsSync(path.join(dir, 'web/draft.json')), false);
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const links = [...html.matchAll(/<meta name="repository-url" content="([^"]*)">/g)];
  assert.deepEqual(links.map(match => match[1]), ['https://github.com/example/studio']);
  assert(html.indexOf('Content-Security-Policy') < html.indexOf('<script'));
  assert.match(html, /script-src 'self';/);
  assert.throws(() => verify(root, dir, 'example/other'));
});

for (const f of ['.extra', 'web/private.json', 'web/app.js', manifestName]) {
  test('rejects changed output inventory or bytes for ' + f, t => {
    const [root, dir] = fixture(t);
    build(root);
    fs.appendFileSync(path.join(dir, f), 'changed');
    assert.throws(() => verify(root, dir));
  });
}

for (const kind of ['symlink','hardlink','directory']) {
  test('refuses a linked source (' + kind + ')', t => {
    const [root] = fixture(t);
    const src = path.join(root, kind === 'directory' ? 'web' : 'web/app.js');
    const dest = path.join(root, 'unpublished');
    fs.renameSync(src, dest);
    if (kind === 'hardlink') fs.linkSync(dest, src);
    else fs.symlinkSync(dest, src);
    assert.throws(() => build(root));
  });
}

test('a changed plate cannot be published under the approved digest', t=>{
  const [root]=fixture(t);
  fs.appendFileSync(path.join(root,'assets','plates','biss.jpg'),'changed');
  assert.throws(()=>build(root));
});
