#!/usr/bin/env node
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'keychromatic-bundle-'));
try {
  const output = path.join(temporary, 'studio.html');
  execFileSync(process.execPath, [path.join(root, 'scripts/build_standalone.cjs'), '--test', '--out', output]);
  const html = fs.readFileSync(output, 'utf8');
  const modules = [...html.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)];
  assert.equal(modules.length, 1, 'One bundled module is required');
  assert(modules[0][1].includes('const $$ = '), 'Literal dollar signs must survive HTML insertion');
  const modulePath = path.join(temporary, 'bundle.mjs');
  fs.writeFileSync(modulePath, modules[0][1]);
  execFileSync(process.execPath, ['--check', modulePath]);
  const embedded = JSON.parse(html.match(/<script type="application\/json" id="keychromatic-assets">([\s\S]*?)<\/script>/)[1]);
  assert.deepEqual(embedded.geometry, JSON.parse(fs.readFileSync(path.join(root, 'assets/geometry.json'))));
  assert.equal(embedded.catalog.styles.length, 122);
  const plates=embedded.catalog.styles.filter(style=>style.plate);
  assert.equal(plates.length,44);
  for(const plate of plates)assert.equal(plate.plateData,require('./atelier.cjs').plateData(plate.plate));
  assert(!html.includes('src="web/app.js"'));
  assert(!html.includes('href="web/styles.css"'));
  console.log('PASS: standalone studio preserves JavaScript syntax, literal dollar signs and all 122 fixed-geometry styles.');
} finally {
  fs.rmSync(temporary, { recursive: true, force: true });
}
