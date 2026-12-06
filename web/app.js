import { t, currentLanguage, localNumber, bindLanguage, searchTerms } from './i18n.js';
import { profileFor, expandLabels, checkLettering, loadAssets, normalizeConfig, renderPreview, exportJob, exportCalibration, serializeProject, parseProject } from './render-core.js';

const $ = id => document.getElementById(id);
const $$ = selector => [...document.querySelectorAll(selector)];
const state = {
  styleId: 'atelier-hibiskus', name: 'Valerie', names: ['Valerie'], lettering:null,
  numbering: { enabled: false, start: 1, count: 1 },
  model: 'standard', side: 'back', mode: 'uv', geometryProfile: 'scan-v2',
  frontConfirmed: false, geometryConfirmed: false,
  fontFamily: 'brush', textColor: null, artDataUrl: null,
  artFit: { zoom: 1, offsetX: 0, offsetY: 0 },
  layers: { white: true, varnish: 'none' },
  laser: { invert: false, threshold: 128, dither: 'threshold' },
};
const ui = { catalog: [], category: 'all', search: '', view: 'print', preview: null, previewRevision: 0, previewTimer: null, exportBusy: false, ready: false, artworkName: '', toastTimer: null };
const ai = { connected: false, connecting: false, generating: false, controller: null, model: '', models: [] };
const CATEGORY_LABELS = { seasonal: 'Halloween', metal: 'Metal', electronic: 'Rave', digital: 'Digital', fantasy: 'Fantasy', chase: 'Verfolgung', nature: 'Natur', floral: 'Florales', botanical: 'Florales', technical: 'Technisch', landscape: 'Landschaften', material: 'Materialien', playful: 'Verspielt', geometric: 'Geometrisch', atmospheric: 'Atmosphäre', abstract: 'Abstrakt', minimal: 'Minimal', space: 'Kosmos', retro: 'Retro' };
const SEARCH_ALIASES = {
  matrix: ['digital-rain', 'terminal-green', 'glitch-signal', 'cyber-circuit'],
  manhunt: ['urban-hunt', 'night-escape', 'pursuit-alert', 'jungle-survival', 'stealth-topography'],
  'herr der ringe': ['epic-realm', 'enchanted-forest', 'dragon-scale', 'ancient-runes', 'celestial-quest'],
  'lord of the rings': ['epic-realm', 'enchanted-forest', 'dragon-scale', 'ancient-runes', 'celestial-quest'],
  lotr: ['epic-realm', 'enchanted-forest', 'dragon-scale', 'ancient-runes', 'celestial-quest'],
  techno: ['rave-pulse', 'acid-wave', 'laser-tunnel', 'midnight-equalizer'],
  'heavy mattel': ['heavy-metal', 'molten-forge', 'industrial-steel', 'electric-storm'],
};

