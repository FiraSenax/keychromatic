#!/usr/bin/env node
'use strict';

// Original renderer. Geometry is independent of the artwork and typography.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const GEOMETRY = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/geometry.json'), 'utf8'));
const FIXED = {
  panel: { width: 32, height: 17, cornerRadius: 1 },
  hole: { x: 4.6, y: 8.5, radius: 3 },
  frontTouch: { x: 17.8, y: 8.5, radius: 6 },
  placement: { x: 0.5, y: 0.5, orientation: 'keyring-left-usb-c-right' },
  raster: { width: 1512, height: 803, dpi: 1200 },
};
for (const [key, value] of Object.entries(FIXED)) {
  if (JSON.stringify(GEOMETRY[key]) !== JSON.stringify(value)) {
    throw new Error(`The fixed ${key} profile has changed. Restore the documented geometry; do not silently resize it.`);
  }
}
const GEOMETRY_HASH = crypto.createHash('sha256').update(JSON.stringify(FIXED)).digest('hex');
const GEOMETRY_PROFILES = {
  'original-v1': { id: 'yubikey-project-original-v1', hole: { x: 4.6, y: 8.5, radius: 3 } },
  'scan-v2': { id: 'yubikey-shared-body-scan-v2-candidate', hole: { x: 4.0, y: 8.5, radius: 3 } },
};
const FRONT_PROFILES = {
  standard: {
    id: 'yubikey-standard-contact-v1', label: 'Standard',
    contact: { x: 17.8, y: 8.5, radius: 6 }, extraExclusions: [],
    textZone: { centerX: 28.1, maxWidth: 14.8, maxHeight: 5.0 },
  },
  bio: {
    id: 'yubikey-bio-contact-scan-v1-candidate', label: 'Bio',
    contact: { x: 17.8, y: 8.5, radius: 8 },
    extraExclusions: [{ x: 27.0, y: 7.0, width: 4.5, height: 3.0, cornerRadius: 0.6 }],
    textZone: { centerX: 8.4, maxWidth: 14.8, maxHeight: 1.9 },
  },
};
for (const [id, profile] of Object.entries(GEOMETRY_PROFILES)) {
  if (JSON.stringify(GEOMETRY.geometryProfiles?.[id]?.hole) !== JSON.stringify(profile.hole)) {
    throw new Error(`The fixed ${id} geometry profile has changed. Use a documented profile revision.`);
  }
}
for (const [id, profile] of Object.entries(FRONT_PROFILES)) {
  for (const key of ['contact', 'extraExclusions', 'textZone']) {
    if (JSON.stringify(GEOMETRY.frontProfiles?.[id]?.[key]) !== JSON.stringify(profile[key])) {
      throw new Error(`The fixed ${id} front ${key} has changed. Use a documented profile revision.`);
    }
  }
}
const sha256 = value => crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
function selectProfiles(options = {}) {
  const geometryProfile = options.geometryProfile || 'original-v1';
  const frontProfile = options.frontProfile || 'standard';
  const frame = GEOMETRY_PROFILES[geometryProfile], front = FRONT_PROFILES[frontProfile];
  if (!frame) throw new Error('--geometry-profile must be original-v1 or scan-v2.');
  if (!front) throw new Error('--front-profile must be standard or bio.');
  if (frontProfile === 'bio' && geometryProfile !== 'scan-v2') {
    throw new Error('The Bio candidate requires --geometry-profile scan-v2; the original-v1 profile is preserved separately.');
  }
  const geometry = { ...FIXED, hole: frame.hole, frontTouch: front.contact };
  if (geometryProfile === 'scan-v2') geometry.placement = { ...FIXED.placement, orientation: 'keyring-left-connector-right' };
  const hash = front.extraExclusions.length ? sha256({ ...geometry, extraExclusions: front.extraExclusions }) : sha256(geometry);
  const { frontTouch, ...frameGeometry } = geometry;
  return { geometryProfile, frontProfile, frame, front, geometry, geometrySha256: hash,
    frameSha256: sha256(frameGeometry), frontProfileSha256: sha256(front) };
}
function entryGeometryHash(side, selected) {
  return side === 'front' ? selected.geometrySha256
    : sha256({ ...selected.geometry, frontTouch: FIXED.frontTouch });
}
const { width: W, height: H, cornerRadius: R } = FIXED.panel;
const xml = value => String(value).replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
const number = value => Number(value.toFixed(7));

function resolveSharp() {
  try { return require('sharp'); } catch (original) {
    if (process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES) {
      try { return require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES, 'sharp')); } catch {}
    }
    throw new Error('Missing sharp. Install sharp locally or set CODEX_PRIMARY_RUNTIME_NODE_MODULES to its runtime directory.');
  }
}

