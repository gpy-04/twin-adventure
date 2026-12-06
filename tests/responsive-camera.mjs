import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

const results=[],measurements=[];
function pass(name){results.push(name);console.log('PASS',name);}
const waitFrames=(page,n=3)=>page.evaluate(n=>new Promise(resolve=>{let i=0;function frame(){if(++i>=n)resolve();else requestAnimationFrame(frame);}requestAnimationFrame(frame);}),n);
async function suite(type,name){
 const browser=await type.launch(),errors=[];
 const contexts=[];
 for(const touch of [false,true]){
  const ctx=await browser.newContext({viewport:{width:1440,height:900},hasTouch:touch,deviceScaleFactor:touch?2:1});contexts.push(ctx);
  const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.goto('http://localhost:5180/?debug');await page.waitForFunction(()=>!!window.__adventure?.view);
  const sizes=touch?[[390,844],[375,667],[320,568],[844,390],[667,375],[568,320],[768,1024]]:[[1440,900],[1920,1080],[2560,1080],[1024,768],[1280,720]];
  for(const [width,height] of sizes){
   await page.setViewportSize({width,height});await page.evaluate(()=>{window.__adventure.start('twins',0);window.__adventure.close();});await waitFrames(page);
   const s=await page.evaluate(()=>{const v=window.__adventure.view,p=window.__adventure.world.players[0],canvas=document.getElementById('world'),rect=canvas.getBoundingClientRect(),matrix=canvas.getContext('2d').getTransform();return {v,x:(p.x-v.x)*v.zoom,head:(p.y-66-v.y)*v.zoom,foot:(p.y-v.y)*v.zoom,characterHeight:66*v.zoom,canvas:{x:rect.x,y:rect.y,width:rect.width,height:rect.height},a:matrix.a,d:matrix.d,overflow:document.documentElement.scrollWidth>innerWidth};});
   assert.equal(s.overflow,false);assert.equal(s.canvas.x,0);assert.equal(s.canvas.y,0);assert.equal(s.canvas.width,width);assert.equal(s.canvas.height,height);assert.ok(Math.abs(s.a-s.d)<.0001,'uniform world scale');assert.ok(Math.abs(s.v.worldWidth*s.v.zoom-width)<.01);assert.ok(Math.abs(s.v.worldHeight*s.v.zoom-height)<.01);
   assert.ok(s.x>20&&s.x<width-20);assert.ok(s.head>100);assert.ok(s.foot<height-(touch?75:40));assert.ok(s.characterHeight>=(height>width?54:43));
   for(const selector of ['#partner-badge','#overview','#save','#pause','[data-control="jump"]']){const locator=page.locator(selector==='#partner-badge'?'.partner-badge':selector);if(await locator.isVisible()){const b=await locator.boundingBox();assert.ok(b.x>=0&&b.y>=0&&b.x+b.width<=width+1&&b.y+b.height<=height+1,`${selector} fits ${width}x${height}`);}}
   measurements.push({browser:name,touch,width,height,zoom:+s.v.zoom.toFixed(3),characterPixels:+s.characterHeight.toFixed(1)});
  }
  pass(`${name} ${touch?'touch':'desktop'}: viewport fill, uniform scale, readable characters and controls (${sizes.length} sizes)`);
  if(touch){
   await page.setViewportSize({width:390,height:844});await page.evaluate(()=>{window.__adventure.start('twins',0);window.__adventure.close();window.__adventure.world.players[0].x=960;});await page.waitForTimeout(500);
   const v=await page.evaluate(()=>window.__adventure.view);assert.ok(v.x>500);await page.locator('#partner-locator').waitFor();assert.equal(await page.locator('#partner-locator').textContent(),'← 夏夏');await page.locator('#partner-locator').click();await waitFrames(page,2);
   assert.equal(await page.evaluate(()=>window.__adventure.world.active),1);const switched=await page.evaluate(()=>{const v=window.__adventure.view,p=window.__adventure.world.players[1];return (p.x-v.x)*v.zoom;});assert.ok(switched>25&&switched<365);pass(`${name}: offscreen partner indicator switches and camera immediately frames partner`);
   const before=await page.evaluate(()=>window.__adventure.world.players.map(p=>({x:p.x,y:p.y,form:p.form})));await page.setViewportSize({width:844,height:390});await waitFrames(page);const after=await page.evaluate(()=>window.__adventure.world.players.map(p=>({x:p.x,y:p.y,form:p.form})));assert.deepEqual(after,before);pass(`${name}: rotating changes view without resetting positions or form`);
   await page.locator('#overview').click();await page.getByRole('heading',{name:'看看前面的路'}).waitFor();assert.equal(await page.locator('.route-map').count(),1);const time=await page.evaluate(()=>window.__adventure.world.time);await page.waitForTimeout(180);assert.equal(await page.evaluate(()=>window.__adventure.world.time),time);await page.getByRole('button',{name:'回到冒险',exact:true}).click();assert.equal(await page.evaluate(()=>window.__adventure.paused),false);pass(`${name}: full route overview freezes play and resumes cleanly`);
   for(const [width,height] of [[390,844],[844,390],[568,320]]){
    await page.setViewportSize({width,height});await page.evaluate(()=>{window.__adventure.start('rabbit',10);window.__adventure.close();Object.assign(window.__adventure.world.players[0],{x:1110,y:365,ground:true,vy:0,form:'bunny'});});await page.waitForTimeout(600);await page.keyboard.press('Space');
    const sampled=await page.evaluate(()=>new Promise(resolve=>{const samples=[];let i=0;function tick(){const p=window.__adventure.world.players[0],v=window.__adventure.view;samples.push({head:(p.y-30-v.y)*v.zoom,foot:(p.y-v.y)*v.zoom,x:(p.x-v.x)*v.zoom});if(++i>=65)resolve(samples);else requestAnimationFrame(tick);}requestAnimationFrame(tick);}));
    assert.ok(Math.min(...sampled.map(s=>s.head))>(height>width?220:95),`jump stays below HUD ${width}x${height}`);assert.ok(Math.max(...sampled.map(s=>s.foot))<height-75);assert.ok(sampled.every(s=>s.x>20&&s.x<width-20));
    if(name==='Chromium'){await page.screenshot({path:`screenshots/adaptive-${width}x${height}.png`});}
   }
   pass(`${name}: high-platform rabbit jump stays visible in portrait, landscape and compact landscape`);
  }
 }
 assert.deepEqual(errors,[]);for(const ctx of contexts)await ctx.close();await browser.close();
}
try{await suite(chromium,'Chromium');await suite(webkit,'WebKit');await fs.writeFile('screenshots/responsive-camera-tests.json',JSON.stringify({date:'2026-12-06',passed:results.length,results,measurements},null,2));console.log(`ALL ${results.length} ADAPTIVE VIEW CHECKS PASSED`);}catch(e){console.error(e);process.exitCode=1;}
