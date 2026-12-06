#!/usr/bin/env node
// Produce a labelled proof using the actual standalone studio and its bundled catalog.
import {parseArgs} from 'node:util';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {selectLanguage,t,identifyLanguage} from '../web/i18n.js';
import {parseProject,serializeProject} from '../web/render-core.js';
import renderer from './render.cjs';

const usage='node scripts/studio-preview.mjs --project project.json --out proof.png [--lang de|en|fr|sv|es]';
export async function preview({project,out,lang='de'}){
  lang=identifyLanguage(lang);selectLanguage(lang);
  if(!project||!out||!out.toLowerCase().endsWith('.png'))throw Error(usage);
  if((await fs.stat(project)).size>36_500_000)throw Error(t('Die Projektdatei ist zu groß.'));
  const input=serializeProject(parseProject(await fs.readFile(project,'utf8')));
  const destination=renderer.resolveOutputDirectory(path.dirname(path.resolve(out)));
  const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'keytatou-proof-'));
  let browser;
  try{
    try{
      const {chromium}=await import('playwright-core');
      browser=await chromium.launch({channel:'chrome'}).catch(()=>chromium.launch());
    }catch{throw Error(t('Für die automatische Vorschau brauchst du Chrome oder Playwright Chromium sowie playwright-core. Öffne das Projekt alternativ im Studio.'))}
    const file=path.join(tmp,'studio.html');
    execFileSync(process.execPath,[fileURLToPath(new URL('./build_standalone.cjs',import.meta.url)),'--out',file,'--proof']);
    const page=await browser.newPage({offline:true,serviceWorkers:'block'});
    await page.goto(pathToFileURL(file).href);
    const {png,warnings,count}=await page.evaluate(async ({input,lang})=>{
      const {locale:__locale,core:__core}=globalThis.keytatouProof;
      __locale.selectLanguage(lang);
      const config=__core.parseProject(input);
      const proof=await __core.renderPreview(config),title=__locale.t('Entwurf');
      const image=new Image();image.src=proof.placementUrl;await image.decode();
      const canvas=document.createElement('canvas');canvas.width=1120;canvas.height=720;
      const g=canvas.getContext('2d');g.fillStyle='#342837';g.fillRect(0,0,1120,720);
      g.fillStyle='#ffe9d7';g.font='600 22px system-ui';g.fillText('KeyTatou    /    '+title+(proof.labels.length>1?'    /    '+__locale.t('Vorschau 1 von {0}',proof.labels.length):''),80,56);
      g.drawImage(image,80,96,960,510);
      g.font='20px system-ui';
      g.fillText([config.model==='bio'?'Bio':'5C NFC',__locale.t(config.side==='front'?'Vorderseite':'Rückseite'),config.geometryProfile,config.mode.toUpperCase(),'32 × 17 mm'].join('   ·   '),80,660);
      g.textAlign='right';g.fillText(__locale.t('NICHT DRUCKEN'),1040,660);
      return {png:canvas.toDataURL('image/png').split(',')[1],warnings:[...proof.warnings,...proof.requirements],count:proof.labels.length};
    },{input,lang});
    await fs.writeFile(path.join(destination,path.basename(out)),Buffer.from(png,'base64'),{flag:'wx',mode:0o600});
    return {previewIndex:1,count,productionAllowed:false,warnings};
  }finally{try{await browser?.close()}finally{await fs.rm(tmp,{recursive:true,force:true})}}
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{
    const {values}=parseArgs({options:{lang:{type:'string'},project:{type:'string'},out:{type:'string'}}});
    console.log(JSON.stringify(await preview(values),null,2));
  }catch(error){console.error(error.message);process.exitCode=1}
}
