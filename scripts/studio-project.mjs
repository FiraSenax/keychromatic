#!/usr/bin/env node
// Turn a skill brief and optional local PNGs into a portable editable project.
// Brief files contain the JSON settings block at the end of a studio request.
import {parseArgs} from 'node:util';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {expandLabels, normalizeConfig,serializeProject} from '../web/render-core.js';
import styles from './styles.cjs';
import {selectLanguage, currentLanguage, t} from '../web/i18n.js';
import {catalog, handoff, languageOf, msg} from './skill-language.mjs';
import lettering from './lettering.cjs';
import renderer from './render.cjs';

export async function makeProject(input,opts={}) {
  const mode=input.mode||'uv';
  const config=normalizeConfig({geometryProfile:'scan-v2',fontFamily:'brush',styleId:mode==='uv'?'atelier-hibiskus':'druck-flug',
    ...input,lettering:null,artDataUrl:null,geometryConfirmed:false,frontConfirmed:false});
  const style=styles.listStyles().find(s=>s.id===config.styleId);
  if(!style || (mode==='laser'&&!style.ink))throw Error(opts.cliTag?msg(opts.cliTag,'style')+' (--list --mode '+config.mode+')':'Unknown style for this process. See scripts/styles.cjs --list.');
  if(config.mark?.styleId && !styles.listStyles().some(s=>s.id===config.mark.styleId&&s.ink&&s.id!=='druck-pur'))throw Error(t('Der ausgewählte Designstil ist nicht im Katalog.'));
  if(opts.mark){
    if(config.mark)throw Error(t('Ungültige Ebenen- oder Bildangaben.'));
    if(fs.statSync(opts.mark).size>20_000_000)throw Error(t('Bitte ein Bild mit höchstens 20 MB auswählen.'));
    const img=renderer.resolveSharp()(opts.mark,{limitInputPixels:40_000_000});
    if(!['png','jpeg','webp'].includes((await img.metadata()).format))throw Error(t('Das Motiv muss eine PNG-, JPG- oder WebP-Datei sein.'));
    const data=await img.rotate().resize(800,800,{fit:'inside',withoutEnlargement:true}).png().toBuffer();
    config.mark={dataUrl:'data:image/png;base64,'+data.toString('base64')};
  }
  if(opts.art){
    const sharp=renderer.resolveSharp();
    try {
      if(fs.statSync(opts.art).size>20_000_000)throw Error('Artwork exceeds 20 MB.');
      const image=sharp(opts.art,{limitInputPixels:40_000_000});
      const meta=await image.metadata();
      if(!['png','jpeg','webp'].includes(meta.format))throw Error('Use PNG, JPEG or WebP.');
      // Use the same full-panel mapping as CLI --art.
      const png=await image.rotate().resize(1512,803,{fit:'fill'}).png().toBuffer();
      config.artDataUrl='data:image/png;base64,'+png.toString('base64');
    } catch(e) {
      if (!opts.cliTag || e.code) throw e;
      throw Error(t('Als eigenes Bild sind PNG, JPEG oder WebP bis etwa 20 MB zulässig.'));
    }
  }
  if(opts.lettering||opts['lettering-text']){
    const labels=expandLabels(config),text=opts['lettering-text'];
    if(!opts.lettering||!text||labels.length!==1||labels[0].displayText!==text)throw Error(opts.cliTag?t('Der Schriftzug braucht eine einzige, exakt passende Beschriftung.'):'Bind the PNG to exactly one matching --lettering-text.');
    const outline=await lettering.alphaOutline(renderer.resolveSharp(),opts.lettering,text).catch(e=>{
      if(!opts.cliTag||e.code)throw e;
      throw Error(msg(opts.cliTag,'lettering'));
    });
    config.lettering={text,dataUrl:'data:image/png;base64,'+outline.alphaPng};
  }
  return serializeProject(config);
}
const usage='node scripts/studio-project.mjs [--lang de|en|fr|sv|es]\n'+
  '  --list [--mode uv|laser] [--search …]\n'+
  '  --config settings.json --out project.json [--art art.png] [--mark icon.png] [--lettering word.png --lettering-text …]';
export async function main(){
  const strings=['config','out','art','lettering','lettering-text','mark','lang','search','mode'];
  const {values:opts}=parseArgs({options:{...Object.fromEntries(strings.map(k=>[k,{type:'string'}])),list:{type:'boolean'}}});
  let tag=languageOf(opts.lang);
  selectLanguage(tag);
  if(opts.list){
    if(strings.slice(0,6).some(k=>Object.hasOwn(opts,k)))throw Error(msg(tag,'args')+'\n'+usage);
    const result=catalog(tag,opts.mode,opts.search);
    console.log(JSON.stringify(result,null,2));
    return;
  }
  if(!opts.config||!opts.out||opts.mode!==undefined||opts.search!==undefined)throw Error(msg(tag,'args')+'\n'+usage);
  if(fs.statSync(opts.config).size>100000)throw Error(msg(tag,'config'));
  let input;
  const raw=fs.readFileSync(opts.config,'utf8');
  try { input=JSON.parse(raw); } catch { throw Error(msg(tag,'config')); }
  if(!input||typeof input!=='object'||Array.isArray(input))throw Error(msg(tag,'config'));
  tag=languageOf(opts.lang ?? input.replyLanguage);
  selectLanguage(tag);
  if(!Object.hasOwn(input,'names')&&!Object.hasOwn(input,'name'))throw Error(msg(tag,'config'));
  const project=await makeProject(input,{...opts,cliTag:tag});
  let outside;
  try{ outside=renderer.resolveOutputDirectory(path.dirname(path.resolve(opts.out))); }
  catch{ throw Error(msg(tag,'path')); }
  fs.writeFileSync(path.join(outside,path.basename(opts.out)),project,{flag:'wx',mode:0o600});
  console.log(handoff(tag,JSON.parse(project).config));
}
if(process.argv[1]&&fs.existsSync(process.argv[1])&&fileURLToPath(import.meta.url)===fs.realpathSync(process.argv[1]))main().catch(e=>{
  const tag=currentLanguage();
  console.error(['ENOENT','EEXIST'].includes(e.code)?msg(tag,e.code):
    ['EACCES','EPERM'].includes(e.code)?msg(tag,'path'):
    e.code?.startsWith('ERR_PARSE_ARGS')?usage:e.message);
  process.exitCode=1;
});
