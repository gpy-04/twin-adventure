import {W,H,FLOOR,REGIONS,GARDENS} from './levels.js';
import {heightOf,gateOpen,moverAt} from './world.js';
const TAU=Math.PI*2;
const C={ink:'#305143',grass:'#7da75b',cream:'#fff9e7',fire:'#f48351',ice:'#63bed6'};
const rnd=n=>{let x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
// Physics keeps its authored coordinates. Only this view changes with the screen.
function cameraTarget(g,width,height,coarse){
 const portrait=height>width*1.12;
 let zoom=portrait?clamp(width/410,.85,1.4):clamp(height/(coarse&&height<600?510:810),.66,1.7);
 zoom=Math.max(zoom,width/W);
 const worldWidth=width/zoom,worldHeight=height/zoom;
 const p=g?.death||g?.players[g.active];
 const anchor=height*(portrait?.73:coarse?.70:.79);
 const baseY=FLOOR-anchor/zoom;
 const x=p?clamp(p.x+(p.vx||0)*.15-worldWidth*.43,0,Math.max(0,W-worldWidth)):clamp(780-worldWidth/2,0,W-worldWidth);
 const y=p?clamp(Math.min(baseY,p.y-height*.52/zoom),-220,FLOOR-180):Math.max(-80,FLOOR-height*.82/zoom);
 return {x,y,zoom,width,height,worldWidth,worldHeight,portrait};
}
function rr(c,x,y,w,h,r=10){c.beginPath();c.roundRect(x,y,w,h,r);}
function ellipse(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();}
function stroke(c,points,color,width=2){c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
function label(c,text,x,y,size=14,color=C.ink){c.fillStyle=color;c.textAlign='center';c.font=`600 ${size}px "Trebuchet MS","Microsoft YaHei",sans-serif`;c.fillText(text,x,y);}
function star(c,x,y,r,color,points=4){c.save();c.translate(x,y);c.fillStyle=color;c.beginPath();for(let i=0;i<points*2;i++){const a=i*Math.PI/points-Math.PI/2;const k=i%2?r*.33:r;i?c.lineTo(Math.cos(a)*k,Math.sin(a)*k):c.moveTo(Math.cos(a)*k,Math.sin(a)*k);}c.closePath();c.fill();c.restore();}
function leaf(c,x,y,s,color,angle=0){c.save();c.translate(x,y);c.rotate(angle);c.fillStyle=color;c.beginPath();c.moveTo(-s,0);c.bezierCurveTo(-s*.4,-s*.9,s*.7,-s*.9,s,0);c.bezierCurveTo(s*.3,s*.5,-s*.5,s*.5,-s,0);c.fill();c.restore();}
function flower(c,x,y,s=1,color='#fff9db'){stroke(c,[[x,y],[x+2,y-16*s]],'#70955d',2*s);for(let i=0;i<5;i++)ellipse(c,x+Math.cos(i*TAU/5)*5*s,y-19*s+Math.sin(i*TAU/5)*5*s,4*s,4*s,color);ellipse(c,x,y-19*s,3*s,3*s,'#e6bc59');}
function hill(c,color,y,seed){c.fillStyle=color;c.beginPath();c.moveTo(-20,H);c.lineTo(-20,y);for(let i=0;i<8;i++)c.quadraticCurveTo(i*230+70,y-60-rnd(i+seed)*100,i*230+230,y+rnd(i+seed+18)*35);c.lineTo(W+20,H);c.fill();}
function bush(c,x,y,size,color,seed=0){for(let i=0;i<7;i++)ellipse(c,x+(i-3)*size*.26,y-rnd(i+seed)*size*.38,size*.35,size*.32,color);}
function trunk(c,x,y,w,h,color,detail=false){const g=c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,color);g.addColorStop(.45,detail?'#a18c61':color);g.addColorStop(1,detail?'#665c43':color);c.fillStyle=g;c.beginPath();c.moveTo(x-w*.2,y+h);c.quadraticCurveTo(x+w*.15,y+h*.5,x,y);c.lineTo(x+w*.8,y);c.quadraticCurveTo(x+w*.7,y+h*.7,x+w*1.2,y+h);c.closePath();c.fill();if(detail){for(let i=0;i<5;i++)stroke(c,[[x+w*(i+.5)/6,y+30],[x+w*(i+.3)/6,y+h*.42],[x+w*(i+.6)/6,y+h-10]],'#665a4544',2);}}
function background(c,mode,region){
 const night=mode==='rabbit'?region===2:region===4;const sky=c.createLinearGradient(0,0,0,H);sky.addColorStop(0,night?'#7b96b1':'#cce5dc');sky.addColorStop(.65,night?'#b9d0cc':'#edf0d7');sky.addColorStop(1,'#d4dfb9');c.fillStyle=sky;c.fillRect(0,-320,W,H+320);
 ellipse(c,1080,170,night?46:72,night?46:72,night?'#f4f0cc':'#fff7d080');
 hill(c,night?'#8eabb2':'#b9d4bf',490,4);hill(c,night?'#7c9eaa':'#9fc4b0',560,9);
 for(let i=0;i<16;i++){const x=i*113-50,y=-350,w=24+rnd(i+41)*32;trunk(c,x,y,w,900+rnd(i)*100,night?'#73979a55':'#7eac9c40');for(let j=0;j<4;j++)ellipse(c,x+(j-1.5)*50,250-rnd(i+j)*230,50,75,night?'#8ba8a455':'#add0b666');}
 // Soft light beams remain behind every collidable object.
 c.save();c.globalAlpha=night?.06:.14;c.fillStyle='#fff8c5';for(let i=0;i<4;i++){c.beginPath();c.moveTo(930+i*170,-320);c.lineTo(1020+i*170,-320);c.lineTo(330+i*170,H);c.lineTo(250+i*170,H);c.fill();}c.restore();
 for(let i=0;i<12;i++)bush(c,i*145-20,635,100,night?'#709c8c':'#89b28a',i);
 // One grounded treehouse acts as the visual landmark.
 trunk(c,750,-320,112,990, '#7c7654',true);
 for(let i=0;i<9;i++)bush(c,690+(i%3)*85,110+Math.floor(i/3)*55,115,['#70926a','#668862','#91ac76'][i%3],i);
 treehouse(c,787,360,night);
 for(let i=0;i<9;i++)leaf(c,160*i+30,25+rnd(i)*48,65+rnd(i+2)*30,['#567b59','#658d61','#759b68'][i%3],-.4+rnd(i));
 const fog=c.createLinearGradient(0,470,0,670);fog.addColorStop(0,'#e0e5c500');fog.addColorStop(1,night?'#c6dfd94d':'#e5edcd5c');c.fillStyle=fog;c.fillRect(0,470,W,220);
}
function treehouse(c,x,y,night){c.save();c.translate(x,y);c.fillStyle='#917755';rr(c,-65,-115,132,110,14);c.fill();for(let i=0;i<5;i++)stroke(c,[[-59,-95+i*20],[60,-95+i*20]],'#6f604844',2);c.fillStyle='#5b7351';c.beginPath();c.moveTo(-84,-110);c.quadraticCurveTo(-30,-184,5,-176);c.quadraticCurveTo(65,-146,86,-110);c.closePath();c.fill();stroke(c,[[-80,-109],[86,-109]],'#48684a',8);rr(c,-20,-92,44,49,13);c.fillStyle=night?'#f7d28b':'#eedca5';c.fill();stroke(c,[[2,-90],[2,-45]],'#7d7250',4);stroke(c,[[-18,-68],[23,-68]],'#7d7250',4);stroke(c,[[-72,-3],[78,-3]],'#735c3e',13);for(let i=0;i<3;i++){stroke(c,[[53,-2+i*44],[54,51+i*44]],'#816e50',7);stroke(c,[[86,-2+i*44],[85,51+i*44]],'#816e50',7);stroke(c,[[52,25+i*44],[85,25+i*44]],'#a28a60',6);}c.restore();}
function soil(c,s,seed=0){const {x,y,w,h}=s;const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#b29968');g.addColorStop(.16,'#94794f');g.addColorStop(.6,'#776449');g.addColorStop(1,'#54614a');c.save();c.shadowColor='#294b443d';c.shadowBlur=18;c.shadowOffsetY=9;rr(c,x,y,w,h,Math.min(16,h/2));c.fillStyle=g;c.fill();c.restore();
 c.save();rr(c,x,y,w,h,Math.min(16,h/2));c.clip();
 // Strata and the lit grass lip make the terrain read as a solid cutaway.
 for(let layer=0;layer<Math.min(5,h/27);layer++){const ly=y+26+layer*34;c.beginPath();c.moveTo(x,ly);for(let k=0;k<=w+80;k+=80)c.quadraticCurveTo(x+k+35,ly+Math.sin(k*.03+seed+layer)*7,x+k+80,ly+4);c.lineTo(x+w,y+h);c.lineTo(x,y+h);c.closePath();c.fillStyle=layer%2?'#e2c58b0b':'#3f513712';c.fill();}
 for(let i=0;i<w/28;i++){const sx=x+rnd(i+seed+22)*w,sy=y+22+rnd(i+seed+73)*Math.max(5,h-30);c.fillStyle=['#b3a078','#716d52','#b1a584','#5c6650'][i%4];c.beginPath();c.ellipse(sx,sy,9+rnd(i)*18,5+rnd(i+2)*9,rnd(i)*1.4,0,TAU);c.fill();if(i%3===0)stroke(c,[[sx-5,sy-3],[sx+6,sy-5]],'#d1c09255',1);}
 stroke(c,[[x,y+18],[x+w,y+18]],'#485f4159',6);c.restore();
 const grass=c.createLinearGradient(0,y-9,0,y+17);grass.addColorStop(0,'#a8c47c');grass.addColorStop(.35,'#8eae64');grass.addColorStop(1,'#577f4a');c.fillStyle=grass;c.beginPath();c.moveTo(x+8,y-5);c.lineTo(x+w-8,y-5);c.quadraticCurveTo(x+w+4,y+2,x+w-2,y+10);for(let i=w;i>=0;i-=17)c.quadraticCurveTo(x+i-7,y+20+rnd(i+seed)*8,x+Math.max(0,i-17),y+13);c.lineTo(x,y+1);c.quadraticCurveTo(x,y-5,x+8,y-5);c.fill();
 stroke(c,[[x+8,y-3],[x+w-8,y-3]],'#dceaa08c',1.5);
 for(let i=0;i<w/25;i++){const px=x+14+i*25;if(i%5===0)flower(c,px,y-5,.6);else if(i%3===0)stroke(c,[[px,y-3],[px-4,y-12],[px,y-8],[px+4,y-15]],'#719853',1.5);}
}
function plank(c,s){c.save();c.shadowColor='#34534430';c.shadowBlur=10;c.shadowOffsetY=8;rr(c,s.x,s.y,s.w,s.h,5);c.fillStyle='#76563b';c.fill();c.restore();for(let i=0;i<s.w;i+=24){const g=c.createLinearGradient(0,s.y-3,0,s.y+s.h);g.addColorStop(0,'#d2ad76');g.addColorStop(.4,'#b68d5b');g.addColorStop(1,'#7c5b3e');rr(c,s.x+i,s.y-2,22,s.h,4);c.fillStyle=g;c.fill();ellipse(c,s.x+i+5,s.y+5,1.5,1.5,'#775d3d');}stroke(c,[[s.x,s.y+s.h-4],[s.x+s.w,s.y+s.h-4]],'#533f2e66',3);}
function pool(c,s,t){const color=s.type==='fire'?'#ee8653':s.type==='water'?'#64b6c7':'#8daf51';rr(c,s.x-5,s.y-3,s.w+10,17,7);c.fillStyle='#4d6154';c.fill();const g=c.createLinearGradient(0,s.y,0,s.y+19);g.addColorStop(0,s.type==='fire'?'#ffd18b':s.type==='water'?'#b1ecdf':'#d4df8c');g.addColorStop(1,color);rr(c,s.x,s.y-1,s.w,13,6);c.fillStyle=g;c.fill();stroke(c,Array.from({length:15},(_,i)=>[s.x+i*s.w/14,s.y+2+Math.sin(i*.9+t*3)*2]),'#ffffff7a',2);for(let i=0;i<3;i++){if(s.type==='fire'){const py=s.y-12-Math.sin(t*2+i)*4;star(c,s.x+15+i*s.w/3,py,3,'#ffcb73');}else ellipse(c,s.x+15+i*s.w/3,s.y+6,4,1,'#fff8');}}
function elementalSymbol(c,x,y,element,size=18){if(element===0){c.fillStyle='#ffe1a6';c.beginPath();c.moveTo(x,y-size);c.bezierCurveTo(x+size,y-2,x+size*.8,y+size,x,y+size*.7);c.bezierCurveTo(x-size,y+size*.7,x-size*.7,y-2,x,y-size);c.fill();}else{c.strokeStyle='#e7fbff';c.lineWidth=2.2;c.beginPath();for(let i=0;i<3;i++){const a=i*Math.PI/3;c.moveTo(x-Math.cos(a)*size,y-Math.sin(a)*size);c.lineTo(x+Math.cos(a)*size,y+Math.sin(a)*size);}c.stroke();}}
function target(c,t,lit,time){const co=t.element===0?C.fire:C.ice;c.save();c.translate(t.x,t.y);c.shadowColor=lit?co:'transparent';c.shadowBlur=lit?25:0;ellipse(c,0,0,24,25,'#4b6659');ellipse(c,0,-2,20,21,lit?co:'#a4b7a3');stroke(c,[[-13,-14],[0,-20],[13,-14]],'#ffffff60',2);elementalSymbol(c,0,-1,t.element,11);if(lit){c.globalAlpha=.7;star(c,Math.cos(time*2)*30,Math.sin(time*2)*26,4,'#fff4c7');}c.restore();}
function door(c,d,ready,time){c.save();c.translate(d.x,d.y);c.shadowColor='#203e4430';c.shadowBlur=10;c.shadowOffsetY=4;rr(c,-31,-93,62,94,[30,30,5,5]);c.fillStyle='#8c8e6b';c.fill();rr(c,-24,-85,48,86,[24,24,3,3]);const g=c.createLinearGradient(0,-90,0,0);g.addColorStop(0,ready?'#f8e4aa':'#547164');g.addColorStop(1,ready?'#9abe84':'#243f3c');c.fillStyle=g;c.fill();c.shadowBlur=0;stroke(c,[[-28,-3],[28,-3]],'#d0c79b',7);for(let i=0;i<5;i++)leaf(c,-30+i*15,-87-Math.sin(i/4*Math.PI)*13,8,'#769358',i*.3);if(d.type===2){c.fillStyle='#fbebbb';ellipse(c,-4,-70,3,9,'#fbebbb');ellipse(c,4,-70,3,9,'#fbebbb');ellipse(c,0,-59,8,7,'#fbebbb');}c.restore();}
function woodenGate(c,s,open,time){c.save();if(open){c.globalAlpha=.25;}const y=open?s.y-90:s.y;for(let i=0;i<s.w;i+=15){rr(c,s.x+i,y,13,s.h,5);c.fillStyle=i%2?'#98794d':'#806644';c.fill();stroke(c,[[s.x+i+3,y+10],[s.x+i+3,y+s.h-10]],'#d8bd8060',2);}stroke(c,[[s.x-8,y+20],[s.x+s.w+8,y+20]],'#5c5138',8);stroke(c,[[s.x-8,y+s.h-22],[s.x+s.w+8,y+s.h-22]],'#5c5138',8);c.restore();}
function obstacle(c,s,g,time){if(s.kind==='tunnel'){const grad=c.createLinearGradient(s.x,0,s.x+s.w,0);grad.addColorStop(0,'#786648');grad.addColorStop(.45,'#a18b61');grad.addColorStop(1,'#655d43');rr(c,s.x,s.y,s.w,s.h,18);c.fillStyle=grad;c.fill();for(let i=0;i<8;i++)stroke(c,[[s.x+15+i*21,s.y+12],[s.x+10+i*21,s.y+s.h*.45],[s.x+17+i*21,s.y+s.h-12]],'#5f543d55',2);bush(c,s.x+s.w/2,s.y+3,92,'#86a565',4);label(c,'兔洞',s.x+s.w/2,s.y+s.h-14,13,'#f6e9c2');return;}
 const open=gateOpen(g,s);if(s.kind==='wood'){woodenGate(c,s,open,time);return;}
 if(open){ellipse(c,s.x+s.w/2,s.y+s.h-4,27,5,'#94bc9166');return;}
 const co=s.element===0?'#95cad7':'#e5a369';const grad=c.createLinearGradient(s.x,0,s.x+s.w,0);grad.addColorStop(0,co);grad.addColorStop(.4,'#edf3dd');grad.addColorStop(1,co);rr(c,s.x,s.y,s.w,s.h,8);c.fillStyle=grad;c.fill();stroke(c,[[s.x+5,s.y+10],[s.x+5,s.y+s.h-10]],'#ffffff8c',3);
 if(s.kind==='gear'||s.kind==='boiler'){c.save();c.translate(s.x+s.w/2,s.y+65);c.rotate(time*.4);for(let i=0;i<8;i++){c.rotate(TAU/8);c.fillStyle='#9d8c67';c.fillRect(-7,22,14,15);}ellipse(c,0,0,29,29,'#b3a276');ellipse(c,0,0,13,13,'#6c765d');c.restore();}
 if(s.kind==='flower')for(let i=0;i<4;i++)flower(c,s.x+s.w/2,s.y+40+i*70,1.4,s.element===0?'#f5c28d':'#b7dcdd');
}
function crate(c,s){c.save();c.translate(s.x-s.w/2,s.y-s.h);const gr=c.createLinearGradient(0,0,0,s.h);gr.addColorStop(0,'#c3a273');gr.addColorStop(1,'#967347');rr(c,0,0,s.w,s.h,5);c.fillStyle=gr;c.fill();c.strokeStyle='#795d3a';c.lineWidth=3;c.stroke();stroke(c,[[5,5],[s.w-5,s.h-5]],'#d9bd8c',7);stroke(c,[[s.w-5,5],[5,s.h-5]],'#b28b55',7);for(const [x,y]of[[6,6],[s.w-6,6],[6,s.h-6],[s.w-6,s.h-6]])ellipse(c,x,y,2,2,'#6d593d');c.restore();}
function carrot(c,x,y){c.save();c.translate(x,y);c.rotate(.2);c.fillStyle='#eea05c';c.beginPath();c.moveTo(-8,-8);c.quadraticCurveTo(0,29,5,0);c.quadraticCurveTo(11,-12,-8,-8);c.fill();leaf(c,0,-12,9,'#6b9a58',-.8);leaf(c,5,-13,8,'#90b265',.4);stroke(c,[[-3,-2],[1,-1]],'#c97747',1.5);c.restore();}
function bunny(c,x,y,face,move,time,p={},dead=false){
 c.save();c.translate(x,y);if(face<0)c.scale(-1,1);
 const stride=Math.sin(time*17),air=p.ground===false,hop=move&&!air?-Math.abs(stride)*3:0;
 c.translate(0,hop);c.rotate(dead?-.15:air?clamp((p.vy||0)*.00015,-.14,.14):move?stride*.035:0);
 // Feet cycle separately from the torso; ears trail the jump and recoil on landing.
 const foot=(x,phase)=>{c.save();c.translate(x,-3);c.rotate(dead?x*.07:air?(x>0?-.6:.6):move?Math.sin(phase)*.8:0);ellipse(c,2,2,9,3,'#eee6d1');c.restore();};
 foot(-9,time*17);ellipse(c,-15,-12,6,6,'#fffcec');
 ellipse(c,0,-13,19,14,'#f5f0da');ellipse(c,9,-21,14,13,'#fcf7e8');foot(6,time*17+Math.PI);
 for(const [i,ex]of[5,14].entries()){c.save();c.translate(ex,-31);c.rotate(dead?(i?-.8:.8):(i?.2:-.12)+(air?clamp((p.vy||0)*.0007,-.55,.45):Math.sin(time*(move?17:2.5)+i*.7)*(move?.22:.06)));ellipse(c,0,-9,5,17,'#fcf7e8');ellipse(c,0,-14,3,9,'#b79373');c.restore();}
 ellipse(c,15,-24,dead?3.5:2.3,dead?4.8:3.3,dead?'#fff':'#493d36');if(dead)ellipse(c,16,-24,1.4,2.6,'#493d36');else ellipse(c,15.5,-25,1,1,'#fff');
 ellipse(c,23,-19,2,1.3,'#d6a094');if(dead)ellipse(c,22,-14,2.8,3.7,'#84574e');bow(c,7,-36,.55);c.restore();
}
function bow(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#f4cd5c';c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-24,-22,-26,15,0,4);c.bezierCurveTo(27,17,25,-22,0,0);c.fill();ellipse(c,0,2,4,5,'#db9e4e');c.restore();}
const RIGS=[
 {center:134,shoulders:[[75,255],[193,255]],elbows:[[44,345],[224,345]],hips:[[93,424],[174,424]],knees:[[85,529],[184,529]],neck:229},
 {center:138,shoulders:[[78,255],[198,255]],elbows:[[44,346],[232,346]],hips:[[97,424],[180,424]],knees:[[92,531],[190,531]],neck:235},
 {center:144,shoulders:[[91,267],[205,267]],elbows:[[57,355],[243,355]],hips:[[107,435],[193,435]],knees:[[105,541],[199,541]],neck:244}
];
// All joint transforms are presentation only. Physics and pickups retain their rectangles.
export function drawCharacter(c,p,images,time,death=null){
 const dying=!!death,move=Math.abs(p.vx||0)>5,air=p.ground===false,phase=time*17;
 const elapsed=death?.elapsed||0,t=Math.max(0,elapsed-.13);
 const dy=dying?-580*t+1000*t*t:0;
 if(p.form==='bunny'){bunny(c,death?.x??p.x,(death?.y??p.y)+dy,p.face,move,time,p,dying);return;}
 const name=p.type===0?'boy':p.type===1?'girl':'tubao',im=images[name+'-rig'],r=RIGS[p.type];
 c.save();c.translate(death?.x??p.x,(death?.y??p.y)+dy);
 if(dying){c.rotate(Math.sin(elapsed*11)*.04);c.scale(1.12,1.12);}
 else{c.rotate(move?p.face*.045:0);const squash=clamp(p.squash||0,-.15,.15);c.scale(1+squash,1-squash);}
 c.scale(66/640,66/640);
 if(!dying)c.translate(0,move&&!air?-Math.abs(Math.sin(phase))*12:Math.sin(time*2.1)*2);
 // Mirror the entire rig as one coherent figure; the face remains the supplied likeness.
 if(!dying&&p.face<0)c.scale(-1,1);
 const part=(index,pivot=[0,0])=>c.drawImage(im,index*320,0,320,640,-r.center-pivot[0],-640-pivot[1],320,640);
 if(im?.complete&&im.naturalWidth){
  const limb=(side,arm=false)=>{
   const root=(arm?r.shoulders:r.hips)[side],joint=(arm?r.elbows:r.knees)[side];
   const swing=Math.sin(phase+side*Math.PI);
   let angle=arm?-swing*.72:swing*.65,bend=arm?-.18:Math.max(0,-swing)*1.05;
   if(!move){angle=arm?Math.sin(time*2.1+side)*.025:0;bend=0;}
   if(air){angle=arm?(side===0?.9:-.9):(side===0?-.58:.52);bend=arm?(side===0?-.5:.5):(side===0?.95:.28);}
   if(p.cast>0&&arm&&side===1){angle=-1.38;bend=-.2;}
   if(dying){angle=arm?(side===0?2.05:-2.05):(side===0?.68:-.68);bend=arm?(side===0?.2:-.2):(side===0?-.2:.2);}
   const start=arm?2+side*2:6+side*2;
   c.save();c.translate(root[0]-r.center,root[1]-640);c.rotate(angle);part(start,[root[0]-r.center,root[1]-640]);
   c.translate(joint[0]-root[0],joint[1]-root[1]);c.rotate(bend);part(start+1,[joint[0]-r.center,joint[1]-640]);c.restore();
  };
  limb(0,true);limb(0);limb(1);part(1);limb(1,true);
  c.save();c.translate(0,r.neck-640);c.rotate(dying?-.025:move?Math.sin(phase)*.018:Math.sin(time*2.1)*.012);part(dying?10:0,[0,r.neck-640]);c.restore();
 }else{const fallback=images[name+'-front'];if(fallback?.complete&&fallback.naturalWidth)c.drawImage(fallback,-r.center,-640,fallback.naturalWidth*640/fallback.naturalHeight,640);}
 c.restore();
 if(dying&&elapsed<.28){label(c,'!',death.x+25,death.y-82,24,'#795337');star(c,death.x-23,death.y-69,5,'#fff7d5');}
}
function player(c,p,active,images,time,mode,death=null){const ph=heightOf(p);const co=p.type===0?C.fire:p.type===1?C.ice:'#e5bd55';
 if(!death){ellipse(c,p.x,p.y+2,20,5,'#344d4430');if(active){c.save();c.globalAlpha=.6;ellipse(c,p.x,p.y,25,6,co+'70');c.strokeStyle=co;c.lineWidth=2;c.beginPath();c.ellipse(p.x,p.y,25,6,0,0,TAU);c.stroke();c.restore();star(c,p.x,p.y-ph-14,5,co);}}
 drawCharacter(c,p,images,time,death);
 if(!death&&p.cast>0){const x=p.x+p.face*23,y=p.y-38;c.save();c.globalAlpha=p.cast/.22;star(c,x,y,20,co,6);c.restore();}
}
function projectiles(c,g,time){c.save();c.globalCompositeOperation='lighter';for(const s of g.shots){const color=s.element===0?'#fda34d':'#9de5ff';for(let i=s.trail.length-1;i>=0;i--){const a=s.trail[i];c.globalAlpha=(1-i/12)*.6;ellipse(c,a.x,a.y,(12-i*.65),(8-i*.4),color);}c.globalAlpha=1;c.shadowBlur=22;c.shadowColor=color;if(s.element===0){ellipse(c,s.x,s.y,11,8,'#ffd386');ellipse(c,s.x+s.vx/1000,s.y,6,4,'#fff9cf');}else{star(c,s.x,s.y,13,'#d6f8ff',4);c.strokeStyle='#66cce7';c.lineWidth=1;c.stroke();}}c.restore();}
export function createRenderer(canvas,images){const ctx=canvas.getContext('2d',{alpha:false});const bg=document.createElement('canvas');bg.width=W;bg.height=H+320;const bc=bg.getContext('2d');bc.translate(0,320);const reduced=window.matchMedia('(prefers-reduced-motion: reduce)'),coarse=window.matchMedia('(pointer: coarse)');let signature='',particles=[],view=null,sceneKey='',activeKey=-1;
 function event(e){if(e.kind==='respawn')view=null;const color=e.element===0?'#ffb263':e.element===1?'#a9e5ed':e.kind==='recover'?'#f5e4c2':'#e6c66c';let n=e.kind==='complete'?65:['activate','transform'].includes(e.kind)?23:e.kind==='collect'?14:e.kind==='cast'?8:e.kind==='land'?4:0;if(reduced.matches)n=Math.min(4,n);for(let i=0;i<n&&particles.length<150;i++){particles.push({x:e.x??W/2,y:e.y??330,vx:(rnd(i+performance.now())-.5)*180,vy:-40-rnd(i*3+performance.now())*180,life:.5+rnd(i)*.4,total:.9,size:2+rnd(i+8)*3,color});}}
 function draw(g,delta=1/60,ambientTime=0){const mode=g?.mode||'twins',reg=g?.level.region||0;const sig=mode+reg;if(sig!==signature){background(bc,mode,reg);signature=sig;}const ratio=Math.min(2,window.devicePixelRatio||1),rect=canvas.getBoundingClientRect(),width=Math.max(1,rect.width),height=Math.max(1,rect.height);
 const cw=Math.max(1,Math.round(width*ratio)),ch=Math.max(1,Math.round(height*ratio));if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;}
 const framing=cameraTarget(g,width,height,coarse.matches),key=g?g.level.id:'home';
 const reset=!view||sceneKey!==key||activeKey!==g?.active||view.width!==width||view.height!==height||Math.abs(view.zoom-framing.zoom)>.001;
 if(reset)view={...framing};else{const ease=reduced.matches?1:1-Math.exp(-12*Math.min(delta,.07));view.x+=(framing.x-view.x)*ease;view.y+=(framing.y-view.y)*ease;}
 if(sceneKey!==key)particles=[];sceneKey=key;activeKey=g?.active;
 const c=ctx,time=g?g.time:ambientTime;
 // Fill the actual viewport first; no letterbox, anisotropic scaling or fixed aspect ratio.
 c.setTransform(ratio,0,0,ratio,0,0);const sky=c.createLinearGradient(0,0,0,height);sky.addColorStop(0,(mode==='rabbit'?reg===2:reg===4)?'#7b96b1':'#cce5dc');sky.addColorStop(1,'#d4dfb9');c.fillStyle=sky;c.fillRect(0,0,width,height);
 c.setTransform(ratio*view.zoom,0,0,ratio*view.zoom,-view.x*ratio*view.zoom,-view.y*ratio*view.zoom);
 const parallaxX=view.x*.65;c.drawImage(bg,view.x-parallaxX,-320);
 const groundDepth=Math.max(200,view.y+view.worldHeight-FLOOR+80);
 if(!g){soil(c,{x:0,y:FLOOR,w:W,h:groundDepth},3);soil(c,{x:830,y:535,w:185,h:70},5);soil(c,{x:1090,y:425,w:260,h:90},7);flower(c,915,535,1.3);bunny(c,980,FLOOR,-1,false,time);player(c,{x:1160,y:FLOOR,type:0,vx:0,face:1,form:'human',squash:0},false,images,time,'twins');player(c,{x:1240,y:FLOOR,type:1,vx:0,face:1,form:'human',squash:0},false,images,time,'twins');return;}
 const l=g.level;
 for(const s of l.floor)soil(c,{...s,h:Math.max(s.h,groundDepth)},g.index+3);
 for(const s of l.platforms)if(!s.target||g.lit.includes(s.target)){if(s.kind==='frozen'){rr(c,s.x,s.y,s.w,s.h,10);c.fillStyle='#a5d9d8';c.fill();stroke(c,[[s.x+5,s.y+2],[s.x+s.w-5,s.y+2]],'#e8fff1',4);}else soil(c,{...s,h:Math.max(35,s.h)},g.index+11);}
 for(const s of l.bridges){if(gateOpen(g,s))plank(c,s);else{c.save();c.setLineDash([7,9]);stroke(c,[[s.x,s.y+6],[s.x+s.w,s.y+6]],'#8caa8b',2);c.restore();}}
 for(const s of l.movers){const m=moverAt(s,time);stroke(c,[[m.x+15,110],[m.x+15,m.y],[m.x+m.w-15,m.y],[m.x+m.w-15,110]],'#71846d55',2);plank(c,m);}
 for(const s of l.ice){rr(c,s.x,FLOOR-4,s.w,11,5);c.fillStyle='#b3ded8';c.fill();stroke(c,[[s.x+5,FLOOR-3],[s.x+s.w-8,FLOOR-3]],'#e7fbef',2);}
 for(const s of l.pools)pool(c,s,time);
 for(const s of l.winds){c.save();c.globalAlpha=.4;for(let i=0;i<7;i++){const y=s.y+s.h-((time*60+i*45)%s.h);stroke(c,[[s.x+15+(i%3)*32,y+18],[s.x+30+(i%3)*32,y],[s.x+20+(i%3)*32,y-15]],'#f1f5d4',2);}c.restore();leaf(c,s.x+s.w/2,FLOOR-14,14,'#91af74',-1);}
 for(const s of l.gates)obstacle(c,s,g,time);
 for(const s of l.plates){const down=g.plateDown.includes(s.id);rr(c,s.x-s.w/2,s.y-7+(down?4:0),s.w,9,5);c.fillStyle=down?'#e0c675':'#9caa72';c.fill();leaf(c,s.x,s.y-7+(down?4:0),13,'#f7edbd');}
 for(const v of l.levers){const on=g.latched.includes(v.id);c.fillStyle='#8a7e5a';rr(c,v.x-15,v.y-20,30,20,6);c.fill();stroke(c,[[v.x,v.y-15],[v.x+(on?12:-12),v.y-45]],'#776448',7);ellipse(c,v.x+(on?12:-12),v.y-45,8,8,on?'#dac170':'#aebd87');if(v.auto){ellipse(c,v.x,v.y-61,7,9,on?'#ffe7a0':'#d9d6a9');}else{const p=g.players[g.active];if(Math.abs(p.x-v.x)<55&&Math.abs(p.y-v.y)<10&&!on)label(c,p.form==='bunny'?'人形才能拉动':'技能 · 拉动',v.x,v.y-72,13,'#41654e');}}
 for(const m of l.mirrors){c.save();c.translate(m.x,m.y);c.rotate(Math.PI/4);rr(c,-13,-23,26,46,7);c.fillStyle='#a4b8ba';c.fill();stroke(c,[[-8,-16],[9,17]],'#eff9ef',4);c.restore();}
 for(const s of g.crates)crate(c,s);
 for(const d of l.doors)door(c,d,!d.target||g.lit.includes(d.target),time);
 for(const t of l.targets)target(c,t,g.lit.includes(t.id),time);
 for(const s of l.items)if(!g.collected.includes(s.id)){const y=s.y+Math.sin(time*2.5+s.x)*3;if(s.type==='carrot')carrot(c,s.x,y);else if(s.type==='key'){ellipse(c,s.x-4,y,6,6,'#e9c16d');stroke(c,[[s.x+1,y],[s.x+17,y],[s.x+17,y+5]],'#e9c16d',4);}else{const co=s.type==='gem0'?'#ee9b6b':s.type==='gem1'?'#8dd1db':'#edcb76';star(c,s.x,y,11,co,s.type==='star'?5:4);star(c,s.x-2,y-3,4,'#fff3d2');}}
 g.players.forEach((p,i)=>{if(g.death?.index!==i)player(c,p,i===g.active,images,time,g.mode);});
 if(g.death)player(c,g.players[g.death.index],false,images,time,g.mode,g.death);
 projectiles(c,g,time);
 for(const p of particles){p.life-=delta;p.x+=p.vx*delta;p.y+=p.vy*delta;p.vy+=220*delta;c.globalAlpha=Math.max(0,p.life/p.total);star(c,p.x,p.y,p.size,p.color,4);}c.globalAlpha=1;particles=particles.filter(p=>p.life>0);
 // Foreground stays below the route, keeping every landing edge readable.
 for(let i=0;i<14;i++)leaf(c,view.x+(i+.2)*view.worldWidth/13,view.y+view.worldHeight-(5+rnd(i+3)*16)/view.zoom,(22+rnd(i+9)*22)/view.zoom,'#477451',-.5+rnd(i));
 }
 return {draw,event,get view(){return view?{...view}:null;}};
}
