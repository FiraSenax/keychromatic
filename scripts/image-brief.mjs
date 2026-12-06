// Produce a local, artwork-only prompt from Studio settings.
import fs from 'node:fs';
import {parseArgs} from 'node:util';
import {normalizeConfig} from '../web/render-core.js';
import {makeImageBrief} from '../web/app.js';
import {selectLanguage} from '../web/i18n.js';
import {languageOf} from './skill-language.mjs';
import styles from './styles.cjs';

function read(file, limit) {
  const s = fs.statSync(file);
  if (!s.isFile() || s.size > limit) throw new Error();
  return fs.readFileSync(file, 'utf8');
}
try {
  const {values} = parseArgs({options:{config:{type:'string'},'idea-file':{type:'string'},lang:{type:'string'}}});
  const input = JSON.parse(read(values.config,100000));
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error();
  selectLanguage(languageOf(values.lang ?? input.replyLanguage));
  const {model,side,geometryProfile='scan-v2',mode,styleId=mode==='laser'?'druck-fang':'atelier-biss'}=input;
  const cfg=normalizeConfig({model,side,geometryProfile,mode,styleId});
  const style=styles.listStyles().find(s=>s.id===styleId);
  if(!style || (cfg.mode==='laser' && !style.ink)) throw new Error();
  const idea=values['idea-file'] ? read(values['idea-file'],6400) : '';
  if(idea.length>1600) throw new Error();
  console.log(makeImageBrief(cfg,style,idea));
} catch {
  console.error('Usage: node scripts/image-brief.mjs --config settings.json [--lang de|en|fr|sv|es] [--idea-file idea.txt]');
  process.exitCode=1;
}
