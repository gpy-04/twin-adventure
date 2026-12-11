import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import path from 'node:path';

const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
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
 assert.deepEqual(errors,[]);
 console.log('standalone file checks passed: no network required, three embedded portraits load, Tubao transformation and bunny form work');
}finally{await browser.close();}
