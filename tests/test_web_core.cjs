#!/usr/bin/env node
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const zlib = require('node:zlib');
const { spawnSync } = require('node:child_process');

async function main() {
  const core = await import('../web/render-core.js');
  const binary = await import('../web/export-utils.js');
  const cliLaser = require('../scripts/laser.cjs');
  const geometry = JSON.parse(fs.readFileSync(path.join(__dirname, '../assets/geometry.json'), 'utf8'));
  assert.equal(core.assertGeometryParity(geometry), true);
  const changed = structuredClone(geometry); changed.frontProfiles.bio.extraExclusions[0].x += 0.1;
  assert.throws(() => core.assertGeometryParity(changed), /stimmen nicht überein/);
  const plain = core.normalizeConfig({ name: 'Mira' });
  assert.deepEqual(core.expandLabels(plain), [{ originalName: 'Mira', keyNumber: null, displayText: 'Mira' }]);
  assert.deepEqual(core.expandLabels(core.normalizeConfig({ names: ['Mira', 'Jonas'], numbering: { enabled: true, start: 4, count: 2 } })).map(item => item.displayText), ['Mira #4', 'Mira #5', 'Jonas #4', 'Jonas #5']);
  assert.equal(core.expandLabels(core.normalizeConfig({ name: 'Mira #2' }))[0].displayText, 'Mira #2');
  assert.equal(core.expandLabels(core.normalizeConfig({ name: 'Zoë', number: 2 }))[0].displayText, 'Zoë #2');
  assert.throws(() => core.normalizeConfig({ name: 'Mira #2', number: 3 }), /bereits eine Nummer/);
  assert.throws(() => core.normalizeConfig({ names: ['Mira', 'Jonas'], count: 51 }), /Maximal 100/);
  assert.throws(() => core.normalizeConfig({ count: true }), /Ganzzahl/);
  assert.throws(() => core.normalizeConfig({ names: ['Zoë', 'Zoe\u0308'] }), /doppelten Eintrag/);
  assert.throws(() => core.normalizeConfig({ model: 'bio', geometryProfile: 'original-v1' }), /benötigt/);
  assert.throws(() => core.normalizeConfig({ artDataUrl: 'data:image/svg+xml;base64,PHN2Zy8+' }), /PNG, JPEG oder WebP/);
  assert.throws(() => core.normalizeConfig({ artDataUrl: 'https://example.invalid/art.png' }), /PNG, JPEG oder WebP/);
  assert.throws(() => core.normalizeConfig({ fontFamily: 'url(https://example.invalid/font)' }), /lokalen Schriftfamilien/);
  assert.equal(core.fitStatus(plain).productionAllowed, true);
  assert.equal(core.fitStatus(core.normalizeConfig({ side: 'front' })).productionAllowed, false);
  assert.equal(core.fitStatus(core.normalizeConfig({ side: 'front', frontConfirmed: true })).productionAllowed, true);
  assert.equal(core.fitStatus(core.normalizeConfig({ geometryProfile: 'scan-v2', frontConfirmed: true })).productionAllowed, false);
  assert.equal(core.fitStatus(core.normalizeConfig({ geometryProfile: 'scan-v2', geometryConfirmed: true })).productionAllowed, true);
  assert.equal(core.fitStatus(core.normalizeConfig({ side: 'front', geometryConfirmed: true })).productionAllowed, false);

  const bio = core.normalizeConfig({ model: 'bio', side: 'front' });
  for (const [x, y] of [[4, 8.5], [17.8, 8.5], [28.2, 8.5], [30, 8.5], [0, 0]]) {
    assert.equal(core.printableAt(x, y, bio), false, `Protected geometry ${x},${y}`);
  }
  assert.equal(core.printableAt(8.4, 8.5, bio), true, 'Bio label strip must remain printable.');
  const width = 1512, height = 803;
  const mask = core.coverageMask(bio), pixels = new Uint8ClampedArray(width * height * 4);
  assert.deepEqual(mask, cliLaser.coverageMask('front', { geometryProfile: 'scan-v2', frontProfile: 'bio' }), 'Browser and CLI geometry masks must agree.');
  for (let i = 0; i < mask.length; i++) {
    pixels[i * 4] = i % 256; pixels[i * 4 + 1] = (i * 3) % 256; pixels[i * 4 + 2] = (i * 7) % 256; pixels[i * 4 + 3] = 255;
  }
  const masked = core.applyAlphaMask(pixels.slice(), mask);
  assert.equal(mask.length, width * height);
  for (let i = 0; i < mask.length; i++) assert.equal(masked[i * 4 + 3], mask[i]);
  for (const dither of ['threshold', 'floyd-steinberg']) {
    for (const invert of [false, true]) {
      const laser = core.convertLaserPixels(masked, mask, width, height, { dither, invert, threshold: 128 });
      assert.deepEqual(laser, cliLaser.convertLaserPixels(masked, mask, width, height, { dither, invert, threshold: 128 }), 'Browser and CLI laser pixels must agree.');
      let black = 0;
      for (let i = 0; i < mask.length; i++) {
        const offset = i * 4;
        assert(laser[offset] === 0 || laser[offset] === 255);
        assert.equal(laser[offset], laser[offset + 1]); assert.equal(laser[offset], laser[offset + 2]); assert.equal(laser[offset + 3], 255);
        if (!mask[i]) assert.equal(laser[offset], 255, 'Protected laser pixels must stay white even when inverted.');
        else if (!laser[offset]) black++;
      }
      assert(black > 100, 'Laser test must contain actual black engraving pixels.');
    }
  }
  const sameBackA = core.coverageMask(core.normalizeConfig({ model: 'standard', geometryProfile: 'scan-v2' }), 320, 170);
  const sameBackB = core.coverageMask(core.normalizeConfig({ model: 'bio', geometryProfile: 'scan-v2' }), 320, 170);
  assert.deepEqual(sameBackA, sameBackB);

  const project = core.serializeProject({ name: 'Mira', frontConfirmed: true, geometryConfirmed: true, apiKey: 'secret-test-token', endpoint: 'https://example.invalid' });
  assert(!project.includes('secret-test-token') && !project.includes('example.invalid'));
  const restored = core.parseProject(project); assert.equal(restored.frontConfirmed, false); assert.equal(restored.geometryConfirmed, false);
  assert.throws(() => core.parseProject('{"projectType":"anything","schemaVersion":1}'), /Unbekanntes Projektformat/);

  assert.equal(binary.crc32(Buffer.from('123456789')), 0xcbf43926);
  const chunk = (type, body) => {
    const data = Buffer.concat([Buffer.from(type), body]);
    const header = Buffer.alloc(4), footer = Buffer.alloc(4); header.writeUInt32BE(body.length); footer.writeUInt32BE(binary.crc32(data));
    return Buffer.concat([header, data, footer]);
  };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(1, 0); ihdr.writeUInt32BE(1, 4); ihdr[8] = 8; ihdr[9] = 6;
  const smallPng = Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(Buffer.from([0,255,255,255,255]))), chunk('IEND', Buffer.alloc(0))]);
  const withDpi = Buffer.from(binary.withPngDpi(smallPng));
  let offset = 8, phys = 0;
  while (offset < withDpi.length) {
    const length = withDpi.readUInt32BE(offset), type = withDpi.toString('ascii', offset + 4, offset + 8);
    assert.equal(withDpi.readUInt32BE(offset + 8 + length), binary.crc32(withDpi.subarray(offset + 4, offset + 8 + length)));
    if (type === 'pHYs') { phys++; assert.equal(withDpi.readUInt32BE(offset + 8), 47244); assert.equal(withDpi.readUInt32BE(offset + 12), 47244); assert.equal(withDpi[offset + 16], 1); }
    offset += length + 12;
  }
  assert.equal(phys, 1); assert.deepEqual(Buffer.from(binary.withPngDpi(withDpi)), withDpi);
  assert.throws(() => binary.withPngDpi(smallPng.subarray(0, smallPng.length - 1)), /PNG/);
  const zip = await binary.makeZip([{ name: 'Mira_2.png', data: withDpi }, { name: 'Grüße.txt', data: 'Mira #2\n' }]);
  await assert.rejects(binary.makeZip([{ name: '../escape', data: '' }]), /Dateiname/);
  await assert.rejects(binary.makeZip([{ name: 'Mira.png', data: '' }, { name: 'mira.png', data: '' }]), /Doppelter/);
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'yubikey-web-zip-'));
  try {
    const filename = path.join(temporary, 'check.zip'); fs.writeFileSync(filename, Buffer.from(await zip.arrayBuffer()));
    const check = spawnSync(process.env.CODEX_PRIMARY_RUNTIME_PYTHON || 'python3', ['-c',
      'import zipfile,sys\nwith zipfile.ZipFile(sys.argv[1]) as z:\n assert z.testzip() is None\n assert z.read("Grüße.txt").decode() == "Mira #2\\n"\n assert z.read("Mira_2.png")[:8] == b"\\x89PNG\\r\\n\\x1a\\n"', filename], { encoding: 'utf8' });
    assert.equal(check.status, 0, check.stderr);
  } finally { fs.rmSync(temporary, { recursive: true, force: true }); }
  console.log('PASS: web geometry parity; names/numbering; independent fit gates; full-resolution Bio masks; browser/CLI binary laser+inversion+dither pixel parity; credential-free project JSON; PNG1200dpi; interoperable ZIP.');
}
main().catch(error => { console.error(error.stack || error.message); process.exitCode = 1; });
