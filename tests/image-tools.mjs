// Exercise the brief as copied by a user and the handoff as run by the skill.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {t,selectLanguage,LANGUAGES,localNumber} from '../web/i18n.js';
import {makeBrief,makeImageBrief,makeWordmarkBrief} from '../web/app.js';
import {normalizeConfig} from '../web/render-core.js';
import styles from '../scripts/styles.cjs';
const root=fileURLToPath(new URL('..',import.meta.url));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'image-tools-'));
const name='Zoë & Åsa #2';
const idea='Samt / Velvet';
const modes=['uv','laser'];
const settings=brief=>JSON.parse(brief.split('\n').at(-1));
try {
  fs.writeFileSync(path.join(tmp,'idea.txt'),idea);
  for (const lang of Object.keys(LANGUAGES)){
    selectLanguage(lang);
    const guide=fs.readFileSync(path.join(root,'references','skill-'+lang+'.md'),'utf8');
    assert(guide.includes('/keytatou'));
    assert(guide.includes(t('Mit KI gestalten')+' → '+t('Bildmodell')));
    for (const mode of modes) {
      const style=styles.listStyles().find(s=>s.id===(mode==='uv'?'atelier-biss':'druck-fang'));
      const cfg={...normalizeConfig({names:[name],model:'bio',side:'front',geometryProfile:'scan-v2',styleId:style.id,mode}),
        artDataUrl:'private-art',lettering:{text:name,dataUrl:'private-word'},endpoint:'private-config',
        geometryConfirmed:true,frontConfirmed:true};
      const codex=makeBrief(cfg,style,idea);
      for (const dest of ['claude','claude-code']){
        const prompt=makeBrief(cfg,style,idea,dest);
        assert(prompt.startsWith(dest==='claude-code'?'/keytatou ':t('Nutze den Skill KeyTatou.')));
        assert(!prompt.includes('$keytatou'));
        assert(prompt.includes(idea));
        assert(!/private-|Confirmed/.test(prompt));
        assert.deepEqual(settings(prompt),settings(codex));
      }
      const bg=makeBrief(cfg,style,idea,'image');
      assert(bg.includes('32∶17') && bg.includes(idea) );
      assert(bg.includes(localNumber(8.4)) && bg.includes(localNumber(1.9)) && bg.includes('7–10'));
      for (const data of [name,style.id,'keytatou','private-','replyLanguage','Confirmed','{','names','data:image','layers'])assert(!bg.includes(data),data);
      const back={...cfg,side:'back',geometryProfile:'scan-v2'};
      const rear=makeImageBrief(back,style);
      assert(rear.includes('27–96') && !rear.includes('7–10') && !rear.includes(localNumber(4.6)));
      assert(makeImageBrief({...cfg,model:'standard',geometryProfile:'original-v1'},style).includes(localNumber(4.6)));
      assert(makeImageBrief({...cfg,model:'standard'},style).includes(localNumber(28.1)));
      if(mode==='uv'){
        const word=makeWordmarkBrief(cfg,'Pinsel');
        assert(word.includes(name)&&word.includes('PNG')&&word.includes('Pinsel'));
        assert(!word.includes('private-')&&!word.includes('LED'));
        for (const names of [[''],['Åsa','Zoë']])assert.throws(()=>makeWordmarkBrief({...cfg,names}));
        assert.throws(()=>makeWordmarkBrief({...cfg,names:['Åsa'],numbering:{enabled:true,count:2,start:1}}));
      }else{
        assert.throws(()=>makeWordmarkBrief(cfg));
        assert(bg.includes(t('Zeichne eine schwarze Silhouette auf Weiß. Nutze kräftige Formen und halte die Schriftzone frei.')));
      }
      fs.writeFileSync(path.join(tmp,'settings.json'),JSON.stringify(settings(codex)));
      const cli=execFileSync(process.execPath,[path.join(root,'scripts/image-brief.mjs'),'--config','settings.json','--idea-file','idea.txt'],{cwd:tmp,encoding:'utf8'});
      assert.equal(cli.trimEnd(),bg);
    }
  }
} finally { fs.rmSync(tmp,{recursive:true,force:true}); }
console.log('PASS: Equivalent projects across chat hosts, separate image prompts in five languages, explicit single-label wordmarks, geometry and laser isolation.');
