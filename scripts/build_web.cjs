#!/usr/bin/env node
'use strict';

// Derive the browser catalog from the same original recipes used by the skill.
// No network requests or dependency installation are needed for a static build.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { listStyles, renderStyle, gallerySvg } = require('./styles.cjs');
const root = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
if (args.some(arg => arg !== '--site')) throw new Error('Usage: node scripts/build_web.cjs [--site]');
const styles = listStyles();
if (styles.length !== 50 || new Set(styles.map(s => s.id)).size !== 50) throw new Error('Expected exactly 50 unique styles.');
const geometryBytes = fs.readFileSync(path.join(root, 'assets/geometry.json'));
const geometry = JSON.parse(geometryBytes);
if (geometry.panel.width !== 32 || geometry.panel.height !== 17) throw new Error('Unexpected print profile dimensions.');
const catalog = {
  version: 1,
  seed: 1,
  source: 'Original procedural SVG recipes; no downloaded art or font files.',
  geometryFileSha256: crypto.createHash('sha256').update(geometryBytes).digest('hex'),
  styles: styles.map(style => {
    const artwork = renderStyle(style.id, { width: 32, height: 17, seed: 1 });
    return { ...style, defs: artwork.defs, body: artwork.body, textColor: artwork.textColor };
  }),
};
fs.mkdirSync(path.join(root, 'web'), { recursive: true });
fs.mkdirSync(path.join(root, 'docs'), { recursive: true });
fs.writeFileSync(path.join(root, 'web/catalog.json'), JSON.stringify(catalog));
fs.writeFileSync(path.join(root, 'web/geometry.json'), geometryBytes);
fs.writeFileSync(path.join(root, 'docs/style-gallery.svg'), gallerySvg());

if (args.includes('--site')) {
  const destination = path.join(root, '_site');
  // Only this generated, fixed subdirectory is replaced.
  fs.rmSync(destination, { recursive: true, force: true });
  fs.mkdirSync(destination, { recursive: true });
  const allowed = [
    'index.html', 'web/app.js', 'web/styles.css', 'web/render-core.js',
    'web/export-utils.js', 'web/catalog.json', 'web/geometry.json',
    'assets/designer-icon.svg', 'docs/style-gallery.svg', 'LICENSE', 'README.md',
  ];
  for (const optional of ['docs/local-ai.md', 'docs/local-ai.html', 'docs/guide.html', 'docs/privacy.html']) {
    if (fs.existsSync(path.join(root, optional))) allowed.push(optional);
  }
  for (const relative of allowed) {
    const source = path.join(root, relative);
    if (!fs.statSync(source).isFile() || fs.lstatSync(source).isSymbolicLink()) throw new Error(`Not a regular source file: ${relative}`);
    const target = path.join(destination, relative);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(source, target);
  }
  const repository = process.env.GITHUB_REPOSITORY;
  if (repository && /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repository)) {
    const indexPath = path.join(destination, 'index.html');
    const index = fs.readFileSync(indexPath, 'utf8').replace(
      '<meta name="repository-url" content="">',
      `<meta name="repository-url" content="https://github.com/${repository}">`,
    );
    fs.writeFileSync(indexPath, index);
  }
  fs.writeFileSync(path.join(destination, '.nojekyll'), '');
  console.log(`Static Pages build: ${allowed.length} files, ${styles.length} styles. No local AI server or private files are deployed.`);
} else {
  console.log(`Browser assets generated from ${styles.length} original style recipes.`);
}
