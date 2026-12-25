import {chromium} from 'playwright';
import fs from 'node:fs/promises';
const browser=await chromium.launch();
try{
 const page=await browser.newPage();await page.goto('http://localhost:5180/');
 const frames=await page.evaluate(async()=>{
  const {drawCharacter}=await import('./render.js'),images={};
  await Promise.all(Object.entries({'character-boy':'boy-adventure','character-girl':'girl-adventure','character-tubao':'tubao-magical','character-rabbit':'tubao-bunny'}).map(async([key,file])=>{const im=new Image();im.src='./assets/'+file+'.webp';await im.decode();images[key]=im;}));
  const canvas=document.createElement('canvas');canvas.width=800;canvas.height=470;const c=canvas.getContext('2d'),frames=[];
  for(let i=0;i<62;i++){
   const time=i/20,jump=time>=1.2&&time<1.85,dead=time>=1.85;
   c.fillStyle='#f2f2df';c.fillRect(0,0,800,470);c.textAlign='center';c.fillStyle='#355447';c.font='600 20px sans-serif';c.fillText(dead?'惊恐张开 → 弹起 → 下落':jump?'跳跃 · 屈膝展开':'跑步 · 摆臂迈腿',400,35);
   for(let type=0;type<3;type++){
    const x=150+type*250;c.font='16px sans-serif';c.fillText(['天天','夏夏','兔宝'][type],x,450);
    c.strokeStyle='#9dad84';c.beginPath();c.moveTo(x-70,390);c.lineTo(x+70,390);c.stroke();
    c.save();c.translate(x,390);c.scale(2.2,2.2);
    drawCharacter(c,{type,x:0,y:jump?-36*Math.sin((time-1.2)/.65*Math.PI):0,vx:260,vy:jump?((time-1.2)/.65-.5)*1100:0,ground:!jump,face:1,form:'human',squash:0},images,time,dead?{x:0,y:0,elapsed:time-1.85}:null);c.restore();
   }
   frames.push(canvas.toDataURL().split(',')[1]);
  }return frames;
 });
 await fs.mkdir('screenshots/animation-frames',{recursive:true});
 for(let i=0;i<frames.length;i++)await fs.writeFile(`screenshots/animation-frames/${String(i).padStart(3,'0')}.png`,Buffer.from(frames[i],'base64'));
 console.log(`Captured ${frames.length} animation frames at 20 fps.`);
}finally{await browser.close();}