function categoryOf(style) { return categoryLabel(style.category || style.group || 'Weitere'); }
function categoryLabel(category) { return CATEGORY_LABELS[category] || category; }
function currentStyle() { return ui.catalog.find(style => style.id === state.styleId) || ui.catalog[0]; }
export function nameFieldsFor(config) {
  const names = Array.isArray(config.names) && config.names.length ? config.names : [config.name || ''];
  // The rendered name list is authoritative. When one batch entry becomes the
  // single-name field, move that exact entry as well as clearing the textarea.
  return { name: names[0], batchText: names.length > 1 ? names.join('\n') : '' };
}
export function artFitFieldsFor(artFit) {
  return { zoom: String(artFit.zoom * 100), x: String(artFit.offsetX * 100), y: String(artFit.offsetY * 100) };
}
export function artFitFromFields(fields) {
  return { zoom: Number(fields.zoom) / 100, offsetX: Number(fields.x) / 100, offsetY: Number(fields.y) / 100 };
}
function message(error) { return error instanceof Error ? error.message : String(error); }
function normalizedSearch(value) { return String(value || '').toLocaleLowerCase('de').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); }
function toast(text, error = false) {
  clearTimeout(ui.toastTimer);
  $('toast').textContent = text; $('toast').className = `toast${error ? ' error' : ''}`; $('toast').hidden = false;
  ui.toastTimer = setTimeout(() => { $('toast').hidden = true; }, error ? 6500 : 3600);
}
function download(blob, filename) {
  const url = URL.createObjectURL(blob), anchor = document.createElement('a');
  anchor.href = url; anchor.download = filename; document.body.append(anchor); anchor.click(); anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
// Each process remembers its palette and artwork. Labels and physical fit
// belong to the key and are shared across processes. Reopening a project
// discards the previous session's process history.
const workspaces=new Map();
const freshArt=mode=>({styleId:mode==='uv'?'atelier-hibiskus':'druck-flug',artDataUrl:null,artFit:{zoom:1,offsetX:0,offsetY:0},textColor:null});
function switchMode(mode){
  if(mode===state.mode)return;
  const keys=Object.keys(freshArt(mode)), values=Object.fromEntries(keys.map(k=>[k,state[k]]));
  workspaces.set(state.mode,{values,category:ui.category,search:ui.search,artworkName:ui.artworkName,view:ui.view});
  const target=workspaces.get(mode);
  const next=target?.values||freshArt(mode);
  if(!target && currentStyle()?.ink && !state.artDataUrl)next.styleId=state.styleId;
  Object.assign(state,next,{mode});
  ui.category=target?.category||'all';ui.search=target?.search||'';ui.artworkName=target?.artworkName||'';
  $('style-search').value=ui.search;
  ui.preview=null; setView(target?.view||'print');
  resetGrid();syncForm();schedulePreview();
}
function activeCatalog(){return state.mode==='laser'?ui.catalog.filter(s=>!!s.laserBody):ui.catalog;}
function thumbBody(style) {
  if(state.mode==='laser')return style.laserBody;
  return style.thumbnail?'<image width="32" height="17" preserveAspectRatio="none" href="'+style.thumbnail+'"/>':style.body;
}
function thumbnail(style) {
  const profile=profileFor(state),front=state.side==='front';
  const circles=[profile.hole,...(front?[profile.contact]:[])].map(s=>'<circle cx="'+s.x+'" cy="'+s.y+'" r="'+s.radius+'"/>').join('');
  const leds=(front?profile.extraExclusions:[]).map(s=>'<rect x="'+s.x+'" y="'+s.y+'" width="'+s.width+'" height="'+s.height+'" rx="'+s.cornerRadius+'"/>').join('');
  const frame='<mask id="panel" maskUnits="userSpaceOnUse" x="0" y="0" width="32" height="17"><rect width="32" height="17" rx="1" fill="white"/>'+circles+leds+'</mask>';
  const art='<svg xmlns="http://www.w3.org/2000/svg" width="240" height="128" viewBox="0 0 32 17"><defs>'+style.defs+frame+'</defs><g mask="url(#panel)">'+thumbBody(style)+'</g></svg>';
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(art);
}
function chooseStyle(style){
  Object.assign(state,freshArt(state.mode),{styleId:style.id});
  ui.artworkName='';
  syncForm();renderStyleGrid();schedulePreview();
}
function sequence(){
  return ui.filtered?.length ? ui.filtered : activeCatalog();
}
function navigate(by){
  const all=sequence();if(!all.length)return;
  const index=all.findIndex(s=>s.id===state.styleId);
  chooseStyle(all[index<0?0:(index+by+all.length)%all.length]);
}
function resetGrid(){renderCategories();renderStyleGrid();$('style-grid').scrollTop=0}
function renderCategories() {
  const fragment=document.createDocumentFragment();
  const all=Array.from(new Set(activeCatalog().map(categoryOf)));
  const featured=['all','Vampir & Goth','Metal','Florales'];
  for(const category of featured){
    const button=document.createElement('button');button.type='button';
    button.className='category-button'+(category===ui.category?' active':'');
    button.dataset.category=category;button.textContent=category==='all'?t('Alle'):category==='Vampir & Goth'?t('Goth'):t(category);
    button.setAttribute('aria-label',category==='all'?t('Alle Motive'):t(category));
    button.setAttribute('aria-pressed',String(category===ui.category));
    button.addEventListener('click',()=>{ui.category=category;resetGrid();document.querySelector('[data-category="'+category+'"]')?.focus({preventScroll:true})});
    fragment.append(button);
  }
  const sel=document.createElement('select');sel.id='category-more';sel.setAttribute('aria-label',t('Weitere Motivgruppen'));
  sel.className='more-categories'+(!featured.includes(ui.category)?' active':'');
  for(const cat of ['all',...all.filter(c=>!featured.includes(c)).sort((a,b)=>t(a).localeCompare(t(b),currentLanguage()))])sel.add(new Option(cat==='all'?t('Mehr'):t(cat),cat));
  sel.value=featured.includes(ui.category)?'all':ui.category;
  sel.addEventListener('change',()=>{ui.category=sel.value;resetGrid();$('category-more').focus({preventScroll:true})});
  fragment.append(sel);$('style-categories').replaceChildren(fragment);
}
function paintPreview(){
  if(ui.preview)$('key-preview').src=state.mode==='laser'&&ui.view==='print'?ui.preview.placementUrl:ui.preview.dataUrl;
}
function syncAtelier(){
  const laser=state.mode==='laser', style=currentStyle();
  document.body.dataset.process=state.mode;
  $('font-select').disabled=Boolean(state.lettering);
  $('remove-lettering').hidden=!state.lettering;
  $('add-lettering').textContent=state.lettering?t('Schriftzug ersetzen'):t('Eigenen Schriftzug laden');
  $('lettering-state').hidden=!state.lettering;
  $('lettering-state').textContent=state.lettering?t('Schriftbild für „{0}“ aktiv. Bitte Schreibweise prüfen.',state.lettering.text):'';
  $('text-color').closest('label').hidden=laser;
  $('lettering-title').textContent=laser?t('Schrift & Gravur'):t('Schrift & Finish');
  $('export-zip').querySelector('span').textContent=laser?t('Laserpaket laden'):t('Druckpaket laden');
  $('view-print').textContent=laser?t('Platzierung'):t('Motiv');
  $('view-hardware').textContent=laser?t('Laserdatei'):t('Am Key');
  $('preview-stage').dataset.view=laser?'print':ui.view;
  $('key-wrap').dataset.profile=state.geometryProfile;
  const native=!state.artDataUrl&&!!style?.laserBody;
  for(const id of ['laser-threshold','laser-dither'])$(id).closest('label').hidden=!!native;
  $('codex-subtitle').textContent=laser?t('Silhouetten & Schriftzüge'):t('Neue Bilder & Schriftzüge');
  $('local-option').hidden=laser;
  $('archive-label').textContent=laser?t('SCHWARZ AUF WEISS'):t('KOLLEKTION  /  01');
  $('archive-heading').textContent=laser?t('Gravurarchiv'):t('Motivarchiv');
  $('archive-note').textContent=laser?t('Zeichnungen für die Gravur'):t('Illustrationen & Grafik');
  $('sheet-kind').textContent=laser?t('GRAVUR'):state.artDataUrl?t('EIGENES BILD'):style?.plate?t('ILLUSTRATION'):t('GRAFIK');
  const catalog=activeCatalog(), i=catalog.findIndex(s=>s.id===state.styleId);
  $('sheet-id').textContent=state.artDataUrl||i<0?t('EIGENES BLATT'):t('BLATT {0}',String(i+1).padStart(3,'0'));
  $('artwork-title').textContent=state.artDataUrl?t('Eigenes Motiv'):t(style?.label||'Hibiskusnacht');
  $('artwork-group').textContent=state.artDataUrl?t('Import'):t(style?categoryOf(style):'Florales');
  $('brief-sample').textContent=laser?t('z. B. zwei ausgebreitete Fledermausflügel'):t('z. B. schwarzer Samt, silberne Falter, weiche Pinselschrift');
}
function renderRelated(){
  const all=sequence().filter(s=>s.id!==state.styleId);
  const mainIndex=sequence().findIndex(s=>s.id===state.styleId);
  const start=mainIndex===-1?0:mainIndex;
  const fragment=document.createDocumentFragment();
  for(let n=0;n<Math.min(all.length,3);n++){
    const s=all[(start+n)%all.length];
    const b=document.createElement('button');b.type='button';b.className='related-card';
    const image=document.createElement('img');image.src=thumbnail(s);image.alt='';
    const label=document.createElement('span');label.textContent=t(s.label);
    b.append(image,label);b.addEventListener('click',()=>chooseStyle(s));fragment.append(b);
  }
  $('related-row').replaceChildren(fragment);$('related').hidden=!all.length;
}
function renderStyleGrid() {
  const query = normalizedSearch(ui.search), aliases = Object.entries(SEARCH_ALIASES).filter(([alias]) => query.length >= 3 && (query.includes(alias) || alias.includes(query))).flatMap(([, ids]) => ids);
  const styles = activeCatalog().filter(style => {
    if (ui.category !== 'all' && categoryOf(style) !== ui.category) return false;
    const haystack = normalizedSearch([style.id, style.label, t(style.label), style.mood, categoryOf(style), t(categoryOf(style)),searchTerms(style.id,categoryOf(style)), ...(style.tags || [])].join(' '));
    return !query || haystack.includes(query) || aliases.includes(style.id);
  });
  const fragment = document.createDocumentFragment();
  ui.filtered=styles;renderRelated();
  for (const style of styles) {
    const button = document.createElement('button'); button.type = 'button'; button.className = `style-card${style.id === state.styleId ? ' selected' : ''}`;
    button.dataset.style = style.id; button.title = t(style.label) + ' · ' + t(categoryOf(style)); button.setAttribute('aria-pressed', String(style.id === state.styleId));
    const thumb = document.createElement('span'); thumb.className = 'style-thumb';
    const img = document.createElement('img'); img.src = thumbnail(style); img.alt = ''; img.loading = 'lazy'; img.decoding = 'async'; thumb.append(img);
    if (style.id === state.styleId) { const mark = document.createElement('span'); mark.className = 'selected-mark'; mark.textContent = '✓'; mark.setAttribute('aria-hidden', 'true'); thumb.append(mark); }
    const label = document.createElement('span'); label.className = 'style-card-label'; label.textContent = t(style.label);
    const mood = document.createElement('span'); mood.className = 'style-card-mood'; mood.textContent = t(categoryOf(style));
    button.append(thumb, label, mood);
    button.addEventListener('click', () => {
      chooseStyle(style);
      document.querySelector('[data-style="'+style.id+'"]')?.focus({preventScroll:true});
      if(matchMedia('(max-width:680px)').matches)$('artwork-title').scrollIntoView({block:'start'});
    });
    fragment.append(button);
  }
  $('style-grid').replaceChildren(fragment); $('no-styles').hidden = styles.length !== 0;
  $('style-count').textContent = String(activeCatalog().length);
}

function readForm() {
  const names = $('batch-names').value.split(/\r?\n/).map(name => name.trim()).filter(Boolean);
  state.name = $('name-input').value; state.names = names.length ? names : [state.name];
  state.numbering = { enabled: $('number-enabled').checked, start: $('number-start').value === '' ? 1 : Number($('number-start').value), count: $('number-count').value === '' ? 1 : Number($('number-count').value) };
  state.fontFamily = $('font-select').value;
  state.layers = { white: $('white-layer').checked, varnish: $('varnish-select').value };
  state.laser = { invert: $('laser-invert').checked, threshold: Number($('laser-threshold').value), dither: $('laser-dither').value };
  state.artFit = artFitFromFields({ zoom: $('art-zoom').value, x: $('art-x').value, y: $('art-y').value });
  syncConditionalControls();
}
function syncConditionalControls() {
  syncAtelier();
  $('number-fields').hidden = !state.numbering.enabled;
  $('uv-controls').hidden = state.mode !== 'uv'; $('laser-controls').hidden = state.mode !== 'laser';
  $('artwork-fit').hidden = !state.artDataUrl; $('artwork-banner').hidden = !state.artDataUrl;
  $('artwork-name').textContent = (ui.artworkName?.key ? t(ui.artworkName.key) : ui.artworkName) || t('Eigenes Motiv aktiv');
  $('art-zoom-value').textContent = `${Math.round(state.artFit.zoom * 100)}%`;
  $('laser-threshold-value').textContent = String(state.laser.threshold);
  $('text-color-value').textContent = $('text-color').value.toUpperCase();
  $('geometry-select').disabled = state.model === 'bio';
  const needsFit = state.side === 'front' || state.geometryProfile === 'scan-v2';
  $('fit-box').hidden = !needsFit;
  $('fit-confirmed').checked = state.side === 'front' ? state.frontConfirmed : state.geometryConfirmed;
  $('fit-description').textContent = state.side === 'back' ? t('Gehäusekontur und Ringloch müssen zur aktuellen Rückseite passen.') : state.model === 'bio' ? t('Ringloch, gesamter Sensor mit Metallring und beide LEDs müssen innerhalb ihrer Aussparungen liegen.') : t('Gehäuse, Ringloch und der vollständige Touchkontakt müssen innerhalb der Konturen liegen.');
  $('key-wrap').dataset.model = state.model; $('key-wrap').dataset.side = state.side;
  $$('[data-mode]').forEach(button => { const active = button.dataset.mode === state.mode; button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active)); });
  $$('[data-side]').forEach(button => { const active = button.dataset.side === state.side; button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active)); });
  $('export-note').textContent = state.mode === 'uv' ? t('Farbe, Weiß und gewählte Lackmaske als Paket.') : t('Schwarz-Weiß-Daten. Schwarz = bearbeiten.');
  if (state.mode === 'laser') $('stage-caption').textContent = ui.view==='print'?t('Aussparungen zur Ansicht freigestellt.'):t('Schwarz gravieren. Weiß aussparen.');
  else $('stage-caption').textContent = ui.view === 'hardware' ? t('Schematische Key-Vorschau · kein Druckmotiv.') : t('Transparente Flächen bleiben unbedruckt.');
}
function syncForm() {
  const fields = nameFieldsFor(state);
  state.name = fields.name;
  $('name-input').value = fields.name;
  $('batch-names').value = fields.batchText;
  $('number-enabled').checked = state.numbering.enabled; $('number-start').value = String(state.numbering.start); $('number-count').value = String(state.numbering.count);
  $('model-select').value = state.model; $('geometry-select').value = state.geometryProfile;
  $('font-select').value = state.fontFamily; $('text-color').value = state.textColor || currentStyle()?.textColor || '#ffffff';
  $('white-layer').checked = state.layers.white; $('varnish-select').value = state.layers.varnish;
  $('laser-invert').checked = state.laser.invert; $('laser-threshold').value = String(state.laser.threshold); $('laser-dither').value = state.laser.dither;
  const artFields = artFitFieldsFor(state.artFit);
  $('art-zoom').value = artFields.zoom; $('art-x').value = artFields.x; $('art-y').value = artFields.y;
  // Canonicalize through the actual, unrestricted-precision controls before
  // previewing imported projects. Later export reads the identical values.
  state.artFit = artFitFromFields({ zoom: $('art-zoom').value, x: $('art-x').value, y: $('art-y').value });
  syncConditionalControls();
}
function setExportAvailability(ready) {
  const enabled = ready && !ui.exportBusy && ui.ready;
  $('export-zip').disabled = !enabled;
  const one = (ui.preview?.labels?.length || 1) === 1;
  $('export-png').disabled = !enabled || !one; $('export-svg').disabled = !enabled || !one;
  $('export-png').title = one ? t('PNG mit 1200 dpi und festem Format') : t('Für mehrere Designs das Paket verwenden');
  $('export-svg').title = one ? t('SVG mit identischer eingebetteter Rastergrafik, 32 × 17 mm') : t('Für mehrere Designs das Paket verwenden');
}
function schedulePreview() {
  if (!ui.ready) return;
  clearTimeout(ui.previewTimer); ui.previewRevision += 1; $('key-preview').classList.add('updating');
  setExportAvailability(false);
  ui.previewTimer = setTimeout(updatePreview, 100);
}
async function updatePreview() {
  const revision = ++ui.previewRevision;
  try {
    const config = normalizeConfig(state), result = await renderPreview(config);
    if (revision !== ui.previewRevision) return;
    ui.preview = result;
    paintPreview(); $('key-preview').hidden = false; $('key-preview').classList.remove('updating'); $('preview-loading').hidden = true;
    $('preview-title').textContent = result.label || t('Dein Design');
    const count = result.labels?.length || 1;
    $('preview-subtitle').textContent = `${t(currentStyle()?.label || state.styleId)} · ${state.side === 'front' ? t('Vorderseite') : t('Rückseite')}${count > 1 ? ' · '+t('Vorschau 1 von {0}',count) : ''}`;
    $('key-preview').alt = `${result.label || t('Unbeschriftetes Motiv')}, ${t(currentStyle()?.label || state.styleId)}, ${state.side === 'front' ? t('Vorderseite') : t('Rückseite')}, ${state.mode === 'uv' ? t('UV-Druck') : t('Laser')}`;
    $('preview-status').className = `preview-status${result.productionAllowed ? '' : ' needs-fit'}`;
    $('preview-status-text').textContent = result.productionAllowed ? t('Konturen unverändert · Export verfügbar') : t('Entwurf · Passprüfung erforderlich');
    $('export-label-count').textContent = `${count} ${count === 1 ? t('Design') : t('Designs')}`;
    const notices = [...(result.warnings || [])];
    if (state.model === 'bio' && state.side === 'front') notices.push(t('Beim Bio liegt die Schrift im schmalen Bereich zwischen Ringloch und Sensor.'));
    const fragment = document.createDocumentFragment();
    for (const notice of notices) { const p = document.createElement('p'); p.textContent = notice; fragment.append(p); }
    $('preview-notices').replaceChildren(fragment);
    if (!result.productionAllowed) { $('export-message').className = 'export-message'; $('export-message').textContent = result.requirements?.join(' ') || t('Bitte die Passung am eigenen Key prüfen.'); }
    else { $('export-message').textContent = ''; $('export-message').className = 'export-message'; }
    setExportAvailability(result.productionAllowed);
  } catch (error) {
    if (revision !== ui.previewRevision) return;
    ui.preview = null; $('preview-loading').hidden = true; $('key-preview').classList.add('updating');
    $('preview-status').className = 'preview-status error'; $('preview-status-text').textContent = t('Eingaben prüfen');
    $('export-message').textContent = message(error); $('export-message').className = 'export-message error';
    setExportAvailability(false);
  }
}
function setView(view) {
  ui.view = view; paintPreview();
  for (const kind of ['print', 'hardware']) { const active = kind === view; $(`view-${kind}`).classList.toggle('active', active); $(`view-${kind}`).setAttribute('aria-pressed', String(active)); }
  syncConditionalControls();
}
async function doExport(format) {
  if (ui.exportBusy) return;
  readForm(); ui.exportBusy = true; setExportAvailability(false); $('export-zip').classList.add('loading-button');
  $('export-message').className = 'export-message'; $('export-message').textContent = t('Dateien werden erstellt …');
  try {
    const result = await exportJob(normalizeConfig(state), format); download(result.blob, result.filename);
    $('export-message').textContent = format === 'svg' ? t('SVG mit eingebetteter Rastergrafik in 32 × 17 mm geladen.') : t('Fertig. Beim Import 32 × 17 mm beibehalten.');
    toast(format === 'zip' ? t('Dein Paket ist bereit.') : t('{0} heruntergeladen.',format.toUpperCase()));
  } catch (error) { $('export-message').textContent = message(error); $('export-message').className = 'export-message error'; toast(message(error), true); }
  finally { ui.exportBusy = false; $('export-zip').classList.remove('loading-button'); setExportAvailability(ui.preview?.productionAllowed === true); }
}
async function doCalibration() {
  try {
    const result = await exportCalibration({ model: state.model, side: state.side, geometryProfile: state.geometryProfile }, 'svg');
    download(result.blob, result.filename); toast(t('Passschablone geladen. Prüflinien dienen nur der Ausrichtung.'));
  } catch (error) { toast(message(error), true); }
}

