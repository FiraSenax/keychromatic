import assert from 'node:assert/strict';
export async function checkLanguages(page,url){
  const at=id=>page.locator('#'+id);
  const choose=async lang=>at('language-select').selectOption(lang);
  const ready=()=>page.locator('#key-preview:not(.updating)').waitFor();
  const image=()=>at('key-preview').getAttribute('src');
  await page.evaluate(()=>{
    localStorage.setItem('keychromatic-studio-language','fr');
    localStorage.setItem('keychromatic-local-endpoint','http://127.0.0.1:4055');
  });
  await page.reload();await ready();
  assert.equal(await at('language-select').inputValue(),'fr');
  assert.equal(await at('ai-endpoint').inputValue(),'http://127.0.0.1:4055');
  await page.evaluate(()=>{
    localStorage.removeItem('keychromatic-local-endpoint');
  });
  assert(await page.locator('.brand-mark img').evaluate(async image=>{await image.decode();return image.naturalWidth>0;}));
  const config=[
    ['en','Hibiscus Night','in English','bat','After the Bite'],
    ['fr','Nuit d’hibiscus','en français','chauve-souris','Après la morsure'],
    ['sv','Hibiskusnatt','på svenska','fladdermus','Efter bettet'],
    ['es','Noche de hibiscos','en español','murcielago','Tras el mordisco'],
    ['de','Hibiskusnacht','auf Deutsch','Fledermaus','Nach dem Biss']
  ];
  await at('name-input').fill('Åsa');
  await at('fit-confirmed').check();await ready();
  const baseline=await image();
  for(const [lang,title,request,bat,bite] of config){
    await choose(lang);await ready();
    assert.equal(await page.locator('html').getAttribute('lang'),lang);
    assert.equal(await page.title(),'KeyTatou Studio · '+(await page.locator('.brand small').textContent()));
    assert.equal(await at('artwork-title').innerText(),title);
    assert.equal(await at('name-input').inputValue(),'Åsa');
    assert(await at('fit-confirmed').isChecked());assert(await at('export-zip').isEnabled());
    assert((await image())===baseline,'Language altered image pixels.');
    await at('style-search').fill(bat);assert.equal(await page.locator('[data-style="atelier-fledermaus"]').count(),1);
    await at('style-search').fill(bite);assert.equal(await page.locator('[data-style="atelier-biss"]').count(),1);
    await at('style-search').fill('');
    await at('open-codex').click();
    const text=await at('brief-text').inputValue();
    assert(text.split('\n')[0].includes('$keytatou.'));
    assert.equal(JSON.parse(text.split('\n').at(-1)).replyLanguage,lang);
    assert(text.includes(request));assert(text.includes('Åsa'));assert(text.includes(title));
    for(const target of ['claude','claude-code']){
      await at('brief-target').selectOption(target);
      const brief=await at('brief-text').inputValue();
      assert(brief.includes(request) && !brief.includes('$keytatou'));
      if(target==='claude-code')assert(brief.startsWith('/keytatou '));
      assert.equal(brief.split('\n').at(-1),text.split('\n').at(-1));
    }
    await at('brief-target').selectOption('image');
    assert(await at('brief-layer').isVisible());
    assert(await at('skill-handoff').isHidden());
    const background=await at('brief-text').inputValue();
    assert(background.includes('32∶17') && !background.includes('Åsa'));
    await at('brief-layer').selectOption('word');
    assert((await at('brief-text').inputValue()).includes('Åsa'));
    await at('close-codex').click();
    await at('open-codex').click();
    assert.equal(await at('brief-layer').inputValue(),'art');
    assert.equal(await at('brief-text').inputValue(),background);
    await at('brief-target').selectOption('codex');
    await at('close-codex').click();
    // Inspect DOM text and accessible labels on the visible and hidden controls.
    const untranslated=await page.evaluate(async()=>{
      const {t}=await import('./web/i18n.js');
      const texts=[];
      const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
      while(walk.nextNode()){
        const p=walk.currentNode.parentElement;
        if(!p.closest('.style-card,.related-card,script,textarea,noscript,svg,#language-select,#category-more'))texts.push(walk.currentNode.nodeValue.trim());
      }
      for(const n of document.querySelectorAll('body [aria-label],body [title],body [placeholder]'))
        for(const a of ['aria-label','title','placeholder'])if(n.hasAttribute(a))texts.push(n.getAttribute(a));
      // A word can legitimately be a translation of a different source key.
      const {messages,LANGUAGES,currentLanguage}=await import('./web/i18n.js');
      const col=Object.keys(LANGUAGES).indexOf(currentLanguage());
      const native=new Set(Object.values(messages).map(x=>x[col]));
      return texts.filter(v=>t(v)!==v&&!native.has(v));
    });
    assert.deepEqual(untranslated,[],lang);
    await page.locator('[data-mode=laser]').click();await ready();
    assert.equal(await page.locator('.style-card').count(),28);
    assert(await at('uv-controls').isHidden());
    const laserTitle=await page.evaluate(async()=>(await import('./web/i18n.js')).t('Laserpaket laden'));
    assert.equal((await at('export-zip').innerText()).trim(),laserTitle);
    await page.setViewportSize({width:360,height:780});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),lang);
    await page.setViewportSize({width:1440,height:960});await page.locator('[data-mode=uv]').click();
  }
  await choose('sv');await page.reload();await ready();
  assert.equal(await at('language-select').inputValue(),'sv');
  await page.goto(url+'?lang=es-MX');await ready();
  assert.equal(await at('language-select').inputValue(),'es');
  await choose('fr');assert.equal(new URL(page.url()).searchParams.get('lang'),'fr');
  // Reopening a project never changes the UI language. Never translate a user
  // label even if it is also a valid catalog title.
  await at('name-input').fill('Hibiskusnacht');await choose('sv');await ready();
  assert.equal(await at('preview-title').textContent(),'Hibiskusnacht');
  for(const [lang] of config)for(const doc of ['guide','local-ai']){
    await page.goto(url+'docs/'+doc+'.html?lang='+lang);
    assert.equal(await page.locator('html').getAttribute('lang'),lang);
    assert(await page.locator('h1').innerText());
    assert((await page.locator('.guide-back').getAttribute('href')).endsWith('lang='+lang));
    if(lang!=='de')assert(!/Dein Key|Einrichtung|Zurück zum/.test(await page.locator('body').innerText()));
  }
  await page.goto(url);await ready();
  await choose('de');await page.goto(url);await ready();
  console.log('PASS: Five studio languages, localized mask guidance and briefs, multilingual search, unchanged artwork and language links.');
}