function resolveOutputDirectory(directory) {
  // Resolve the existing part first: path.resolve alone would allow an outside
  // symlink to route private output into the distributable skill package.
  let ancestor = path.resolve(directory);
  const isWithin = (root, candidate) => {
    const relative = path.relative(root, candidate);
    return relative === '' || (relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative));
  };
  const refusal = 'Output directories must be outside the installed skill folder. Choose a separate folder for private jobs.';
  if (isWithin(ROOT, ancestor)) throw new Error(refusal);
  const missing = [];
  let resolved;
  for (;;) {
    try {
      resolved = path.resolve(fs.realpathSync(ancestor), ...missing);
      break;
    } catch (error) {
      if (!['ENOENT', 'ENOTDIR'].includes(error.code)) throw error;
      const parent = path.dirname(ancestor);
      if (parent === ancestor) throw error;
      missing.unshift(path.basename(ancestor));
      ancestor = parent;
    }
  }
  if (isWithin(fs.realpathSync(ROOT), resolved)) throw new Error(refusal);
  return resolved;
}

function circlePath({ x, y, radius: r }) {
  return `M ${number(x + r)} ${y} A ${r} ${r} 0 1 0 ${number(x - r)} ${y} A ${r} ${r} 0 1 0 ${number(x + r)} ${y} Z`;
}

function roundedRectPath({ x, y, width, height, cornerRadius: r }) {
  return `M ${number(x + r)} ${y} H ${number(x + width - r)} A ${r} ${r} 0 0 1 ${number(x + width)} ${number(y + r)} V ${number(y + height - r)} A ${r} ${r} 0 0 1 ${number(x + width - r)} ${number(y + height)} H ${number(x + r)} A ${r} ${r} 0 0 1 ${x} ${number(y + height - r)} V ${number(y + r)} A ${r} ${r} 0 0 1 ${number(x + r)} ${y} Z`;
}

function maskPath(side, options = {}) {
  if (!['back', 'front'].includes(side)) throw new Error(`Invalid side: ${side}`);
  const selected = selectProfiles(options);
  const outer = `M ${R} 0 H ${W - R} A ${R} ${R} 0 0 1 ${W} ${R} V ${H - R} A ${R} ${R} 0 0 1 ${W - R} ${H} H ${R} A ${R} ${R} 0 0 1 0 ${H - R} V ${R} A ${R} ${R} 0 0 1 ${R} 0 Z`;
  return [outer, circlePath(selected.frame.hole), ...(side === 'front'
    ? [circlePath(selected.front.contact), ...selected.front.extraExclusions.map(roundedRectPath)] : [])].join(' ');
}

function exclusions(side, options = {}) {
  const selected = selectProfiles(options);
  return [selected.frame.hole, ...(side === 'front' ? [selected.front.contact, ...selected.front.extraExclusions] : [])];
}

function isInsideExclusion(x, y, shape, inset = 0) {
  if (shape.width === undefined) return Math.hypot(x - shape.x, y - shape.y) < shape.radius - inset;
  const r = Math.max(0, shape.cornerRadius - inset);
  const left = shape.x + inset, top = shape.y + inset;
  const right = shape.x + shape.width - inset, bottom = shape.y + shape.height - inset;
  if (x < left || x > right || y < top || y > bottom) return false;
  const cx = Math.max(left + r, Math.min(right - r, x));
  const cy = Math.max(top + r, Math.min(bottom - r, y));
  return Math.hypot(x - cx, y - cy) <= r;
}

