import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';

// Stream a real PNG in two pieces. Its dimensions become available while
// createPattern still returns null: the former renderer stopped at the floor.
const root=path.resolve(import.meta.dirname,'..'),results=[];
let finishTextures;
const server=http.createServer(async(req,res)=>{
 try{
  const name=new URL(req.url,'http://test').pathname;
  const file=path.resolve(root,'.'+(name==='/'?'/index.html':name));
  if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  const bytes=await fs.readFile(file),ext=path.extname(file);
  res.writeHead(200,{'Content-Type':({'.html':'text/html','.js':'text/javascript','.png':'image/png','.css':'text/css'})[ext]||'application/octet-stream'});
  if(name.includes('/tex-')){const cut=Math.floor(bytes.length/2);res.write(bytes.subarray(0,cut));await finishTextures;res.end(bytes.subarray(cut));}
  else res.end(bytes);
 }catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const target=process.env.GAME_URL;
try{
 for(const engine of [chromium,webkit]){
  let release;finishTextures=new Promise(r=>{release=r;});
  const browser=await engine.launch(process.env.GAME_PROXY?{proxy:{server:process.env.GAME_PROXY}}:{});
  try{
   const page=await browser.newPage({viewport:{width:2558,height:1252},serviceWorkers:'block'}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{
    window.__images=[];const NativeImage=window.Image;
    window.Image=new Proxy(NativeImage,{construct(t,args){const im=new t(...args);window.__images.push(im);return im;}});
   });
   await page.goto(target?target+'?debug':`http://127.0.0.1:${server.address().port}/?debug`,{waitUntil:'domcontentloaded',timeout:60000});
   await page.waitForFunction(()=>!!window.__adventure);
   if(!target)await page.waitForFunction(()=>window.__images.some(im=>im.src.includes('tex-mossy_rock')&&im.naturalWidth&&!im.complete));
   await page.evaluate(()=>{window.__adventure.start('twins',1);window.__adventure.close();});
   await page.waitForTimeout(600);
   const before=await page.evaluate(()=>window.__adventure.world.time);
   await page.waitForTimeout(300);
   assert.ok(await page.evaluate(()=>window.__adventure.world.time)>before+.1,'loop advances during partial texture loading');
   const sampleGround=()=>page.evaluate(()=>{const v=window.__adventure.view,c=document.getElementById('world'),r=Math.min(2,devicePixelRatio||1);return [...c.getContext('2d').getImageData(Math.floor((300-v.x)*v.zoom*r),Math.floor((700-v.y)*v.zoom*r),20,20).data];});
   const groundBefore=target?null:await sampleGround();release();
   await page.waitForFunction(()=>window.__images.every(im=>im.complete&&im.naturalWidth>0),null,{timeout:60000});
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   if(!target)assert.notDeepEqual(await sampleGround(),groundBefore,'texture completion invalidates cached fallback terrain');
   // Compare actual foreground pixels with characters present/absent. This
   // fails even if the HUD and simulation run while the canvas stays empty.
   for(const [width,height] of [[2558,1252],[390,844],[844,390]]){
    await page.setViewportSize({width,height});
    for(const [mode,index] of [['twins',1],['twins',10],['rabbit',1]]){
     const evidence=await page.evaluate(async({mode,index})=>{
      window.__adventure.start(mode,index);window.__adventure.close();
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      const g=window.__adventure.world;
      const {createRenderer}=await import(document.querySelector('script[type=module]').src.replace('game.js','render.js'));
      const images=Object.fromEntries(window.__images.map(im=>[im.src.split('/').pop().replace(/\.(?:png|webp)$/,''),im]));
      const canvas=document.createElement('canvas');canvas.style.cssText=`position:fixed;width:${innerWidth}px;height:${innerHeight}px;left:0;top:0;visibility:hidden`;document.body.append(canvas);
      const renderer=createRenderer(canvas,images),ctx=canvas.getContext('2d');renderer.draw(g,0,0);
      const view=renderer.view,p=g.players[g.active],ratio=Math.min(2,devicePixelRatio||1);
      const x=Math.max(0,Math.floor(((p.x-view.x)*view.zoom-30*view.zoom)*ratio)),y=Math.max(0,Math.floor(((p.y-view.y)*view.zoom-80*view.zoom)*ratio));
      const w=Math.min(canvas.width-x,Math.ceil(60*view.zoom*ratio)),h=Math.min(canvas.height-y,Math.ceil(80*view.zoom*ratio));
      const a=ctx.getImageData(x,y,w,h).data;renderer.draw({...g,players:g.players.map(p=>({...p,x:-10000}))},0,0);const b=ctx.getImageData(x,y,w,h).data;
      let changed=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>40)changed++;
      canvas.remove();return {changed,w,h};
     },{mode,index});
     assert.ok(evidence.changed>80,`${engine.name()} ${mode} ${width}x${height}: character pixels visible (${evidence.changed})`);
    }
   }
   const mechanism=await page.evaluate(async()=>{
    const {createRenderer}=await import(document.querySelector('script[type=module]').src.replace('game.js','render.js'));
    const images=Object.fromEntries(window.__images.map(im=>[im.src.split('/').pop().replace(/\.(?:png|webp)$/,''),im]));
    let g,s;for(let i=5;i<30;i++){window.__adventure.start('twins',i);window.__adventure.close();g=window.__adventure.world;s=g.level.platforms.find(p=>p.target);if(s)break;}
    const canvas=document.createElement('canvas');canvas.style.cssText='position:fixed;width:1440px;height:810px;visibility:hidden';document.body.append(canvas);
    const renderer=createRenderer(canvas,images),ctx=canvas.getContext('2d');renderer.draw(g,0,0);const v=renderer.view,r=Math.min(2,devicePixelRatio||1);
    const x=Math.floor((s.x+10-v.x)*v.zoom*r),y=Math.floor((s.y+12-v.y)*v.zoom*r),w=Math.floor((s.w-20)*v.zoom*r),h=Math.floor(20*v.zoom*r);
    const sample=()=>[...ctx.getImageData(x,y,w,h).data];const before=sample();g.lit.push(s.target);renderer.draw(g,0,0);const active=sample();g.lit=[];renderer.draw(g,0,0);const reset=sample();canvas.remove();return {before,active,reset};
   });
   assert.notDeepEqual(mechanism.active,mechanism.before,'elemental activation rebuilds the visible platform');
   assert.deepEqual(mechanism.reset,mechanism.before,'retry removes the activated platform from the cached terrain');
   await page.evaluate(()=>{window.__adventure.start('twins',1);window.__adventure.close();});
   await page.setViewportSize({width:2558,height:1252});await page.waitForTimeout(100);
   await page.screenshot({path:`screenshots/loading-fixed-${engine.name()}${target?'-public':''}.png`});
   assert.deepEqual(errors,[]);
   results.push(`${engine.name()}: ${target?'public build':'partial PNG loading keeps loop alive'}, foreground pixels visible in both modes at desktop/portrait/landscape sizes; terrain cache updates after texture completion, activation and reset`);
  }finally{release();await browser.close();}
 }
 await fs.writeFile(`screenshots/loading-render${target?'-public':''}-tests.json`,JSON.stringify({passed:results.length,url:target||'local slow PNG server',results},null,2));
 console.log(results.join('\n'));
}finally{server.closeAllConnections();server.close();}

