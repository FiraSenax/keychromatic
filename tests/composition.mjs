import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pairedStyleId,identity,frame,bounds,touchesMask,cutPaths,stickerSvg} from '../web/composition.js';
import {normalizeConfig,serializeProject,parseProject,profileFor} from '../web/render-core.js';
import {makeBrief} from '../web/app.js';
import {makeProject} from '../scripts/studio-project.mjs';

const styles=JSON.parse(fs.readFileSync(new URL('../web/catalog.json',import.meta.url))).styles;
assert.equal(styles.filter(s=>s.emblem).length,43);
for(const {id} of styles){
  const laser=styles.find(s=>s.id===pairedStyleId(id,'laser'));
  assert(laser?.laserBody,id);
  const uv=styles.find(s=>s.id===pairedStyleId(laser.id,'uv'));
  assert.equal(pairedStyleId(uv.id,'laser'),laser.id);
}
assert.equal(pairedStyleId('atelier-chrom','laser'),'druck-schadel');
assert.equal(pairedStyleId('atelier-hibiskus','laser'),'druck-hibiskus');
const cfg={name:'Åsa',placement:{text:{rotation:36,x:-1.5},mark:{scale:1.18}},mark:{styleId:'druck-fang'},geometryConfirmed:true};
const parsed=parseProject(serializeProject(cfg));
assert.deepEqual(parsed.placement.text,{x:-1.5,y:0,rotation:36,scale:1});
assert.deepEqual(parsed.placement.art,identity());
assert.deepEqual(parsed.mark,cfg.mark);
assert.equal(parsed.geometryConfirmed,false);
assert.deepEqual(parseProject(await makeProject(cfg)).placement,parsed.placement);
for(const patch of [{scale:Infinity},{x:-33},{rotation:'180'},{scale:0},{y:18},false,[]])assert.throws(()=>normalizeConfig({placement:{text:patch}}));
for(const mark of [{dataUrl:'https://example.org/a.png'},[],{styleId:'noir-signature'},{styleId:'druck-rabe',dataUrl:''}])assert.throws(()=>normalizeConfig({mark}));
const privateURL='data:image/png;base64,iVBORw0KGgoAAAAPrivate';
const prompt=makeBrief(normalizeConfig({...cfg,mark:{dataUrl:privateURL}}),styles[0],'','codex');
assert(!prompt.includes(privateURL));
assert(!serializeProject({...cfg,photo:privateURL}).includes(privateURL));
assert(makeBrief(parsed,styles[0],'','codex').includes('druck-fang'));
for(const model of ['standard','bio'])for(const geometryProfile of model==='standard'?['original-v1','scan-v2']:['scan-v2']){
  const p=profileFor({model,geometryProfile});
  for(const front of [true,false]){
    const paths=cutPaths(p,front);
    assert.equal(paths.length,front?(model==='bio'?4:3):2);
    assert(paths.every(([,d])=>/^M.*Z$/.test(d)));
    assert.equal(paths[0][1],(geometryProfile==='scan-v2'?'M1':'M1.6')+' 8.5a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z');
    assert.equal(paths.at(-1)[0],'outer');
    assert(!stickerSvg(p,front).includes('<image'));
    assert.throws(()=>stickerSvg(p,front,'invalid'));
    assert(touchesMask(frame(4.3,8.5,1,1,50,identity()),p,front));
    assert(!touchesMask(frame(4.45,14.05,8,4.8,0,identity()),p,front));
    assert(touchesMask(frame(4.45,14.05,8,4.8,85,identity()),p,front));
    assert.equal(touchesMask(frame(17.8,8.5,.5,.5,30,identity()),p,front),front);
    assert.equal(touchesMask(frame(29,8.5,1,1,30,identity()),p,front),front&&model==='bio');
  }
}
const b=bounds(frame(10,10,8,3,90,identity()));
assert(Math.abs(b.width-3)<1e-10&&Math.abs(b.height-8)<1e-10);
console.log('PASS: paired catalog, project compatibility, placement validation, brief privacy, rotated clearances and closed cut geometry.');