function personalizeNames(options) {
  const positiveInteger = (value, flag) => {
    if (!/^[1-9]\d*$/.test(String(value)) || !Number.isSafeInteger(Number(value))) {
      throw new Error(`${flag} must be a positive whole number written in decimal digits.`);
    }
    return Number(value);
  };
  const hasNumber = options.number !== undefined;
  const hasCount = options.count !== undefined;
  const hasStart = options.numberStart !== undefined;
  if (hasNumber && (hasCount || hasStart)) {
    throw new Error('Use --number OR --count with optional --number-start, not both.');
  }
  if (hasStart && !hasCount) throw new Error('--number-start requires --count.');
  const automatic = hasNumber || hasCount;
  if (automatic && options.textInArt) {
    throw new Error('Automatic numbering cannot change text embedded in artwork. Use an exact literal --name with --text-in-art, or provide background-only artwork.');
  }
  const count = hasCount ? positiveInteger(options.count, '--count') : 1;
  const start = hasNumber ? positiveInteger(options.number, '--number')
    : hasCount ? (hasStart ? positiveInteger(options.numberStart, '--number-start') : 1) : null;
  if (options.names.length * count > 100) throw new Error('A batch may contain at most 100 generated labels; reduce names or --count.');
  if (automatic && start > Number.MAX_SAFE_INTEGER - (count - 1)) throw new Error('The requested numbering sequence exceeds the safe integer range.');
  const labels = [];
  for (const originalName of options.names) {
    if (automatic && /#\s*[+-]?\d+$/u.test(originalName)) {
      throw new Error(`The label ${JSON.stringify(originalName)} already ends in a key number. Supply the base name for automatic numbering, or omit numbering options to keep it literal.`);
    }
    for (let i = 0; i < count; i++) {
      const keyNumber = automatic ? start + i : null;
      const displayText = automatic ? `${originalName} #${keyNumber}` : originalName;
      if (Array.from(displayText).length > 120) throw new Error('A numbered label must remain within the 120-character text limit.');
      labels.push({ originalName, keyNumber, displayText });
    }
  }
  if (new Set(labels.map(label => label.displayText.normalize('NFC'))).size !== labels.length) {
    throw new Error('Duplicate labels in the same batch, including Unicode-equivalent spellings.');
  }
  return { numbering: { mode: hasNumber ? 'single' : hasCount ? 'sequence' : 'none',
    countPerName: count, start }, labels };
}

function parseArgs(argv) {
  const options = { names: [], side: 'back', varnish: 'none', textInArt: false, frontConfirmed: false,
    geometryConfirmed: false, geometryProfile: 'original-v1', frontProfile: 'standard' };
  const values = new Map([
    ['--name', 'name'], ['--names-json', 'namesJson'], ['--style', 'style'],
    ['--side', 'side'], ['--out-dir', 'outDir'], ['--art', 'art'],
    ['--lettering','lettering'], ['--lettering-text','letteringText'], ['--font', 'font'], ['--varnish', 'varnish'],
    ['--number', 'number'], ['--count', 'count'], ['--number-start', 'numberStart'],
    ['--geometry-profile', 'geometryProfile'], ['--front-profile', 'frontProfile'],
  ]);
  const booleans = new Map([
    ['--brush','brush'], ['--ink','ink'], ['--text-in-art', 'textInArt'], ['--front-confirmed', 'frontConfirmed'],
    ['--geometry-confirmed', 'geometryConfirmed'], ['--help', 'help'],
  ]);
  const seen = new Set();
  for (let i = 0; i < argv.length; i++) {
    const option = argv[i];
    if (booleans.has(option)) {
      if (seen.has(option)) throw new Error(`Duplicate option: ${option}`);
      seen.add(option); options[booleans.get(option)] = true; continue;
    }
    if (!values.has(option)) throw new Error(`Unknown option: ${option}. Geometry cannot be overridden; use --help.`);
    if (i + 1 >= argv.length || argv[i + 1].startsWith('--')) throw new Error(`Missing value after ${option}`);
    if (option !== '--name' && seen.has(option)) throw new Error(`Duplicate option: ${option}`);
    seen.add(option);
    const value = argv[++i];
    if (option === '--name') options.names.push(value);
    else options[values.get(option)] = value;
  }
  if (options.help) return options;
  selectProfiles(options);
  if (options.namesJson) {
    if (options.names.length) throw new Error('Use repeated --name OR --names-json, not both.');
    const raw = options.namesJson.trim().startsWith('[') ? options.namesJson : fs.readFileSync(options.namesJson, 'utf8');
    options.names = JSON.parse(raw);
  }
  if (!Array.isArray(options.names) || !options.names.length || options.names.length > 100) {
    throw new Error('Supply 1–100 names using --name or --names-json.');
  }
  for (const name of options.names) {
    if (typeof name !== 'string' || !name.trim() || name !== name.trim() ||
        Array.from(name).length > 120 || /[\u0000-\u001f\u007f]/.test(name)) {
      throw new Error('Names must be nonempty strings of at most 120 characters, without control characters or outer whitespace.');
    }
  }
  if (new Set(options.names).size !== options.names.length) throw new Error('Duplicate names in the same batch.');
  if (!options.style || !options.outDir) throw new Error('--style and --out-dir are required.');
  if (!['back', 'front', 'both'].includes(options.side)) throw new Error('--side must be back, front, or both.');
  if (!['none', 'name', 'full'].includes(options.varnish)) throw new Error('--varnish must be none, name, or full.');
  if (options.frontConfirmed && options.side === 'back') throw new Error('--front-confirmed applies only to front or both.');
  if (options.textInArt && (!options.art || options.names.length !== 1)) {
    throw new Error('--text-in-art requires --art and exactly one name; embedded lettering cannot be batch-renamed.');
  }
  if (options.textInArt && options.varnish === 'name') {
    throw new Error('--varnish name needs an outlined name. With --text-in-art, use --varnish none or full.');
  }
  const {labels}=personalizeNames(options);
  if ([options.brush,options.lettering,options.textInArt,options.font].filter(Boolean).length>1)throw Error('Choose one lettering source.');
  if((options.lettering || options.letteringText) && (!options.lettering || labels.length!==1 || labels[0].displayText!==options.letteringText))
    throw Error('Use --lettering with --lettering-text matching exactly one complete label.');
  if(options.ink && options.varnish!=='none')throw Error('Varnish is for UV output.');
  return options;
}