function readFile(file) {
  return new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = () => reject(new Error(t('Die Datei konnte nicht gelesen werden.'))); reader.readAsDataURL(file); });
}
async function imageDataUrl(dataUrl) {
  if (!/^data:image\/(png|jpeg|webp);base64,/i.test(dataUrl)) throw new Error(t('Das Motiv muss eine PNG-, JPG- oder WebP-Datei sein.'));
  const image = new Image();
  await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = () => reject(new Error(t('Dieses Bild konnte nicht geöffnet werden.'))); image.src = dataUrl; });
  if (!image.naturalWidth || !image.naturalHeight || image.naturalWidth * image.naturalHeight > 64_000_000) throw new Error(t('Das Bild ist leer oder zu groß. Bitte unter 64 Megapixel bleiben.'));
  // Reduce large inputs before keeping them in the in-memory project. Preserve
  // their aspect ratio; the renderer handles the user-controlled crop.
  const scale = Math.min(1, 2400 / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement('canvas'); canvas.width = Math.round(image.naturalWidth * scale); canvas.height = Math.round(image.naturalHeight * scale);
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/png');
}
async function applyArtwork(dataUrl, label) {
  state.artDataUrl = await imageDataUrl(dataUrl); state.artFit = { zoom: 1, offsetX: 0, offsetY: 0 }; ui.artworkName = label;
  syncForm(); schedulePreview();
}
function saveProject() {
  try { readForm(); const result = serializeProject(state); download(new Blob([result], { type: 'application/json' }), 'KeyTatou_Projekt.json'); toast(t('Projekt gespeichert. Verbindungscodes bleiben im Browser.')); }
  catch (error) { toast(message(error), true); }
}

