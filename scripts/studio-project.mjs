#!/usr/bin/env node
// Turn a skill brief and optional local PNGs into a portable editable project.
// Brief files contain the JSON settings block at the end of a studio request.
import {parseArgs} from 'node:util';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {expandLabels, normalizeConfig,serializeProject} from '../web/render-core.js';
import styles from './styles.cjs';
import lettering from './lettering.cjs';
import renderer from './render.cjs';

export async function makeProject(input,opts={}) {
  const mode=input.mode||'uv';
  const config=normalizeConfig({geometryProfile:'scan-v2',fontFamily:'brush',styleId:mode==='uv'?'atelier-hibiskus':'druck-flug',
    ...input,lettering:null,artDataUrl:null,geometryConfirmed:false,frontConfirmed:false});
  const style=styles.listStyles().find(s=>s.id===config.styleId);
  if(!style || (mode==='laser'&&!style.ink))throw Error('Unknown style for this process. See scripts/styles.cjs --list.');
  if(opts.art){
    if(fs.statSync(opts.art).size>20_000_000)throw Error('Artwork exceeds 20 MB.');
    const sharp=renderer.resolveSharp(),image=sharp(opts.art,{limitInputPixels:40_000_000});
    const meta=await image.metadata();
    if(!['png','jpeg','webp'].includes(meta.format))throw Error('Use PNG, JPEG or WebP.');
    // Use the same full-panel mapping as CLI --art.
    const png=await image.rotate().resize(1512,803,{fit:'fill'}).png().toBuffer();
    config.artDataUrl='data:image/png;base64,'+png.toString('base64');
  }
  if(opts.lettering||opts['lettering-text']){
    const labels=expandLabels(config),text=opts['lettering-text'];
    if(!opts.lettering||!text||labels.length!==1||labels[0].displayText!==text)throw Error('Bind the PNG to exactly one matching --lettering-text.');
    const outline=await lettering.alphaOutline(renderer.resolveSharp(),opts.lettering,text);
    config.lettering={text,dataUrl:'data:image/png;base64,'+outline.alphaPng};
  }
  return serializeProject(config);
}
export async function main(){
  const {values:opts}=parseArgs({options:Object.fromEntries(['config','out','art','lettering','lettering-text'].map(k=>[k,{type:'string'}]))});
  if(!opts.config || !opts.out)throw Error('Usage: node scripts/studio-project.mjs --config settings.json --out project.json [--art picture.png] [--lettering word.png --lettering-text exact-label]');
  if(fs.statSync(opts.config).size>100000)throw Error('Expected a small settings file.');
  const input=JSON.parse(fs.readFileSync(opts.config,'utf8'));
  if(!input||typeof input!=='object'||Array.isArray(input)||(!Object.hasOwn(input,'names')&&!Object.hasOwn(input,'name')))throw Error('Supply the settings block with names.');
  const project=await makeProject(input,opts);
  const outside=renderer.resolveOutputDirectory(path.dirname(path.resolve(opts.out)));
  fs.writeFileSync(path.join(outside,path.basename(opts.out)),project,{flag:'wx',mode:0o600});
  console.log('Editable draft saved with physical confirmations cleared.');
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===path.resolve(process.argv[1]))main().catch(e=>{console.error(e.message);process.exitCode=1});