function findFont(explicit) {
  if (explicit) {
    const selected = path.resolve(explicit);
    if (!fs.statSync(selected).isFile()) throw new Error('--font must point to a local static TTF/OTF file.');
    return selected;
  }
  const choices = [
    '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
    '/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf',
    '/usr/share/fonts/truetype/liberation2/LiberationSans-Bold.ttf',
    '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',
  ];
  const match = spawnSync('fc-match', ['-f', '%{file}', 'DejaVu Sans:style=Bold'], { encoding: 'utf8' });
  if (match.status === 0 && /(?:DejaVuSans|LiberationSans)/i.test(path.basename(match.stdout.trim()))) choices.push(match.stdout.trim());
  const selected = choices.find(candidate => fs.existsSync(candidate));
  if (!selected) throw new Error('No default DejaVu/Liberation font found. Install one or supply a licensed local font using --font.');
  return selected;
}

function outlineName(name, font) {
  const python = process.env.CODEX_PRIMARY_RUNTIME_PYTHON || 'python3';
  const result = spawnSync(python, [path.join(__dirname, 'text_paths.py')], {
    input: JSON.stringify({ text: name, font }), encoding: 'utf8', maxBuffer: 8 * 1024 * 1024,
  });
  if (result.status !== 0) throw new Error((result.stderr || result.error?.message || 'Text outlining failed.').trim());
  return JSON.parse(result.stdout);
}

function nameMarkup(outline, side, color, monochrome = false, options = {}) {
  if (!outline) return { markup: '', visibleHeightMm: null };
  const zone = selectProfiles(options).front.textZone;
  const maxWidth = side === 'back' ? 22.0 : zone.maxWidth;
  const maxHeight = side === 'back' ? 6.2 : zone.maxHeight;
  const scale = Math.min(maxWidth / outline.width, maxHeight / outline.height);
  const width = outline.width * scale, height = outline.height * scale;
  if (height < 1.15) throw new Error(`The full name ${JSON.stringify(outline.text)} becomes smaller than 1.15 mm on the ${side}. Choose a shorter label or a suitable narrower font; the panel will not be resized.`);
  const transform = side === 'back'
    ? `translate(${number(19.75 - width / 2)} ${number(8.5 - height / 2)}) scale(${number(scale)})`
    : `translate(${number(zone.centerX - height / 2)} ${number(8.5 + width / 2)}) rotate(-90) scale(${number(scale)})`;
  const fill = monochrome ? '#ffffff' : color;
  const stroke = monochrome || options.ink || outline.shaping==='original-brush' ? '' : ' stroke="#120d23" stroke-opacity="0.85" stroke-width="0.13" stroke-linejoin="round" paint-order="stroke" vector-effect="non-scaling-stroke"';
  const bounds = side === 'back'
    ? { x: number(19.75 - width / 2), y: number(8.5 - height / 2), width: number(width), height: number(height) }
    : { x: number(zone.centerX - height / 2), y: number(8.5 - width / 2), width: number(height), height: number(width) };
  if(outline.alphaPng)return {markup:`<image width="${outline.width}" height="${outline.height}" transform="${transform}" href="data:image/png;base64,${outline.alphaPng}"/>`,visibleHeightMm:number(height),bounds};
  return { markup: `<path d="${xml(outline.path)}" transform="${transform}" fill="${xml(fill)}"${stroke}/>`, visibleHeightMm: number(height), bounds };
}