function localEndpoint() {
  let url;
  try { url = new URL($('ai-endpoint').value.trim()); } catch { throw new Error(t('Bitte eine gültige lokale Adresse angeben.')); }
  if (!['http:', 'https:'].includes(url.protocol) || !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) || url.username || url.password) throw new Error(t('Die KI-Verbindung muss auf deinem Rechner liegen: localhost, 127.0.0.1 oder [::1].'));
  if (url.search || url.hash) throw new Error(t('Die lokale Basisadresse darf keine Suchparameter enthalten.'));
  // Use the loopback hostname for IPv6, since CSP host sources cannot name IPv6 literals.
  if (url.hostname === '[::1]') url.hostname = 'localhost';
  return url.href.replace(/\/$/, '');
}
function aiHeaders() { const token = $('ai-token').value.trim(); return { Accept: 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }; }
function aiMessage(text, kind = '') {
  $('ai-message').replaceChildren(); $('ai-message').className = `ai-message${kind ? ' ' + kind : ''}`;
  if (kind === 'loading') { const spinner = document.createElement('span'); spinner.className = 'spinner'; spinner.setAttribute('aria-hidden', 'true'); $('ai-message').append(spinner); }
  const span = document.createElement('span'); span.textContent = text; $('ai-message').append(span);
}
async function jsonResponse(response) {
  let result;
  try { result = await response.json(); } catch { throw new Error(t('Der lokale Dienst hat keine gültige JSON-Antwort geliefert.')); }
  if (!response.ok) throw new Error(typeof result.error === 'string' ? result.error : `Lokaler Dienst: HTTP ${response.status}`);
  return result;
}
function syncAiState() {
  $('ai-connect').disabled = ai.connecting || ai.generating; $('ai-connect').textContent = ai.connecting ? t('Verbinde …') : ai.connected ? t('Erneut prüfen') : t('Verbindung prüfen');
  $('ai-generate').disabled = !ai.connected || ai.generating || ai.connecting;
  $('ai-generate').querySelector('span:last-child').textContent = ai.generating ? t('Motiv entsteht …') : t('Motiv lokal generieren');
  $('ai-cancel').hidden = !ai.generating;
  $('ai-model').disabled = ai.generating; $('ai-endpoint').disabled = ai.generating; $('ai-token').disabled = ai.generating;
  $('ai-connection-status').textContent = ai.connected ? t('Mit deinem Rechner verbunden') : t('Noch nicht verbunden');
  $('ai-connection-status').parentElement.classList.toggle('connected', ai.connected);
}
async function connectAi() {
  if (ai.connecting || ai.generating) return;
  ai.connecting = true; ai.connected = false; syncAiState(); aiMessage(t('Lokalen Bildgenerator suchen …'), 'loading');
  const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 15000);
  try {
    const endpoint = localEndpoint();
    if (!$('ai-token').value.trim()) throw new Error(t('Trage den Verbindungscode ein, den dein lokaler Dienst beim Start im Terminal anzeigt.'));
    const response = await fetch(`${endpoint}/v1/health`, { headers: aiHeaders(), signal: controller.signal, credentials: 'omit', cache: 'no-store', redirect: 'error' });
    const result = await jsonResponse(response);
    if (!result.ok || !result.available) throw new Error(result.error || t('Der Dienst läuft, aber ComfyUI oder ein Bildmodell ist noch nicht verfügbar.'));
    ai.models = Array.isArray(result.models) ? result.models : []; ai.model = result.defaultModel || ai.models[0]?.id || '';
    const fragment = document.createDocumentFragment();
    for (const model of ai.models) { const option = document.createElement('option'); option.value = model.id; option.textContent = model.name || model.id; fragment.append(option); }
    $('ai-model').replaceChildren(fragment); $('ai-model').value = ai.model; $('ai-model-field').hidden = ai.models.length === 0;
    ai.connected = true;
    try { localStorage.setItem('keytatou-local-endpoint', endpoint); } catch { /* Browser storage is optional. */ }
    aiMessage(t('Bereit. Dein Motiv wird vollständig lokal generiert.'));
  } catch (error) {
    ai.connected = false;
    const detail = error.name === 'AbortError' ? t('Keine Antwort vom lokalen Dienst. Ist er gestartet?') : error instanceof TypeError ? t('Der Browser erreicht den lokalen Dienst nicht. Prüfe Start, Adresse und die Browserfreigabe für lokale Netzwerkzugriffe. Du kannst die Oberfläche auch direkt über den lokalen Dienst öffnen.') : message(error);
    aiMessage(detail, 'error');
  } finally { clearTimeout(timer); ai.connecting = false; syncAiState(); }
}
function useStylePrompt() {
  const style = currentStyle();
  $('ai-prompt').value = style?.imagegenPrompt || `${style?.label || t('Eigenes Design')}: ${style?.mood || 'ein ausdrucksstarkes, originales Motiv'}, mit ruhigem Bereich für einen Namen.`;
  $('ai-prompt').focus();
}
async function generateAi() {
  if (!ai.connected || ai.generating) return;
  const prompt = $('ai-prompt').value.trim();
  if (!prompt) { aiMessage(t('Beschreibe zuerst die gewünschte Stimmung.'), 'error'); $('ai-prompt').focus(); return; }
  ai.generating = true; ai.controller = new AbortController(); syncAiState(); aiMessage(t('Dein Rechner generiert das Motiv. Je nach Modell und Hardware kann das einige Minuten dauern.'), 'loading');
  try {
    const endpoint = localEndpoint();
    const response = await fetch(`${endpoint}/v1/generate`, {
      method: 'POST', credentials: 'omit', redirect: 'error', headers: { ...aiHeaders(), 'Content-Type': 'application/json' }, signal: ai.controller.signal,
      body: JSON.stringify({ prompt, styleId: state.styleId, mode: state.mode, aspectRatio: '32:17', ...($('ai-model').value ? { model: $('ai-model').value } : {}) }),
    });
    const result = await jsonResponse(response);
    if (typeof result.imageDataUrl !== 'string') throw new Error(t('Der lokale Dienst hat kein Bild zurückgegeben.'));
    await applyArtwork(result.imageDataUrl, {key:'Lokal generiertes KI-Motiv'});
    $('ai-generated-image').src = state.artDataUrl; $('ai-generated-preview').hidden = false;
    aiMessage(t('Das Motiv ist in deinem Entwurf. Name und Aussparungen wurden unverändert angewendet.'));
    toast(t('Dein KI-Motiv wurde übernommen.'));
  } catch (error) {
    aiMessage(error.name === 'AbortError' ? t('Anfrage abgebrochen. Ein bereits gestarteter lokaler Modelllauf kann noch zu Ende laufen.') : error instanceof TypeError ? t('Die lokale Verbindung wurde unterbrochen. Prüfe ComfyUI und den Verbindungsdienst.') : message(error), error.name === 'AbortError' ? '' : 'error');
  } finally { ai.generating = false; ai.controller = null; syncAiState(); }
}

