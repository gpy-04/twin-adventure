import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const results=[];
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,deviceScaleFactor:2}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{window.__runDraws=0;const draw=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(im,...args){if(im?.naturalWidth===1920)window.__runDraws++;return draw.call(this,im,...args);};});
  await page.goto('http://localhost:5180/?debug');await page.waitForFunction(()=>window.__adventure);
  for(const [mode,type]of [['twins',0],['twins',1],['rabbit',2]]){
   await page.evaluate(({mode,type})=>{window.__adventure.start(mode,0);window.__adventure.close();window.__adventure.world.active=type===1?1:0;window.__runDraws=0;},{mode,type});
   await page.waitForTimeout(250);const x=await page.evaluate(()=>{const g=window.__adventure.world;return g.players[g.active].x;});
   await page.waitForFunction(()=>performance.getEntriesByType('resource').filter(r=>r.name.includes('-run.png')).length===3);
   const button=page.locator('[data-control="right"]'),box=await button.boundingBox();
   const touch=engine===chromium?await page.context().newCDPSession(page):null;
   if(touch)await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});
   else{await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();}
   await page.waitForTimeout(180);
   if(engine===chromium)await page.screenshot({path:`screenshots/mobile-run-${type}-a.png`});
   await page.waitForTimeout(190);
   if(engine===chromium)await page.screenshot({path:`screenshots/mobile-run-${type}-b.png`});
   if(touch){await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await touch.detach();}else await page.mouse.up();
   assert.ok(await page.evaluate(()=>window.__runDraws)>5);
   assert.ok(await page.evaluate(()=>{const g=window.__adventure.world;return g.players[g.active].x;})>x+50);
  }
  assert.deepEqual(errors,[]);results.push(`${engine.name()}: portrait ${engine===chromium?'CDP touch':'pointer'} input moves all three supplied side-profile run rigs`);
 }finally{await browser.close();}
}
await fs.writeFile('screenshots/mobile-run-tests.json',JSON.stringify({passed:results.length,results},null,2));console.log(results.join('\n'));