function wrapSvg(side, defs, body, title, description, options = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="32mm" height="17mm" viewBox="0 0 32 17"><title>${xml(title)}</title><desc>${xml(description)}</desc><defs>${defs}<clipPath id="production-mask"><path d="${maskPath(side, options)}" clip-rule="evenodd" fill-rule="evenodd"/></clipPath></defs><g clip-path="url(#production-mask)">${body}</g></svg>`;
}

function buildArtwork(name, side, style, outline, artData, textInArt, options = {}) {
  const selected = selectProfiles(options);
  const text = textInArt ? { markup: '', visibleHeightMm: null } : nameMarkup(outline, side, style.textColor || '#ffffff', false, options);
  const background = artData
    ? `<rect width="32" height="17" fill="${options.ink ? '#fff' : '#151020'}"/><image x="0" y="0" width="32" height="17" preserveAspectRatio="none" href="data:image/png;base64,${artData}"/>`
    : style.body;
  const description = `${name}; ${side}; fixed 32 x 17 mm independent print panel. Geometry ${selected.geometryProfile}; front ${selected.frontProfile}; SHA-256 ${entryGeometryHash(side, selected)}. All functional exclusions are transparent on every ink layer. ${side === 'front' ? 'Check the actual contact, bezel and any indicator windows before production.' : 'Align the selected hole clearance to the physical key.'}`;
  const color = wrapSvg(side, artData ? '' : style.defs, background + text.markup, `${name} — ${style.label} — ${side}`, description, options);
  const white = wrapSvg(side, '', '<rect width="32" height="17" fill="#ffffff"/>', `${name} — white underbase`, description, options);
  const varnishFull = wrapSvg(side, '', '<rect width="32" height="17" fill="#ffffff"/>', `${name} — full varnish coverage`, description, options);
  const varnishName = outline ? wrapSvg(side, '', nameMarkup(outline, side, '#fff', true, options).markup, `${name} — name varnish`, description, options) : null;
  return { color, white, varnishName, varnishFull, visibleTextHeightMm: text.visibleHeightMm, textBoundsMm: text.bounds || null };
}

function makeProof(name, side, style, artworkSvg, productionAllowed, options = {}) {
  const selected = selectProfiles(options);
  const artwork = Buffer.from(artworkSvg).toString('base64');
  const review = !productionAllowed;
  const heading = review ? `${side === 'front' ? 'FRONT' : 'GEOMETRY'} REVIEW — NOT FOR PRINT` : 'PLACEMENT PREVIEW — NOT FOR PRINT';
  const sensor = side !== 'front' ? '' : selected.frontProfile === 'bio'
    ? '<circle cx="18.3" cy="9" r="7.1" fill="#bbbbc0"/><circle cx="18.3" cy="9" r="6.25" fill="#42424a"/><circle cx="29" cy="9" r=".35" fill="#6b7b6b"/><circle cx="30.7" cy="9" r=".35" fill="#8b7b5b"/>'
    : '<circle cx="18.3" cy="9" r="4.6" fill="#e6c46b"/><circle cx="18.3" cy="9" r="5" fill="none" stroke="#65615a" stroke-width=".22"/>';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1180" height="620" viewBox="0 0 1180 620">
<rect width="1180" height="620" fill="#f2f1f5"/>
<g font-family="DejaVu Sans,Arial,sans-serif"><text x="45" y="50" font-size="24" font-weight="bold" fill="${review ? '#ad1748' : '#373145'}">${heading}</text><text x="45" y="88" font-size="28" fill="#241a31">${xml(name)} · ${xml(style.label)} · ${side === 'back' ? 'Back' : selected.front.label + ' Front'} · ${selected.geometryProfile}</text></g>
<g transform="translate(73 135) scale(23)">
<path d="M1.3 0H31.7Q33 0 33 1.3V4.5H38.5V13.5H33V16.7Q33 18 31.7 18H1.3Q0 18 0 16.7V1.3Q0 0 1.3 0Z" fill="#24232a"/>
<rect x="38.4" y="4.9" width="6.6" height="8.2" rx=".4" fill="#c9cbd1"/>
<circle cx="${selected.frame.hole.x + .5}" cy="9" r="2.3" fill="#cfb76e"/><circle cx="${selected.frame.hole.x + .5}" cy="9" r="1.95" fill="#f2f1f5"/>
${sensor}<image x=".5" y=".5" width="32" height="17" href="data:image/svg+xml;base64,${artwork}"/>
${review && side === 'front' ? '<text x="18.3" y="9.3" text-anchor="middle" font-family="DejaVu Sans,Arial" font-size=".85" fill="#ffffff">CHECK ACTUAL KEY</text>' : ''}
</g>
<g font-family="DejaVu Sans,Arial,sans-serif" fill="#5b5265"><text x="45" y="582" font-size="19">Print panel 32 × 17 mm · hole clearance Ø 6 mm${side === 'front' ? ` · ${selected.front.label} clearance Ø ${selected.front.contact.radius * 2} mm` : ''}</text><text x="45" y="609" font-size="15">${review ? 'Review only. Establish this profile’s actual fit before enabling production. Schematic, not a scan.' : 'Original schematic, not a manufacturer drawing. Use the separate production files at their stated size.'}</text></g></svg>`;
}

async function rasterize(svg, sharp, density = true) {
  const sized = density ? svg.replace('width="32mm" height="17mm"', 'width="1512px" height="803px"') : svg;
  let pipeline = sharp(Buffer.from(sized)).png();
  if (density) pipeline = pipeline.withMetadata({ density: 1200 });
  return pipeline.toBuffer();
}

