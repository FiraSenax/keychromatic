#!/usr/bin/env node
'use strict';

// Every advertised recipe must produce deterministic, distinct, self-contained art.
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const {renderStyle,listStyles,gallerySvg}=require('./styles.cjs');
const {resolveSharp}=require('./render.cjs');

async function main(){
 const catalog=listStyles(),ids=catalog.map(s=>s.id),sharp=resolveSharp();
 assert.equal(catalog.length,122,'Public catalog promises exactly 122 styles.');
 assert.equal(new Set(ids).size,catalog.length,'Style ids must be unique.');
 const structures=new Map(),rasters=new Set();
 for(const style of catalog){
  assert.match(style.id,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  for(const field of ['label','category','mood','typography','motifRule','imagegenPrompt'])assert.ok(style[field]?.length,`${style.id}: ${field}`);
  assert.ok(Array.isArray(style.tags)&&style.tags.length>=3,`${style.id}: searchable tags`);
  assert.ok(style.palette.length>=3);
  const art=renderStyle(style.id,{seed:1});
  assert.deepEqual(renderStyle(style.id,{seed:1}),art,`${style.id}: nondeterministic recipe`);
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="340" viewBox="0 0 32 17"><defs>${art.defs}</defs>${art.body}</svg>`;
  const checked=style.plate?svg.replace('<image width="32" height="17" preserveAspectRatio="none" href="'+require('./atelier.cjs').plateData(style.plate)+'"/>',''):svg;
  assert.doesNotMatch(checked,/<(?:script|foreignObject|image|text)\b|(?:href|src)\s*=|\b(?:NaN|Infinity)\b/i,`${style.id}: unsupported or external content`);
  // Ignore fills, strokes and gradient IDs: a palette swap alone is not a new composition.
  const structure=art.body.replace(/\s(?:fill|stroke|stop-color)="[^"]*"/g,'').replace(/yb-[a-z0-9-]+/g,'gradient');
  const fingerprint=crypto.createHash('sha256').update(structure).digest('hex');
  assert.ok(!structures.has(fingerprint),`${style.id} duplicates ${structures.get(fingerprint)} composition`);
  structures.set(fingerprint,style.id);
  const {data,info}=await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  assert.equal(info.width,640);assert.equal(info.height,340);assert.equal(info.channels,4);
  let visiblePixels=0,differentPixels=0;
  for(let i=0;i<data.length;i+=4){if(data[i+3])visiblePixels++;if(data[i]!==data[0]||data[i+1]!==data[1]||data[i+2]!==data[2])differentPixels++;}
  assert.equal(visiblePixels,640*340,`${style.id}: background must cover its artwork canvas`);
  assert.ok((style.id==='druck-pur' ? differentPixels===0 : differentPixels>640*340*(style.ink || style.id==='gothic-night' ? .006 : .05)),`${style.id}: recipe appears blank`);
  const digest=crypto.createHash('sha256').update(data).digest('hex');
  assert.ok(!rasters.has(digest),`${style.id}: visually identical raster`);rasters.add(digest);
 }
 assert.throws(()=>renderStyle('missing-style'),/Unknown style/);
 assert.throws(()=>renderStyle(ids[0],{width:0}),/Artwork width\/height/);
 assert.throws(()=>renderStyle(ids[0],{seed:-1}),/Artwork seed/);
 const copy=listStyles();copy[0].palette[0]='#000000';assert.notEqual(listStyles()[0].palette[0],'#000000');
 const gallery=gallerySvg();
 for(const id of ids)assert.ok(gallery.includes(`>${id}</text>`),`${id}: missing gallery card`);
 const galleryMeta=await sharp(Buffer.from(gallery)).metadata();
 assert.equal(galleryMeta.width,1440);assert.ok(galleryMeta.height>3000,'All 122 cards must fit on the gallery.');
 console.log(`PASS: ${catalog.length} distinct original recipes; deterministic SVG, valid opaque rasters, complete gallery.`);
}
main().catch(error=>{console.error(error);process.exitCode=1;});