export function makeBrief(config, style, direction=''){
  const laser=config.mode==='laser',profile=profileFor(config),labels=expandLabels(config);
  // Omit images and confirmations. Only text visible in the dialog is copied.
  const {model,geometryProfile,side,mode,styleId,names,numbering,fontFamily}=config;
  const params={model,geometryProfile,side,mode,styleId:laser&&!style.ink?'druck-pur':styleId,names,numbering,fontFamily,...(laser?{laser:config.laser}:{textColor:config.textColor,layers:config.layers})};
  return [
    t('Nutze $keytatou. Antworte auf Deutsch und nutze die integrierte Bilderzeugung, falls verfügbar.'),
    direction.trim()||t('Entwirf eine eigenständige Variante von „{0}“.',t(style.label)),
    laser?t('Zeichne eine schwarze Silhouette auf Weiß. Nutze kräftige Formen und halte die Schriftzone frei.'):t('Male eine randfüllende Illustration mit ruhiger Schriftzone. Ohne Text im Hintergrund.'),
    t('Format 32 × 17 mm. Lochmitte links bei ({0} / 8,5) mm, Radius 3 mm. Halte Gesichter und Details von Loch und Schrift frei. Male kein Loch ins Bild.',localNumber(profile.hole.x)),
    side==='front'?t('Halte den Kontakt vorn bei (17,8 / 8,5) mm mit Radius {0} mm frei. Setze die Schrift in die vertikale Zone.',profile.contact.radius)+(model==='bio'?' '+t('Halte auch das LED-Fenster frei.'):''):t('Setze die Schrift rechts vom Ringloch.'),
    t('Keine religiösen Motive, Marken oder Geräteabbildung.'),
    t('Beschriftungen exakt übernehmen.')+' '+(numbering.enabled?t('Nur die angegebene Nummernfolge.'):t('Keine Nummer hinzufügen.')),
    labels.length===1&&labels[0].displayText?t('Gestalte besondere Schriftzüge separat als transparentes PNG. Prüfe jeden Buchstaben und binde die Maske an genau dieses Label.'):t('Verwende für Serien editierbare Schriftkonturen. Leere Namen bleiben leer.'),
    t('Liefere ein Studio-Projekt mit scripts/studio-project.mjs und eine maskierte Vorschau. Die Passprüfung bleibt offen. Ohne Dateiausführung liefere die Bilder einzeln als ungeprüfte Entwürfe.'),
    JSON.stringify(params)
  ].join('\n\n');
}
function refreshBrief(){
  try{
    $('brief-text').value=makeBrief(normalizeConfig(state),currentStyle(),$('brief-idea').value);
    $('brief-copy').disabled=false;$('brief-status').textContent='';
  }catch(error){$('brief-text').value='';$('brief-status').textContent=message(error);$('brief-copy').disabled=true;}
}
function removeLettering(){state.lettering=null;syncConditionalControls();schedulePreview()}
function bindAtelier(){
  $('previous-sheet').addEventListener('click',()=>navigate(-1));$('next-sheet').addEventListener('click',()=>navigate(1));
  $('open-codex').addEventListener('click',()=>{refreshBrief();$('codex-dialog').showModal()});
  $('close-codex').addEventListener('click',()=>$('codex-dialog').close());
  $('brief-idea').addEventListener('input',refreshBrief);
  $('brief-copy').addEventListener('click',async()=>{
    try{
      await navigator.clipboard.writeText($('brief-text').value);
      $('brief-status').textContent=t('Kopiert. Füge den Auftrag in deinen Chat mit dem Skill ein.');
    }catch{
      $('brief-full').open=true;$('brief-text').focus();$('brief-text').select();
      $('brief-status').textContent=t('Der Auftrag ist markiert. Du kannst ihn jetzt manuell kopieren.');
    }
  });
  $('add-lettering').addEventListener('click',()=>$('lettering-file').click());
  $('remove-lettering').addEventListener('click',removeLettering);
  $('lettering-file').addEventListener('change',async e=>{
    const file=e.target.files?.[0];if(!file)return;
    try{
      const before=ui.previewRevision,labels=expandLabels(normalizeConfig(state));
      if(labels.length!==1||!labels[0].displayText)throw Error(t('Bitte zuerst eine einzelne Beschriftung eintragen.'));
      if(file.size>3_000_000)throw Error(t('Bitte ein transparentes PNG bis 3 MB auswählen.'));
      const dataUrl=await readFile(file);await checkLettering(dataUrl);
      if(before!==ui.previewRevision)throw Error(t('Der Entwurf wurde geändert. Bitte den Schriftzug erneut auswählen.'));
      state.lettering={text:labels[0].displayText,dataUrl};syncConditionalControls();schedulePreview();
    }catch(error){toast(message(error),true)}finally{e.target.value=''}
  });
}