async function validatePng(buffer, side, sharp, options = {}) {
  const metadata = await sharp(buffer).metadata();
  if (metadata.width !== 1512 || metadata.height !== 803 || Math.abs((metadata.density || 0) - 1200) > 1 || !metadata.hasAlpha) {
    throw new Error('Raster dimensions, density or alpha channel differ from the fixed production profile.');
  }
  const { data, info } = await sharp(buffer).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const protectedShapes = exclusions(side, options);
  let exclusionViolations = 0, exteriorViolations = 0;
  for (let y = 0; y < info.height; y++) {
    const my = (y + 0.5) * H / info.height;
    for (let x = 0; x < info.width; x++) {
      if (data[(y * info.width + x) * 4 + 3] === 0) continue;
      const mx = (x + 0.5) * W / info.width;
      if (protectedShapes.some(shape => isInsideExclusion(mx, my, shape, 0.05))) exclusionViolations++;
      const cx = Math.max(R, Math.min(W - R, mx));
      const cy = Math.max(R, Math.min(H - R, my));
      if (Math.hypot(mx - cx, my - cy) > R + 0.05) exteriorViolations++;
    }
  }
  if (exclusionViolations || exteriorViolations) throw new Error(`Mask QA failed: ${exclusionViolations} excluded and ${exteriorViolations} exterior pixels are nontransparent.`);
  return { dimensionsPx: [metadata.width, metadata.height], densityDpi: metadata.density, alpha: true, exclusionViolations, exteriorViolations };
}

function safeStem(name) {
  return name.normalize('NFKD').replace(/\p{Mark}/gu, '').replace(/[^\p{Letter}\p{Number}_-]+/gu, '_').replace(/^_+|_+$/g, '').slice(0, 80) || 'name';
}

