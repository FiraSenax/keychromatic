#!/usr/bin/env node
'use strict';

// Numbering must change only the label, preserve physical masks, and never
// silently rename embedded lettering or overwrite a second batch member.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { parseArgs, personalizeNames, run, resolveSharp, validatePng, selectProfiles } = require('./render.cjs');

async function main() {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'yubikey-numbering-check-'));
  const sharp = resolveSharp();
  const args = extra => parseArgs(['--style', 'neon-bloom', '--out-dir', path.join(temporary, 'unused'), ...extra]);
  const labels = extra => personalizeNames(args(extra)).labels;
  const render = (directory, extra) => run(parseArgs(['--style', 'neon-bloom', '--out-dir', path.join(temporary, directory), ...extra]));
  try {
    assert.deepEqual(labels(['--name', 'Mira']), [{ originalName: 'Mira', keyNumber: null, displayText: 'Mira' }]);
    assert.deepEqual(labels(['--name', 'Mira #1']), [{ originalName: 'Mira #1', keyNumber: null, displayText: 'Mira #1' }]);
    assert.deepEqual(labels(['--name', 'Mira', '--number', '2']), [{ originalName: 'Mira', keyNumber: 2, displayText: 'Mira #2' }]);
    assert.deepEqual(labels(['--name', 'Mira', '--count', '1']).map(x => x.displayText), ['Mira #1']);
    const expected = ['Mira #4', 'Mira #5', 'Jonas #4', 'Jonas #5'];
    assert.deepEqual(labels(['--name', 'Mira', '--name', 'Jonas', '--count', '2', '--number-start', '4']).map(x => x.displayText), expected);
    assert.deepEqual(labels(['--names-json', '["Mira","Jonas"]', '--count', '2', '--number-start', '4']).map(x => x.displayText), expected);
    assert.deepEqual(labels(['--name', 'Zoë', '--number', '3'])[0], { originalName: 'Zoë', keyNumber: 3, displayText: 'Zoë #3' });
    assert.equal(labels(['--name', 'Robin', '--number', String(Number.MAX_SAFE_INTEGER)])[0].keyNumber, Number.MAX_SAFE_INTEGER);
    const invalid = [
      [['--number', '0'], /positive whole number/],
      [['--number', '-1'], /positive whole number/],
      [['--number', '1.5'], /positive whole number/],
      [['--number', '1e2'], /positive whole number/],
      [['--number', '01'], /positive whole number/],
      [['--number', '9007199254740992'], /positive whole number/],
      [['--count', '0'], /positive whole number/],
      [['--count', '101'], /at most 100/],
      [['--number-start', '3'], /requires --count/],
      [['--number', '2', '--count', '2'], /not both/],
      [['--number', '2', '--number-start', '2'], /not both/],
      [['--count', '2', '--number-start', String(Number.MAX_SAFE_INTEGER)], /safe integer range/],
    ];
    for (const [extra, message] of invalid) assert.throws(() => args(['--name', 'Mira', ...extra]), message);
    assert.throws(() => args(['--name', 'Mira', '--name', 'Jonas', '--count', '51']), /at most 100/);
    assert.throws(() => args(['--name', 'Mira #1', '--number', '2']), /already ends in a key number/);
    assert.throws(() => args(['--name', 'Mira#1', '--count', '2']), /already ends in a key number/);
    assert.throws(() => args(['--name', 'Mira', '--name', 'Mira']), /Duplicate names/);
    assert.throws(() => args(['--name', 'Zoë', '--name', 'Zoe\u0308']), /Unicode-equivalent/);
    assert.throws(() => args(['--name', 'Mira', '--art', 'background.png', '--text-in-art', '--number', '1']), /cannot change text embedded/);
    assert.throws(() => args(['--name', 'Mira', '--art', 'background.png', '--text-in-art', '--count', '1']), /cannot change text embedded/);
    assert.equal(args(['--name', 'Mira #1', '--art', 'background.png', '--text-in-art']).names[0], 'Mira #1');

    const plain = await render('plain', ['--name', 'Mira', '--varnish', 'name']);
    const numbered = await render('numbered', ['--name', 'Mira', '--number', '2', '--varnish', 'name']);
    const before = plain.entries[0], after = numbered.entries[0];
    assert.equal(before.name, 'Mira');
    assert.deepEqual(numbered.numbering, { mode: 'single', countPerName: 1, start: 2 });
    assert.equal(after.name, 'Mira #2');
    assert.equal(after.displayText, 'Mira #2');
    assert.equal(after.originalName, 'Mira');
    assert.equal(after.keyNumber, 2);
    assert.equal(after.text.exactString, 'Mira #2');
    assert.equal(after.geometrySha256, before.geometrySha256);
    assert.equal(after.maskSha256, before.maskSha256);
    const white = entry => entry.files.production.find(layer => layer.layer === 'white');
    const beforeWhite = await sharp(path.join(temporary, 'plain', white(before).png)).raw().toBuffer();
    const afterWhite = await sharp(path.join(temporary, 'numbered', white(after).png)).raw().toBuffer();
    assert(beforeWhite.equals(afterWhite), 'Numbering must not alter any white-underbase pixel.');
    for (const layer of after.files.production) {
      await validatePng(fs.readFileSync(path.join(temporary, 'numbered', layer.png)), 'back', sharp);
      const svg = fs.readFileSync(path.join(temporary, 'numbered', layer.svg), 'utf8');
      assert.match(svg, /width="32mm" height="17mm"/);
      assert.doesNotMatch(svg, /<text\b/);
    }

    // Both sides exercise the independent gate while the narrow Bio strip
    // verifies that a full numbered label fits without moving protected areas.
    const bio = await render('bio', ['--name', 'Zoë', '--count', '2', '--number-start', '4',
      '--side', 'both', '--geometry-profile', 'scan-v2', '--front-profile', 'bio', '--front-confirmed', '--varnish', 'name']);
    assert.deepEqual(bio.entries.map(entry => entry.text.exactString), ['Zoë #4', 'Zoë #4', 'Zoë #5', 'Zoë #5']);
    assert.deepEqual(bio.entries.map(entry => entry.productionAllowed), [false, true, false, true]);
    for (const entry of bio.entries.filter(entry => entry.side === 'front')) {
      assert.equal(entry.geometrySha256, selectProfiles({ geometryProfile: 'scan-v2', frontProfile: 'bio' }).geometrySha256);
      assert(entry.text.boundsMm.x >= 7.45 - 1e-6);
      assert(entry.text.boundsMm.x + entry.text.boundsMm.width <= 9.35 + 1e-6);
      assert(entry.text.visibleHeightMm >= 1.15 && entry.text.visibleHeightMm <= 1.9);
      for (const layer of entry.files.production) {
        await validatePng(fs.readFileSync(path.join(temporary, 'bio', layer.png)), 'front', sharp,
          { geometryProfile: 'scan-v2', frontProfile: 'bio' });
      }
    }

    // Accent removal and case-insensitive filesystems must not collapse jobs.
    const collisions = await render('filenames', ['--name', 'Mira', '--name', 'míra', '--name', 'mira', '--side', 'front']);
    const previews = collisions.entries.map(entry => entry.files.preview.toLowerCase());
    assert.equal(new Set(previews).size, 3);
    assert.equal(fs.readdirSync(path.join(temporary, 'filenames')).length, 4);
    assert.deepEqual(collisions.entries.map(entry => entry.displayText), ['Mira', 'míra', 'mira']);
    console.log('PASS: optional and literal numbering; sequences per name; Unicode; rejected ambiguous/embedded labels; unique batch files; unchanged white mask and geometry; Bio clearance and independent confirmation gates.');
  } finally {
    fs.rmSync(temporary, { recursive: true, force: true });
  }
}
main().catch(error => { console.error(error.stack || error.message); process.exitCode = 1; });
