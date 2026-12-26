import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';

const root=path.resolve(import.meta.dirname,'..');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml'};
const server=http.createServer(async(req,res)=>{try{const pathname=new URL(req.url,'http://local').pathname,file=path.resolve(root,'.'+(pathname==='/'?'/index.html':decodeURIComponent(pathname)));if(!file.startsWith(root+path.sep)){if(!res.headersSent)res.writeHead(403).end();return;}const bytes=await fs.readFile(file);if(res.destroyed)return;res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(bytes);}catch{if(!res.headersSent&&!res.destroyed)res.writeHead(404).end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const results=[];
try{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch({headless:true});
  try{
   const page=await browser.newPage({viewport:{width:1440,height:900},serviceWorkers:'block'}),errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(`http://127.0.0.1:${server.address().port}/?debug`);await page.waitForFunction(()=>!!window.__adventure);
   for(const [mode,index]of [['twins',0],['rabbit',0]])for(const [width,height]of [[1440,900],[390,844],[844,390]]){
    await page.setViewportSize({width,height});await page.evaluate(({mode,index})=>{window.__adventure.start(mode,index);window.__adventure.close();}, {mode,index});
    await page.waitForFunction(()=>window.__adventure.backdrop.length===2);
    const setup=await page.evaluate(()=>({at:window.__adventure.backdrop[1].at,worldWidth:window.__adventure.view.worldWidth,ready:window.__adventure.backdropArtState[0]?.ready}));
    await page.waitForFunction(()=>window.__adventure.characterArtState?.every(a=>a.wonder),null,{timeout:10000});assert.ok(await page.evaluate(()=>window.__adventure.characterArtState.every(a=>a.wonder)),'all four new character atlases load, with old atlases retained as fallback');
    const sample=async(side)=>page.evaluate(({side,at})=>{const g=window.__adventure.world,v=window.__adventure.view,canvas=document.getElementById('world'),ctx=canvas.getContext('2d'),ratio=Math.min(2,devicePixelRatio||1);g.players[g.active].x=at+v.worldWidth*(side==='before'?-.38:.38);g.players[g.active].y=650;return new Promise(resolve=>{let n=0;const frame=()=>n++<28?requestAnimationFrame(frame):(()=>{const r=canvas.getBoundingClientRect(),w=Math.max(1,Math.floor(r.width*ratio)),y=Math.floor(r.height*ratio*.25),h=Math.max(1,Math.floor(r.height*ratio*.5)),pixels=ctx.getImageData(0,y,w,h).data,samples=[];for(let py=3;py<h;py+=12)for(let x=3;x<w;x+=12){const i=(py*w+x)*4;samples.push(pixels[i],pixels[i+1],pixels[i+2]);}resolve(samples);})();requestAnimationFrame(frame);});},{side,at:setup.at});
    const before=await sample('before'),after=await sample('after');let changed=0;for(let i=0;i<before.length;i+=3)if(Math.abs(before[i]-after[i])+Math.abs(before[i+1]-after[i+1])+Math.abs(before[i+2]-after[i+2])>50)changed++;
    assert.ok(changed>30,`${engine.name()} ${mode} ${width}x${height}: scrolling changes visible background pixels (${changed})`);
    results.push(`${engine.name()} ${mode} ${width}x${height}: split map transition changes canvas background`);
   }
   assert.deepEqual(errors,[]);await fs.writeFile(`screenshots/map-background-${engine.name()}.json`,JSON.stringify({results:results.filter(s=>s.startsWith(engine.name()))},null,2));
  }finally{await browser.close();}
 }
 console.log(results.join('\n'));
}finally{server.closeAllConnections();server.close();}
