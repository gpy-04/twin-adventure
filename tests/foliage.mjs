import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {createServer} from 'node:net';
import {spawn} from 'node:child_process';
import {access} from 'node:fs/promises';
import path from 'node:path';

const root=path.resolve(import.meta.dirname,'..');
const reservation=createServer();
await new Promise(resolve=>reservation.listen(0,'127.0.0.1',resolve));
const port=reservation.address().port;
await new Promise(resolve=>reservation.close(resolve));
const builtRoot=path.join(root,'dist','web');
const webRoot=await access(path.join(builtRoot,'index.html')).then(()=>builtRoot).catch(()=>root);
const server=spawn(process.execPath,[path.join(root,'serve.mjs')],{cwd:root,env:{...process.env,PORT:String(port),WEB_ROOT:webRoot},stdio:'ignore'});
const base='http://127.0.0.1:'+port;
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const browser=await chromium.launch({headless:true});
const results=[];
try{
 let ready=false;
 for(let i=0;i<80;i++){
  try{const response=await fetch(base);if(response.ok){ready=true;break;}}catch{}
  await pause(100);
 }
 assert.ok(ready,'local preview server starts for the foliage test');
 const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.goto(base+'/?debug=foliage');
 await page.waitForFunction(()=>!!window.__adventure);
 for(const mode of ['twins','rabbit'])for(const viewport of [[1440,900],[390,844]]){
  await page.setViewportSize({width:viewport[0],height:viewport[1]});
  await page.evaluate(mode=>{window.__adventure.start(mode,0);window.__adventure.close();},mode);
  await page.waitForTimeout(180);
  const state=await page.evaluate(()=>{
   const g=window.__adventure.world,v=window.__adventure.view,canvas=document.querySelector('#world'),ctx=canvas.getContext('2d');
   const relevant=(g.level.floor||[]).find(s=>s.x+s.w>v.x&&s.x<v.x+v.worldWidth),ratio=Math.min(2,devicePixelRatio||1);
   const baseY=Math.round((relevant.y-v.y)*v.zoom*ratio),left=Math.max(0,Math.floor((Math.max(relevant.x,v.x)-v.x)*v.zoom*ratio)),right=Math.min(canvas.width,Math.ceil((Math.min(relevant.x+relevant.w,v.x+v.worldWidth)-v.x)*v.zoom*ratio));
   const top=Math.max(0,baseY-Math.round(28*v.zoom*ratio)),bottom=Math.min(canvas.height,baseY+Math.round(4*v.zoom*ratio)),width=right-left,height=bottom-top,pixels=ctx.getImageData(left,top,width,height).data;
   let green=0,total=0;const bands=Array.from({length:4},()=>({green:0,total:0}));
   for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const i=(y*width+x)*4,band=Math.min(3,Math.floor(x*4/width)),[r,g,b]=pixels.slice(i,i+3),isGreen=g>r*1.1&&g>105&&g>b*.88;
    total++;bands[band].total++;if(isGreen){green++;bands[band].green++;}
   }
   const physical=JSON.stringify({players:g.players.map(p=>[p.x,p.y,p.vx,p.vy,p.form]),items:g.level.items.map(i=>[i.id,g.collected.includes(i.id)]),lit:g.lit,latched:g.latched});
   return {ratio:green/total,bands:bands.map(b=>b.green/b.total),physical};
  });
  assert.ok(state.ratio>.3,mode+' '+viewport.join('x')+': the visible ground has a dense, layered green band ('+(state.ratio*100).toFixed(1)+'%)');
  assert.ok(Math.min(...state.bands)>.12,mode+' '+viewport.join('x')+': greenery continues across the full visible ground, not only at the flower clusters');
  const after=await page.evaluate(()=>{const g=window.__adventure.world;return JSON.stringify({players:g.players.map(p=>[p.x,p.y,p.vx,p.vy,p.form]),items:g.level.items.map(i=>[i.id,g.collected.includes(i.id)]),lit:g.lit,latched:g.latched});});
  assert.equal(after,state.physical,'decorative foliage does not change movement, collection or mechanism state');
  results.push(mode+' '+viewport.join('x')+': '+(state.ratio*100).toFixed(1)+'% greenery; weakest ground quarter '+(Math.min(...state.bands)*100).toFixed(1)+'%; gameplay state unchanged');
 }
 assert.deepEqual(errors,[]);
 console.log(results.join('\n'));
}finally{
 await browser.close();
 server.kill();
}
