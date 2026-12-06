#!/usr/bin/env node
'use strict';

// Original conversion of an already fitted production job into laser artwork.
// This exports image coverage, never machine power, speed or a device command.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { FIXED, selectProfiles, entryGeometryHash, maskPath, exclusions, isInsideExclusion,
  resolveSharp, resolveOutputDirectory, validatePng } = require('./render.cjs');

const xml = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[character]));
const sha = value => crypto.createHash('sha256').update(value).digest('hex');
const within = (root, candidate) => {
  const relative = path.relative(root, candidate);
  return relative === '' || (relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative));
};

function parseArgs(argv) {
  const options = { method: 'threshold', threshold: 128, invert: false };
  const values = new Map([['--input-dir', 'inputDir'], ['--out-dir', 'outDir'], ['--method', 'method'], ['--threshold', 'threshold']]);
  const seen = new Set();
  for (let i = 0; i < argv.length; i++) {
    const option = argv[i];
    if (seen.has(option)) throw new Error(`Duplicate option: ${option}`);
    seen.add(option);
    if (option === '--invert') { options.invert = true; continue; }
    if (option === '--help') { options.help = true; continue; }
    if (!values.has(option)) throw new Error(`Unknown option: ${option}. Use --help.`);
    if (i + 1 >= argv.length || argv[i + 1].startsWith('--')) throw new Error(`Missing value after ${option}`);
    options[values.get(option)] = argv[++i];
  }
  if (options.help) return options;
  return validateOptions(options);
}

function validateOptions(options) {
  if (!options.inputDir || !options.outDir) throw new Error('--input-dir and --out-dir are required.');
  const method = options.method || 'threshold';
  if (!['threshold', 'dither'].includes(method)) throw new Error('--method must be threshold or dither.');
  const threshold = options.threshold === undefined ? 128 : Number(options.threshold);
  if (!Number.isInteger(threshold) || threshold < 0 || threshold > 255) throw new Error('--threshold must be an integer from 0 to 255.');
  return { ...options, method, threshold, invert: options.invert === true };
}

function coverageMask(side, profiles, width = FIXED.raster.width, height = FIXED.raster.height) {
  const mask = new Uint8Array(width * height), shapes = exclusions(side, profiles);
  for (let y = 0; y < height; y++) {
    const my = (y + 0.5) * 17 / height;
    for (let x = 0; x < width; x++) {
      const mx = (x + 0.5) * 32 / width;
      const cx = Math.max(1, Math.min(31, mx)), cy = Math.max(1, Math.min(16, my));
      if ((mx - cx) ** 2 + (my - cy) ** 2 > 1 || shapes.some(shape => isInsideExclusion(mx, my, shape))) continue;
      mask[y * width + x] = 255;
    }
  }
  return mask;
}

// Kept pixel-identical to the browser conversion; public tests check parity.
function convertLaserPixels(pixels, mask, width, height, settings = {}) {
  if (pixels.length !== width * height * 4 || mask.length !== width * height) throw new Error('Invalid laser raster dimensions.');
  const threshold = settings.threshold ?? 128, invert = settings.invert === true;
  const dither = settings.dither === 'floyd-steinberg', values = new Float32Array(mask.length);
  for (let i = 0; i < mask.length; i++) {
    const offset = i * 4, alpha = pixels[offset + 3] / 255;
    const luminance = (0.2126 * pixels[offset] + 0.7152 * pixels[offset + 1] + 0.0722 * pixels[offset + 2]) * alpha + 255 * (1 - alpha);
    values[i] = invert ? 255 - luminance : luminance;
  }
  const result = new Uint8ClampedArray(pixels.length); result.fill(255);
  const spread = (x, y, error, fraction) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const i = y * width + x;
    if (mask[i]) values[i] += error * fraction;
  };
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      if (!mask[i]) continue;
      const value = values[i] < threshold ? 0 : 255, offset = i * 4;
      result[offset] = result[offset + 1] = result[offset + 2] = value;
      if (dither) {
        const error = values[i] - value;
        spread(x + 1, y, error, 7 / 16); spread(x - 1, y + 1, error, 3 / 16);
        spread(x, y + 1, error, 5 / 16); spread(x + 1, y + 1, error, 1 / 16);
      }
    }
  }
  return result;
}

