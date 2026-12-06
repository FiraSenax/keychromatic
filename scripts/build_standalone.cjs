#!/usr/bin/env node
'use strict';

// Package the same small ES modules into one offline HTML file without a build
// dependency. Imports are deliberately restricted; unexpected modules fail.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const testMode = args.includes('--test');
const outIndex = args.indexOf('--out');
const destination = outIndex < 0 ? path.join(root, 'docs/keytatou-offline.html') : path.resolve(args[outIndex + 1] || '');
if (args.some((arg, i) => !['--test', '--proof', '--out'].includes(arg) && i !== outIndex + 1)) throw new Error('Usage: node scripts/build_standalone.cjs [--test] [--out FILE.html]');
if (!destination.endsWith('.html')) throw new Error('Output must be an HTML file.');

function bundleModule(relative, name, dependencies = {}) {
  let code = fs.readFileSync(path.join(root, relative), 'utf8');
  const exports = [...code.matchAll(/^export\s+(?:async\s+)?(?:function|const)\s+(\w+)/gm)].map(match => match[1]);
  code = code.replace(/^import\s+\{([^}]+)\}\s+from\s+['"]([^'"]+)['"];?\s*$/gm, (_, bindings, source) => {
    if (!dependencies[source]) throw new Error(`Unexpected dependency in ${relative}: ${source}`);
    return `const {${bindings}} = ${dependencies[source]};`;
  });
  if (/^import\s|^export\s+(?:default|\{)/m.test(code)) throw new Error(`Unsupported module syntax in ${relative}.`);
  code = code.replace(/^export\s+/gm, '');
  return `const ${name} = (() => {\n${code}\nreturn {${exports.join(',')}};\n})();\n`;
}
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'web/catalog.json')));
const geometry = JSON.parse(fs.readFileSync(path.join(root, 'web/geometry.json')));
for(const style of catalog.styles)if(style.plate)style.plateData=require('./atelier.cjs').plateData(style.plate);
const embedded = JSON.stringify({ catalog, geometry }).replace(/</g, '\\u003c');
const css = fs.readFileSync(path.join(root, 'web/styles.css'), 'utf8');
const icon = fs.readFileSync(path.join(root, 'assets/designer-icon.svg')).toString('base64');
const locale={'./composition.js':'__compose','./i18n.js':'__locale'};
let code = bundleModule('web/i18n.js','__locale')
  + bundleModule('web/export-utils.js', '__binary',locale)
  + bundleModule('web/brush.js', '__brush',locale)
  + bundleModule('web/composition.js','__compose')
  + bundleModule('web/render-core.js', '__core', { ...locale, './export-utils.js': '__binary', './brush.js':'__brush' })
  + bundleModule('web/workbench.js','__bench',{ ...locale, './render-core.js':'__core' })
  + bundleModule('web/app.js', '__app', { ...locale, './workbench.js':'__bench', './render-core.js': '__core' });
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8')
  .replace('<link rel="stylesheet" href="web/styles.css">', () => `<style>${css}</style>`)
  .replaceAll('"assets/designer-icon.svg"', `"data:image/svg+xml;base64,${icon}"`)
  .replace('<script type="module" src="web/app.js"></script>', '');
if (args.includes('--proof')) code += '\nglobalThis.keytatouProof = { locale:__locale, core:__core };';
if (testMode) {
  html = html.replace('</body>', '<aside style="position:fixed;bottom:8px;left:8px;z-index:2000;padding:8px;background:#fff;color:#111;border:1px solid #222"><button id="qa-test">Browser-Selbsttest ausführen</button><output id="qa-result">Noch nicht geprüft</output></aside></body>');
  code += `document.getElementById('qa-test').addEventListener('click', async () => { const output=document.getElementById('qa-result');output.textContent='Prüfung läuft';try {output.textContent=JSON.stringify(await __core.runBrowserSelfTest());}catch(error){output.textContent='FAIL: '+error.message;} });`;
}
// A function replacement preserves literal $$, $&, $` and $' in application
// code. A replacement string would reinterpret them and corrupt the bundle.
html = html.replace('</body>', () => `<script type="application/json" id="keytatou-assets">${embedded}</script><script type="module">${code.replace(/<\/script/gi, '<\\/script')}</script></body>`);
fs.mkdirSync(path.dirname(destination), { recursive: true });
fs.writeFileSync(destination, html);
console.log(`Standalone studio written: ${destination}`);
