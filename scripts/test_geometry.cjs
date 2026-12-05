#!/usr/bin/env node
'use strict';

// Focused integration checks: physical scale, transparency, exact text and gate.
const assert = require('assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { FIXED, GEOMETRY_HASH, selectProfiles, maskPath, parseArgs, resolveSharp, resolveOutputDirectory, validatePng } = require('./render.cjs');
const { FILES: CALIBRATION_FILES, filesFor, runCalibration } = require('./calibrate_front.cjs');

async function main() {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'yubikey-designer-check-'));
  const sharp = resolveSharp();
  const catalog = JSON.parse(fs.readFileSync(path.join(__dirname, '../assets/styles.json'), 'utf8'));
  const styleList = Array.isArray(catalog) ? catalog : catalog.styles;
  const style = styleList[0].id;
  const cli = args => {
    const result = spawnSync(process.execPath, [path.join(__dirname, 'render.cjs'), ...args], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
    assert.equal(result.status, 0, result.stderr || result.stdout);
    return JSON.parse(result.stdout);
  };
  try {
    const skillRoot = path.resolve(__dirname, '..');
    assert.throws(() => resolveOutputDirectory(skillRoot), /outside the installed skill folder/);
    assert.throws(() => resolveOutputDirectory(path.join(skillRoot, 'jobs', 'private')), /outside the installed skill folder/);
    const skillAlias = path.join(temporary, 'skill-link');
    fs.symlinkSync(skillRoot, skillAlias, process.platform === 'win32' ? 'junction' : 'dir');
    assert.throws(() => resolveOutputDirectory(path.join(skillAlias, 'new-private-job')), /outside the installed skill folder/);
    await assert.rejects(runCalibration(path.join(skillAlias, 'calibration-job')), /outside the installed skill folder/);
    const rejectedRender = spawnSync(process.execPath, [path.join(__dirname, 'render.cjs'),
      '--name', 'Luca', '--style', style, '--out-dir', path.join(skillAlias, 'render-job')], { encoding: 'utf8' });
    assert.notEqual(rejectedRender.status, 0);
    assert.match(rejectedRender.stderr, /outside the installed skill folder/);
    assert.deepEqual(FIXED.panel, { width: 32, height: 17, cornerRadius: 1 });
    assert.equal(selectProfiles().geometrySha256, GEOMETRY_HASH, 'Legacy geometry hash must remain unchanged.');
    assert.throws(() => selectProfiles({ frontProfile: 'bio' }), /requires --geometry-profile scan-v2/);
    assert.throws(() => selectProfiles({ geometryProfile: 'arbitrary' }), /original-v1 or scan-v2/);
    assert.throws(() => parseArgs(['--width', '35']), /Unknown option/);
    assert.throws(() => parseArgs(['--name', 'Mira', '--name', 'Luca', '--style', style, '--out-dir', temporary, '--art', 'art.png', '--text-in-art']), /exactly one name/);
    const backDir = path.join(temporary, 'back');
    cli(['--name', 'Zoë', '--name', 'Jörg', '--style', style, '--varnish', 'name', '--out-dir', backDir]);
    const back = JSON.parse(fs.readFileSync(path.join(backDir, 'manifest.json'), 'utf8'));
    assert.deepEqual(back.entries.map(e => e.text.exactString), ['Zoë', 'Jörg']);
    assert.equal(back.geometrySha256, GEOMETRY_HASH);
    for (const entry of back.entries) {
      assert.equal(entry.productionAllowed, true);
      assert.equal(entry.files.production.length, 3);
      for (const layer of entry.files.production) {
        await validatePng(fs.readFileSync(path.join(backDir, layer.png)), 'back', sharp);
        const svg = fs.readFileSync(path.join(backDir, layer.svg), 'utf8');
        assert.match(svg, /width="32mm" height="17mm" viewBox="0 0 32 17"/);
        assert.doesNotMatch(svg, /<text\b|href=["'](?:https?:|file:)/i);
      }
    }
    const reviewDir = path.join(temporary, 'front-review');
    cli(['--name', 'Robin', '--style', style, '--side', 'front', '--out-dir', reviewDir]);
    const review = JSON.parse(fs.readFileSync(path.join(reviewDir, 'manifest.json'), 'utf8'));
    assert.equal(review.entries[0].productionAllowed, false);
    assert.equal(review.entries[0].files.production.length, 0);
    assert.match(review.entries[0].files.preview, /REVIEW_ONLY/);
    assert.equal(fs.readdirSync(reviewDir).length, 2);
    const confirmedDir = path.join(temporary, 'front-confirmed');
    cli(['--name', 'Jonas', '--style', style, '--side', 'front', '--front-confirmed', '--varnish', 'full', '--out-dir', confirmedDir]);
    const confirmed = JSON.parse(fs.readFileSync(path.join(confirmedDir, 'manifest.json'), 'utf8'));
    assert.equal(confirmed.entries[0].status, 'front-calibration-confirmed');
    for (const layer of confirmed.entries[0].files.production) {
      await validatePng(fs.readFileSync(path.join(confirmedDir, layer.png)), 'front', sharp);
    }
    const calibrationDir = path.join(temporary, 'front-fit-overlay');
    const calibration = await runCalibration(calibrationDir);
    assert.equal(calibration.productionAllowed, false);
    assert.equal(calibration.status, 'uncalibrated-review-only');
    const overlay = fs.readFileSync(path.join(calibrationDir, CALIBRATION_FILES.overlay), 'utf8');
    assert.match(overlay, /width="32mm" height="17mm" viewBox="0 0 32 17"/);
    assert.match(overlay, /id="hole-clearance" cx="4\.6" cy="8\.5" r="3"/);
    assert.match(overlay, /id="sensor-clearance" cx="17\.8" cy="8\.5" r="6"/);
    assert.doesNotMatch(overlay, /<clipPath\b|<mask\b|<image\b|<text\b/);
    assert.equal(fs.readdirSync(calibrationDir).length, 6);
    assert.deepEqual(calibration.markersMm, { hole: FIXED.hole, sensor: FIXED.frontTouch, additionalProtectedRegions: [] });

    const scan = { geometryProfile: 'scan-v2', frontProfile: 'standard' };
    const bio = { geometryProfile: 'scan-v2', frontProfile: 'bio' };
    assert.notEqual(selectProfiles(scan).geometrySha256, GEOMETRY_HASH);
    assert.notEqual(selectProfiles(scan).geometrySha256, selectProfiles(bio).geometrySha256);
    assert.equal(selectProfiles(scan).frameSha256, selectProfiles(bio).frameSha256);
    assert.equal(maskPath('back', scan), maskPath('back', bio), 'Front family cannot change the shared back mask.');
    const candidateArgs = ['--name', 'Mira', '--style', style, '--side', 'both', '--geometry-profile', 'scan-v2'];
    const candidateDir = path.join(temporary, 'candidate-review');
    cli([...candidateArgs, '--out-dir', candidateDir]);
    const candidate = JSON.parse(fs.readFileSync(path.join(candidateDir, 'manifest.json'), 'utf8'));
    assert.deepEqual(candidate.entries.map(e => e.productionAllowed), [false, false]);
    assert(candidate.entries.every(e => e.files.production.length === 0));

    const bodyDir = path.join(temporary, 'body-confirmed');
    cli([...candidateArgs, '--geometry-confirmed', '--out-dir', bodyDir]);
    const body = JSON.parse(fs.readFileSync(path.join(bodyDir, 'manifest.json'), 'utf8'));
    assert.deepEqual(body.entries.map(e => e.productionAllowed), [true, false], 'Body confirmation must not approve a front.');

    const bioDir = path.join(temporary, 'bio-front-confirmed');
    cli([...candidateArgs, '--front-profile', 'bio', '--front-confirmed', '--varnish', 'name', '--out-dir', bioDir]);
    const bioJob = JSON.parse(fs.readFileSync(path.join(bioDir, 'manifest.json'), 'utf8'));
    assert.deepEqual(bioJob.entries.map(e => e.productionAllowed), [false, true], 'Front confirmation must not approve a scan-v2 back.');
    const front = bioJob.entries.find(e => e.side === 'front');
    assert.match(front.files.production[0].png, /Front_Bio_ScanV2/);
    assert.equal(front.frontProfile, 'bio');
    assert.equal(front.geometrySha256, selectProfiles(bio).geometrySha256);
    assert(front.text.boundsMm.x >= 7.45 - 1e-6);
    assert(front.text.boundsMm.x + front.text.boundsMm.width <= 9.35 + 1e-6);
    assert(front.text.visibleHeightMm <= 1.9 + 1e-6);
    for (const layer of front.files.production) {
      const buffer = fs.readFileSync(path.join(bioDir, layer.png));
      await validatePng(buffer, 'front', sharp, bio);
      const { data, info } = await sharp(buffer).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      for (const [x, y] of [[4, 8.5], [17.8, 8.5], [28.2, 8.5], [30, 8.5]]) {
        const px = Math.floor(x * info.width / 32), py = Math.floor(y * info.height / 17);
        assert.equal(data[(py * info.width + px) * 4 + 3], 0, `Unexpected ink at protected feature ${x},${y} in ${layer.layer}.`);
      }
    }
    // Verify that QA detects ink in an LED window, not merely that the name
    // layer happens to be empty there.
    const white = front.files.production.find(layer => layer.layer === 'white');
    const raw = await sharp(fs.readFileSync(path.join(bioDir, white.png))).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const badX = Math.floor(30 * raw.info.width / 32), badY = Math.floor(8.5 * raw.info.height / 17);
    raw.data[(badY * raw.info.width + badX) * 4 + 3] = 255;
    const wrong = await sharp(raw.data, { raw: raw.info }).png().withMetadata({ density: 1200 }).toBuffer();
    await assert.rejects(validatePng(wrong, 'front', sharp, bio), /Mask QA failed/);

    const bioCalibrationDir = path.join(temporary, 'bio-fit-overlay');
    const bioCalibration = await runCalibration(bioCalibrationDir, bio);
    const bioFiles = filesFor(bio);
    const bioOverlay = fs.readFileSync(path.join(bioCalibrationDir, bioFiles.overlay), 'utf8');
    assert.equal(bioCalibration.productionAllowed, false);
    assert.match(bioOverlay, /id="hole-clearance" cx="4" cy="8\.5" r="3"/);
    assert.match(bioOverlay, /id="sensor-clearance" cx="17\.8" cy="8\.5" r="8"/);
    assert.match(bioOverlay, /id="led-clearance-1" x="27" y="7" width="4\.5" height="3" rx="0\.6"/);
    const overlayMetadata = await sharp(path.join(bioCalibrationDir, bioFiles.overlayPng)).metadata();
    assert.deepEqual([overlayMetadata.width, overlayMetadata.height, overlayMetadata.density, overlayMetadata.hasAlpha], [1512, 803, 1200, true]);
    const zipCheck = spawnSync(process.env.CODEX_PRIMARY_RUNTIME_PYTHON || 'python3', ['-c',
      'import sys,zipfile,json\nwith zipfile.ZipFile(sys.argv[1]) as z:\n assert z.testzip() is None\n print(json.dumps(z.namelist()))',
      path.join(bioCalibrationDir, bioFiles.archive)], { encoding: 'utf8' });
    assert.equal(zipCheck.status, 0, zipCheck.stderr);
    assert.deepEqual(JSON.parse(zipCheck.stdout).sort(), Object.entries(bioFiles).filter(([key]) => key !== 'archive').map(([, value]) => value).sort());
    console.log('PASS: legacy geometry and Unicode; fixed candidate profiles; independent body/front gates; all ink exclusions including Bio LEDs; unclipped Bio name zone; native overlays, PNG metadata and ZIP integrity.');
  } finally {
    fs.rmSync(temporary, { recursive: true, force: true });
  }
}
main().catch(error => { console.error(error.stack || error.message); process.exitCode = 1; });
