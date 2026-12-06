import {pairedStyleId} from '../web/composition.js';
// Exercise the command that the skill actually runs, including the copied brief.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {selectLanguage,t,categoryOf,LANGUAGES} from '../web/i18n.js';
import {makeBrief} from '../web/app.js';
import {fitStatus,expandLabels,normalizeConfig,parseProject} from '../web/render-core.js';
import styles from '../scripts/styles.cjs';

const root=fileURLToPath(new URL('..',import.meta.url));
const job=fs.mkdtempSync(path.join(os.tmpdir(),'skill-languages-'));
const command=path.join(root,'scripts','studio-project.mjs');
function invoke(args,ok=true){
  const p=spawnSync(process.execPath,[command,...args],{cwd:job,encoding:'utf8',timeout:15000});
  assert.ifError(p.error);
  assert.equal(p.status,ok?0:1,p.stderr);
  return ok?p.stdout:p.stderr;
}
function save(data,out,extra=[],ok=true){
  fs.writeFileSync(path.join(job,'settings.json'),JSON.stringify(data));
  return invoke(['--config','settings.json','--out',out,...extra],ok);
}
const input={names:['Jörg #2','Åsa','Éloïse','Íñigo'],numbering:{enabled:false},mode:'laser',model:'bio',side:'front',styleId:'druck-fang',fontFamily:'brush',frontConfirmed:true,geometryConfirmed:true};
const base=normalizeConfig(input), style=styles.listStyles().find(s=>s.id===input.styleId);
const get=f=>fs.readFileSync(path.join(job,f),'utf8');
const term={de:'fangzähne',en:'fang',fr:'croc',sv:'HUGGTÄNDER',es:'colmillo'};
try{
  assert(save(input,'old.json').includes('?lang=de'));
  const old=get('old.json');
  for(const tag of Object.keys(LANGUAGES)){
    selectLanguage(tag);
    const guide=fs.readFileSync(path.join(root,'references','skill-'+tag+'.md'),'utf8');
    for(const key of ['Öffnen','Passschablone','Eigenes Motiv','Eigenen Schriftzug laden'])
      assert(guide.includes('**'+t(key)+'**'),tag+'/'+key);
    const list=(...args)=>JSON.parse(invoke(['--list','--lang',tag,...args]));
    const catalog=list(),laser=list('--mode','laser');
    assert.equal(catalog.length,138);
    assert.equal(catalog.find(x=>x.id==='neon-bloom').category,t('Florales'));
    assert.equal(laser.length,44);
    for(const s of styles.listStyles()){
      assert.deepEqual(catalog.find(x=>x.id===s.id),{id:s.id,label:t(s.label),category:t(categoryOf(s)),pairedStyleId:pairedStyleId(s.id,'laser'),symbol:Boolean(s.ink&&s.id!=='druck-pur')});
      assert.equal(laser.some(x=>x.id===s.id),Boolean(s.ink));
    }
    assert(list('--mode','laser','--search',term[tag]).some(s=>s.id==='druck-fang'));
    const brief=JSON.parse(makeBrief(base,style).split('\n').at(-1));
    assert.equal(brief.replyLanguage,tag);
    const f=tag+'.json';
    const result=save(brief,f);
    assert(result.includes('?lang='+tag));
    assert(result.includes(t('Öffnen')));
    assert(result.includes(t('Ringloch, gesamter Sensor mit Metallring und beide LEDs müssen innerhalb ihrer Aussparungen liegen.')));
    assert(!result.includes('Éloïse'));
    assert.equal(get(f),old);
    const draft=parseProject(get(f));
    assert(!fitStatus(draft).productionAllowed && !draft.geometryConfirmed && !draft.frontConfirmed);
    assert.deepEqual(expandLabels(draft).map(x=>x.displayText),input.names);
    assert.equal(save({...brief,names:[]},'bad.json',[],false).trim(),t('Bitte 1 bis 100 Namen angeben.'));
    assert(!fs.existsSync(path.join(job,'bad.json')));
  }
  const mixed={...input,replyLanguage:'fr-CA'};
  assert(save(mixed,'ca.json').includes('?lang=fr'));
  assert(save(mixed,'switch.json',['--lang','sv-FI']).includes('?lang=sv'));
  assert.equal(get('ca.json'),get('switch.json'));
  // An empty label, optional sequence and single-label PNG binding survive locale changes.
  const mark=path.join(job,'word.png');
  const {default:renderer}=await import('../scripts/render.cjs');
  await renderer.resolveSharp()(Buffer.from('<svg width="96" height="64"><path d="M8 52L24 6h24L32 52z"/></svg>')).png().toFile(mark);
  for(const [i,opts] of [{names:['']},{names:['Çélia'],numbering:{enabled:true,start:3,count:2}},{names:['Åke']}].entries()){
    const extra=i===2?['--lettering',mark,'--lettering-text','Åke']:[];
    for(const lang of ['sv','es'])save(opts,i+lang,[...extra,'--lang',lang]);
    assert.equal(get(i+'sv'),get(i+'es'));
  }
  for (const lang of ['__proto__','constructor','it-IT','fr/../../en','en?',{},3,null]){
    save({...input,replyLanguage:lang},'bad.json',[],false);
    assert(!fs.existsSync(path.join(job,'bad.json')));
  }
  save(input,'old.json',[],false);
  assert.equal(get('old.json'),old);
  console.log('PASS: five skill languages, regional variants, reply overrides, catalog, validation, exact labels, lettering, unchanged projects and fit gates.');
}finally{fs.rmSync(job,{recursive:true,force:true});}
