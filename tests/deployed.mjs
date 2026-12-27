import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const url=process.env.GAME_URL||'https://twin-adventure.pages.dev/';
const results=[];
for(const engine of [chromium,webkit]){
 const browser=await engine.launch(process.env.GAME_PROXY?{proxy:{server:process.env.GAME_PROXY}}:{});
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,deviceScaleFactor:2});
  const page=await context.newPage(),errors=[],failed=[];page.setDefaultNavigationTimeout(60000);page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>{const reason=r.failure()?.errorText||'';if(!/abort|cancel|interrupt/i.test(reason))failed.push({url:r.url(),reason});});page.on('dialog',d=>d.accept());
  const response=await page.goto(url+'?debug',{waitUntil:'domcontentloaded',timeout:60000});assert.equal(response.status(),200);
  await page.waitForFunction(()=>!!window.__adventure?.view);await page.evaluate(()=>{window.__adventure.start('twins',2);window.__adventure.close();});
  assert.equal(await page.evaluate(()=>window.__adventure.world.level.layoutVersion),11,'latest authored layout is live');
  assert.ok((await response.text()).includes('20261226-1'),'latest entry module is live');
  assert.equal(await page.evaluate(()=>fetch('secret-levels.js?v=20261226-1').then(r=>r.status)),200,'secret-stage module is shipped with the website');
  assert.equal(await page.evaluate(()=>fetch('assets/story-city-2.5d.png').then(r=>r.status)),200,'new city background is published');
  await page.waitForFunction(()=>document.getElementById('partner-avatar').querySelector('img')?.naturalWidth>0);
  await page.keyboard.down('ArrowRight');await page.waitForTimeout(250);await page.keyboard.up('ArrowRight');
  if(await page.evaluate(()=>window.__adventure.world.players[0].x)<=140){const right=page.locator('[data-control=right]');await right.dispatchEvent('pointerdown',{pointerId:1,pointerType:'touch',isPrimary:true});await page.waitForTimeout(300);await right.dispatchEvent('pointerup',{pointerId:1,pointerType:'touch',isPrimary:true});}
  assert.ok(await page.evaluate(()=>window.__adventure.world.players[0].x)>140);
  await page.keyboard.press('KeyJ');assert.ok(await page.evaluate(()=>window.__adventure.world.shots.length)>0);
  await page.locator('#save').click();await page.evaluate(()=>{if(window.__adventure.world)window.__adventure.world.dirty=false;});await page.goto(`${url}?debug&fresh=${Date.now()}`,{waitUntil:'commit',timeout:60000});await page.waitForFunction(()=>!!window.__adventure,{timeout:60000});await page.locator('[data-mode="twins"]').click();assert.equal(await page.locator('.level-button').count(),30);await page.locator('#continue').click();assert.equal(await page.evaluate(()=>window.__adventure.world.index),2);
  for(const [width,height]of [[390,844],[844,390],[1440,900]]){await page.setViewportSize({width,height});await page.waitForFunction(({width,height})=>window.__adventure.view.width===width&&window.__adventure.view.height===height,{width,height});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);}
  await page.evaluate(()=>{window.__adventure.start('rabbit',2);window.__adventure.close();});await page.keyboard.press('KeyJ');assert.equal(await page.evaluate(()=>window.__adventure.world.players[0].form),'bunny');
  for(const name of ['boy','girl','tubao'])for(const kind of ['rig','run']){const asset=await context.request.get(url+`assets/${name}-${kind}.png`);assert.equal(asset.status(),200);assert.ok((await asset.body()).length>10000);}
  for(const name of ['enemy-bee','enemy-beetle','tex-mossy_rock','tex-wood_planks']){const asset=await context.request.get(url+`assets/${name}.png`);assert.equal(asset.status(),200);assert.ok((await asset.body()).length>1000);}
  for(const name of ['boy-hero-v1','girl-hero-v1','tubao-magic-v4']){const asset=await context.request.get(url+`assets/${name}.png`);assert.equal(asset.status(),200);assert.ok((await asset.body()).length>10000,`${name} art should load`);}
  await page.evaluate(()=>{window.__adventure.start('twins',10);window.__adventure.close();});
  assert.equal(await page.evaluate(()=>window.__adventure.world.level.movers[0].requires.length),2);
  for(const name of ['boy-adventure','girl-adventure','tubao-magical','tubao-bunny','boy-hero','girl-hero']){const asset=await context.request.get(url+`assets/${name}.webp`);assert.equal(asset.status(),200);assert.ok((await asset.body()).length>100000,`${name} motion atlas should load`);}
  await page.evaluate(async()=>{await navigator.serviceWorker.ready;const expected=[...['boy','girl','tubao'].flatMap(n=>['rig','run'].map(k=>new URL(`assets/${n}-${k}.png`,location.href).href)),...['boy-hero-v1','girl-hero-v1','tubao-magic-v4'].map(n=>new URL(`assets/${n}.png`,location.href).href),...['boy-adventure','girl-adventure','tubao-magical','tubao-bunny','boy-hero','girl-hero','boy-wonder','girl-wonder','tubao-wonder','tubao-bunny-wonder','grass-bloom-wonder','chapter-creek-wonder','chapter-forest-1-single','chapter-forest-2-single','chapter-forest-3-single','chapter-forest-4-single','chapter-forest-5-single'].map(n=>new URL(`assets/${n}.webp`,location.href).href),new URL('assets/story-city-2.5d.png',location.href).href,...['forest','creek','workshop','cloud','crystal','sunset','garden','hollow','moon'].map(n=>new URL('assets/chapter-'+n+'.jpg',location.href).href),...['chapter-creek-wonder'].map(n=>new URL(`assets/${n}.webp`,location.href).href)];for(let i=0;i<150;i++){if((await caches.keys()).includes('twin-adventure-v32')&&(await Promise.all(expected.map(u=>caches.match(u)))).every(Boolean))return;await new Promise(r=>setTimeout(r,100));}throw Error('Latest character, chapter, grass and wonder-art cache not ready');});
  assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);console.log(`${engine.name()}: online checks passed`);await context.setOffline(true);await page.goto(url);await page.locator('[data-mode="rabbit"]').click();assert.equal(await page.locator('.level-button').count(),15);
  await page.locator('#map-back').click();await page.locator('[data-mode="story"]').click();await page.locator('[data-story-hero="rabbit"]').click();await page.waitForFunction(()=>document.querySelector('.hero-portrait')?.naturalWidth>0);
  results.push(`${engine.name()}: ${new URL(url).protocol==='https:'?'public HTTPS':'local static package'}, layout 11, latest modules, play, elemental cast, save/reload, both modes, three screen sizes, six high-detail motion atlases, run/rig/enemy/material assets, three story portraits, v32 wonder-art, grass and chapter-scene offline cache and dual-powered lift passed`);
 }finally{await browser.close();}
}
await fs.writeFile(`screenshots/deployed-${process.env.GAME_REPORT||'cloudflare'}-tests.json`,JSON.stringify({date:new Date().toISOString(),url,passed:results.length,results},null,2));console.log(results.join('\n'));
