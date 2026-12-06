import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const url=process.env.GAME_URL||'https://gpy-04.github.io/twin-adventure/';
const results=[];
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,deviceScaleFactor:2});
  const page=await context.newPage(),errors=[],failed=[];page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>{const reason=r.failure()?.errorText||'';if(!/abort|cancel|interrupt/i.test(reason))failed.push({url:r.url(),reason});});page.on('dialog',d=>d.accept());
  const response=await page.goto(url+'?debug');assert.equal(response.status(),200);
  await page.waitForFunction(()=>!!window.__adventure?.view);await page.evaluate(()=>{window.__adventure.start('twins',2);window.__adventure.close();});
  await page.waitForFunction(()=>document.getElementById('partner-avatar').querySelector('img')?.naturalWidth>0);
  await page.keyboard.down('ArrowRight');await page.waitForTimeout(250);await page.keyboard.up('ArrowRight');
  assert.ok(await page.evaluate(()=>window.__adventure.world.players[0].x)>140);
  await page.keyboard.press('KeyJ');assert.ok(await page.evaluate(()=>window.__adventure.world.shots.length)>0);
  await page.locator('#save').click();await page.reload();await page.waitForFunction(()=>!!window.__adventure);await page.locator('[data-mode="twins"]').click();assert.equal(await page.locator('.level-button').count(),30);await page.locator('#continue').click();assert.equal(await page.evaluate(()=>window.__adventure.world.index),2);
  for(const [width,height]of [[390,844],[844,390],[1440,900]]){await page.setViewportSize({width,height});await page.waitForFunction(({width,height})=>window.__adventure.view.width===width&&window.__adventure.view.height===height,{width,height});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);}
  await page.evaluate(()=>{window.__adventure.start('rabbit',2);window.__adventure.close();});await page.keyboard.press('KeyJ');assert.equal(await page.evaluate(()=>window.__adventure.world.players[0].form),'bunny');
  for(const name of ['boy','girl','tubao']){const asset=await context.request.get(url+`assets/${name}-rig.png`);assert.equal(asset.status(),200);assert.ok((await asset.body()).length>200000);}
  await page.evaluate(async()=>{await navigator.serviceWorker.ready;const expected=['boy','girl','tubao'].map(n=>new URL(`assets/${n}-rig.png`,location.href).href);for(let i=0;i<80;i++){if((await Promise.all(expected.map(u=>caches.match(u)))).every(Boolean))return;await new Promise(r=>setTimeout(r,100));}throw Error('Animation cache not ready');});
  assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);console.log(`${engine.name()}: online checks passed`);await context.setOffline(true);await page.goto(url);await page.locator('[data-mode="rabbit"]').click();assert.equal(await page.locator('.level-button').count(),15);
  results.push(`${engine.name()}: public HTTPS, play, elemental cast, save/reload, both modes, three screen sizes, rig assets and offline reload passed`);
 }finally{await browser.close();}
}
await fs.writeFile('screenshots/deployed-tests.json',JSON.stringify({date:'2026-12-06',url,passed:results.length,results},null,2));console.log(results.join('\n'));