function bindEvents() {
  bindAtelier();
  $('design-form').addEventListener('submit', event => event.preventDefault());
  for (const id of ['name-input', 'batch-names', 'number-enabled', 'number-start', 'number-count', 'font-select', 'white-layer', 'varnish-select', 'laser-invert', 'laser-threshold', 'laser-dither', 'art-zoom', 'art-x', 'art-y']) $(id).addEventListener('input', () => {
    readForm();
    if(state.lettering){
      let ok=false;try{const labels=expandLabels(normalizeConfig({...state,lettering:null}));ok=labels.length===1 && labels[0].displayText===state.lettering.text;}catch{}
      if(!ok){removeLettering();toast(t('Beschriftung geändert. Der bisherige Schriftzug wurde gelöst.'));}
    }
    schedulePreview();
  });
  $('text-color').addEventListener('input', () => { state.textColor = $('text-color').value; readForm(); schedulePreview(); });
  $('style-search').addEventListener('input', event => { ui.search = event.target.value; renderStyleGrid(); });
  $('model-select').addEventListener('change', () => { state.model = $('model-select').value; if (state.model === 'bio') state.geometryProfile = 'scan-v2'; state.frontConfirmed = false; state.geometryConfirmed = false; syncForm(); renderStyleGrid(); schedulePreview(); });
  $('geometry-select').addEventListener('change', () => { state.geometryProfile = $('geometry-select').value; state.frontConfirmed = false; state.geometryConfirmed = false; syncForm(); renderStyleGrid(); schedulePreview(); });
  $('fit-confirmed').addEventListener('change', () => { if (state.side === 'front') state.frontConfirmed = $('fit-confirmed').checked; else state.geometryConfirmed = $('fit-confirmed').checked; schedulePreview(); });
  $$('[data-mode]').forEach(button => button.addEventListener('click', () => { switchMode(button.dataset.mode); }));
  $$('[data-side]').forEach(button => button.addEventListener('click', () => { state.side = button.dataset.side; syncConditionalControls(); renderStyleGrid();schedulePreview(); }));
  $('view-print').addEventListener('click', () => setView('print')); $('view-hardware').addEventListener('click', () => setView('hardware'));
  for (const format of ['zip', 'png', 'svg']) $(`export-${format}`).addEventListener('click', () => doExport(format));
  $('export-calibration').addEventListener('click', doCalibration); $('export-template').addEventListener('click', doCalibration);
  $('upload-art').addEventListener('click', () => $('art-file').click());
  $('art-file').addEventListener('change', async event => {
    const file = event.target.files?.[0]; if (!file) return;
    try { if (file.size > 20_000_000) throw new Error(t('Bitte ein Bild mit höchstens 20 MB auswählen.')); await applyArtwork(await readFile(file), file.name); toast(t('Dein Motiv wurde übernommen.')); }
    catch (error) { toast(message(error), true); } finally { event.target.value = ''; }
  });
  $('clear-art').addEventListener('click', () => { state.artDataUrl = null; ui.artworkName = ''; state.artFit = { zoom: 1, offsetX: 0, offsetY: 0 }; syncForm(); schedulePreview(); });
  $('reset-art-fit').addEventListener('click', () => { state.artFit = { zoom: 1, offsetX: 0, offsetY: 0 }; syncForm(); schedulePreview(); });
  $('save-project').addEventListener('click', saveProject); $('load-project').addEventListener('click', () => $('project-file').click());
  $('project-file').addEventListener('change', async event => {
    const file = event.target.files?.[0]; if (!file) return;
    try {
      if (file.size > 32_200_000) throw new Error(t('Die Projektdatei ist zu groß.'));
      const loaded = parseProject(await file.text());
      if (!ui.catalog.some(style => style.id === loaded.styleId)) throw new Error(t('Dieses Projekt verwendet einen nicht verfügbaren Designstil.'));
      if(loaded.lettering)await checkLettering(loaded.lettering.dataUrl);
      workspaces.clear();ui.category='all';ui.search='';$('style-search').value='';ui.preview=null;
      Object.assign(state, loaded);setView('print');resetGrid(); ui.artworkName = loaded.artDataUrl ? {key:'Motiv aus deinem Projekt'} : ''; syncForm(); renderStyleGrid(); schedulePreview();
      toast(t('Projekt geöffnet. Die Passung für den aktuellen Key bitte erneut prüfen.'));
    } catch (error) { toast(message(error), true); } finally { event.target.value = ''; }
  });
  $('open-ai').addEventListener('click', () => { $('codex-dialog').close(); if (!$('ai-prompt').value.trim()) useStylePrompt(); $('ai-dialog').showModal(); });
  $('close-ai').addEventListener('click', () => $('ai-dialog').close());
  $('ai-dialog').addEventListener('click', event => { if (event.target === $('ai-dialog')) { const rect = $('ai-dialog').getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) $('ai-dialog').close(); } });
  $('ai-connect').addEventListener('click', connectAi); $('ai-generate').addEventListener('click', generateAi); $('ai-cancel').addEventListener('click', () => ai.controller?.abort());
  $('ai-use-style').addEventListener('click', useStylePrompt);
  for (const id of ['ai-endpoint', 'ai-token']) $(id).addEventListener('input', () => { ai.connected = false; syncAiState(); });
  document.addEventListener('keydown', event => { if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') { event.preventDefault(); saveProject(); } });
}

async function init() {
  bindLanguage(()=>{
    // Keep raw input fields (including unfinished text) and selection intact.
    $('toast').hidden=true;
    renderCategories();renderStyleGrid();syncConditionalControls();syncAiState();
    if($('repository-link').href.startsWith('https://github.com/'))$('repository-link').setAttribute('aria-label',t('Quellcode auf GitHub'));
    schedulePreview();
  });
  bindEvents(); setExportAvailability(false); syncForm(); syncAiState();
  try { const endpoint = localStorage.getItem('keytatou-local-endpoint') ?? localStorage.getItem('keychromatic-local-endpoint'); if (endpoint) $('ai-endpoint').value = endpoint; } catch { /* Continue without storage. */ }
  const repository = document.querySelector('meta[name="repository-url"]')?.content;
  if (repository && /^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/?$/.test(repository)) { $('repository-link').href = repository; $('repository-link').setAttribute('aria-label', t('Quellcode auf GitHub')); }
  try {
    const assets = await loadAssets(); ui.catalog = assets.catalog; ui.ready = true;
    if (!ui.catalog.some(style => style.id === state.styleId)) state.styleId = ui.catalog[0].id;
    renderCategories(); renderStyleGrid(); syncForm(); await updatePreview();
  } catch (error) {
    $('style-grid').replaceChildren(); $('preview-loading').hidden = true; $('preview-status').className = 'preview-status error'; $('preview-status-text').textContent = t('Designbibliothek nicht verfügbar');
    $('export-message').className = 'export-message error'; $('export-message').textContent = `${message(error)} ${t('Öffne die App über GitHub Pages oder den lokalen Dienst.')}`;
    toast(message(error), true);
  }
}
if (typeof document !== 'undefined') init();
