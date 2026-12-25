import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser=await chromium.launch();
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 await page.addInitScript(()=>{window.__images=[];const NativeImage=Image;window.Image=new Proxy(NativeImage,{construct(t,args){const im=new t(...args);window.__images.push(im);return im;}});});
 await page.goto('http://localhost:5180/?debug');await page.waitForFunction(()=>!!window.__adventure&&window.__images.every(im=>im.complete&&im.naturalWidth));
 const results=await page.evaluate(async()=>{
  const {createRenderer}=await import(document.querySelector('script[type=module]').src.replace('game.js','render.js'));
  const images=Object.fromEntries(window.__images.map(im=>[im.src.split('/').pop().replace(/\.(?:png|webp)$/,''),im]));
  const canvas=document.createElement('canvas');canvas.style.cssText='position:fixed;width:1440px;height:900px;visibility:hidden';document.body.append(canvas);
  const renderer=createRenderer(canvas,images),results=[];
  for(const [mode,index]of [['twins',1],['twins',10],['rabbit',6]]){
   window.__adventure.start(mode,index);window.__adventure.close();const g=window.__adventure.world;
   renderer.draw(g,0,0);const samples=[];
   for(let i=0;i<120;i++){const start=performance.now();renderer.draw(g,1/60,0);samples.push(performance.now()-start);}
   samples.sort((a,b)=>a-b);results.push({mode,level:index+1,medianMs:samples[60],p95Ms:samples[114]});
  }
  canvas.remove();return results;
 });
 // Observe only the HUD; stable text should not replace DOM nodes each frame.
 const mutations=await page.evaluate(async()=>{let count=0;const observer=new MutationObserver(records=>{count+=records.length;});observer.observe(document.getElementById('hud'),{subtree:true,childList:true,characterData:true});await new Promise(r=>setTimeout(r,500));observer.disconnect();return count;});
 if(!process.env.PERF_BASELINE)assert.ok(mutations<10,`idle HUD mutations: ${mutations}`);
 const report={results,idleHudMutations:mutations,note:'Local Chromium CPU submission time; not a physical-phone FPS measurement.'};
 await fs.writeFile(`screenshots/performance-${process.env.PERF_BASELINE?'before':'after'}.json`,JSON.stringify(report,null,2));console.log(report);
}finally{await browser.close();}
