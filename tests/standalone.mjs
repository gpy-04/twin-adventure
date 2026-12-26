import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import path from 'node:path';

const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(`${m.text()} ${m.location().url}`);});
 page.on('requestfailed',r=>errors.push(`${r.failure()?.errorText||'request failed'} ${r.url()}`));
 const file=pathToFileURL(path.resolve('dist/双子奇遇.html')).href+'?debug';
 await page.goto(file);await page.waitForFunction(()=>!!window.__storyMode);
 await page.locator('[data-mode="story"]').click();
 await page.waitForFunction(()=>[...document.querySelectorAll('.hero-portrait')].length===3&&[...document.querySelectorAll('.hero-portrait')].every(i=>i.complete&&i.naturalWidth>0));
 const portrait=await page.locator('[data-story-hero="rabbit"] .hero-portrait').getAttribute('src');
 assert.match(portrait,/^data:image\/png;base64,/,'standalone build should embed the Tubao art');
 await page.locator('[data-story-hero="rabbit"]').click();
 assert.equal(await page.evaluate(()=>window.__storyMode.phase),'transform');
 await page.locator('#story-skip').click();
 await page.waitForFunction(()=>window.__storyMode.phase==='play');
 await page.keyboard.press('KeyE');
 assert.equal(await page.evaluate(()=>window.__storyMode.world.form),'bunny');
 await page.evaluate(()=>window.__adventure.start('twins',30));
 assert.equal(await page.evaluate(()=>window.__adventure.world.level.hiddenId),'twins-secret-1');
 await page.evaluate(()=>window.__adventure.start('rabbit',15));
 assert.equal(await page.evaluate(()=>window.__adventure.world.level.hiddenId),'rabbit-secret-1');
 assert.deepEqual(errors,[]);
 console.log('standalone file checks passed: no network required, three embedded portraits load, Tubao transformation, bunny form and both secret routes work');
}finally{await browser.close();}
