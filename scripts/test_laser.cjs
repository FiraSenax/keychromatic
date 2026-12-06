#!/usr/bin/env node
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const renderer = require('./render.cjs');
const { parseArgs, runLaser, validateLaserPng, convertLaserPixels } = require('./laser.cjs');

async function main() {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'yubikey-laser-check-'));
  const sharp = renderer.resolveSharp();
  const hash = value => crypto.createHash('sha256').update(value).digest('hex');
  const sourceDir = path.join(temporary, 'source');
  const profiles = { geometryProfile: 'scan-v2', frontProfile: 'bio' };
  try {
    assert.throws(() => parseArgs(['--input-dir', sourceDir, '--out-dir', temporary, '--threshold', '-1']), /0 to 255/);
    assert.throws(() => parseArgs(['--input-dir', sourceDir, '--out-dir', temporary, '--method', 'color']), /threshold or dither/);
    assert.throws(() => parseArgs(['--input-dir', sourceDir, '--out-dir', temporary, '--threshold', 'NaN']), /0 to 255/);
    const mini = new Uint8ClampedArray([0,0,0,255,255,255,255,255,0,0,0,0]);
    const mask = new Uint8Array([0,255,255]);
    assert.deepEqual(Array.from(convertLaserPixels(mini, mask, 3, 1, { invert: true })), [255,255,255,255,0,0,0,255,0,0,0,255]);
    assert.deepEqual(Array.from(convertLaserPixels(mini, mask, 3, 1, { threshold: 0 })), new Array(12).fill(255));

    const source = await renderer.run(renderer.parseArgs(['--name', 'Mira', '--count', '2', '--style', 'neon-bloom', '--side', 'front',
      '--geometry-profile', 'scan-v2', '--front-profile', 'bio', '--front-confirmed', '--out-dir', sourceDir]));
    const before = new Map(fs.readdirSync(sourceDir).map(filename => [filename, hash(fs.readFileSync(path.join(sourceDir, filename)))]));
    for (const [method, invert] of [['threshold', false], ['dither', true]]) {
      const outDir = path.join(temporary, method);
      const laser = await runLaser({ inputDir: sourceDir, outDir, method, invert });
      assert.equal(laser.mode, 'laser'); assert.equal(laser.svgType, 'raster-backed');
      assert.deepEqual(laser.entries.map(entry => entry.displayText), ['Mira #1', 'Mira #2']);
      assert.equal(fs.readdirSync(outDir).length, 5);
      for (const entry of laser.entries) {
        const png = fs.readFileSync(path.join(outDir, entry.files.laser.png));
        const qa = await validateLaserPng(png, 'front', profiles, sharp);
        assert(qa.engravedPixels > 100); assert.equal(qa.protectedRegionViolations, 0);
        const svg = fs.readFileSync(path.join(outDir, entry.files.laser.svg), 'utf8');
        assert.match(svg, /width="32mm" height="17mm"/);
        assert.match(svg, /Raster-backed laser artwork/);
        const embedded = Buffer.from(svg.match(/href="data:image\/png;base64,([A-Za-z0-9+/=]+)"/u)[1], 'base64');
        assert(embedded.equals(png), 'Laser SVG must embed the exact delivered PNG.');
        const raw = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
        for (const [x, y] of [[4,8.5], [17.8,8.5], [28.2,8.5], [30,8.5]]) {
          const pixel = (Math.floor(y / 17 * raw.info.height) * raw.info.width + Math.floor(x / 32 * raw.info.width)) * 4;
          assert.deepEqual(Array.from(raw.data.subarray(pixel, pixel + 4)), [255,255,255,255]);
        }
        // A truly unsafe black LED pixel must fail QA, not merely be absent
        // from the normal design by chance.
        const index = (Math.floor(8.5 / 17 * raw.info.height) * raw.info.width + Math.floor(30 / 32 * raw.info.width)) * 4;
        raw.data[index] = raw.data[index + 1] = raw.data[index + 2] = 0;
        const wrong = await sharp(raw.data, { raw: raw.info }).png().withMetadata({ density: 1200 }).toBuffer();
        await assert.rejects(validateLaserPng(wrong, 'front', profiles, sharp), /protected region/);
      }
      await assert.rejects(runLaser({ inputDir: sourceDir, outDir }), /fresh or empty/);
    }
    assert.deepEqual(new Map(fs.readdirSync(sourceDir).map(filename => [filename, hash(fs.readFileSync(path.join(sourceDir, filename)))])), before, 'UV inputs must remain unchanged.');
    assert.equal(source.generator, 'keytatou');
    const oldDir = path.join(temporary, 'legacy');
    fs.cpSync(sourceDir, oldDir, { recursive:true });
    fs.writeFileSync(path.join(oldDir, 'manifest.json'), JSON.stringify({ ...source, generator:'yubikey-5c-nfc-designer' }));
    const migrated = await runLaser({ inputDir:oldDir, outDir:path.join(temporary, 'converted'), method:'threshold' });
    assert.equal(migrated.generator, 'keytatou-laser');
    for (const {files} of migrated.entries) {
      assert.deepEqual(fs.readFileSync(path.join(temporary, 'converted', files.laser.png)),
                       fs.readFileSync(path.join(temporary, 'threshold', files.laser.png)));
    }
    await assert.rejects(runLaser({ inputDir: sourceDir, outDir: path.join(sourceDir, 'nested') }), /outside the input UV job/);
    await assert.rejects(runLaser({ inputDir: sourceDir, outDir: path.resolve(__dirname, '../laser-job') }), /outside the installed skill folder/);

    const manipulated = async (label, mutate) => {
      const inputDir = path.join(temporary, label), outDir = path.join(temporary, label + '-output');
      fs.mkdirSync(inputDir); const manifest = structuredClone(source); mutate(manifest, inputDir);
      fs.writeFileSync(path.join(inputDir, 'manifest.json'), JSON.stringify(manifest));
      return { inputDir, outDir };
    };
    const review = await manipulated('review', manifest => { manifest.entries[0].productionAllowed = false; });
    await assert.rejects(runLaser(review), /review-only/); assert.equal(fs.existsSync(review.outDir), false);
    const noColor = await manipulated('no-color', manifest => { manifest.entries[0].files.production = []; });
    await assert.rejects(runLaser(noColor), /exactly one production color PNG/);
    const traversal = await manipulated('traversal', manifest => { manifest.entries[0].files.production[0].png = '../source/' + manifest.entries[0].files.production[0].png; });
    await assert.rejects(runLaser(traversal), /invalid input filename/);
    const alteredGeometry = await manipulated('geometry', manifest => { manifest.entries[0].geometrySha256 = 'bad'; });
    await assert.rejects(runLaser(alteredGeometry), /geometry or mask hash/);
    const symlink = await manipulated('symlink', (manifest, inputDir) => {
      const file = manifest.entries[0].files.production[0].png;
      fs.symlinkSync(path.join(sourceDir, file), path.join(inputDir, file));
    });
    await assert.rejects(runLaser(symlink), /inside the source job directory/);
    console.log('PASS: CLI laser binary output and DPI; exact embedded SVG; numbered batches; all Bio exclusions white including inverted dithering; UV inputs untouched; review/geometry/path/symlink/output guards; negative mask QA.');
  } finally { fs.rmSync(temporary, { recursive: true, force: true }); }
}
main().catch(error => { console.error(error.stack || error.message); process.exitCode = 1; });
