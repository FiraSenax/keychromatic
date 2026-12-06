// Regression contracts shared by the agent and the browser.
import assert from 'node:assert/strict';
import {mkdtemp,rm,readFile} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {brushOutline,brushSupports} from '../web/brush.js';
import {normalizeConfig,parseProject,fitStatus} from '../web/render-core.js';
import {makeBrief} from '../web/app.js';
import {makeProject} from '../scripts/studio-project.mjs';
import styles from '../scripts/styles.cjs';
import render from '../scripts/render.cjs';
const temp=await mkdtemp(path.join(os.tmpdir(),'atelier-check-'));
try{
const sharp=render.resolveSharp();
const catalog=styles.listStyles();
assert.equal(catalog.filter(p=>p.plate).length,44);
assert.equal(catalog.filter(p=>p.ink).length,44);
for (const style of catalog.filter(s=>s.plate)){
  const url=new URL('../assets/plates/'+style.plate+'.jpg',import.meta.url);
  const p=await sharp(await readFile(url)).metadata();
  assert.equal(p.width,1512);assert.equal(p.height,803);
  assert.equal(p.format,'jpeg');assert(!p.exif && !p.xmp && !p.iptc);
}
for (const word of ['ABCDEFGHIJKLMNOPQRSTUVWXYZ','abcdefghijklmnopqrstuvwxyz','0123456789 #','Zoë','Åsa','Èva','Groß','Jörg','Çedric','Jean-Luc','O’Neil','Li #2']){
  assert(brushSupports(word));
  const outline=brushOutline(word);
  assert.equal(outline.text,word);assert(outline.width>0&&outline.height>0);
  assert(!/Infinity|NaN/.test(outline.path));
}
assert.equal(brushOutline('Ána').path,brushOutline('A\u0301na').path);
for(const text of ['美咲','Лиса','💜','ليلى']){assert(!brushSupports(text));assert.equal(brushOutline(text),null);}
const file=path.join(temp,'alpha.png');
const shape=brushOutline('Lia');
await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="550" height="330" viewBox="-2 -2 '+(shape.width+4)+' '+(shape.height+4)+'"><path d="'+shape.path+'"/></svg>')).png().toFile(file);
const cfg=normalizeConfig({model:'bio',side:'front',styleId:'atelier-biss',names:['Lia'],frontConfirmed:true});
const spec={lettering:file,'lettering-text':'Lia'};
const prompt=makeBrief({...cfg,artDataUrl:'private-image',extension:'private-data'},catalog[0],'Goth');
assert(prompt.includes('Keine Nummer hinzufügen.')&&prompt.includes('LED-Fenster')&&prompt.includes('Radius 3 mm'));
assert(!/private-image|private-data|frontConfirmed/.test(prompt));
const opened=parseProject(await makeProject(JSON.parse(prompt.split('\n').at(-1)),spec));
assert(!fitStatus(opened).productionAllowed);
assert.equal(opened.lettering.text,'Lia');
const meta=await sharp(Buffer.from(opened.lettering.dataUrl.split(',')[1],'base64')).metadata();
assert(meta.width<550 && meta.height<330 && meta.hasAlpha);
await assert.rejects(makeProject({...cfg,names:['Mia']},spec),/exactly one/);
await assert.rejects(makeProject({...cfg,names:['Lia','Ada']},spec),/exactly one/);
await assert.rejects(makeProject({...cfg,numbering:{enabled:true,start:2,count:1}},spec),/exactly one/);
await assert.rejects(makeProject({...cfg,mode:'laser'}),/Unknown style/);
assert.throws(()=>normalizeConfig({...opened,names:['Mia']}),/exakt/);
assert.throws(()=>normalizeConfig({...opened,lettering:{text:'Lia',dataUrl:'file:invalid'}}),/PNG/);
for(const alpha of [0,1]){
  const png=path.join(temp,'blank'+alpha+'.png');
  await sharp({create:{width:100,height:90,channels:4,background:{r:12,g:99,b:126,alpha}}}).png().toFile(png);
  await assert.rejects(makeProject(cfg,{...spec,lettering:png}),/transparent/);
}
const args=['--name','Lia','--style','atelier-biss','--geometry-profile','scan-v2','--lettering',file,'--lettering-text','Lia','--varnish','name','--out-dir',path.join(temp,'review')];
for(const extra of [['--brush'],['--number','1'],['--name','Ada']])assert.throws(()=>render.parseArgs(args.concat(extra)));
assert.throws(()=>styles.renderStyle('atelier-biss',{ink:true}),/silhouette/);
const output=await render.run(render.parseArgs(args));
assert.equal(output.entries[0].files.production.length,0);
args[args.length-1]=path.join(temp,'synthetic');
const job=await render.run(render.parseArgs([...args,'--geometry-confirmed']));
const prod=job.entries[0];assert.equal(prod.text.shaping,'single-label-alpha');
assert(prod.text.boundsMm.x>=8.74);
const fileName=prod.files.production.find(f=>f.layer==='varnish')?.png;
assert(fileName);
const mask=await sharp(path.join(args.at(-1),fileName)).ensureAlpha().raw().toBuffer();
let hits=0;
for(let i=0;i<mask.length;i+=4)if(mask[i+3]){assert((i/4)%1512>400,'custom lettering crosses into ring');hits++}
assert(hits>4000,'lettering varnish missing');
console.log('PASS: Catalog inventory, original brush coverage, exact alpha binding, editable handoff and name varnish outside ring.');
}finally{await rm(temp,{recursive:true,force:true})}
