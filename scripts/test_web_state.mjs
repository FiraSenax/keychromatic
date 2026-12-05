import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { nameFieldsFor, artFitFieldsFor, artFitFromFields } from '../web/app.js';
import { normalizeConfig, expandLabels } from '../web/render-core.js';

const labels = config => expandLabels(normalizeConfig(config)).map(label => label.displayText);
function throughVisibleForm(config) {
  const fields = nameFieldsFor(config);
  const batchNames = fields.batchText.split(/\r?\n/).map(name => name.trim()).filter(Boolean);
  return { ...config, name: fields.name, names: batchNames.length ? batchNames : [fields.name] };
}

// Regression: a single entry in the batch textarea must not disappear back to
// an older name after choosing a style, model or other control that syncs form.
const singleBatch = { name: 'Mira', names: ['Jonas'], styleId: 'neon-bloom' };
assert.deepEqual(nameFieldsFor(singleBatch), { name: 'Jonas', batchText: '' });
assert.deepEqual(labels(throughVisibleForm(singleBatch)), ['Jonas']);
for (const changes of [{ styleId: 'urban-hunt' }, { model: 'bio', geometryProfile: 'scan-v2' }, { side: 'front' }]) {
  const changed = { ...singleBatch, ...changes };
  assert.deepEqual(labels(throughVisibleForm(changed)), labels(changed));
}
const numbered = { ...singleBatch, numbering: { enabled: true, start: 2, count: 3 } };
assert.deepEqual(labels(throughVisibleForm(numbered)), ['Jonas #2', 'Jonas #3', 'Jonas #4']);
const several = { name: 'Mira', names: ['Jonas', 'Luca', 'Robin'], numbering: { enabled: true, start: 1, count: 2 } };
assert.deepEqual(nameFieldsFor(several), { name: 'Jonas', batchText: 'Jonas\nLuca\nRobin' });
assert.deepEqual(labels(throughVisibleForm(several)), labels(several));
assert.deepEqual(labels(throughVisibleForm({ name: 'Zoë', names: ['Zoë'] })), ['Zoë']);

// Imported crop settings must survive form synchronization unchanged at export.
// In particular, 4x zoom used to be clamped by the 3x slider and fractional pan
// values were rounded to integer percentages only when the file was exported.
const importedFit = { zoom: 4, offsetX: 0.123456789, offsetY: -0.987654321 };
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const rangeAttributes = id => {
  const tag = html.match(/<input\b[^>]*>/g).find(input => input.includes(`id="${id}"`));
  assert(tag, `Missing ${id} input`);
  return Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(match => [match[1], match[2]]));
};
for (const id of ['art-zoom', 'art-x', 'art-y']) assert.equal(rangeAttributes(id).step, 'any', `${id} must retain imported fractional values`);
const acceptedMaximum = normalizeConfig({ artFit: { zoom: 5, offsetX: 0, offsetY: 0 } }).artFit.zoom;
assert(Number(rangeAttributes('art-zoom').max) / 100 >= acceptedMaximum, 'The zoom control must represent all values accepted by project import');
const visibleFit = artFitFieldsFor(importedFit);
assert.equal(visibleFit.zoom, '400');
const previewFit = artFitFromFields(visibleFit);
const exportedFit = artFitFromFields(visibleFit);
assert.deepEqual(exportedFit, previewFit);
assert.equal(previewFit.zoom, 4);
assert(Math.abs(previewFit.offsetX - importedFit.offsetX) < 1e-14);
assert(Math.abs(previewFit.offsetY - importedFit.offsetY) < 1e-14);
assert.deepEqual(artFitFromFields(artFitFieldsFor(previewFit)), previewFit);
assert.deepEqual(artFitFromFields(artFitFieldsFor({ zoom: 5, offsetX: -1, offsetY: 1 })), { zoom: 5, offsetX: -1, offsetY: 1 });
console.log('PASS: visible-name form synchronization and imported crop precision remain consistent through preview/export state.');