async function run(options) {
  const selected = selectProfiles(options);
  const personalization = personalizeNames(options);
  const outDir = resolveOutputDirectory(options.outDir);
  const sharp = resolveSharp();
  const { renderStyle } = require('./styles.cjs');
  const style = renderStyle(options.style, { width: W, height: H, seed: 1, ink:options.ink });
  if (!style || typeof style.body !== 'string' || typeof style.defs !== 'string') throw new Error('Style renderer returned an invalid object.');
  if (fs.existsSync(path.join(outDir, 'manifest.json'))) throw new Error('This output directory already contains a manifest. Choose a new output directory to avoid mixing versions.');
  let artData = null;
  if (options.art) {
    const imagePath = path.resolve(options.art), metadata = await sharp(imagePath).metadata();
    if (metadata.format !== 'png') throw new Error('--art accepts a PNG only.');
    artData = (await sharp(imagePath).png().toBuffer()).toString('base64');
  }
  const {brushOutline}=await import('../web/brush.js');
  const custom=options.lettering ? await require('./lettering.cjs').alphaOutline(sharp,options.lettering,options.letteringText,options.ink) : null;
  const sides = options.side === 'both' ? ['back', 'front'] : [options.side];
  const entries = [];
  const queued = [];
  const seenStems = new Set();
  for (const { originalName, keyNumber, displayText: name } of personalization.labels) {
    let nameStem = safeStem(name);
    // macOS and Windows may treat differently cased filenames as identical.
    // Recheck the suffixed candidate as it can also match a literal user label.
    const baseStem = nameStem;
    const fileKey = value => value.normalize('NFC').toLowerCase();
    let collision = 0;
    while (seenStems.has(fileKey(nameStem))) {
      const hash = crypto.createHash('sha256').update(`${name}\u0000${collision++}`).digest('hex').slice(0, 10);
      nameStem = `${baseStem}_${hash}`;
    }
    seenStems.add(fileKey(nameStem));
    const brush = (options.brush || style.edition && !options.font && !options.textInArt && !custom) ? brushOutline(name) : null;
    if(options.brush && !brush)throw Error('Atelier Pinsel does not cover this name. Choose a local font or a transparent PNG.');
    const outline = options.textInArt ? null : custom || brush || outlineName(name, findFont(options.font));
    for (const side of sides) {
      const productionAllowed = side === 'front' ? !!options.frontConfirmed
        : selected.geometryProfile === 'original-v1' || !!options.geometryConfirmed;
      const sideLabel = side === 'back' ? 'Back' : 'Front';
      // Preserve legacy filenames. Candidate exports identify the revised frame
      // and the selected front family so revisions cannot be mistaken for it.
      const profileSuffix = selected.geometryProfile === 'original-v1' ? ''
        : `_${side === 'front' ? selected.front.label + '_' : ''}ScanV2`;
      const stem = `${nameStem}_${safeStem(style.id || options.style)}_${sideLabel}${profileSuffix}_32x17mm`;
      const art = buildArtwork(name, side, style, outline, artData, options.textInArt, options);
      const colorBuffer = await rasterize(art.color, sharp);
      const qa = { color: await validatePng(colorBuffer, side, sharp, options) };
      const files = { production: [], preview: `${stem}_${productionAllowed ? 'PREVIEW' : 'REVIEW_ONLY'}.png` };
      queued.push([files.preview, await rasterize(makeProof(name, side, style, art.color, productionAllowed, options), sharp, false)]);
      if (productionAllowed) {
        const layers = [['Color', art.color, colorBuffer], ['White', art.white, null]];
        if (options.varnish !== 'none') layers.push(['Varnish', options.varnish === 'name' ? art.varnishName : art.varnishFull, null]);
        for (const [layer, svg, existingPng] of layers) {
          const png = existingPng || await rasterize(svg, sharp);
          qa[layer.toLowerCase()] = await validatePng(png, side, sharp, options);
          const svgName = `${stem}_${layer}.svg`, pngName = `${stem}_${layer}.png`;
          queued.push([svgName, svg], [pngName, png]);
          files.production.push({ layer: layer.toLowerCase(), svg: svgName, png: pngName });
        }
      }
      entries.push({
        name, originalName, keyNumber, displayText: name,
        style: style.id || options.style, styleLabel: style.label, side,
        status: productionAllowed ? (side === 'front' ? 'front-calibration-confirmed'
          : selected.geometryProfile === 'scan-v2' ? 'geometry-calibration-confirmed' : 'ready-for-alignment')
          : side === 'front' ? 'review-only-awaiting-front-calibration' : 'review-only-awaiting-body-calibration',
        productionAllowed, geometryProfile: selected.geometryProfile,
        frontProfile: side === 'front' ? selected.frontProfile : null,
        geometrySha256: entryGeometryHash(side, selected), frameSha256: selected.frameSha256,
        frontProfileSha256: side === 'front' ? selected.frontProfileSha256 : null,
        confirmation: { body: side === 'front' ? !!options.frontConfirmed
            : selected.geometryProfile === 'original-v1' ? 'legacy-layout' : !!options.geometryConfirmed,
          front: side === 'front' ? !!options.frontConfirmed : null },
        maskSha256: crypto.createHash('sha256').update(maskPath(side, options)).digest('hex'),
        text: { source: options.textInArt ? 'embedded-art-requires-visual-check' : custom ? 'single-label-alpha-requires-visual-check' : brush ? 'original-brush' : 'outlined-local-font',
          exactString: name, visibleHeightMm: art.visibleTextHeightMm,
          fontFamily: outline?.fontFamily || null, fontFile: outline?.fontFile || null,
          shaping: outline?.shaping || null, boundsMm: art.textBoundsMm,
          orientation: side === 'front' ? (selected.frontProfile === 'bio' ? 'vertical-between-ring-and-sensor' : 'vertical-right-strip') : 'horizontal' },
        varnish: options.varnish, files, qa,
      });
    }
  }
  // Validate every name and layer before writing the batch.
  const queuedNames = new Set();
  for (const [filename] of queued) {
    const fileKey = filename.normalize('NFC').toLowerCase();
    if (queuedNames.has(fileKey)) throw new Error(`Duplicate output filename ${filename}; no batch files were written.`);
    queuedNames.add(fileKey);
    if (fs.existsSync(path.join(outDir, filename))) throw new Error(`Refusing to overwrite ${filename}; use a fresh output directory.`);
  }
  fs.mkdirSync(outDir, { recursive: true });
  for (const [filename, content] of queued) fs.writeFileSync(path.join(outDir, filename), content);
  const manifest = {
    schemaVersion: 2, generator: 'yubikey-5c-nfc-designer',
    numbering: personalization.numbering,
    geometryProfile: selected.geometryProfile, frontProfile: selected.frontProfile,
    geometrySha256: selected.geometrySha256, frameSha256: selected.frameSha256,
    frontProfileSha256: selected.frontProfileSha256,
    geometry: { ...selected.geometry, extraFrontExclusions: selected.front.extraExclusions },
    profileProvenance: { frame: GEOMETRY.geometryProfiles[selected.geometryProfile], front: GEOMETRY.frontProfiles[selected.frontProfile] },
    artwork: options.art ? { kind: 'provided-png', filename: path.basename(options.art), mapping: 'entire image mapped to 32 x 17 mm before native clipping', textInArt: options.textInArt } : { kind: style.edition==='illustration' ? 'generated-illustration' : options.ink ? 'monochrome-imprint' : 'original-procedural-style' },
    layerSemantics: { color: 'visible color artwork', white: 'white underbase coverage; use as a white-channel mask', varnish: 'optional varnish coverage; use as a varnish-channel mask', preview: 'placement visualization only; never print' },
    notes: ['Print at 32 x 17 mm. Do not fit the artwork to the device overall dimensions.',
      'All exclusions are truly transparent in every production ink layer.',
      'White/varnish images are coverage masks, not RGB designs to print as additional color.',
      'scan-v2 is a provisional shared-frame candidate. Its back needs --geometry-confirmed; its front needs --front-confirmed after actual fit.',
      '--front-confirmed confirms only the selected front; it does not enable a scan-v2 back in the same job.',
      'Confirmation flags record actual fit established by the operator; they are not automatic measurements or manufacturer certification.'],
    entries,
  };
  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  return manifest;
}

