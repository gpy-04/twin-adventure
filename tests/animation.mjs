import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const results=[];
await fs.mkdir('screenshots',{recursive:true});
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();
 try{
  const page=await browser.newPage({viewport:{width:1100,height:760}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://localhost:5180/?debug');await page.waitForFunction(()=>!!window.__adventure);
  const assets=await page.evaluate(async()=>{
   const images={};await Promise.all(['boy','girl','tubao'].flatMap(n=>['rig','run'].map(async v=>{const im=new Image();im.src=`./assets/${n}-${v}.png`;await im.decode();images[n+'-'+v]=im;})));
   await Promise.all(Object.entries({'character-boy':'boy-adventure','character-girl':'girl-adventure','character-tubao':'tubao-magical','character-rabbit':'tubao-bunny'}).map(async([key,file])=>{const im=new Image();im.src='./assets/'+file+'.webp';await im.decode();images[key]=im;}));
   const {drawCharacter}=await import('./render.js');
   const canvas=document.createElement('canvas');canvas.width=1100;canvas.height=760;
   const c=canvas.getContext('2d');c.fillStyle='#f2f2df';c.fillRect(0,0,1100,760);
   const poses=[['站立',0,{ground:true}],['跑步 A',.06,{vx:260,ground:true}],['跑步 B',.245,{vx:260,ground:true}],['起跳',.3,{vy:-500,ground:false}],['冰火技能',.2,{cast:.2,ground:true}],['惊恐张开',.2,{ground:true},true]];
   c.font='16px sans-serif';c.textAlign='center';
   for(let type=0;type<3;type++)for(let i=0;i<poses.length;i++){
    const [title,time,props,dead]=poses[i];c.fillStyle='#355447';c.fillText(title,95+i*180,27+type*240);
    c.save();c.translate(95+i*180,216+type*240);c.scale(2.5,2.5);
    drawCharacter(c,{type,x:0,y:0,vx:0,vy:0,ground:true,face:1,form:'human',squash:0,...props},images,time,dead?{x:0,y:0,elapsed:.13}:null);c.restore();
   }
   window.__posePreview={images,drawCharacter};
   return {image:canvas.toDataURL(),widths:Object.values(images).map(im=>im.naturalWidth)};
  });
  assert.equal(assets.widths.filter(width=>width===1280).length,4);
  if(engine===chromium)await fs.writeFile('screenshots/character-animation-poses.png',Buffer.from(assets.image.split(',')[1],'base64'));
  const name=engine.name();results.push(`${name}: four high-detail 4×2 pose atlases load and all action poses render`);
  await page.evaluate(()=>{window.__adventure.start('twins',1);window.__adventure.close();const g=window.__adventure.world;g.active=1;g.players[1].x=380;});
  await page.waitForFunction(()=>!!window.__adventure.world.death);
  const before=await page.evaluate(()=>{const g=window.__adventure.world;return {time:g.time,pos:g.players.map(p=>[p.x,p.y]),safe:JSON.stringify(g.safe),elapsed:g.death.elapsed};});
  await page.keyboard.down('ArrowRight');await page.keyboard.press('Space');await page.keyboard.press('KeyE');await page.keyboard.press('KeyJ');await page.waitForTimeout(160);
  const during=await page.evaluate(()=>{const g=window.__adventure.world;return {time:g.time,pos:g.players.map(p=>[p.x,p.y]),safe:JSON.stringify(g.safe),elapsed:g.death.elapsed,active:g.active,shots:g.shots.length};});
  await page.keyboard.up('ArrowRight');assert.equal(during.time,before.time);assert.deepEqual(during.pos,before.pos);assert.equal(during.safe,before.safe);assert.ok(during.elapsed>before.elapsed);assert.equal(during.active,1);assert.equal(during.shots,0);
  await page.locator('#pause').click();const frozen=await page.evaluate(()=>window.__adventure.world.death.elapsed);await page.waitForTimeout(120);assert.equal(await page.evaluate(()=>window.__adventure.world.death.elapsed),frozen);
  await page.getByRole('button',{name:'继续冒险',exact:true}).click();await page.waitForFunction(()=>!window.__adventure.world.death);
  assert.deepEqual(await page.evaluate(()=>{const g=window.__adventure.world;return {recoveries:g.recoveries,positions:g.players.map(p=>p.x)};}),{recoveries:1,positions:[100,166]});
  results.push(`${name}: real hazard death freezes controls/puzzle, pauses, then restores both partners once`);
  await page.evaluate(()=>{window.__adventure.start('rabbit',0);window.__adventure.close();const g=window.__adventure.world;g.players[0].form='bunny';g.level={...g.level,pools:[{x:80,y:650,w:90,type:'toxic'}]};});
  await page.waitForFunction(()=>!!window.__adventure.world.death);assert.equal(await page.evaluate(()=>window.__adventure.world.players[0].form),'bunny');
  await page.waitForFunction(()=>!window.__adventure.world.death);assert.equal(await page.evaluate(()=>window.__adventure.world.players[0].form),'human');
  assert.deepEqual(errors,[]);results.push(`${name}: bunny reaction renders and safely restores without browser errors`);
 }finally{await browser.close();}
}
await fs.writeFile('screenshots/animation-tests.json',JSON.stringify({passed:results.length,results},null,2));
console.log(results.map(s=>'PASS '+s).join('\n'));
