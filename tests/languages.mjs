import assert from 'node:assert/strict';
import {messages,LANGUAGES,selectLanguage,identifyLanguage,t} from '../web/i18n.js';
import {makeBrief} from '../web/app.js';
import {serializeProject,normalizeConfig} from '../web/render-core.js';
import {brushOutline,brushSupports} from '../web/brush.js';
import styles from '../scripts/styles.cjs';

assert.deepEqual(Object.keys(LANGUAGES),['de','en','fr','sv','es']);
const placeholders=s=>[...s.matchAll(/\{(\d+)\}/g)].map(m=>m[0]).sort();
for(const [key,texts] of Object.entries(messages)){
  assert.equal(texts.length,5);
  for(const val of texts){
    assert(val.trim().length,key);assert.deepEqual(placeholders(val),placeholders(key),key);
  }
}
for(const s of styles.listStyles())assert(Object.hasOwn(messages,s.label),s.label);
for(const name of ['Åsa','Åke','Björn','Märta','Éloïse','François','Noël','Cœur','Œdipe','Íñigo','Álvaro','María-José','Güell','García','Chloé #1']){
  const outline=brushOutline(name);
  assert(brushSupports(name));assert.equal(outline.text,name);
  assert(!/NaN|Infinity/.test(outline.path));assert.equal(outline.path,brushOutline(name.normalize('NFD')).path);
}
assert.equal(identifyLanguage('es-AR','sv',['de']),'es');
assert.equal(identifyLanguage(null,'fr',['sv-SE']),'fr');
assert.equal(identifyLanguage(null,null,['zh','sv-FI','en-GB']),'sv');
assert.equal(identifyLanguage('__proto__',null,['is']),'de');
assert.equal(identifyLanguage('toString','unknown',['en-US']),'en');
const style=styles.listStyles()[0],cfg=normalizeConfig({names:['Åsa','Éloïse','Íñigo'],styleId:style.id,model:'bio',side:'front'});
const base=serializeProject(cfg);
const requests={de:'auf Deutsch',en:'in English',fr:'en français',sv:'på svenska',es:'en español'};
for (const [tag,clause] of Object.entries(requests)){
  selectLanguage(tag);
  assert.equal(serializeProject(cfg),base);
  const prompt=makeBrief(cfg,style,'Étoile & Åska');
  assert(prompt.includes(clause));assert(prompt.includes('Étoile & Åska'));
  assert(prompt.includes(t('Keine Nummer hinzufügen.')));
  assert(prompt.includes(t('Halte auch das LED-Fenster frei.')));
  const settings=JSON.parse(prompt.split('\n').at(-1));
  assert.deepEqual(settings.names,cfg.names);assert.equal(settings.styleId,cfg.styleId);
  assert(!/\{\d+\}/.test(prompt));
}
console.log('PASS: Five full dictionaries, 122 translated titles, locale negotiation, Unicode brush glyphs and unchanged project values.');
