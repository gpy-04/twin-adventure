import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const results=[],browsers=[];
async function launch(type){const browser=await type.launch();browsers.push(browser);return browser;}
const pass=name=>{results.push(name);console.log('PASS',name);};
const jsonFile=value=>({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(value))});
const enter=async(page,mode,index)=>{
 await page.evaluate(({mode,index})=>{window.__adventure.start(mode,index);window.__adventure.close();},{mode,index});
 await page.waitForTimeout(80);
};
async function backup(page){
 const downloaded=page.waitForEvent('download');await page.locator('#backup').click();
 return JSON.parse(await fs.readFile(await (await downloaded).path(),'utf8'));
}
async function imports(browserType,name){
 const browser=await launch(browserType),context=await browser.newContext(),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 await page.goto('http://localhost:5180/?debug');await page.waitForFunction(()=>!!window.__adventure);
 await enter(page,'twins',2);await page.keyboard.down('KeyD');await page.waitForTimeout(300);await page.keyboard.up('KeyD');await page.keyboard.press('KeyE');await page.locator('#save').click();
 await enter(page,'rabbit',2);await page.keyboard.press('KeyJ');await page.waitForTimeout(50);await page.locator('#save').click();
 await page.locator('#brand').click();await page.getByRole('button',{name:'保存后退出',exact:true}).click();await page.locator('[data-mode="twins"]').click();const original=await backup(page);
 await page.evaluate(()=>localStorage.clear());await page.reload();await page.waitForFunction(()=>!!window.__adventure);await page.locator('[data-mode="twins"]').click();
 await page.locator('#save-file').setInputFiles(jsonFile(original));await page.getByRole('heading',{name:'导入这份存档？',exact:true}).waitFor();await page.getByRole('button',{name:'确认导入',exact:true}).click();await page.locator('#continue').click();
 assert.equal(await page.evaluate(()=>window.__adventure.world.index),2);assert.equal(await page.evaluate(()=>window.__adventure.world.active),1);assert.ok(await page.evaluate(()=>window.__adventure.world.players[0].x)>150);
 await enter(page,'rabbit',0);await page.locator('#brand').click();await page.getByRole('button',{name:'不手动保存，直接退出',exact:true}).click();await page.locator('[data-mode="rabbit"]').click();await page.locator('#continue').click();
 assert.equal(await page.evaluate(()=>window.__adventure.world.index),2);assert.equal(await page.evaluate(()=>window.__adventure.world.players[0].form),'bunny');pass(`${name}: exported backup imports and restores both modes`);
 await page.locator('#brand').click();await page.getByRole('button',{name:'保存后退出',exact:true}).click();await page.locator('[data-mode="twins"]').click();
 const before=await page.evaluate(()=>JSON.stringify(window.__adventure.save));
 const malformed=[{version:99},structuredClone(original),structuredClone(original),structuredClone(original)];
 malformed[1].modes.twins.snapshot=original.modes.rabbit.snapshot;
 malformed[2].modes.rabbit.completed=[];
 malformed[3].modes.twins.snapshot.players[0].type=2;
 for(const value of malformed){await page.locator('#save-file').setInputFiles(jsonFile(value));await page.getByText('这份存档无法读取，请选择双子奇遇的存档备份。',{exact:true}).waitFor();assert.equal(await page.locator('#modal').isHidden(),true);assert.equal(await page.evaluate(()=>JSON.stringify(window.__adventure.save)),before);}
 pass(`${name}: invalid backups rejected without changing progress`);
 await page.locator('#save-file').setInputFiles(jsonFile(original));await page.getByRole('button',{name:'保留当前存档',exact:true}).click();assert.equal(await page.evaluate(()=>JSON.stringify(window.__adventure.save)),before);pass(`${name}: cancelling import preserves the existing save`);
 for(const [mode,index,heading]of [['twins',0,'两个人，一起做到了！'],['twins',29,'一起回家的约定，完成！'],['rabbit',14,'野餐，终于开始啦！']]){
  await enter(page,mode,index);
  // Target the completion UI; actual physical routes are independently tested for all 45 levels.
  await page.evaluate(()=>{const g=window.__adventure.world;g.lit=g.level.targets.map(t=>t.id);g.latched=[...g.level.levers,...g.level.circuits].map(t=>t.id);g.collected=g.level.items.map(t=>t.id);g.players.forEach((p,i)=>{Object.assign(p,{x:g.level.doors[i].x,y:g.level.doors[i].y,vy:0,ground:true});});});
  await page.getByRole('heading',{name:heading,exact:true}).waitFor();const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('twin-adventure-save-v2')));assert.ok(saved.modes[mode].completed[index]);
  if(index===0){await page.getByRole('button',{name:'下一关',exact:true}).click();assert.equal(await page.evaluate(()=>window.__adventure.world.index),1);}else{assert.equal(await page.locator('.ending-people img').count(),3);await page.waitForFunction(()=>[...document.querySelectorAll('.ending-people img')].every(im=>im.complete&&im.naturalWidth>0));await page.getByRole('button',{name:'回到选关',exact:true}).click();}
 }
 pass(`${name}: completion, next level, both endings and completion saves`);
 assert.deepEqual(errors,[]);await browser.close();
}
async function unavailable(){
 const browser=await launch(chromium),context=await browser.newContext();
 await context.addInitScript(()=>{Storage.prototype.setItem=function(){throw new DOMException('disabled','QuotaExceededError');};});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://localhost:5180/?debug');await page.waitForFunction(()=>!!window.__adventure);
 await enter(page,'twins',2);await page.keyboard.down('KeyD');await page.waitForTimeout(350);await page.keyboard.up('KeyD');await page.waitForTimeout(80);await page.locator('#save').click();await page.getByText('没有保存成功：浏览器存储不可用，请先备份存档。',{exact:true}).waitFor();assert.equal(await page.locator('#save-status').textContent(),'未能保存');
 await page.locator('#brand').click();await page.getByRole('button',{name:'保存后退出',exact:true}).click();assert.equal(await page.locator('#modal').isVisible(),true);await page.getByRole('button',{name:'不手动保存，直接退出',exact:true}).click();await page.locator('[data-mode="twins"]').click();const save=await backup(page);assert.ok(save.modes.twins.snapshot.players[0].x>150);assert.equal(save.modes.twins.lastLevel,2);pass('Storage unavailable: honest failure notice, failed exit stays open, in-memory backup retains progress');assert.deepEqual(errors,[]);await browser.close();
}
async function standalone(){
 for(const [browserType,name]of [[chromium,'Chromium'],[webkit,'WebKit']]){
  const browser=await launch(browserType),page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[],failed=[],requests=[];page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>failed.push(r.url()));page.on('request',r=>requests.push(r.url()));page.on('dialog',d=>d.accept());
  await page.addInitScript(()=>{window.__rigDraws=0;const draw=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(image?.naturalWidth===3520)window.__rigDraws++;return draw.call(this,image,...args);};});
  await page.goto(pathToFileURL(path.resolve('dist/双子奇遇.html')).href+'?debug');await page.waitForFunction(()=>!!window.__adventure);await page.locator('[data-mode="twins"]').click();assert.equal(await page.locator('.level-button').count(),30);assert.ok(await page.locator('#map-art').evaluate(im=>im.complete&&im.naturalWidth>0));await page.waitForFunction(()=>window.__rigDraws>0);
  await enter(page,'twins',2);await page.keyboard.press('KeyJ');assert.ok(await page.evaluate(()=>window.__adventure.world.shots.length)>0);await page.locator('#save').click();await page.reload();await page.waitForFunction(()=>!!window.__adventure);await page.locator('[data-mode="twins"]').click();await page.locator('#continue').click();assert.equal(await page.evaluate(()=>window.__adventure.world.index),2);
  await enter(page,'rabbit',2);await page.keyboard.press('KeyJ');await page.waitForTimeout(80);assert.equal(await page.evaluate(()=>window.__adventure.world.players[0].form),'bunny');assert.ok(await page.locator('#partner-avatar img').count()===0);assert.ok(await page.evaluate(()=>[...document.images].filter(im=>im.src.startsWith('data:')).every(im=>im.complete&&im.naturalWidth>0)));
  await page.setViewportSize({width:390,height:844});await page.waitForFunction(()=>window.__adventure.view.width===390&&window.__adventure.view.height===844);await page.locator('#overview').click();await page.getByRole('heading',{name:'看看前面的路',exact:true}).waitFor();assert.equal(await page.locator('.route-map').count(),1);await page.getByRole('button',{name:'回到冒险',exact:true}).click();
  if(name==='Chromium')await page.screenshot({path:'screenshots/standalone.png'});assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);assert.equal(requests.some(url=>url.startsWith('http')),false);pass(`${name}: standalone file opens offline, both modes/assets/actions, responsive view, overview and refresh save work`);await browser.close();
 }
}
try{await imports(chromium,'Chromium');await imports(webkit,'WebKit');await unavailable();await standalone();await fs.writeFile('screenshots/delivery-tests.json',JSON.stringify({date:'2026-12-06',passed:results.length,results},null,2));console.log(`ALL ${results.length} DELIVERY CHECKS PASSED`);}catch(e){console.error(e);process.exitCode=1;}finally{await Promise.all(browsers.map(browser=>browser.close()));}
