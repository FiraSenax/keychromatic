#!/usr/bin/env node
'use strict';

// Exact native overlays, never production artwork or automatic fit approval.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { FIXED, selectProfiles, resolveSharp, resolveOutputDirectory, rasterize } = require('./render.cjs');

function filesFor(options = {}) {
  const selected = selectProfiles(options);
  const legacy = selected.geometryProfile === 'original-v1';
  const base = legacy ? 'Front_Passschablone' : `Front_${selected.front.label}_ScanV2_Passschablone`;
  return {
    overlay: `${base}_32x17mm.svg`,
    overlayPng: `${base}_32x17mm_NICHT_DRUCKEN.png`,
    preview: `${base}_Vorschau_NICHT_DRUCKEN.png`,
    notes: `HINWEISE_${selected.front.label}_${legacy ? 'OriginalV1' : 'ScanV2'}.txt`,
    manifest: legacy ? 'front-fit-manifest.json' : `front-fit-${selected.frontProfile}-scan-v2-manifest.json`,
    archive: `YubiKey_${selected.front.label}_${legacy ? 'OriginalV1' : 'ScanV2'}_Passschablone.zip`,
  };
}
const FILES = filesFor();
const COLORS = { boundary: '#31c675', hole: '#00c6ed', sensor: '#ff3189', led: '#ffb541', axis: '#91a5b8' };