function help() {
  return `Usage: node scripts/render.cjs --name Mira --style STYLE_ID --out-dir DIR [options]

--name TEXT             Exact name; repeat for a batch.
--names-json JSON|FILE   Alternative JSON array of exact names.
--number N              Append one chosen #N to each base name (positive integer).
--count N               Create N numbered copies per name; starts at #1 by default.
--number-start N        Starting number for --count; sequence restarts per name.
                        --number and --count cannot be combined. At most 100 labels.
                        Without numbering options, the exact label is unchanged.
--style ID              Style ID from assets/styles.json (required).
--side back|front|both   Default: back. Front is review-only until confirmed.
--geometry-profile ID   original-v1 (default) or provisional scan-v2.
--front-profile ID      standard (default) or bio. Bio requires scan-v2.
--geometry-confirmed    Enables a scan-v2 BACK only after its actual fit was established.
--front-confirmed       Use only after actual front sensor alignment was confirmed.
                        Confirms the selected FRONT's frame too, never a back.
--art FILE.png          Optional full-panel PNG artwork; native mask remains fixed.
--text-in-art           Name is already in artwork; one name only, no name-varnish.
--brush                 Original Atelier Pinsel lettering (default on new styles).
--lettering FILE.png    Transparent single-label wordmark, 6 MP maximum.
--lettering-text TEXT   Required exact display label for that image. Verify spelling visually.
--ink                   Use a druck-* silhouette for subsequent laser conversion.
--font FILE.ttf         Optional local static TTF/OTF font; no fonts are bundled.
--varnish none|name|full Default: none. Exclusions apply to every ink layer.
--out-dir DIR           Fresh output folder (required).
--help                  Show this help.

Examples (quote labels containing spaces or #):
  --name 'Mira'                         -> Mira
  --name 'Mira' --number 2              -> Mira #2
  --name 'Mira' --count 3               -> Mira #1, Mira #2, Mira #3
  --name 'Mira' --count 2 --number-start 4 -> Mira #4, Mira #5
  --name 'Mira #1'                      -> Mira #1 (literal; no automatic renumbering)
Numbering needs outlined lettering; it cannot edit --text-in-art.

Fixed panel: 32 x 17 mm, radius 1 mm. Hole diameter: 6 mm.
original-v1 hole: (4.6,8.5). scan-v2 candidate hole: (4.0,8.5).
Front contact centre: (17.8,8.5); standard diameter 12 mm, Bio diameter 16 mm.
Bio also excludes its two LED windows and places names between ring and sensor.
scan-v2 and Bio are provisional candidates, not manufacturer-certified dimensions.
Production PNG: 1512 x 803 px, 1200 dpi. No geometry/size override flags.
Dependencies: sharp; Python 3 + fontTools; a local DejaVu/Liberation or supplied
font. HarfBuzz system library enables complex-script shaping.\n`;
}

module.exports = { GEOMETRY, FIXED, GEOMETRY_HASH, GEOMETRY_PROFILES, FRONT_PROFILES,
  selectProfiles, entryGeometryHash, maskPath, exclusions, isInsideExclusion,
  parseArgs, personalizeNames, resolveSharp, resolveOutputDirectory, validatePng, rasterize, run };
if (require.main === module) {
  (async () => {
    const options = parseArgs(process.argv.slice(2));
    if (options.help) { process.stdout.write(help()); return; }
    const manifest = await run(options);
    console.log(JSON.stringify({ outputDirectory: path.resolve(options.outDir), geometrySha256: manifest.geometrySha256,
      geometryProfile: manifest.geometryProfile, frontProfile: manifest.frontProfile,
      entries: manifest.entries.map(e => ({ name: e.name, side: e.side, status: e.status, files: e.files })) }, null, 2));
  })().catch(error => { console.error(`render: ${error.message}`); process.exitCode = 1; });
}