async function validateLaserPng(buffer, side, profiles, sharp = resolveSharp()) {
  const metadata = await sharp(buffer).metadata();
  if (metadata.width !== 1512 || metadata.height !== 803 || Math.abs((metadata.density || 0) - 1200) > 1) throw new Error('Laser raster dimensions or density changed.');
  const { data, info } = await sharp(buffer).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const mask = coverageMask(side, profiles, info.width, info.height);
  let protectedPixels = 0, engravedPixels = 0;
  for (let i = 0; i < mask.length; i++) {
    const offset = i * 4, value = data[offset];
    if ((value !== 0 && value !== 255) || data[offset + 1] !== value || data[offset + 2] !== value || data[offset + 3] !== 255) throw new Error('Laser image must contain only opaque black or white pixels.');
    if (!mask[i]) { protectedPixels++; if (value !== 255) throw new Error('Laser image engraves a protected region.'); }
    else if (!value) engravedPixels++;
  }
  return { dimensionsPx: [1512, 803], densityDpi: metadata.density, binary: true,
    protectedPixels, protectedRegionViolations: 0, engravedPixels };
}

function inputFile(inputDir, relative) {
  if (typeof relative !== 'string' || !relative || path.isAbsolute(relative) || relative.includes('\u0000') || /[\\]/u.test(relative) || relative.split('/').includes('..')) throw new Error('The manifest contains an invalid input filename.');
  const candidate = fs.realpathSync(path.resolve(inputDir, relative));
  if (!within(inputDir, candidate) || !fs.statSync(candidate).isFile()) throw new Error('Input files must stay inside the source job directory.');
  return candidate;
}