// Original monoline letters; no font binary or outside icon library is used.
const LETTERS = {
  L: 'M0 0V1H.6', O: 'M.1 0H.5L.6 .1V.9L.5 1H.1L0 .9V.1Z',
  C: 'M.6 .1L.5 0H.1L0 .1V.9L.1 1H.5L.6 .9',
  H: 'M0 0V1M.6 0V1M0 .5H.6', T: 'M0 0H.6M.3 0V1',
  U: 'M0 0V.9L.1 1H.5L.6 .9V0', I: 'M0 0H.6M.3 0V1M0 1H.6',
  B: 'M0 0V1H.35Q.6 1 .6 .75Q.6 .5 .35 .5H0M.35 .5Q.6 .5 .6 .25Q.6 0 .35 0H0',
  E: 'M.6 0H0V1H.6M0 .5H.5', D: 'M0 0V1H.3Q.6 1 .6 .5Q.6 0 .3 0Z',
};
function label(text, centerX, topY, color) {
  const width = text.length * 0.82 - 0.22;
  return `<g transform="translate(${centerX - width / 2} ${topY})" stroke="${color}" stroke-width=".07" fill="none" stroke-linecap="round" stroke-linejoin="round">${Array.from(text).map((letter, i) => `<path transform="translate(${i * 0.82} 0)" d="${LETTERS[letter]}"/>`).join('')}</g>`;
}
function centerMark(x, y, color, id) {
  return `<path id="${id}" d="M${x - 0.65} ${y}H${x + 0.65}M${x} ${y - 0.65}V${y + 0.65}" stroke="${color}" stroke-width=".09" fill="none"/>`;
}
function buildCalibrationSvg(options = {}) {
  const selected = selectProfiles(options);
  const h = selected.frame.hole, s = selected.front.contact;
  const leds = selected.front.extraExclusions.map((r, i) =>
    `<rect id="led-clearance-${i + 1}" x="${r.x}" y="${r.y}" width="${r.width}" height="${r.height}" rx="${r.cornerRadius}" fill="none" stroke="${COLORS.led}" stroke-width=".12"/>${label('LED', r.x + r.width / 2, r.y - 1.5, COLORS.led)}`).join('');
  // The axis stops before the Bio LED area, so dashes cannot be mistaken for
  // an extra physical window in an on-scan comparison.
  const axisEnd = selected.frontProfile === 'bio' ? 26 : 31.6;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="32mm" height="17mm" viewBox="0 0 32 17">
<title>${selected.front.label} ${selected.geometryProfile} Passschablone — NICHT DRUCKEN</title>
<desc>Transparent review-only overlay, exactly 32 x 17 mm; keyring left, connector right. Frame ${selected.geometryProfile}; front ${selected.frontProfile}. Hole centre ${h.x},${h.y} mm, radius ${h.radius}; contact centre ${s.x},${s.y} mm, radius ${s.radius}. ${selected.frontProfile === 'bio' ? 'Orange rounded rectangle protects both LED windows.' : ''} All regions are design clearances, not hardware diameters. This overlay neither measures nor approves a physical device. Do not send it to print.</desc>
<rect id="print-boundary" x=".06" y=".06" width="31.88" height="16.88" rx=".94" fill="none" stroke="${COLORS.boundary}" stroke-width=".12"/>
<path id="horizontal-axis" d="M.4 8.5H${axisEnd}" stroke="${COLORS.axis}" stroke-width=".045" stroke-dasharray=".5 .4" fill="none"/>
<circle id="hole-clearance" cx="${h.x}" cy="${h.y}" r="${h.radius}" fill="none" stroke="${COLORS.hole}" stroke-width=".12"/>
<circle id="sensor-clearance" cx="${s.x}" cy="${s.y}" r="${s.radius}" fill="none" stroke="${COLORS.sensor}" stroke-width=".12"/>
${centerMark(h.x, h.y, COLORS.hole, 'hole-center')}
${centerMark(s.x, s.y, COLORS.sensor, 'sensor-center')}
${label('LOCH', h.x, 3.9, COLORS.hole)}
${label(selected.frontProfile === 'bio' ? 'BIO' : 'TOUCH', s.x, 1.0, COLORS.sensor)}
${leds}
</svg>`;
}
function buildPreview(overlay, options = {}) {
  const selected = selectProfiles(options), bio = selected.frontProfile === 'bio';
  const embedded = Buffer.from(overlay).toString('base64');
  const sensor = bio
    ? '<circle cx="18.3" cy="9" r="7.1" fill="#bbbbc0"/><circle cx="18.3" cy="9" r="6.25" fill="#42424a"/><circle cx="29" cy="9" r=".35" fill="#6b7b6b"/><circle cx="30.7" cy="9" r=".35" fill="#8b7b5b"/>'
    : '<circle cx="18.3" cy="9" r="5" fill="#414047"/><circle cx="18.3" cy="9" r="4.6" fill="#e6c46b"/>';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1180" height="860" viewBox="0 0 1180 860">
<rect width="1180" height="860" fill="#f2f1f5"/>
<g font-family="DejaVu Sans,Arial,sans-serif">
<text x="45" y="53" font-size="29" font-weight="bold" fill="#ad1748">PRÜFSCHABLONE — NICHT DRUCKEN</text>
<text x="45" y="91" font-size="22" fill="#302a39">${selected.front.label} · ${selected.geometryProfile} · SVG/transparentes PNG: 32 × 17 mm</text>
<text x="45" y="123" font-size="17" fill="#6c6176">Eigenes Schema zur Orientierung. Die tatsächliche Passform im Gerätescan prüfen.</text>
</g>
<g transform="translate(73 165) scale(23)">
<path d="M1.3 0H31.7Q33 0 33 1.3V4.5H38.5V13.5H33V16.7Q33 18 31.7 18H1.3Q0 18 0 16.7V1.3Q0 0 1.3 0Z" fill="#24232a"/>
<rect x="38.4" y="4.9" width="6.6" height="8.2" rx=".4" fill="#c9cbd1"/>
<circle cx="${selected.frame.hole.x + .5}" cy="9" r="2.3" fill="#cfb76e"/><circle cx="${selected.frame.hole.x + .5}" cy="9" r="1.95" fill="#f2f1f5"/>
${sensor}<image x=".5" y=".5" width="32" height="17" href="data:image/svg+xml;base64,${embedded}"/>
</g>
<g font-family="DejaVu Sans,Arial,sans-serif" fill="#41384b">
<text x="45" y="625" font-size="19">1. SVG oder transparentes PNG importieren: Breite 32,00 mm · Höhe 17,00 mm.</text>
<text x="45" y="660" font-size="19">2. Schlüsselring links, Anschluss rechts. Gesamten Rahmen im Scan ausrichten.</text>
<text x="45" y="695" font-size="19">3. ${bio ? 'Sensor samt Metallring muss im magentafarbenen Kreis liegen; beide LEDs im orangefarbenen Feld.' : 'Goldkontakt samt Mulde muss vollständig im magentafarbenen Kreis liegen, mit Reserve.'}</text>
<text x="45" y="738" font-size="16" fill="#6c6176">Lochmittelpunkt x ${selected.frame.hole.x} / y 8,5 mm · Kontaktfreistellung Ø ${selected.front.contact.radius * 2} mm.</text>
<text x="45" y="768" font-size="16" fill="#6c6176">${selected.geometryProfile === 'scan-v2' ? 'Scan-v2 ist ein vorläufiger Konturvorschlag. Maßstab und tatsächlichen Sitz zuerst prüfen.' : 'Original-v1 bleibt unverändert. Dieses Schema ersetzt keine Prüfung am tatsächlichen Key.'}</text>
<text x="45" y="805" font-size="18" font-weight="bold" fill="#ad1748">Nur zur Passprüfung. Keine automatische Freigabe und kein Druckmotiv.</text>
<text x="45" y="835" font-size="15" fill="#6c6176">Diese beschriftete Vorschau ist kein maßhaltiger Import. Dafür SVG oder transparentes PNG verwenden.</text>
</g></svg>`;
}
function buildZip(entries) {
  const python = process.env.CODEX_PRIMARY_RUNTIME_PYTHON || 'python3';
  const code = 'import sys,json,io,zipfile,base64\nitems=json.load(sys.stdin)\nb=io.BytesIO()\nwith zipfile.ZipFile(b,"w",zipfile.ZIP_DEFLATED) as z:\n for item in items: z.writestr(item["name"],base64.b64decode(item["data"]))\nsys.stdout.buffer.write(b.getvalue())\n';
  const input = JSON.stringify(entries.map(([name, data]) => ({ name, data: Buffer.from(data).toString('base64') })));
  const result = spawnSync(python, ['-c', code], { input, maxBuffer: 8 * 1024 * 1024 });
  if (result.status !== 0) throw new Error((result.stderr?.toString() || result.error?.message || 'ZIP creation failed.').trim());
  return result.stdout;
}
async function runCalibration(outDir, options = {}) {
  const selected = selectProfiles(options), files = filesFor(options);
  const directory = resolveOutputDirectory(outDir);
  for (const filename of Object.values(files)) {
    if (fs.existsSync(path.join(directory, filename))) throw new Error(`Refusing to overwrite ${filename}; use a fresh output directory.`);
  }
  const sharp = resolveSharp(), overlay = buildCalibrationSvg(options);
  const overlayPng = await rasterize(overlay, sharp);
  const metadata = await sharp(overlayPng).metadata();
  if (metadata.width !== 1512 || metadata.height !== 803 || Math.abs(metadata.density - 1200) > 1 || !metadata.hasAlpha) throw new Error('Calibration PNG size, DPI or alpha mismatch.');
  const preview = await rasterize(buildPreview(overlay, options), sharp, false);
  const manifest = {
    schemaVersion: 2, purpose: 'front-scan-fit-overlay-not-for-print',
    status: 'uncalibrated-review-only', productionAllowed: false,
    geometryProfile: selected.geometryProfile, frontProfile: selected.frontProfile,
    geometrySha256: selected.geometrySha256, frameSha256: selected.frameSha256,
    frontProfileSha256: selected.frontProfileSha256,
    canvasMm: { width: 32, height: 17 },
    boundaryOuterEnvelopeMm: { x: 0, y: 0, width: 32, height: 17, cornerRadius: 1 },
    markersMm: { hole: selected.frame.hole, sensor: selected.front.contact, additionalProtectedRegions: selected.front.extraExclusions },
    suggestedPlacementMm: selected.geometry.placement, files,
    notes: [
      'SVG and transparent PNG are native-size calibration overlays; the separate explanation preview is not an import alternative.',
      'The outside edge of the green boundary represents the 32 x 17 mm print panel.',
      'Cyan protects the keyring; magenta protects the contact and bezel; orange, when present, protects both Bio indicator windows.',
      'scan-v2 and Bio are provisional scan-derived candidates. Geometry is not a manufacturer drawing and no physical fit is inferred automatically.',
      'Align the actual scan at the stated size. Do not stretch geometry to hide a mismatch.',
      'Disable or delete this overlay before printing decorative production artwork.',
    ],
  };
  const notes = `PASSSCHABLONE ${selected.front.label} / ${selected.geometryProfile} — NICHT DRUCKEN\n\nZIP entpacken. SVG oder transparentes PNG importieren.\nBreite / Width: 32,00 mm; Höhe / Height: 17,00 mm.\nHochkant gedreht: Breite 17,00 mm; Höhe 32,00 mm.\nSchlüsselring links, Anschluss rechts; bei Hochkant Anschluss oben.\nGrün: Druckgrenze. Türkis: Ring. Magenta: Kontakt/Sensor samt Einfassung.\n${selected.frontProfile === 'bio' ? 'Orange: beide LED-Fenster. Diese Region muss ebenfalls frei bleiben.\n' : ''}\nDie beschriftete Vorschau ist nur eine Erklärung, kein maßhaltiger Import.\nAlle Konturen müssen am tatsächlichen Key geprüft werden. Der Scan-v2-Vorschlag ist vorläufig.\nDiese Datei erzeugt keine Produktionsfreigabe. Die Prüfebene vor dem Druck entfernen/deaktivieren.\n`;
  const entries = [[files.overlay, overlay], [files.overlayPng, overlayPng], [files.preview, preview],
    [files.notes, notes], [files.manifest, JSON.stringify(manifest, null, 2) + '\n']];
  const archive = buildZip(entries);
  fs.mkdirSync(directory, { recursive: true });
  for (const [filename, data] of [...entries, [files.archive, archive]]) fs.writeFileSync(path.join(directory, filename), data);
  return { outputDirectory: directory, ...manifest };
}
function parseArgs(args) {
  const options = { geometryProfile: 'original-v1', frontProfile: 'standard' };
  const names = { '--out-dir': 'outDir', '--geometry-profile': 'geometryProfile', '--front-profile': 'frontProfile' };
  const seen = new Set();
  if (args.length === 1 && args[0] === '--help') return { help: true };
  for (let i = 0; i < args.length; i++) {
    const flag = args[i];
    if (!names[flag] || seen.has(flag)) throw new Error(`Unknown or duplicate option: ${flag}. Use --help.`);
    if (!args[i + 1] || args[i + 1].startsWith('--')) throw new Error(`Missing value after ${flag}.`);
    seen.add(flag); options[names[flag]] = args[++i];
  }
  if (!options.outDir) throw new Error('--out-dir is required.');
  selectProfiles(options);
  return options;
}
module.exports = { FILES, filesFor, buildCalibrationSvg, runCalibration, parseArgs };
if (require.main === module) {
  (async () => {
    const options = parseArgs(process.argv.slice(2));
    if (options.help) {
      console.log('Usage: node scripts/calibrate_front.cjs --out-dir FRESH_DIRECTORY [--geometry-profile original-v1|scan-v2] [--front-profile standard|bio]\nCreates an exact 32 x 17 mm SVG, transparent PNG, marked explanation preview, notes, manifest and ZIP. Bio requires scan-v2. All outputs are review-only; this tool does not approve any geometry.');
      return;
    }
    console.log(JSON.stringify(await runCalibration(options.outDir, options), null, 2));
  })().catch(error => { console.error(`calibrate_front: ${error.message}`); process.exitCode = 1; });
}
