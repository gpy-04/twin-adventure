import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

const results=[];
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();
 try{
  const page=await browser.newPage({viewport:{width:980,height:500}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://localhost:5180/?debug');await page.waitForFunction(()=>!!window.__adventure);
  const checks=await page.evaluate(async()=>{
   const {drawPickup,createRenderer}=await import('./render.js'),{createWorld}=await import('./world.js');
   const canvas=document.createElement('canvas');canvas.width=980;canvas.height=500;
   const c=canvas.getContext('2d'),clear=()=>{c.fillStyle='#2d493f';c.fillRect(0,0,980,500);};
   const paint=(time,reduced)=>{clear();drawPickup(c,{x:100,y:100,type:'star'},time,reduced);drawPickup(c,{x:200,y:100,type:'carrot'},time,reduced);return canvas.toDataURL();};
   const moving=paint(0,false)!==paint(1,false),still=paint(0,true)===paint(1,true);
   clear();c.fillStyle='#fff5ce';c.font='22px sans-serif';c.fillText('星星与胡萝卜 · 待机 / 拾取',36,48);
   for(const [j,type]of ['star','carrot'].entries())for(let i=0;i<3;i++){
    c.save();c.translate(150+i*300,150+j*210);c.scale(3,3);drawPickup(c,{x:0,y:0,type},i*.8);c.restore();
   }
   canvas.id='reward-sheet';canvas.style.cssText='position:fixed;left:0;top:0;width:980px;height:500px;z-index:9999';document.body.append(canvas);
   // Draw identical world state into an isolated renderer. A reward event must
   // create visible pixels and expire completely without changing the world.
   const stage=document.createElement('canvas');stage.style.cssText='position:fixed;width:980px;height:500px';document.body.append(stage);
   const renderer=createRenderer(stage,{}),g=createWorld('rabbit',0),before=JSON.stringify(g);
   renderer.draw(g,0);const baseline=stage.toDataURL();
   renderer.event({kind:'collect',item:'carrot',x:190,y:610});renderer.draw(g,.08);
   const burst=stage.toDataURL()!==baseline;
   for(let i=0;i<90;i++)renderer.draw(g,1/60);
   renderer.draw(g,0);const expired=stage.toDataURL()===baseline,unchanged=JSON.stringify(g)===before;
   stage.remove();return {moving,still,burst,expired,unchanged};
  });
  for(const [check,passed]of Object.entries(checks))assert.ok(passed,`${engine.name()}: ${check}`);
  await page.locator('#reward-sheet').screenshot({path:`screenshots/rewards-${engine.name()}.png`});
  assert.deepEqual(errors,[]);results.push({engine:engine.name(),...checks});
 }finally{await browser.close();}
}
await fs.writeFile('screenshots/reward-effects-tests.json',JSON.stringify(results,null,2));
console.log('PASS Chromium/WebKit: animated rewards, reduced-motion stillness, pickup burst, cleanup and unchanged physics');