async function runLaser(rawOptions) {
  const options = validateOptions(rawOptions), inputDir = fs.realpathSync(path.resolve(options.inputDir));
  const outDir = resolveOutputDirectory(options.outDir);
  if (within(inputDir, outDir)) throw new Error('Laser output must be a separate directory outside the input UV job.');
  if (fs.existsSync(outDir) && fs.readdirSync(outDir).length) throw new Error('Laser output directory must be fresh or empty.');
  const manifestPath = inputFile(inputDir, 'manifest.json');
  if (fs.statSync(manifestPath).size > 8 * 1024 * 1024) throw new Error('Source manifest is too large.');
  const manifestBytes = fs.readFileSync(manifestPath), source = JSON.parse(manifestBytes);
  if (!['keytatou','yubikey-5c-nfc-designer'].includes(source.generator) || !Array.isArray(source.entries) || !source.entries.length || source.entries.length > 200) throw new Error('Expected a renderer production-job manifest.');
  const inputs = source.entries.map(entry => {
    if (entry.productionAllowed !== true) throw new Error('The source job contains a review-only entry. Establish its actual fit before exporting laser artwork.');
    if (!['back', 'front'].includes(entry.side)) throw new Error('Invalid side in source manifest.');
    const profiles = { geometryProfile: entry.geometryProfile, frontProfile: entry.side === 'front' ? entry.frontProfile : source.frontProfile || 'standard' };
    const selected = selectProfiles(profiles);
    if (entry.geometrySha256 !== entryGeometryHash(entry.side, selected) || entry.maskSha256 !== sha(maskPath(entry.side, profiles))) throw new Error('Source geometry or mask hash does not match the fixed profile.');
    const colors = entry.files?.production?.filter(file => file.layer === 'color');
    if (!Array.isArray(colors) || colors.length !== 1 || !colors[0].png) throw new Error('Each source entry needs exactly one production color PNG.');
    return { entry, profiles, colorFile: colors[0].png, filename: inputFile(inputDir, colors[0].png) };
  });
  const sharp = resolveSharp(), queued = [], entries = [], seenNames = new Set();
  for (const { entry, profiles, colorFile, filename } of inputs) {
    const original = fs.readFileSync(filename); await validatePng(original, entry.side, sharp, profiles);
    const { data, info } = await sharp(original).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const mask = coverageMask(entry.side, profiles, info.width, info.height);
    const pixels = convertLaserPixels(data, mask, info.width, info.height,
      { threshold: options.threshold, invert: options.invert, dither: options.method === 'dither' ? 'floyd-steinberg' : 'threshold' });
    const png = await sharp(Buffer.from(pixels), { raw: { width: info.width, height: info.height, channels: 4 } }).png().withMetadata({ density: 1200 }).toBuffer();
    const qa = await validateLaserPng(png, entry.side, profiles, sharp);
    const base = path.basename(colorFile).replace(/_Color\.png$/iu, '').replace(/\.png$/iu, '');
    const stem = `${base}_Laser_${options.method === 'dither' ? 'Dither' : 'Threshold'}${options.invert ? '_Inverted' : ''}`;
    if (seenNames.has(stem.normalize('NFC').toLowerCase())) throw new Error('The source batch would create duplicate laser filenames.');
    seenNames.add(stem.normalize('NFC').toLowerCase());
    const pngName = `${stem}.png`, svgName = `${stem}.svg`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32mm" height="17mm" viewBox="0 0 32 17"><title>${xml(entry.displayText ?? entry.name)} — laser</title><desc>Raster-backed laser artwork. Black engraves; white does not engrave. All functional exclusions and exterior pixels are white. 1512 x 803 pixels at 1200 dpi.</desc><image x="0" y="0" width="32" height="17" preserveAspectRatio="none" href="data:image/png;base64,${png.toString('base64')}"/></svg>`;
    queued.push([pngName, png], [svgName, svg]);
    entries.push({ name: entry.name, originalName: entry.originalName ?? entry.name, keyNumber: entry.keyNumber ?? null,
      displayText: entry.displayText ?? entry.name, side: entry.side, geometryProfile: profiles.geometryProfile,
      frontProfile: entry.side === 'front' ? profiles.frontProfile : null, geometrySha256: entry.geometrySha256,
      frameSha256: entry.frameSha256, frontProfileSha256: entry.frontProfileSha256, maskSha256: entry.maskSha256,
      productionAllowed: true, sourceColorFile: colorFile, sourceColorSha256: sha(original), files: { laser: { png: pngName, svg: svgName } }, qa });
  }
  const manifest = { schemaVersion: 1, generator: 'keytatou-laser', mode: 'laser',
    dimensionsMm: [32, 17], dimensionsPx: [1512, 803], densityDpi: 1200, svgType: 'raster-backed',
    sourceManifestSha256: sha(manifestBytes), conversion: { method: options.method, threshold: options.threshold, invert: options.invert },
    semantics: { black: 'engrave', white: 'do not engrave', exclusions: 'All functional exclusions and exterior pixels stay white, including when inverted.' },
    notes: ['Image coverage only; no laser machine settings or physical engraving test is implied.',
      'Preserves the source job calibration scope; align the actual key before use.', 'PNG and raster-backed SVG represent the same binary image. Import at exactly 32 x 17 mm.'], entries };
  fs.mkdirSync(outDir, { recursive: true });
  for (const [filename, content] of queued) fs.writeFileSync(path.join(outDir, filename), content, { flag: 'wx' });
  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', { flag: 'wx' });
  return manifest;
}

function help() {
  return `Usage: node scripts/laser.cjs --input-dir UV_JOB --out-dir LASER_JOB [options]

--input-dir DIR         Existing production job from scripts/render.cjs.
--out-dir DIR           Separate fresh output directory outside the UV job.
--method threshold|dither  Default: threshold. Dither is Floyd-Steinberg.
--threshold 0..255      Binary threshold; default 128.
--invert               Invert only printable artwork, never protected regions.
--help                 Show this help.

Every source entry must already allow production and have a fixed-profile color
PNG. Review-only jobs are refused. Output is opaque black/white laser artwork:
black engraves, white does not engrave. Functional exclusions remain white.
PNG: 1512 x 803 px, 1200 dpi. Raster-backed SVG: exactly 32 x 17 mm.
No power, speed, material preset or device command is generated.\n`;
}

module.exports = { parseArgs, coverageMask, convertLaserPixels, validateLaserPng, runLaser };
if (require.main === module) {
  (async () => {
    const options = parseArgs(process.argv.slice(2));
    if (options.help) { process.stdout.write(help()); return; }
    const manifest = await runLaser(options);
    process.stdout.write(JSON.stringify({ outputDirectory: path.resolve(options.outDir), mode: 'laser', entries: manifest.entries.map(entry => ({ name: entry.name, side: entry.side, files: entry.files })) }, null, 2) + '\n');
  })().catch(error => { console.error(`laser: ${error.message}`); process.exitCode = 1; });
}
