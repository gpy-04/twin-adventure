import {W,H,FLOOR,REGIONS,GARDENS} from './levels.js?v=20261226-1';
import {heightOf,gateOpen,moverAt,powered} from './world.js?v=20261226-1';
const TAU=Math.PI*2;
const grassTuftSprites=new Map();
const C={ink:'#305143',grass:'#7da75b',cream:'#fff9e7',fire:'#f48351',ice:'#63bed6'};
const rnd=n=>{let x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const THEME_ALIASES={leaf:'forest',ice:'creek',gear:'workshop',wind:'cloud',prism:'crystal',star:'moon'};
const normalizeTheme=value=>THEME_ALIASES[value]||(THEMES[value]?value:'forest');
const THEMES={
 forest:{sky:'#cce5dc',haze:'#e7eed5',top:'#a6c478',edge:'#62834c',body:'#987c53',shade:'#596247'},
 creek:{sky:'#c3e4e8',haze:'#e9f3e1',top:'#a1ceba',edge:'#568f88',body:'#94b6b0',shade:'#4f767e'},
 workshop:{sky:'#d0b58e',haze:'#f5e3b7',top:'#edc98a',edge:'#9c7547',body:'#ae8252',shade:'#634e3e'},
 cloud:{sky:'#a9cce8',haze:'#eff4f3',top:'#fff9e7',edge:'#c2d9e6',body:'#b1c5d9',shade:'#728fae'},
 crystal:{sky:'#353e66',haze:'#8b8bb6',top:'#b2dce2',edge:'#7185bc',body:'#79739c',shade:'#494966'},
 sunset:{sky:'#e8b39f',haze:'#f6e3b5',top:'#f4da9e',edge:'#c39b65',body:'#b89073',shade:'#795f64'},
 garden:{sky:'#e3ecd0',haze:'#fff2d2',top:'#bed690',edge:'#7b9d58',body:'#b49a71',shade:'#7b6d50'},
 hollow:{sky:'#ac8b64',haze:'#edcd98',top:'#d7b177',edge:'#987044',body:'#b08a5b',shade:'#68513c'},
 moon:{sky:'#596286',haze:'#b9b9cf',top:'#c1d7ca',edge:'#8caaa4',body:'#8585a6',shade:'#535b7a'}
};
const themeFor=(mode,r)=> (mode==='rabbit'?['garden','hollow','moon']:['forest','creek','workshop','cloud','crystal','sunset'])[r]||'forest';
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
function background(c,mode,region,index=0,images={},overrideTheme=null,overrideArt=null,drawWidth=W){
 const theme=overrideTheme||themeFor(mode,region),candidate=overrideArt?images[overrideArt]:null,art=candidate?.complete&&candidate.naturalWidth?candidate:images['chapter-'+theme];
 if(art?.complete&&art.naturalWidth){
  c.save();c.drawImage(art,0,0,drawWidth,H);
  const grade=c.createLinearGradient(0,0,0,H);grade.addColorStop(0,'#15243208');grade.addColorStop(.58,'#21303b04');grade.addColorStop(1,'#172a3b22');c.fillStyle=grade;c.fillRect(0,0,drawWidth,H);
  const vignette=c.createRadialGradient(drawWidth*.5,H*.44,120,drawWidth*.5,H*.48,drawWidth*.82);vignette.addColorStop(0,'#15202a00');vignette.addColorStop(1,'#14233118');c.fillStyle=vignette;c.fillRect(0,0,drawWidth,H);c.restore();return;
 }
 const scale=drawWidth/1440;c.save();c.scale(scale,1);
 if(theme!=='forest'){themedBackground(c,theme,index);c.restore();return;}
 const offset=(index%5-2)*65;
 const night=mode==='rabbit'?region===2:region===4;const sky=c.createLinearGradient(0,0,0,H);sky.addColorStop(0,night?'#7b96b1':'#cce5dc');sky.addColorStop(.65,night?'#b9d0cc':'#edf0d7');sky.addColorStop(1,'#d4dfb9');c.fillStyle=sky;c.fillRect(0,-320,W,H+320);
 ellipse(c,1080,170,night?46:72,night?46:72,night?'#f4f0cc':'#fff7d080');
 hill(c,night?'#8eabb2':'#b9d4bf',490,4+index);hill(c,night?'#7c9eaa':'#9fc4b0',560,9+index);
 for(let i=0;i<16;i++){const x=i*113-50,y=-350,w=24+rnd(i+41)*32;trunk(c,x,y,w,900+rnd(i)*100,night?'#73979a55':'#7eac9c40');for(let j=0;j<4;j++)ellipse(c,x+(j-1.5)*50,250-rnd(i+j)*230,50,75,night?'#8ba8a455':'#add0b666');}
 // Soft light beams remain behind every collidable object.
 c.save();c.globalAlpha=night?.06:.14;c.fillStyle='#fff8c5';for(let i=0;i<4;i++){c.beginPath();c.moveTo(930+i*170,-320);c.lineTo(1020+i*170,-320);c.lineTo(330+i*170,H);c.lineTo(250+i*170,H);c.fill();}c.restore();
 for(let i=0;i<12;i++)bush(c,i*145-20,635,100,night?'#709c8c':'#89b28a',i);
 // One grounded treehouse acts as the visual landmark.
 trunk(c,750+offset,-320,112,990, '#7c7654',true);
 for(let i=0;i<9;i++)bush(c,690+offset+(i%3)*85,110+Math.floor(i/3)*55,115,['#70926a','#668862','#91ac76'][i%3],i+index);
 treehouse(c,787+offset,330+index%3*25,night);
 if(index%2){stroke(c,[[120,360],[440,415]],'#72927666',4);for(let i=0;i<5;i++)leaf(c,150+i*60,370+i*10,19,'#88a97988',.6);}
 for(let i=0;i<9;i++)leaf(c,160*i+30,25+rnd(i)*48,65+rnd(i+2)*30,['#567b59','#658d61','#759b68'][i%3],-.4+rnd(i));
 const fog=c.createLinearGradient(0,470,0,670);fog.addColorStop(0,'#e0e5c500');fog.addColorStop(1,night?'#c6dfd94d':'#e5edcd5c');c.fillStyle=fog;c.fillRect(0,470,W,220);
 c.restore();
}
const BACKDROP_THEMES=['forest','creek','workshop','cloud','crystal','sunset','garden','hollow','moon'];
function mapBackdropSegments(g,mode,region){
 const l=g?.level,sequence=mode==='rabbit'?['garden','hollow','moon']:['forest','creek','workshop','cloud','crystal','sunset'];
 const fallback=themeFor(mode,region),next=sequence[(Math.max(0,region)+1)%sequence.length];
 const xs=[...(l?.spawns||[]).map(s=>s.x),...(l?.doors||[]).map(s=>s.x),...(l?.trail||[]).map(s=>s.x),...(l?.platforms||[]).filter(s=>s.trail).map(s=>s.x+s.w/2)];
 const min=Math.min(...(xs.length?xs:[0,W*.25])),max=Math.max(...(xs.length?xs:[W*.75,W*.75]));
 const automatic=clamp(min+(max-min)*(.46+((l?.index||0)%3)*.04),W*.28,W*.72);
 const authored=Array.isArray(l?.mapSegments)?l.mapSegments:[];
 const raw=authored.length>=2?authored:[{id:'start',theme:fallback,label:'起点'},{id:'deep',theme:next,label:'远方',at:automatic}];
 const normalizeArt=(item,i)=>{if(item.art&&/^chapter-[a-z0-9-]+$/.test(item.art))return item.art;const theme=item.theme||fallback;if(theme==='forest')return `chapter-forest-${((l?.index??0)%5)+1}-single`;if(theme==='creek')return 'chapter-creek-wonder';return `chapter-${theme}`;};
 const themeForSegment=value=>({leaf:'forest',prism:'crystal',wind:'cloud',star:'moon',ice:'creek',gear:'workshop'}[value]||value);
 const validTheme=value=>{const mapped=themeForSegment(value);return BACKDROP_THEMES.includes(mapped)?mapped:fallback;};
 const out=[{...raw[0],at:0,theme:validTheme(raw[0]?.theme)||fallback,art:normalizeArt(raw[0],0)}];
 for(let i=1;i<raw.length;i++){const item=raw[i]||{},transitionItem=item.transitionItemId&&l?.items?.find(s=>s.id===item.transitionItemId),rawAt=Number(transitionItem?.x??item.at??item.x),at=Number.isFinite(rawAt)?(transitionItem?rawAt:rawAt>0&&rawAt<=1?rawAt*W:rawAt):automatic,theme=validTheme(item.theme)||next;out.push({...item,at:clamp(at,120,W-120),theme,art:normalizeArt(item,i)});}
 out.sort((a,b)=>a.at-b.at);if(out[0].at!==0)out.unshift({id:'start',theme:fallback,label:'起点',at:0});
 return out.filter((s,i)=>i===0||s.at-out[i-1].at>=220).slice(0,4);
}
function tint(hex,alpha){const h=String(hex||'#ffffff').replace('#','');const v=h.length===3?h.split('').map(c=>c+c).join(''):h;const n=parseInt(v.slice(0,6),16)||0xffffff;return `rgba(${n>>16},${n>>8&255},${n&255},${alpha})`;}
function paintBackdrop(c,mode,region,index,images,segments){
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H+320);
 const base=THEMES[segments[0]?.theme||themeFor(mode,region)],sky=c.createLinearGradient(0,0,0,H+320);sky.addColorStop(0,base.sky);sky.addColorStop(1,base.haze);c.fillStyle=sky;c.fillRect(0,0,W,H+320);
 const seams=segments.slice(1).map((segment,i)=>{const previous=segments[i],previousEnd=segments[i+1]?.at??W,nextEnd=segments[i+2]?.at??W;return {x:segment.at,fade:Math.min(170,(previousEnd-previous.at)*.2,(nextEnd-segment.at)*.2)};});
 const layers=[];
 for(let i=0;i<segments.length;i++){const segment=segments[i],start=segment.at,end=segments[i+1]?.at??W,fadeIn=i?seams[i-1].fade:0,fadeOut=i<seams.length?seams[i].fade:0,drawStart=Math.max(0,start-fadeIn),drawEnd=Math.min(W,end+fadeOut),width=Math.max(1,Math.ceil(drawEnd-drawStart));const layer=document.createElement('canvas');layer.width=width;layer.height=H+320;const lc=layer.getContext('2d');lc.translate(0,320);background(lc,mode,region,index+i,images,segment.theme,segment.art,width);const gradient=lc.createLinearGradient(0,0,width,0);if(fadeIn){gradient.addColorStop(0,'rgba(0,0,0,0)');gradient.addColorStop(Math.min(.48,2*fadeIn/width),'rgba(0,0,0,1)');}else gradient.addColorStop(0,'rgba(0,0,0,1)');if(fadeOut){gradient.addColorStop(Math.max(.52,1-2*fadeOut/width),'rgba(0,0,0,1)');gradient.addColorStop(1,'rgba(0,0,0,0)');}else gradient.addColorStop(1,'rgba(0,0,0,1)');lc.globalCompositeOperation='destination-in';lc.fillStyle=gradient;lc.fillRect(0,-320,width,H+320);lc.globalCompositeOperation='source-over';layers.push({layer,start:drawStart});}
 for(const {layer,start}of layers)c.drawImage(layer,start,0);
 for(let i=1;i<segments.length;i++){const x=segments[i].at,grad=c.createLinearGradient(x-130,0,x+130,0);grad.addColorStop(0,tint(THEMES[segments[i-1].theme]?.haze,.02));grad.addColorStop(.4,tint(THEMES[segments[i-1].theme]?.haze,.16));grad.addColorStop(.6,tint(THEMES[segments[i].theme]?.haze,.22));grad.addColorStop(1,tint(THEMES[segments[i].theme]?.haze,.02));c.fillStyle=grad;c.fillRect(x-130,0,260,H+320);}
 c.setTransform(1,0,0,1,0,0);
}
function crystal(c,x,y,w,h,color){c.fillStyle=color;c.beginPath();c.moveTo(x,y-h);c.lineTo(x+w*.55,y-h*.7);c.lineTo(x+w*.65,y);c.lineTo(x-w*.45,y);c.lineTo(x-w*.4,y-h*.65);c.closePath();c.fill();c.fillStyle='#ffffff24';c.beginPath();c.moveTo(x,y-h);c.lineTo(x+w*.15,y);c.lineTo(x-w*.45,y);c.closePath();c.fill();stroke(c,[[x,y-h],[x+w*.15,y]],'#e8f8ff4d',1.5);}
function gear(c,x,y,r,color){c.save();c.translate(x,y);c.strokeStyle=color;c.lineWidth=r*.25;c.beginPath();c.arc(0,0,r*.68,0,TAU);c.stroke();for(let j=0;j<12;j++){c.rotate(TAU/12);c.fillStyle=color;c.fillRect(-r*.09,r*.7,r*.18,r*.3);}ellipse(c,0,0,r*.18,r*.18,color);for(let j=0;j<6;j++){c.rotate(TAU/6);stroke(c,[[0,0],[0,r*.62]],color,r*.13);}c.restore();}
function cloud(c,x,y,w,color){ellipse(c,x,y,w*.5,w*.14,color);ellipse(c,x-w*.22,y-w*.08,w*.22,w*.18,color);ellipse(c,x+w*.08,y-w*.13,w*.26,w*.23,color);ellipse(c,x+w*.3,y-w*.03,w*.2,w*.13,color);}
function themedBackground(c,theme,index){const p=THEMES[theme],offset=(index%5-2)*65;
 const sky=c.createLinearGradient(0,-320,0,810);sky.addColorStop(0,p.sky);sky.addColorStop(1,p.haze);c.fillStyle=sky;c.fillRect(0,-320,W,H+320);
 if(theme==='creek'){
  ellipse(c,1120-offset,90,61,61,'#fff9d38c');hill(c,'#91b9ba',390,6);hill(c,'#77a6a7',520,12);
  for(let i=0;i<5;i++){const x=i*330-80+offset;rr(c,x,330-i%2*120,200,330,35);c.fillStyle=i%2?'#8fb6ab':'#a6c7b8';c.fill();const g=c.createLinearGradient(x+80,280,x+125,660);g.addColorStop(0,'#d5efdfaa');g.addColorStop(1,'#c4e7df22');c.fillStyle=g;c.fillRect(x+65,340-i%2*120,54,330);for(let k=0;k<3;k++)stroke(c,[[x+75+k*12,365-i%2*120],[x+80+k*12,620]],'#e4f7e94d',3);}
  c.fillStyle='#9acbc4';c.beginPath();c.moveTo(400,450);c.bezierCurveTo(1190,470,180,570,1440,650);c.lineTo(1440,730);c.bezierCurveTo(80,590,1060,500,400,450);c.fill();
  const x=1040+offset;c.fillStyle='#e3debd';c.beginPath();c.moveTo(x-42,470);c.lineTo(x-26,220);c.lineTo(x+26,220);c.lineTo(x+44,470);c.fill();stroke(c,[[x-36,360],[x+35,360]],'#7da49f',17);rr(c,x-37,200,74,39,8);c.fillStyle='#688d8c';c.fill();rr(c,x-18,206,36,25,5);c.fillStyle='#fff0bb';c.fill();stroke(c,[[x-48,200],[x+48,200]],'#527c7c',8);
 }else if(theme==='hollow'){
  // Organic roots, round burrows and mushroom shelves distinguish this from the workshop.
  const wall=c.createRadialGradient(700,300,40,700,300,900);wall.addColorStop(0,'#ead1a4');wall.addColorStop(1,'#856446');c.fillStyle=wall;c.fillRect(0,-320,W,1130);
  for(let i=0;i<9;i++){const x=i*205-100+offset;stroke(c,[[x,-320],[x+60,-20],[x-45,250],[x+25,650]],i%2?'#9c784b55':'#b28d5755',34+i%3*10);stroke(c,[[x+7,-300],[x+67,-20],[x-38,250]],'#e0bb7c33',7);}
  for(let i=0;i<3;i++){const x=180+i*520+offset,y=390+i%2*170;ellipse(c,x,y,120,110,'#9c774e');ellipse(c,x,y+7,95,89,'#6c563f');ellipse(c,x-17,y-16,70,66,'#7b6749');stroke(c,[[x-91,y+52],[x+89,y+52]],'#c9a571',13);for(let j=0;j<4;j++)flower(c,x-78+j*51,y+51,.65,'#efcf85');}
  for(let i=0;i<5;i++){const x=65+i*330+offset,y=200+i%2*95;stroke(c,[[x,-320],[x,y]],'#b19b6977',2);ellipse(c,x,y,16,25,'#e9c582');ellipse(c,x-3,y-5,6,13,'#fff0b0');}
  for(let i=0;i<7;i++){const x=i*245-60,y=635;stroke(c,[[x,y],[x,y-55]],'#c7b583',13);ellipse(c,x,y-57,45,18,i%2?'#b18268':'#baa37b');ellipse(c,x-12,y-63,9,4,'#e4caa455');bush(c,x+80,y,50,'#8d965f',i);}
 }else if(theme==='workshop'){
  for(let i=0;i<12;i++){const x=i*142-80;trunk(c,x,-320,122,1040,i%2?'#8e714d33':'#b1946444');stroke(c,[[x+20,-290],[x+10,560]],'#6e573e15',4);}
  for(let i=0;i<3;i++){const x=180+i*490+offset;rr(c,x,50,175,260,[85,85,9,9]);c.fillStyle='#f8e5b3';c.fill();rr(c,x+13,65,149,228,[75,75,5,5]);c.fillStyle='#bcd4ba';c.fill();stroke(c,[[x+88,66],[x+88,292]],'#a48759',9);stroke(c,[[x+15,196],[x+160,196]],'#a48759',8);}
  stroke(c,[[0,372],[1440,372]],'#866a47',20);stroke(c,[[0,360],[1440,360]],'#d3b07b',6);
  for(const [x,y,r]of[[430+offset,340,95],[575+offset,410,67],[1090-offset,442,110]])gear(c,x,y,r,'#9b825755');
  for(let i=0;i<5;i++){const x=170+i*290;stroke(c,[[x,-320],[x,65+(i%2)*80]],'#765c4477',3);ellipse(c,x,90+(i%2)*80,21,29,'#e3b76f');ellipse(c,x,90+(i%2)*80,11,20,'#ffe6a6');}
  if(theme==='hollow'){for(let i=0;i<3;i++){const x=220+i*540;ellipse(c,x,610,105,90,'#8c724e');ellipse(c,x,625,75,71,'#67563e');bush(c,x-90,628,70,'#8b9a5d',i);}}
  else for(let i=0;i<7;i++){rr(c,85+i*220,520,130,100,9);c.fillStyle='#ac8d5a55';c.fill();stroke(c,[[92+i*220,535],[202+i*220,605]],'#e0be7b44',9);}
 }else if(theme==='cloud'){
  ellipse(c,1120-offset,30,65,65,'#fff4cc');for(let i=0;i<10;i++)cloud(c,i*205-100,160+(i%3)*140,220+rnd(i)*160,i%2?'#f7f6e599':'#dae9edaa');
  for(let i=0;i<4;i++){const x=130+i*410+offset,y=380+(i%2)*120;c.fillStyle='#a4b6bf';c.beginPath();c.moveTo(x-100,y);c.lineTo(x+105,y);c.lineTo(x+35,y+95);c.lineTo(x-25,y+120);c.closePath();c.fill();cloud(c,x,y,260,'#ecf1e4');stroke(c,[[x,y],[x,y+150]],'#91a9b8',2);c.fillStyle='#d5b679';c.beginPath();c.moveTo(x-17,y+165);c.quadraticCurveTo(x-13,y+127,x,y+127);c.quadraticCurveTo(x+13,y+127,x+17,y+165);c.closePath();c.fill();ellipse(c,x,y+167,21,5,'#ad9164');}
 }else if(theme==='crystal'){
  hill(c,'#666e95',430,5);hill(c,'#525e83',560,8);
  for(let i=0;i<15;i++){const x=i*115-35,h=90+rnd(i+10)*250;c.fillStyle=i%2?'#454c74':'#4b537d';c.beginPath();c.moveTo(x-80,-320);c.lineTo(x+120,-320);c.lineTo(x+55,h-190);c.lineTo(x+8,h-90);c.closePath();c.fill();}
  for(let i=0;i<12;i++)crystal(c,70+i*130+offset*.5,660,35+rnd(i)*35,110+rnd(i+4)*190,['#8b95be','#798fb2','#a6a3c4'][i%3]);
  for(let i=0;i<32;i++)star(c,rnd(i+3)*W,rnd(i+70)*580,1+rnd(i)*2,'#d8e4ec88');ellipse(c,1060,610,170,19,'#abcfdf22');
 }else if(theme==='sunset'){
  ellipse(c,1060-offset,130,100,100,'#fff0b7');hill(c,'#c5aca5',420,4);hill(c,'#bca3a0',530,12);
  for(let i=0;i<6;i++){const x=i*290-40+offset;c.fillStyle='#a9928a';c.fillRect(x,430,60,240);c.fillRect(x-10,413,280,28);c.strokeStyle='#a9928a';c.lineWidth=27;c.beginPath();c.arc(x+150,538,92,Math.PI,0);c.stroke();}
  for(let i=0;i<16;i++){const x=50+i*98,y=55+Math.sin(i*.5)*35;star(c,x,y,4,'#fff5cc');if(i)stroke(c,[[x-98,55+Math.sin((i-1)*.5)*35],[x,y]],'#f8e5bd55',1);}
 }else if(theme==='garden'){
  ellipse(c,1080,90,60,60,'#fff9d5');hill(c,'#c4d9a6',460,3);hill(c,'#b0c890',570,7);
  for(let i=0;i<20;i++){const x=i*83-20;stroke(c,[[x,520],[x,630]],'#b6ab7977',15);}stroke(c,[[0,550],[W,550]],'#b6ab7977',9);
  for(let i=0;i<5;i++){const x=190+i*320+offset;ellipse(c,x,630,100,18,'#b5b484');for(let j=0;j<4;j++){carrot(c,x-55+j*35,610);leaf(c,x-55+j*35,590,24,'#93af65',-.4);}}
  for(let i=0;i<7;i++){const x=90+i*240;leaf(c,x,405+(i%2)*90,90,'#a0b87755',-.7);flower(c,x,625,2.5,'#fff1bd');}
 }else if(theme==='moon'){
  ellipse(c,1050-offset,60,70,70,'#f2ead0');ellipse(c,1074-offset,43,62,62,p.sky);
  for(let i=0;i<35;i++)star(c,rnd(i+5)*W,-110+rnd(i+30)*500,1+rnd(i)*2,'#f8edc5bb');hill(c,'#737f9d',500,11);hill(c,'#687a91',575,15);
  ellipse(c,760,650,810,110,'#9eafb9');for(let i=0;i<9;i++){const x=90+i*180+offset;stroke(c,[[x-45,608+i%3*14],[x+55,608+i%3*14]],'#d3dace55',2);ellipse(c,x,640,57,13,'#889e91');flower(c,x,640,1.2,'#e6d7e2');}
  for(let i=0;i<4;i++){const x=220+i*380;stroke(c,[[x,-320],[x,120+i%2*100]],'#adb8b16b',2);star(c,x,144+i%2*100,24,'#efdfad',5);}
 }
}
const texturePatterns=new WeakMap();
function texturePattern(c,im,x,y=x){
 if(!im?.complete||!im.naturalWidth)return null;
 let images=texturePatterns.get(c);if(!images){images=new WeakMap();texturePatterns.set(c,images);}
 let scales=images.get(im);if(!scales){scales=new Map();images.set(im,scales);}
 const key=x+':'+y;if(scales.has(key))return scales.get(key);
 const pattern=c.createPattern(im,'repeat');if(!pattern)return null;
 pattern.setTransform(new DOMMatrix().scale(x,y));scales.set(key,pattern);return pattern;
}
function texturedFace(c,s,theme,images){theme=normalizeTheme(theme);const {x,y,w,h}=s,seed=Math.floor(x*.31+y*1.7+w*.11),wood=['workshop','hollow'].includes(theme),key=wood?'wood_planks':theme==='creek'||theme==='crystal'||theme==='sunset'?'rock_face':'mossy_rock',im=images['tex-'+key];
 // PNG dimensions arrive before the pixels finish loading. createPattern returns
 // null during that interval; keep drawing the illustrated terrain until ready.
 const pattern=texturePattern(c,im,.44);if(!pattern)return false;
 const p=THEMES[theme];c.save();c.shadowColor='#1d272f66';c.shadowBlur=13;c.shadowOffsetY=9;rr(c,x,y,w,h,Math.min(10,h/3));c.fillStyle=p.shade;c.fill();c.restore();
 c.save();rr(c,x,y,w,h,Math.min(10,h/3));c.clip();c.fillStyle=pattern;c.fillRect(x,y,w,h);
 const shade=c.createLinearGradient(0,y,0,y+h);shade.addColorStop(0,'#131e2312');shade.addColorStop(.2,'#17212522');shade.addColorStop(1,'#101c2a99');c.fillStyle=shade;c.fillRect(x,y,w,h);if(['moon','crystal'].includes(theme)){c.fillStyle=theme==='moon'?'#8da2bd33':'#6872a74d';c.fillRect(x,y,w,h);}c.restore();
 // A receding top surface and dark side form a thick cutaway; the collision edge remains y.
 c.save();c.beginPath();c.moveTo(x,y+1);c.lineTo(x+12,y-16);c.lineTo(x+w-12,y-16);c.lineTo(x+w,y+1);c.closePath();c.clip();
 if(['forest','garden','creek'].includes(theme)){
  // Forest ground uses a fresh green turf cap. The old autumn-leaf tile made
  // every grassy ledge look pale and gravelly under the new foliage.
  const turf=c.createLinearGradient(0,y-17,0,y+5),colors=theme==='creek'?['#a4c985','#74aa68','#4f8157']:theme==='garden'?['#b7d77d','#85b85e','#59884c']:['#a9c978','#78a95b','#4e7b47'];
  turf.addColorStop(0,colors[0]);turf.addColorStop(.52,colors[1]);turf.addColorStop(1,colors[2]);c.fillStyle=turf;c.fillRect(x,y-18,w,23);
  c.globalAlpha=.3;
  for(let i=0;i<w/34;i++){const px=x+12+i*34+rnd(i+seed)*13,py=y-12+rnd(i+seed*2)*8;ellipse(c,px,py,4+rnd(i+seed)*5,1.3+rnd(i+seed+4)*1.6,i%3?'#d0e398':'#436e45');}
  c.globalAlpha=1;
 }else{
  const topIm=images['tex-'+(wood?'wood_planks':key)],pat=texturePattern(c,topIm,.35,.17);if(pat){c.fillStyle=pat;c.fillRect(x,y-18,w,23);}c.fillStyle='#e3edcc26';c.fillRect(x,y-18,w,23);
 }
 c.restore();
 stroke(c,[[x+2,y+1],[x+w-2,y+1]],wood?'#e3bd8299':'#d5ddc77a',2);stroke(c,[[x+w-3,y+4],[x+w-3,y+h-8]],'#17212e55',4);
 if(!wood&&h<90&&images['prop-rock']?.naturalWidth){const rock=images['prop-rock'];c.save();c.globalAlpha=.9;c.drawImage(rock,x+w-32,y+6,28,21);c.restore();}
 return true;
}
function surface(c,s,l,seed,images={}){
 const theme=normalizeTheme(l.theme||'forest'),p=THEMES[theme],{x,y,w,h}=s;let painted=theme!=='cloud'&&texturedFace(c,s,theme,images);
 if(!painted&&(theme==='forest'||theme==='garden')){soil(c,s,seed,theme);painted=true;}
 else if(!painted&&(theme==='workshop'||theme==='hollow')){plank(c,{...s,h:Math.max(h,38)});if(h>80)for(let k=55;k<h;k+=55)stroke(c,[[x+4,y+k],[x+w-4,y+k]],'#634d3d66',3);painted=true;}
 else if(!painted){
  c.save();c.shadowColor=p.shade+'66';c.shadowBlur=14;c.shadowOffsetY=9;const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,p.body);g.addColorStop(1,p.shade);rr(c,x,y,w,h,Math.min(16,h/2));c.fillStyle=g;c.fill();c.restore();
  c.save();rr(c,x,y,w,h,Math.min(16,h/2));c.clip();for(let i=0;i<w/55;i++){const px=x+i*55,py=y+18+rnd(i+seed)*Math.max(15,h-28);if(theme==='crystal')crystal(c,px,py,22,30,p.edge+'80');else stroke(c,[[px,py],[px+28,py+3],[px+39,py-6]],p.shade+'66',2);}c.restore();
  rr(c,x-1,y-5,w+2,17,8);c.fillStyle=p.edge;c.fill();rr(c,x+2,y-5,w-4,9,7);c.fillStyle=p.top;c.fill();stroke(c,[[x+9,y-4],[x+w-9,y-4]],'#fff9df88',2);
  if(theme==='cloud')for(let i=0;i<w/45;i++)ellipse(c,x+20+i*45,y+2,24,9,p.top);
  if(theme==='crystal'&&w<400)crystal(c,x+17,y-5,8,16,'#bddee1');
  if(theme==='moon'&&w<400)flower(c,x+22,y-6,.75,'#e2cadb');painted=true;
 }
 if(painted)decorateTerrainTop(c,s,theme,seed);
}
function grassBlade(c,x,base,height,lean,width,color,highlight=false){
 c.beginPath();c.moveTo(x-width*.48,base);c.bezierCurveTo(x-width*.85,base-height*.2,x+lean-width*.62,base-height*.72,x+lean,base-height);c.bezierCurveTo(x+lean+width*.52,base-height*.72,x+width*.82,base-height*.2,x+width*.48,base);c.closePath();c.fillStyle=color;c.fill();
 if(highlight){c.beginPath();c.moveTo(x,base-1);c.quadraticCurveTo(x+lean*.4,base-height*.55,x+lean,base-height+2);c.strokeStyle='#e2f1aa88';c.lineWidth=Math.max(.7,width*.12);c.lineCap='round';c.stroke();}
}
function paintGrassTuft(c,x,y,seed,palette){
 c.save();
 // A low, connected canopy fills the gaps between tufts; individual leaves
 // and blades then break up its edge so it reads as living turf, not a stripe.
 c.globalAlpha=.27;ellipse(c,x,y+4,42,7,'#274d3c');c.globalAlpha=1;
 c.fillStyle=palette[0];c.beginPath();c.moveTo(x-47,y+3);
 for(let i=0;i<10;i++){const px=x-47+i*10,crest=y-1-rnd(seed+i*4.1)*8;c.quadraticCurveTo(px+5,crest,px+10,y+2+rnd(seed+i*6.7)*3);}
 c.lineTo(x+47,y+7);c.lineTo(x-47,y+7);c.closePath();c.fill();
 // A few rounded upright blades lift the silhouette without making a spiky
 // fence. The softer back row stays lower than the children’s feet.
 for(let i=0;i<5;i++){
  const offset=(rnd(seed+i*7.1)-.5)*66,height=10+rnd(seed+i*11.3)*11,lean=(rnd(seed+i*13.7)-.5)*12,width=11+rnd(seed+i*17.9)*6;
  grassBlade(c,x+offset,y+4,height,lean,width,i%2?palette[1]:palette[0],i===2);
 }
 // Upright leaves overlap like a meadow canopy. The curved silhouettes stay
 // broad and rounded, while the shaded lower layer keeps the turf grounded.
 for(let i=0;i<11;i++){
  const t=i/10,offset=(t-.5)*74+(rnd(seed+i*19.1)-.5)*9,side=t-.5;
  const length=9+rnd(seed+i*23.7)*6,angle=Math.PI/2+side*.92+(rnd(seed+i*29.3)-.5)*.22;
  const py=y+7-rnd(seed+i*33.1)*6,color=i%6===0?palette[0]:i%5===0?palette[2]:palette[1];
  leaf(c,x+offset,py,length,color,angle);
 }
 // A low rim of side leaves softens the joins between neighbouring tufts.
 for(let i=0;i<4;i++){const side=i<2?-1:1,offset=side*(14+(i%2)*12),length=9+rnd(seed+i*41)*5;leaf(c,x+offset,y+5,length,i%2?palette[0]:palette[1],side*(.45+rnd(seed+i*43)*.35));}
 for(let i=0;i<3;i++){const bx=x-20+i*20,lean=(rnd(seed+i*37)-.5)*6,h=8+rnd(seed+i*41)*8;c.strokeStyle=i%2?'#e4f2b566':'#f4f0b455';c.lineWidth=.9;c.lineCap='round';c.beginPath();c.moveTo(bx,y+2);c.quadraticCurveTo(bx+lean*.35,y-h*.5,bx+lean,y-h);c.stroke();}
 c.restore();
}
function grassTuft(c,x,y,scale,seed,palette){
 const variant=Math.floor(rnd(seed)*5),key=palette.join(':')+':'+variant;let sprite=grassTuftSprites.get(key);
 if(!sprite){sprite=document.createElement('canvas');sprite.width=96;sprite.height=80;paintGrassTuft(sprite.getContext('2d'),48,72,variant*131+17,palette);grassTuftSprites.set(key,sprite);}
 c.drawImage(sprite,x-48*scale,y-72*scale,96*scale,80*scale);
}
function decorateTerrainTop(c,s,theme,seed){
 theme=normalizeTheme(theme);const {x,y,w,h}=s;if(w<28||h<18)return;
 const palette={forest:['#78a85a','#91bd69','#d5e8a0','#fff1be'],garden:['#82ad58','#acd275','#f5c5cf','#fff0ba'],creek:['#67aa9b','#88cbb0','#bce8df','#eef9dd'],workshop:['#809b59','#a6bb6a','#e6d195','#f6df9f'],cloud:['#9fbdba','#c3d7cb','#e8f1dc','#fff5cf'],crystal:['#798bb2','#a1c2c6','#d8d6ef','#f5e7ff'],sunset:['#91a45c','#d0ae62','#f5b36b','#ffe1a2'],hollow:['#829c57','#b1b96d','#e9c789','#f3e8a8'],moon:['#7eaa9b','#a9cec0','#c7e4dc','#f8e6b7']}[theme];
 const step=w>500?25:w>180?29:Math.max(24,w/Math.max(1,Math.floor(w/32)));
 c.save();c.fillStyle=palette[0];c.beginPath();c.moveTo(x,y+3);c.lineTo(x+w,y+3);for(let px=w;px>=0;px-=step/2){const lobe=2.5+rnd(px+seed*3)*3.5;c.quadraticCurveTo(x+px-step*.22,y+7+lobe,x+Math.max(0,px-step/2),y+4);}c.closePath();c.fill();
 c.globalAlpha=.72;stroke(c,[[x+8,y+2],[x+w-8,y+2]],palette[2],1.5);c.globalAlpha=1;
 const count=Math.max(1,Math.floor(w/step));
 for(let i=0;i<=count;i++){const px=x+9+i*step,choice=rnd(seed*7+i*17.31),lean=(rnd(seed+i*5.13)-.5)*5;
  if(w<180){
   // Tiny pads keep their middle clear for feet and readable landings.
   if((i===0||i===count)&&w>=76)grassTuft(c,px+lean,y+3,.48+rnd(seed+i)*.1,seed+i*31,palette);
  }else{
   const scale=w>500?.88+rnd(seed+i)*.3:.63+rnd(seed+i)*.17;grassTuft(c,px+lean,y+3,scale,seed+i*31,palette);
  }
  if(choice>.81&&w>150){const fx=clamp(px+step*.34,x+16,x+w-16),scale=.48+rnd(seed+i+32)*.17;stroke(c,[[fx,y+3],[fx+1,y-10*scale]],palette[0],1.5);for(let petal=0;petal<5;petal++){const a=petal*TAU/5;ellipse(c,fx+Math.cos(a)*4*scale,y-11*scale+Math.sin(a)*4*scale,2.5*scale,2.5*scale,palette[2]);}ellipse(c,fx,y-11*scale,1.7*scale,1.7*scale,palette[3]);}
  if(choice<.055&&w>150){const mx=clamp(px+step*.48,x+18,x+w-18),cap=theme==='moon'?'#dce8dc':palette[2];ellipse(c,mx,y+4,6,2.4,palette[0]);ellipse(c,mx-2,y-2,3.5,4.5,cap);ellipse(c,mx+3,y-2,3.5,4.5,palette[3]);stroke(c,[[mx,y+1],[mx,y+5]],'#fff7d477',.8);}
 }
 if(w>=100){for(const [side,px]of[['left',x+13],['right',x+w-13]]){const score=rnd(seed+(side==='left'?71:149));if(score>.12){const scale=w<180?.55:.8;grassTuft(c,px,y+3,scale,seed+(side==='left'?71:149),palette);if(score>.56)flower(c,px,y+3,.62,score>.84?palette[3]:palette[2]);}}}
 for(let i=0;i<Math.min(9,Math.floor(w/70));i++){const px=x+20+i*67+rnd(seed+i)*12,py=y+Math.min(h-3,18+rnd(seed+i*2)*Math.max(0,h-24));if(py>y+8)ellipse(c,px,py,2+rnd(i+seed)*2,1.2,'#e3d1a052');}
 c.restore();
}
function wonderPlatform(c,s,l,time){
 const palettes={leaf:['#c5dd91','#84ad69','#456b52'],ice:['#e5fff6','#91d2dc','#598da5'],gear:['#ffe0a1','#ca9a57','#745c4b'],cloud:['#f6f7ef','#c4d9dd','#718da2'],prism:['#f2d7ff','#ae91d5','#6e6795'],star:['#fff0b2','#e1b45d','#956c47'],moon:['#f4d8ee','#ce9fd4','#765a8d']};
 const p=palettes[s.kind]||palettes.star,x=s.x,y=s.y,w=s.w,h=s.h,glow=.55+.18*Math.sin(time*3+s.x*.01);
 c.save();c.globalAlpha=.28;c.fillStyle='#102638';c.beginPath();c.ellipse(x+w/2,y+h+15,w*.58,8,0,0,TAU);c.fill();
 const side=c.createLinearGradient(0,y,0,y+h+13);side.addColorStop(0,p[1]);side.addColorStop(1,p[2]);c.fillStyle=side;c.strokeStyle='#273f4566';c.lineWidth=2;c.beginPath();c.moveTo(x,y+8);c.lineTo(x+w,y+8);c.lineTo(x+w+7,y+h+8);c.lineTo(x+6,y+h+13);c.closePath();c.fill();c.stroke();
 const top=c.createLinearGradient(0,y-8,0,y+13);top.addColorStop(0,p[0]);top.addColorStop(1,p[1]);c.fillStyle=top;c.shadowColor=p[0];c.shadowBlur=15*glow;c.beginPath();c.roundRect(x,y-8,w,18,8);c.fill();c.shadowBlur=0;c.strokeStyle='#fff9e2bb';c.lineWidth=2;c.stroke();
 if(s.kind==='leaf'){for(let i=0;i<3;i++){const px=x+w*(.25+i*.25);c.fillStyle=i%2?'#dff19a':'#94d486';c.beginPath();c.ellipse(px,y-10,7,14,-.5+i*.5,0,TAU);c.fill();}}
 else if(s.kind==='ice'||s.kind==='prism'){c.globalAlpha=.56;c.strokeStyle='#ffffff';c.lineWidth=1.5;c.beginPath();for(let i=1;i<4;i++){const px=x+w*i/4;c.moveTo(px,y-4);c.lineTo(px+(i%2?9:-7),y+8);}c.stroke();c.globalAlpha=1;}
 else if(s.kind==='gear'){c.globalAlpha=.74;c.strokeStyle='#fff1c4';c.lineWidth=2;c.beginPath();c.arc(x+w/2,y,Math.min(18,w*.14),0,TAU);c.moveTo(x+w/2-12,y);c.lineTo(x+w/2+12,y);c.moveTo(x+w/2,y-12);c.lineTo(x+w/2,y+12);c.stroke();c.globalAlpha=1;}
 else if(s.kind==='cloud'){for(let i=0;i<3;i++){c.fillStyle='#fbfff6';c.beginPath();c.ellipse(x+w*(.22+i*.28),y+7,15,6,0,0,TAU);c.fill();}}
 else{for(let i=0;i<3;i++)star(c,x+w*(.2+i*.3),y+2,4,i%2?'#fff9dc':'#ffe18a',5);}
 c.restore();
}
function themeAt(segments,x,fallback){let theme=fallback;for(const segment of segments||[])if(x>=segment.at)theme=segment.theme;else break;return normalizeTheme(theme);}
function terrainLayer(c,l,g,depth,images,time=0,segments=[]){
 const fallback=normalizeTheme(l.theme||themeFor(l.mode,l.region));
 for(const s of l.floor){
  const cuts=[s.x,...(segments||[]).slice(1).map(segment=>segment.at).filter(at=>at>s.x&&at<s.x+s.w),s.x+s.w].sort((a,b)=>a-b);
  for(let i=0;i<cuts.length-1;i++){
   const a=cuts[i],b=cuts[i+1],pad=9,x=Math.max(s.x,a-(i?pad:0)),right=Math.min(s.x+s.w,b+(i<cuts.length-2?pad:0)),theme=themeAt(segments,(a+b)/2,fallback);
   surface(c,{...s,x,w:right-x,h:Math.max(s.h,depth)},{...l,theme},g.index+3+i,images);
  }
 }
 for(const s of l.platforms){if(s.stageId&&!g.collected.includes(s.stageId))continue;if(s.stageId){wonderPlatform(c,s,l,time);continue;}if(s.target&&!g.lit.includes(s.target)){const t=l.targets.find(t=>t.id===s.target);c.save();c.setLineDash([7,6]);c.strokeStyle=t?.element===0?'#cb985b88':'#88bdceaa';c.lineWidth=2;rr(c,s.x,s.y,s.w,s.h,8);c.stroke();c.restore();if(t?.utility){elementalSymbol(c,s.x+s.w/2,s.y+13,t.element,8);label(c,t.element===0?'木桥尚未展开':'冰阶尚未凝成',s.x+s.w/2,s.y-14,11,'#526759');}continue;}if(s.kind==='frozen'){rr(c,s.x,s.y,s.w,s.h,10);c.fillStyle='#a5d9d8';c.fill();stroke(c,[[s.x+5,s.y+2],[s.x+s.w-5,s.y+2]],'#e8fff1',4);}else if(s.kind==='drawbridge')plank(c,s);else{const theme=themeAt(segments,s.x+s.w*.5,fallback);surface(c,{...s,h:Math.max(44,s.h)},{...l,theme},g.index+11,images);}}
}
function terrainBreeze(c,l,g,time,view,segments,reduced,images){
 const fallback=normalizeTheme(l.theme||themeFor(l.mode,l.region)),floorSpans=(l.floor||[]).flatMap(s=>{const cuts=[s.x,...(segments||[]).slice(1).map(segment=>segment.at).filter(at=>at>s.x&&at<s.x+s.w),s.x+s.w].sort((a,b)=>a-b);return cuts.slice(0,-1).map((x,i)=>({...s,x,w:cuts[i+1]-x}));}),spans=[...floorSpans,...(l.platforms||[])],left=view.x-30,right=view.x+view.worldWidth+30;
 const bloom=images['grass-bloom-wonder'];
 for(let si=0;si<spans.length;si++){
  const s=spans[si];if(s.x+s.w<left||s.x>right||s.kind==='frozen'||s.kind==='drawbridge'||s.stageId&&!g.collected.includes(s.stageId)||s.target&&!g.lit.includes(s.target))continue;
  const theme=themeAt(segments,s.x+s.w*.5,fallback),palette=theme==='moon'?['#a6d6ca','#e4dfb5']:theme==='crystal'?['#b7c8dc','#f4dbff']:theme==='sunset'?['#a8b767','#ffd18c']:theme==='creek'?['#7dc5ad','#d8f2de']:theme==='cloud'?['#a7c9c1','#f6f0d4']:['#88b664','#fff0b2'];
  const ground=s.y>=FLOOR-3&&s.h>=150,step=ground?54:s.w>380?68:Math.max(74,s.w*.48),start=Math.max(s.x+8,Math.floor((left-s.x)/step)*step+s.x),end=Math.min(s.x+s.w-8,right);let node=0;
  // The breeze now moves small clusters rather than a few isolated strokes.
  // It stays behind the runners and is omitted from narrow landing pads.
  for(let baseX=start;baseX<end;baseX+=step,node++){
   if(!ground&&s.w<180&&node%2)continue;
   const seed=(l.index+4)*101+baseX*.17+si*37,x=baseX+8+rnd(seed+3)*8,wave=reduced?0:Math.sin(time*1.22+x*.017+si)*2.2,base=s.y+1;
   c.save();c.globalAlpha=.54+.1*Math.sin(time*1.55+seed);const count=ground?3:2;
   for(let k=0;k<count;k++){const offset=(k-(count-1)/2)*7,height=(ground?10:8)+rnd(seed+k*11.1)*(ground?12:8),lean=(rnd(seed+k*15.7)-.5)*9+wave,width=7+rnd(seed+k*17.3)*5;grassBlade(c,x+offset,base,height,lean,width,k%3===0?palette[0]:palette[1],k===1);}
   if(node%2===1){const top=base-(ground?11:9);leaf(c,x+wave,top,ground?7:5.5,palette[node%2],node%2?-.75:.75);}
   c.restore();
  }
  // Rich flower foliage frames the walkable ground. Platforms get clusters at
  // their ends only, leaving the centre and every landing cue unobstructed.
  if(bloom?.complete&&bloom.naturalWidth&&s.w>=88&&['forest','garden','creek'].includes(theme)){
   if(ground){
    const spacing=232,first=Math.max(0,Math.floor((left-s.x-110)/spacing)),last=Math.min(Math.ceil(s.w/spacing),Math.ceil((right-s.x-110)/spacing));
    for(let j=first;j<=last;j++){
     const seed=(l.index+9)*719+si*103+j*61,baseX=s.x+110+j*spacing;if(baseX<left-90||baseX>right+90)continue;
     const x=baseX+(rnd(seed+4)-.5)*48+(reduced?0:Math.sin(time*.55+seed)*2.1),size=104+rnd(seed+6)*28,height=size*2/3,flip=rnd(seed+8)>.5?-1:1;
     c.save();c.globalAlpha=.9;c.translate(x,s.y+3);c.scale(flip,1);if(!reduced)c.rotate(Math.sin(time*.7+seed)*.018);c.drawImage(bloom,-size/2,-height,size,height);c.restore();
    }
   }else{
    const slots=Math.min(3,Math.max(1,Math.floor(s.w/180)));
    for(let j=0;j<slots;j++){
     const seed=(l.index+9)*719+si*103+j*61;if(rnd(seed)<.42)continue;
     const side=rnd(seed+4)>.5,x=(side?s.x+s.w-24:s.x+24)+(reduced?0:Math.sin(time*.8+seed)*1.7),size=54+rnd(seed+6)*24,height=size*2/3,flip=rnd(seed+8)>.5?-1:1;
     c.save();c.globalAlpha=.9;c.translate(x,s.y+3);c.scale(flip,1);if(!reduced)c.rotate(Math.sin(time*.9+seed)*.022);c.drawImage(bloom,-size/2,-height,size,height);c.restore();
    }
   }
  }
 }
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
function target(c,t,lit,time){
 const co=t.element===0?C.fire:C.ice,pulse=.5+.5*Math.sin(time*3+t.x*.01),kind=t.kind||'seal';c.save();c.translate(t.x,t.y+Math.sin(time*1.8+t.x*.02)*1.4);
 c.shadowColor=lit?co:'transparent';c.shadowBlur=lit?18+pulse*12:0;ellipse(c,0,21,27,7,'#243b394c');rr(c,-25,6,50,17,8);c.fillStyle=kind==='gear'||kind==='boiler'?'#9d835d':kind==='waterfall'||kind==='pond'?'#5d9294':'#738b74';c.fill();stroke(c,[[-20,9],[20,9]],'#f5f0d39a',2);
 if(kind==='waterfall'){rr(c,-20,-37,40,44,12);c.fillStyle=lit?'#b9e9ee':'#528c9b';c.fill();c.globalAlpha=lit?.8:.6;for(let i=0;i<5;i++){const x=-14+i*7,y=-31+((time*24+i*13)%27);stroke(c,[[x,y],[x+Math.sin(time*2+i)*2,y+16]],lit?'#e8ffff':'#b0f4ed',1.5);}c.globalAlpha=1;if(lit){c.fillStyle='#e7ffff';c.beginPath();c.moveTo(-18,7);c.lineTo(-14,-4);c.lineTo(-6,2);c.lineTo(0,-7);c.lineTo(9,1);c.lineTo(17,-5);c.lineTo(20,7);c.closePath();c.fill();}}
 else if(kind==='torch'||kind==='brazier'){rr(c,-18,-11,36,19,8);c.fillStyle='#927454';c.fill();stroke(c,[[-16,-7],[16,-7]],'#e7d0a0',3);const flameY=-22-Math.sin(time*8+t.x)*3;c.fillStyle=lit?'#fff0a7':'#f18a4c';c.beginPath();c.moveTo(0,flameY-12);c.bezierCurveTo(17,flameY+3,7,flameY+12,0,flameY+9);c.bezierCurveTo(-10,flameY+14,-16,flameY+3,0,flameY-12);c.fill();ellipse(c,0,flameY+3,4,7,'#fff3ba');}
 else if(kind==='condenser'){for(let i=0;i<3;i++)crystal(c,(i-1)*10,-14,9,21+Math.sin(time*3+i)*2,lit?'#eaffff':'#83c6d5');c.globalAlpha=.7;ellipse(c,0,-31,24,8,'#c1eff05a');c.globalAlpha=1;}
 else if(kind==='gear'||kind==='boiler'){gear(c,0,-16,18,lit?'#f3d58c':'#a28c64');ellipse(c,0,-16,5,5,lit?'#fff2b0':'#637669');if(kind==='boiler'){c.globalAlpha=.32;ellipse(c,0,-42,25,11,'#fff0d0');c.globalAlpha=1;}}
 else if(kind==='flower'){for(let i=0;i<5;i++){const a=i*TAU/5+time*.24;ellipse(c,Math.cos(a)*11,-17+Math.sin(a)*10,7,10,lit?'#fff1bd':t.element===0?'#eeaa7b':'#a3d6dc');}ellipse(c,0,-17,6,6,lit?'#fff7cf':'#d7bb72');}
 else if(kind==='bell'){for(const x of [-10,10]){c.fillStyle=lit?'#f7dda0':'#a9b9a7';c.beginPath();c.moveTo(x-7,-28);c.quadraticCurveTo(x,-36,x+7,-28);c.lineTo(x+10,-12);c.quadraticCurveTo(x,-7,x-10,-12);c.closePath();c.fill();ellipse(c,x,-11,3,3,'#fff1c3');}stroke(c,[[-15,-34],[15,-34]],'#e2d8b6',3);}
 else if(kind==='prism'||kind==='crystal'){crystal(c,0,-10,29,37,lit?'#d4f8fa':'#87a9c0');c.globalAlpha=.42;stroke(c,[[-13,-11],[0,-35],[8,-13],[0,4]],'#ffffff',1.5);c.globalAlpha=1;}
 else if(kind==='pond'){ellipse(c,0,-12,22,10,lit?'#d7fbf5':'#77b9c7');stroke(c,[[-15,-14],[0,-10],[15,-14]],'#ecffff',2);}
 else{ellipse(c,0,-14,22,22,'#4e685d');ellipse(c,0,-15,17,18,lit?co:'#a4b7a3');elementalSymbol(c,0,-15,t.element,10);}
 if(lit){c.globalAlpha=.86;c.strokeStyle=co;c.lineWidth=2;c.beginPath();c.arc(0,-15,33+pulse*3,time*.6,time*.6+Math.PI*1.55);c.stroke();star(c,Math.cos(time*1.7+t.x)*30,-20+Math.sin(time*2+t.x)*22,4,'#fff4c7');c.globalAlpha=1;}else if(!['torch','brazier','waterfall','gear','boiler','flower','bell','prism','crystal','pond','condenser'].includes(kind))elementalSymbol(c,0,-15,t.element,10);c.restore();
}
function door(c,d,ready,time){c.save();c.translate(d.x,d.y);c.shadowColor='#203e4430';c.shadowBlur=10;c.shadowOffsetY=4;rr(c,-31,-93,62,94,[30,30,5,5]);c.fillStyle='#8c8e6b';c.fill();rr(c,-24,-85,48,86,[24,24,3,3]);const g=c.createLinearGradient(0,-90,0,0);g.addColorStop(0,ready?'#f8e4aa':'#547164');g.addColorStop(1,ready?'#9abe84':'#243f3c');c.fillStyle=g;c.fill();c.shadowBlur=0;stroke(c,[[-28,-3],[28,-3]],'#d0c79b',7);for(let i=0;i<5;i++)leaf(c,-30+i*15,-87-Math.sin(i/4*Math.PI)*13,8,'#769358',i*.3);if(d.type===2){c.fillStyle='#fbebbb';ellipse(c,-4,-70,3,9,'#fbebbb');ellipse(c,4,-70,3,9,'#fbebbb');ellipse(c,0,-59,8,7,'#fbebbb');}c.restore();}
function woodenGate(c,s,open,time){c.save();if(open){c.globalAlpha=.25;}const y=open?s.y-90:s.y;for(let i=0;i<s.w;i+=15){rr(c,s.x+i,y,13,s.h,5);c.fillStyle=i%2?'#98794d':'#806644';c.fill();stroke(c,[[s.x+i+3,y+10],[s.x+i+3,y+s.h-10]],'#d8bd8060',2);}stroke(c,[[s.x-8,y+20],[s.x+s.w+8,y+20]],'#5c5138',8);stroke(c,[[s.x-8,y+s.h-22],[s.x+s.w+8,y+s.h-22]],'#5c5138',8);c.restore();}
function obstacle(c,s,g,time){if(s.kind==='tunnel'){const grad=c.createLinearGradient(s.x,0,s.x+s.w,0);grad.addColorStop(0,'#786648');grad.addColorStop(.45,'#a18b61');grad.addColorStop(1,'#655d43');rr(c,s.x,s.y,s.w,s.h,18);c.fillStyle=grad;c.fill();for(let i=0;i<8;i++)stroke(c,[[s.x+15+i*21,s.y+12],[s.x+10+i*21,s.y+s.h*.45],[s.x+17+i*21,s.y+s.h-12]],'#5f543d55',2);bush(c,s.x+s.w/2,s.y+3,92,'#86a565',4);label(c,'兔洞',s.x+s.w/2,s.y+s.h-14,13,'#f6e9c2');return;}
 const open=gateOpen(g,s);if(s.kind==='wood'){woodenGate(c,s,open,time);return;}
 if(s.kind==='waterfall'){const x=s.x,w=s.w,h=s.h;c.save();rr(c,x-8,s.y-10,w+16,h+14,16);c.fillStyle='#5c7568';c.fill();rr(c,x,s.y,w,h,10);const water=c.createLinearGradient(x,0,x+w,0);water.addColorStop(0,open?'#d7f8f1':'#8bd7d7');water.addColorStop(.5,open?'#eafcff':'#b6edf0');water.addColorStop(1,open?'#b6e2de':'#66b3c2');c.fillStyle=water;c.globalAlpha=open?.9:.76;c.fill();c.globalAlpha=1;if(open){c.fillStyle='#ddf7f4';c.beginPath();c.moveTo(x,s.y+h);c.lineTo(x+10,s.y+h-17);c.lineTo(x+w*.33,s.y+h-7);c.lineTo(x+w*.5,s.y+h-24);c.lineTo(x+w*.72,s.y+h-5);c.lineTo(x+w-8,s.y+h-19);c.lineTo(x+w,s.y+h);c.closePath();c.fill();for(let i=0;i<5;i++)star(c,x+14+i*(w-28)/4,s.y+18+Math.sin(time*2+i)*9,3,'#ffffff');}else{for(let i=0;i<Math.ceil(w/16);i++){const px=x+8+i*16,fall=(time*68+i*23)%(h+25);stroke(c,[[px,s.y+fall-h*.2],[px+Math.sin(time*3+i)*2,s.y+fall]],i%3?'#efffff83':'#6bd2d4a8',2);}c.globalAlpha=.5;ellipse(c,x+w/2,s.y+h-6,w*.7,10,'#b6fbef');c.globalAlpha=1;}c.restore();return;}
 if(open){ellipse(c,s.x+s.w/2,s.y+s.h-4,27,5,'#94bc9166');return;}
 const co=s.element===0?'#95cad7':'#e5a369';const grad=c.createLinearGradient(s.x,0,s.x+s.w,0);grad.addColorStop(0,co);grad.addColorStop(.4,'#edf3dd');grad.addColorStop(1,co);rr(c,s.x,s.y,s.w,s.h,8);c.fillStyle=grad;c.fill();stroke(c,[[s.x+5,s.y+10],[s.x+5,s.y+s.h-10]],'#ffffff8c',3);
 if(s.kind==='gear'||s.kind==='boiler'){c.save();c.translate(s.x+s.w/2,s.y+65);c.rotate(time*.4);for(let i=0;i<8;i++){c.rotate(TAU/8);c.fillStyle='#9d8c67';c.fillRect(-7,22,14,15);}ellipse(c,0,0,29,29,'#b3a276');ellipse(c,0,0,13,13,'#6c765d');c.restore();}
 if(s.kind==='flower')for(let i=0;i<4;i++)flower(c,s.x+s.w/2,s.y+40+i*70,1.4,s.element===0?'#f5c28d':'#b7dcdd');
}
function crate(c,s){c.save();c.translate(s.x-s.w/2,s.y-s.h);const gr=c.createLinearGradient(0,0,0,s.h);gr.addColorStop(0,'#c3a273');gr.addColorStop(1,'#967347');rr(c,0,0,s.w,s.h,5);c.fillStyle=gr;c.fill();c.strokeStyle='#795d3a';c.lineWidth=3;c.stroke();stroke(c,[[5,5],[s.w-5,s.h-5]],'#d9bd8c',7);stroke(c,[[s.w-5,5],[5,s.h-5]],'#b28b55',7);for(const [x,y]of[[6,6],[s.w-6,6],[6,s.h-6],[s.w-6,s.h-6]])ellipse(c,x,y,2,2,'#6d593d');c.restore();}
function carrot(c,x,y){c.save();c.translate(x,y);c.rotate(.2);c.fillStyle='#eea05c';c.beginPath();c.moveTo(-8,-8);c.quadraticCurveTo(0,29,5,0);c.quadraticCurveTo(11,-12,-8,-8);c.fill();leaf(c,0,-12,9,'#6b9a58',-.8);leaf(c,5,-13,8,'#90b265',.4);stroke(c,[[-3,-2],[1,-1]],'#c97747',1.5);c.restore();}
function bunny(c,x,y,face,move,time,p={},dead=false){
 c.save();c.translate(x,y);if(face<0)c.scale(-1,1);
 const stride=Math.sin(time*17),air=p.ground===false,hop=move&&!air?-Math.abs(stride)*3:0,squash=clamp(p.squash||0,-.2,.2),stretch=air?clamp(-(p.vy||0)/14500,0,.055):0;
 c.scale(1+squash-stretch*.15,1-squash+stretch);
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
const RUNS=[
 {center:114,neck:221,shoulder:[132,270],elbow:[133,355],hip:[112,421],knee:[116,533]},
 {center:117,neck:225,shoulder:[133,270],elbow:[133,355],hip:[112,422],knee:[116,534]},
 {center:120,neck:243,shoulder:[139,285],elbow:[137,372],hip:[114,437],knee:[118,543]}
];
function profileRun(c,p,im,time){const r=RUNS[p.type],phase=time*15,air=!p.ground,squash=clamp(p.squash||0,-.2,.2),stretch=air?clamp(-(p.vy||0)/14500,0,.055):0;
 c.save();c.translate(p.x,p.y);c.scale(-p.face*76/640,76/640);c.rotate(-.075);c.scale(1+squash-stretch*.15,1-squash+stretch);c.translate(0,air?0:-Math.abs(Math.sin(phase))*15);
 const part=(index,pivot=[0,0])=>c.drawImage(im,index*320,0,320,640,-r.center-pivot[0],-640-pivot[1],320,640);
 const limb=(side,arm=false)=>{const root=arm?r.shoulder:r.hip,joint=arm?r.elbow:r.knee,swing=Math.sin(phase+side*Math.PI);
  const angle=air?(arm?-.7:side?.8:-.7):(arm?-swing*.95:swing*.95),bend=arm?(p.cast>0?-.4:.9):(air?side?-1.4:-.25:-Math.max(0,-swing)*1.65);
  c.save();if(!side){c.globalAlpha=.72;c.translate(14,0);}c.translate(root[0]-r.center,root[1]-640);c.rotate(arm&&p.cast>0?1.4:angle);part(arm?2:4,[root[0]-r.center,root[1]-640]);c.translate(joint[0]-root[0],joint[1]-root[1]);c.rotate(bend);part(arm?3:5,[joint[0]-r.center,joint[1]-640]);c.restore();
 };
 limb(0,true);limb(0);part(1);limb(1);limb(1,true);c.save();c.translate(0,r.neck-640);c.rotate(Math.sin(phase)*.025);part(0,[0,r.neck-640]);c.restore();c.restore();
}
function characterPose(p,time,dying=false){
 if(dying)return 7;
 if((p.cast||0)>.065)return 5;
 if(p.ground===false)return (p.vy||0)>185?6:4;
 if((p.squash||0)>.105)return 6;
 if(Math.abs(p.vx||0)>10)return 1+(Math.floor(time*12)%3);
 return 0;
}
function drawPoseAtlas(c,im,frame,x,y,bodyHeight,sourceBodyHeight,face=1,squash=0,tilt=0,alpha=1){
 if(!im?.complete||!im.naturalWidth)return false;
 const size=bodyHeight*320/sourceBodyHeight,col=frame%4,row=Math.floor(frame/4);
 c.save();c.translate(x,y-4);if(face<0)c.scale(-1,1);c.rotate(tilt);c.scale(1+squash,1-squash);c.globalAlpha*=alpha;
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 c.shadowColor='#24312d55';c.shadowBlur=Math.min(11,size*.055);c.shadowOffsetY=Math.max(1,size*.018);
 c.drawImage(im,col*320,row*320,320,320,-size/2,-size+5,size,size);c.restore();return true;
}
// Generated animation atlases change only how characters are drawn. Physics,
// hit boxes and all authored level coordinates remain in world.js unchanged.
export function drawCharacter(c,p,images,time,death=null){
 const dying=!!death,move=Math.abs(p.vx||0)>5,air=p.ground===false,phase=time*17;
 const elapsed=death?.elapsed||0,t=Math.max(0,elapsed-.13);
 const dy=dying?-580*t+1000*t*t:0;
 const entity=p.form==='bunny'?'rabbit':['boy','girl','tubao'][p.type];
 const atlas=images['character-'+entity+'-wonder'],legacyAtlas=images['character-'+entity],selectedAtlas=atlas?.complete&&atlas.naturalWidth?atlas:legacyAtlas,sourceHeight=entity==='rabbit'?194:entity==='tubao'?214:220;
 if(selectedAtlas?.complete&&selectedAtlas.naturalWidth){
  let frame=characterPose(p,time,dying);const size=(entity==='rabbit'?42:76)*320/sourceHeight;
  const runBlend=!dying&&p.ground!==false&&Math.abs(p.vx||0)>10;
  const phase=time*(entity==='rabbit'?12.6:12.2),step=((phase%3)+3)%3,frameA=1+Math.floor(step),frameB=1+(Math.floor(step)+1)%3;
  const blendT=step-Math.floor(step),blend=blendT*blendT*(3-2*blendT);if(runBlend)frame=frameA;
  const bob=dying?0:move&&!air?-Math.abs(Math.sin(time*(entity==='rabbit'?16.5:13.8)))*2.6:air?0:Math.sin(time*2.1)*.7;
  const poseTilt=dying?Math.sin(elapsed*11)*.04:air?clamp(-(p.vy||0)*.000045,-.16,.16):move?(p.face||1)*.035:0,poseSquash=clamp(p.squash||0,-.16,.16),poseX=death?.x??p.x,poseY=(death?.y??p.y)+dy+bob;
  if(runBlend){drawPoseAtlas(c,selectedAtlas,frameA,poseX,poseY,size,320,p.face||1,poseSquash,poseTilt,1-blend);drawPoseAtlas(c,selectedAtlas,frameB,poseX,poseY,size,320,p.face||1,poseSquash,poseTilt,blend);}else drawPoseAtlas(c,selectedAtlas,frame,poseX,poseY,size,320,p.face||1,poseSquash,poseTilt,dying?1:.98);
  if(!dying&&move&&!air){
   const co=p.type===0?'#f6a05b':p.type===1?'#a5e6f5':'#edc967';c.save();c.globalAlpha=.18;
   for(let i=2;i>=1;i--)drawPoseAtlas(c,selectedAtlas,frame,p.x-(p.face||1)*i*5,p.y-1,size,320,p.face||1,0,0,.23);
   c.globalAlpha=.5;ellipse(c,p.x-(p.face||1)*13,p.y-2,8,2.5,co);c.restore();
  }
  return;
 }
 if(p.form==='bunny'){bunny(c,death?.x??p.x,(death?.y??p.y)+dy,p.face,move,time,p,dying);return;}
 const name=p.type===0?'boy':p.type===1?'girl':'tubao',im=images[name+'-rig'],r=RIGS[p.type];
 const run=images[name+'-run'];if(!dying&&(move||air)&&run?.complete&&run.naturalWidth){profileRun(c,p,run,time);return;}
 c.save();c.translate(death?.x??p.x,(death?.y??p.y)+dy);
 if(dying){c.rotate(Math.sin(elapsed*11)*.04);c.scale(1.12,1.12);}
 else{c.rotate(move?p.face*.045:0);const squash=clamp(p.squash||0,-.15,.15);c.scale(1+squash,1-squash);}
 c.scale(76/640,76/640);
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
function characterAura(c,p,time,active){const co=p.type===0?'#ffad64':p.type===1?'#9ce4ff':'#f6d987',moving=Math.abs(p.vx)>5,cast=p.cast>0;
 c.save();c.globalCompositeOperation='lighter';const glow=c.createRadialGradient(p.x,p.y-26,2,p.x,p.y-26,cast?64:42);glow.addColorStop(0,co+(cast?'50':'18'));glow.addColorStop(1,co+'00');c.fillStyle=glow;c.fillRect(p.x-70,p.y-96,140,140);
 const count=cast?12:active?7:3;for(let i=0;i<count;i++){const t=(time*(p.type===0?1.1:.7)+i/count)%1,side=Math.sin(i*8.31),x=p.x+side*(10+t*18)-(moving?p.face*t*30:0),y=p.y-4-t*(p.form==='bunny'?32:68);c.globalAlpha=(1-t)*.7;
  if(p.type===0){ellipse(c,x,y,1.5+(cast?2:0),3.8,co);if(i%2===0)star(c,x-2,y-4,2,'#ffdf8d');}
  else if(p.type===1){star(c,x,y,2+t*2.5,co,4);if(i%3===0){stroke(c,[[x-5,y],[x+5,y]],'#d6f8ff',.7);}}
  else star(c,x,y,2+t*2,co,5);
 }
 if(cast){c.globalAlpha=.65;const progress=1-p.cast/.22;c.strokeStyle=co;c.lineWidth=2*(1-progress);c.beginPath();c.ellipse(p.x,p.y-35,18+progress*30,24+progress*34,0,0,TAU);c.stroke();}
 c.restore();
}
function player(c,p,active,images,time,mode,death=null){const ph=p.form==='bunny'?heightOf(p):76;const co=p.type===0?C.fire:p.type===1?C.ice:'#e5bd55';
 if(!death)characterAura(c,p,time,active);
 if(!death){ellipse(c,p.x,p.y+2,20,5,'#344d4430');if(active){c.save();c.globalAlpha=.6;ellipse(c,p.x,p.y,25,6,co+'70');c.strokeStyle=co;c.lineWidth=2;c.beginPath();c.ellipse(p.x,p.y,25,6,0,0,TAU);c.stroke();c.restore();star(c,p.x,p.y-ph-14,5,co);}}
 drawCharacter(c,p,images,time,death);
 if(!death&&p.cast>0){const x=p.x+p.face*23,y=p.y-38;c.save();c.globalAlpha=p.cast/.22;star(c,x,y,20,co,6);c.restore();}
}
function projectiles(c,g,time){c.save();c.globalCompositeOperation='lighter';for(const s of g.shots){const color=s.element===0?'#ff974d':'#91dfff',angle=Math.atan2(s.vy,s.vx);for(let i=s.trail.length-1;i>=0;i--){const a=s.trail[i];c.globalAlpha=(1-i/12)*.7;ellipse(c,a.x,a.y,14-i*.85,9-i*.5,color);if(i%3===0)star(c,a.x+Math.sin(i*2+time*20)*7,a.y+Math.cos(i+time*14)*11,3,color);}c.globalAlpha=1;c.shadowBlur=28;c.shadowColor=color;c.save();c.translate(s.x,s.y);c.rotate(angle);if(s.element===0){c.fillStyle='#ff9855';c.beginPath();c.moveTo(13,0);c.bezierCurveTo(6,-16,-18,-10,-32,0);c.bezierCurveTo(-14,6,3,15,13,0);c.fill();ellipse(c,0,0,11,7,'#ffd386');ellipse(c,4,0,6,4,'#fff9cf');}else{star(c,0,0,17,'#d6f8ff',4);star(c,0,0,9,'#ffffff',4);for(let j=0;j<3;j++)stroke(c,[[-22-j*11,-8],[-32-j*11,0],[-22-j*11,8]],'#b6edff88',1.5);}c.restore();}c.restore();}
// Reward motion is decorative: collision and pickup positions stay in world.js.
export function drawPickup(c,s,time,reduced=false){
 const reward=s.type==='star'||s.type==='carrot'||s.type==='starbud',phase=reduced?0:time*2.5+s.x;
 const y=s.y+(reduced?0:Math.sin(phase)*3);
 const co=s.type==='starbud'?'#ffe38a':s.type==='carrot'?'#f5b768':s.type==='gem0'?'#ee9b6b':s.type==='gem1'?'#8dd1db':'#edcb76';
 if(reward){
  c.save();const radius=25+(reduced?0:Math.sin(phase)*3),glow=c.createRadialGradient(s.x,y,3,s.x,y,radius);
  glow.addColorStop(0,co+'65');glow.addColorStop(1,co+'00');c.fillStyle=glow;c.fillRect(s.x-radius,y-radius,radius*2,radius*2);
  for(let i=0;i<2;i++){const a=(reduced?i*3.3:time*.9+i*Math.PI)+s.x,pulse=reduced?.6:.4+.3*Math.sin(phase+i*2);c.globalAlpha=pulse;star(c,s.x+Math.cos(a)*19,y+Math.sin(a)*15,2.5+i,'#fff5ce',4);}c.restore();
 }
 c.save();c.translate(s.x,y);if(reward&&!reduced)c.rotate(Math.sin(phase*.7)*.1);
 if(s.type==='carrot')carrot(c,0,0);
 else if(s.type==='starbud'){c.save();for(let i=0;i<5;i++){const a=i*TAU/5+Math.sin(phase)*.08;ellipse(c,Math.cos(a)*8,Math.sin(a)*8,5,8,'#fff3cb');}ellipse(c,0,0,5,5,'#d99e43');stroke(c,[[0,8],[0,16]],'#719b62',2);c.restore();}
 else if(s.type==='key'){ellipse(c,-4,0,6,6,'#e9c16d');stroke(c,[[1,0],[17,0],[17,5]],'#e9c16d',4);}
 else{star(c,0,0,11,co,s.type==='star'?5:4);star(c,-2,-3,4,'#fff3d2');}
 c.restore();
}
function environmentMotion(c,theme,time,view,reduced){
 const factor=reduced?.18:1,count=reduced?6:12,w=view.worldWidth,h=view.worldHeight;
 c.save();c.globalCompositeOperation='lighter';
 for(let i=0;i<count;i++){
  const drift=time*factor*(theme==='cloud'?.018:.011),u=((i/count+drift+i*.137)%1+1)%1,v=(i*.173+(time*factor*.009)%1)%1;
  const x=view.x+u*w,y=view.y+Math.min(h,FLOOR-30)*(theme==='creek'?1-v:v),phase=time*factor+i*2.37;
  c.globalAlpha=.24+.24*(.5+.5*Math.sin(phase*1.7));
  if(theme==='creek'){c.strokeStyle='#d5ffff';c.lineWidth=1.5;c.beginPath();c.ellipse(x,y,4+(i%3),6+(i%4),0,0,TAU);c.stroke();ellipse(c,x-1.5,y-2,1.2,1.2,'#ffffff');}
  else if(theme==='cloud'){cloud(c,x,y,22+i%4*5,'#ffffff');}
  else if(theme==='workshop'||theme==='hollow'){ellipse(c,x,y,4+i%4,7+i%5,'#fff0ce');ellipse(c,x-1,y-2,2,3,'#fff9dd');}
  else if(theme==='crystal'||theme==='moon'){star(c,x,y,2.5+i%3,'#e8f7ff',4);}
  else if(theme==='garden'){c.save();c.translate(x,y);c.rotate(phase);ellipse(c,0,0,3,6,'#ffe8ae');c.restore();}
  else if(theme==='sunset'){star(c,x,y,2+i%3,'#ffc16e',4);}
  else{leaf(c,x,y,5+i%3,'#d3e5b3',Math.sin(phase)*.7);}
 }
 c.restore();
}
function drawSproutEnemy(c,e,time,reduced){
 const move=!e.frozen,phase=time*4.6+e.x*.013,sway=reduced?0:Math.sin(phase)*.07,bob=move&&!reduced?Math.sin(phase*1.7)*1.8:0,blink=Math.sin(time*1.37+e.x*.01)>.985;
 c.save();c.translate(e.x,e.y+bob);if(e.dir>0)c.scale(-1,1);c.rotate(sway);c.scale(1+(move?Math.sin(phase*1.7)*.025:0),1-(move?Math.sin(phase*1.7)*.025:0));
 // Root toes and a soft moss body give the little patrol a readable silhouette.
 c.save();c.translate(0,-3);c.strokeStyle='#735c41';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(-8,0);c.quadraticCurveTo(-13,6,-16,5);c.moveTo(7,0);c.quadraticCurveTo(12,5,15,4);c.stroke();c.restore();
 const body=c.createRadialGradient(-11,-42,3,0,-27,28);body.addColorStop(0,'#eff8ad');body.addColorStop(.32,'#acd96c');body.addColorStop(.78,'#70ad50');body.addColorStop(1,'#4b874b');c.fillStyle=body;c.beginPath();c.ellipse(0,-28,22,22,0,0,TAU);c.fill();
 for(let i=0;i<9;i++){const a=i*TAU/9,px=Math.cos(a)*20,py=-29+Math.sin(a)*18;c.fillStyle=i%2?'#85bd58':'#9dcc65';c.beginPath();c.ellipse(px,py,5.2,4.1,a,0,TAU);c.fill();}
 // Leaf hands sway opposite the little feet as it patrols.
 for(const side of [-1,1]){c.save();c.translate(side*17,-27);c.rotate(side*(.55+Math.sin(phase+side)*.14));c.strokeStyle='#5e9a4d';c.lineWidth=3;c.beginPath();c.moveTo(0,0);c.lineTo(side*7,5);c.stroke();leaf(c,side*11,5,10,side<0?'#a8d66b':'#78b85b',side*.9);c.restore();}
 for(const side of [-1,1]){const ex=side*8,ey=-31;c.fillStyle='#f9ffe4';c.beginPath();c.ellipse(ex,ey,5.3,blink?1.2:6.2,0,0,TAU);c.fill();if(!blink){ellipse(c,ex+side*.8,ey,2.7,3.7,'#28382e');ellipse(c,ex+side*1.6,ey-1.7,1.05,1.2,'#fffef0');}}
 c.strokeStyle='#356342';c.lineWidth=1.5;c.beginPath();c.arc(0,-22,4.3,.28,Math.PI-.28);c.stroke();ellipse(c,-14,-18,2.6,1.6,'#f19a89');ellipse(c,14,-18,2.6,1.6,'#f19a89');
 c.strokeStyle='#568943';c.lineWidth=2.1;c.beginPath();c.moveTo(0,-48);c.quadraticCurveTo(2,-54,0,-57);c.stroke();for(let i=0;i<5;i++){const a=i*TAU/5-Math.PI/2;ellipse(c,Math.cos(a)*5,-58+Math.sin(a)*4.2,4.3,6.2,'#f0929c');}ellipse(c,0,-58,3.4,3.4,'#ffe7a7');leaf(c,-7,-51,7,'#76ad53',-.9);leaf(c,8,-50,7,'#9acc61',.8);
 if(!reduced&&move){c.globalAlpha=.24;c.fillStyle='#e2f5a0';c.beginPath();c.ellipse(0,-30,27,28,0,0,TAU);c.fill();}
 c.restore();
}
export function createRenderer(canvas,images){const ctx=canvas.getContext('2d',{alpha:false});const bg=document.createElement('canvas');bg.width=W;bg.height=H+320;const bc=bg.getContext('2d');const reduced=window.matchMedia('(prefers-reduced-motion: reduce)'),coarse=window.matchMedia('(pointer: coarse)');let signature='',particles=[],bursts=[],view=null,sceneKey='',activeKey=-1,shakeTime=1,shakeDuration=0,shakePower=0,shakeSeed=0,backdropSegments=[];
 const terrain=document.createElement('canvas'),tc=terrain.getContext('2d');let terrainLevel=null,terrainSignature='',terrainDepth=0;
 function event(e){
  if(e.kind==='respawn'){view=null;shakeTime=1;shakePower=0;}
  const collecting=e.kind==='collect';
  const color=e.kind==='wonder'?'#fff0a3':collecting?(e.item==='carrot'?'#ffbb6b':e.item==='gem0'?'#ffb263':e.item==='gem1'?'#a9e5ed':'#ffe49a'):e.element===0?'#ffb263':e.element===1?'#a9e5ed':e.kind==='recover'?'#f5e4c2':e.kind==='jump'||e.kind==='land'?'#fff0bd':'#e6c66c';
  const kind=e.kind;
  let n=kind==='complete'?65:['activate','transform','wonder'].includes(kind)?34:collecting?18:kind==='cast'?16:kind==='impact'?12:kind==='jump'?10:kind==='land'?Math.round(7+Math.min(1,e.strength||0)*9):kind==='stomp'?25:kind==='enemyHit'?26:0;
  if(reduced.matches)n=Math.min(4,n);
  const pulse=['activate','transform','cast','impact','collect','jump','land','stomp','enemyHit','wonder'].includes(kind);
  if(pulse&&bursts.length<14)bursts.push({x:e.x,y:e.y,life:0,total:kind==='transform'?.65:kind==='wonder'?.86:collecting?.55:kind==='jump'?.24:kind==='land'?.32:kind==='stomp'?.38:kind==='enemyHit'?.42:.4,color,kind,strength:e.strength||0,lethal:e.lethal});
  if(['land','stomp','enemyHit'].includes(kind)){
   const weight=kind==='land'?.45+(e.strength||0)*.55:kind==='stomp'?.85:e.lethal?1:.72;
   shakeTime=0;shakeDuration=kind==='land'?.11:.145;shakePower=reduced.matches?0:(coarse.matches?1.1+weight*1.2:1.7+weight*2.1);shakeSeed+=1;
  }
  for(let i=0;i<n&&particles.length<150;i++){
   const angle=i*TAU/Math.max(1,n),speed=55+rnd(i+4)*65;
   let vx,vy;
   if(collecting){vx=Math.cos(angle)*speed;vy=Math.sin(angle)*speed-65;}
   else if(kind==='jump'){vx=(i%2?1:-1)*(48+rnd(i+17)*75);vy=-20-rnd(i+31)*38;}
   else if(kind==='land'){vx=(rnd(i+shakeSeed*11)-.5)*(95+Math.min(1,e.strength||0)*70);vy=-22-rnd(i+3)*75;}
   else{vx=(rnd(i+performance.now())-.5)*220;vy=-40-rnd(i*3+performance.now())*210;}
   particles.push({x:e.x??W/2,y:e.y??330,vx,vy,life:.5+rnd(i)*.4,total:.9,size:2+rnd(i+8)*3,color:collecting&&e.item==='carrot'&&i%3===0?'#b7df8a':color});
  }
 }
 function segmentAt(x){if(!backdropSegments.length)return null;let active=backdropSegments[0];for(const s of backdropSegments)if(x>=s.at)active=s;return active;}
 function draw(g,delta=1/60,ambientTime=0){const mode=g?.mode||'twins',reg=g?.level.region||0,theme=THEMES[themeFor(mode,reg)],segments=mapBackdropSegments(g,mode,reg),segmentState=segments.map(s=>`${s.id||''}:${s.at}:${s.theme}:${s.art||''}:${images[s.art]?.naturalWidth||0}`).join('|'),sig=mode+reg+':'+(g?.index||0)+':'+segmentState;if(sig!==signature){paintBackdrop(bc,mode,reg,g?.index||0,images,segments);backdropSegments=segments;signature=sig;}const ratio=Math.min(2,window.devicePixelRatio||1),rect=canvas.getBoundingClientRect(),width=Math.max(1,rect.width),height=Math.max(1,rect.height);
 const cw=Math.max(1,Math.round(width*ratio)),ch=Math.max(1,Math.round(height*ratio));if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;}
 const framing=cameraTarget(g,width,height,coarse.matches),key=g?g.level.id:'home';
 const reset=!view||sceneKey!==key||activeKey!==g?.active||view.width!==width||view.height!==height||Math.abs(view.zoom-framing.zoom)>.001;
 if(reset)view={...framing};else{const ease=reduced.matches?1:1-Math.exp(-12*Math.min(delta,.07));view.x+=(framing.x-view.x)*ease;view.y+=(framing.y-view.y)*ease;}
 if(sceneKey!==key){particles=[];bursts=[];shakeTime=1;shakePower=0;}sceneKey=key;activeKey=g?.active;
 const c=ctx,time=g?g.time:ambientTime;
 // Fill the actual viewport first; no letterbox, anisotropic scaling or fixed aspect ratio.
 c.setTransform(ratio,0,0,ratio,0,0);const sky=c.createLinearGradient(0,0,0,height);sky.addColorStop(0,theme.sky);sky.addColorStop(1,theme.haze);c.fillStyle=sky;c.fillRect(0,0,width,height);
 if(shakeTime<shakeDuration){shakeTime+=Math.min(delta,.07);const envelope=Math.max(0,1-shakeTime/shakeDuration),phase=shakeTime*68+shakeSeed*2.1;const kickX=reduced.matches?0:Math.sin(phase)*shakePower*envelope,kickY=reduced.matches?0:Math.cos(phase*.79)*shakePower*.58*envelope;c.setTransform(ratio*view.zoom,0,0,ratio*view.zoom,-view.x*ratio*view.zoom+kickX*ratio,-view.y*ratio*view.zoom+kickY*ratio);}else c.setTransform(ratio*view.zoom,0,0,ratio*view.zoom,-view.x*ratio*view.zoom,-view.y*ratio*view.zoom);
 // Keep authored region seams in the same world coordinates as traversal.
 // A parallax offset here delayed visible map changes until hundreds of units
 // after the transition item, especially on narrow mobile viewports.
 c.drawImage(bg,view.x,-320);const ambientTheme=segmentAt(view.x+view.worldWidth*.54)?.theme||themeFor(mode,reg);environmentMotion(c,ambientTheme,time,view,reduced.matches);
 const groundDepth=Math.max(200,view.y+view.worldHeight-FLOOR+80);
 if(!g){soil(c,{x:0,y:FLOOR,w:W,h:groundDepth},3);soil(c,{x:830,y:535,w:185,h:70},5);soil(c,{x:1090,y:425,w:260,h:90},7);flower(c,915,535,1.3);bunny(c,980,FLOOR,-1,false,time);player(c,{x:1160,y:FLOOR,type:0,vx:0,face:1,form:'human',squash:0},false,images,time,'twins');player(c,{x:1240,y:FLOOR,type:1,vx:0,face:1,form:'human',squash:0},false,images,time,'twins');return;}
 const l=g.level;
 // Terrain stays still between mechanism changes. Keep one bitmap for the
 // current level, rebuilding after texture load, activation or viewport changes.
 if(terrainLevel!==l){terrainLevel=l;terrainSignature='';terrainDepth=0;}
 terrainDepth=Math.max(terrainDepth,Math.ceil(groundDepth/128)*128);
 const terrainScale=Math.min(coarse.matches?1.5:2,ratio*view.zoom),terrainTop=Math.min(-64,...l.platforms.map(s=>s.y-64));
 const materials=['tex-mossy_rock','tex-forest_floor','tex-wood_planks','tex-rock_face','prop-rock'].map(n=>images[n]?.complete&&images[n]?.naturalWidth?1:0).join('');
 const ts=[terrainDepth,terrainScale,g.lit.join(','),g.collected.includes(l.stageShift?.id||'')?1:0,materials].join(':');
 if(ts!==terrainSignature){terrain.width=Math.ceil(W*terrainScale);terrain.height=Math.ceil((FLOOR+terrainDepth+40-terrainTop)*terrainScale);tc.setTransform(terrainScale,0,0,terrainScale,0,-terrainTop*terrainScale);terrainLayer(tc,l,g,terrainDepth,images,time,segments);terrainSignature=ts;}
 c.drawImage(terrain,0,terrainTop,terrain.width/terrainScale,terrain.height/terrainScale);terrainBreeze(c,l,g,time,view,segments,reduced.matches,images);
 for(const s of l.bridges){if(gateOpen(g,s))plank(c,s);else{c.save();c.setLineDash([7,9]);stroke(c,[[s.x,s.y+6],[s.x+s.w,s.y+6]],'#8caa8b',2);c.restore();}}
 for(const s of l.movers){const m=moverAt(s,time,g);stroke(c,[[m.x+15,110],[m.x+15,m.y],[m.x+m.w-15,m.y],[m.x+m.w-15,110]],'#71846d55',2);plank(c,m);if(!powered(g,s))label(c,'等待供能与冷却',m.x+m.w/2,m.y+47,12,'#775f43');}
 for(const s of l.ice){rr(c,s.x,FLOOR-4,s.w,11,5);c.fillStyle='#b3ded8';c.fill();stroke(c,[[s.x+5,FLOOR-3],[s.x+s.w-8,FLOOR-3]],'#e7fbef',2);}
 for(const s of l.pools){pool(c,s,time);if(s.freezeTarget&&g.lit.includes(s.freezeTarget)){rr(c,s.x,s.y-5,s.w,10,5);c.fillStyle='#b8e7e5';c.fill();for(let k=0;k<s.w;k+=25)stroke(c,[[s.x+k,s.y-4],[s.x+k+13,s.y+3]],'#f0ffff',2);}}
 for(const s of l.winds){c.save();c.globalAlpha=s.target&&!g.lit.includes(s.target)?.12:.6;for(let i=0;i<7;i++){const y=s.y+s.h-((time*60+i*45)%s.h);stroke(c,[[s.x+15+(i%3)*32,y+18],[s.x+30+(i%3)*32,y],[s.x+20+(i%3)*32,y-15]],'#f1f5e4',2);}c.restore();leaf(c,s.x+s.w/2,FLOOR-14,14,'#91af74',-1);}
 for(const s of l.gates)obstacle(c,s,g,time);
 for(const s of l.plates){const down=g.plateDown.includes(s.id);rr(c,s.x-s.w/2,s.y-7+(down?4:0),s.w,9,5);c.fillStyle=down?'#e0c675':'#9caa72';c.fill();leaf(c,s.x,s.y-7+(down?4:0),13,'#f7edbd');}
 for(const v of l.levers){const on=g.latched.includes(v.id);c.fillStyle='#8a7e5a';rr(c,v.x-15,v.y-20,30,20,6);c.fill();stroke(c,[[v.x,v.y-15],[v.x+(on?12:-12),v.y-45]],'#776448',7);ellipse(c,v.x+(on?12:-12),v.y-45,8,8,on?'#dac170':'#aebd87');if(v.auto){ellipse(c,v.x,v.y-61,7,9,on?'#ffe7a0':'#d9d6a9');}else{const p=g.players[g.active];if(Math.abs(p.x-v.x)<55&&Math.abs(p.y-v.y)<10&&!on)label(c,p.form==='bunny'?'人形才能拉动':'技能 · 拉动',v.x,v.y-72,13,'#41654e');}}
 for(const m of l.mirrors){c.save();c.translate(m.x,m.y);c.rotate(Math.PI/4);rr(c,-13,-23,26,46,7);c.fillStyle='#a4b8ba';c.fill();stroke(c,[[-8,-16],[9,17]],'#eff9ef',4);c.restore();}
 for(const s of g.crates)crate(c,s);
 for(const e of g.enemies){if(e.dead)continue;const raw=images['enemy-'+e.kind],im=raw?.naturalWidth?raw:e.kind==='sprout'?null:images['enemy-slime'];ellipse(c,e.x,FLOOR+3,e.flying?16:23,e.flying?3:5,'#1c292838');if(e.kind==='sprout'&&!im)drawSproutEnemy(c,e,time,reduced.matches);else if(im?.naturalWidth){const wide=im.naturalWidth/im.naturalHeight>2.5,frames=wide?4:8,frameW=im.naturalWidth/frames,frame=e.frozen?0:Math.floor(time*(e.kind==='sprout'?10.5:9))%frames,bob=e.frozen?0:Math.sin(time*(e.kind==='sprout'?7:5)+e.x*.02)*1.5;c.save();c.translate(e.x,e.y+bob);if(e.dir>0)c.scale(-1,1);if(!e.flying&&!e.frozen)c.scale(1+.025*Math.sin(time*10+e.x),1-.025*Math.sin(time*10+e.x));c.drawImage(im,frame*frameW,0,frameW,im.naturalHeight,-29,-52,58,58);c.restore();if(e.kind==='sprout'&&!e.frozen){c.save();c.globalAlpha=.18+.12*Math.sin(time*3+e.x);c.fillStyle='#d6e894';c.beginPath();c.ellipse(e.x,e.y-26,25,30,0,0,TAU);c.fill();c.restore();}}if(e.frozen){c.save();c.fillStyle='#b3edff66';c.strokeStyle='#e5fbff';c.lineWidth=1.5;rr(c,e.x-26,e.y-43,52,44,9);c.fill();c.stroke();star(c,e.x+21,e.y-39,7,'#d8f9ff');c.restore();}}
 const objectiveReady=(l.requiredItems||[]).every(id=>g.collected.includes(id))&&(l.requiredTargets||[]).every(id=>g.lit.includes(id))&&(l.requiredLatches||[]).every(id=>g.latched.includes(id))&&(!l.requiredKey||l.items.filter(s=>s.type==='key').every(s=>g.collected.includes(s.id)));
 for(const d of l.doors)door(c,d,objectiveReady&&(!d.target||g.lit.includes(d.target)),time);
 for(const t of l.targets){target(c,t,g.lit.includes(t.id),time);if(t.utility){label(c,({wind:'火炉 · 风场',lift:t.element===0?'锅炉 · 供能':'轴承 · 冷却',stair:'冰晶 · 凝阶',bridge:'火炉 · 木桥'})[t.effect]||'元素装置',t.x,t.y-36,12,'#526759');const dest=t.destination||(t.effect==='lift'?l.movers[0]:l.winds[0]);if(dest){c.save();c.setLineDash([4,6]);stroke(c,[[t.x,t.y+28],[t.x,FLOOR+26],[dest.x,FLOOR+26],[dest.x,dest.y]],g.lit.includes(t.id)?(t.element===0?'#e5ae6399':'#8bced399'):'#6c867c33',2);c.restore();}}if(t.kind==='pond')label(c,'冰冻水面',t.x,t.y-32,11,'#4e8294');}
 if(l.triggerOrder)l.triggerOrder.forEach((id,j)=>{const t=l.targets.find(t=>t.id===id);if(t)label(c,String(j+1),t.x,t.y-35,18,'#fff7da');});
 for(const circuit of l.circuits||[])for(const a of circuit.anchors){const on=g.latched.includes(circuit.id),co=a.type===0?C.fire:a.type===1?C.ice:'#d9c177';ellipse(c,a.x,a.y-2,22,7,on?co:'#d7ccae');star(c,a.x,a.y-13,10,co,circuit.kind==='burrow'?4:5);label(c,circuit.kind==='burrow'?'兔脚印':a.type===0?'天天':'夏夏',a.x,a.y+24,12,theme.edge);if(!on&&g.charges[circuit.id]){c.strokeStyle=co;c.lineWidth=3;c.beginPath();c.arc(a.x,a.y-13,16,-Math.PI/2,-Math.PI/2+TAU*Math.min(1,g.charges[circuit.id]/circuit.hold));c.stroke();}}
 for(const s of l.items)if(!g.collected.includes(s.id))drawPickup(c,s,time,reduced.matches);
 g.players.forEach((p,i)=>{if(g.death?.index!==i)player(c,p,i===g.active,images,time,g.mode);});
 if(g.death)player(c,g.players[g.death.index],false,images,time,g.mode,g.death);
 projectiles(c,g,time);
 for(const b of bursts){b.life+=delta;const f=b.life/b.total,fade=Math.max(0,1-f);c.save();c.globalCompositeOperation='lighter';c.globalAlpha=fade;c.strokeStyle=b.color;c.lineWidth=3*(1-f)+.5;const radius=b.kind==='collect'?(reduced.matches?16:30):b.kind==='jump'?40:b.kind==='land'?43:b.kind==='stomp'?38:b.kind==='enemyHit'?48:44;c.beginPath();c.ellipse(b.x,b.y,8+f*radius,b.kind==='transform'?16+f*55:['jump','land'].includes(b.kind)?3+f*11:8+f*radius,0,0,TAU);c.stroke();if(b.kind==='transform')for(let i=0;i<8;i++){const a=i*TAU/8+f;star(c,b.x+Math.cos(a)*f*42,b.y+Math.sin(a)*f*42,4,b.color,5);}if(b.kind==='stomp'||b.kind==='enemyHit'){const count=b.kind==='stomp'?8:10;for(let i=0;i<count;i++){const a=i*TAU/count+(b.kind==='stomp'?0:f*.22),r=14+f*(b.kind==='stomp'?24:37);star(c,b.x+Math.cos(a)*r,b.y+Math.sin(a)*r,b.kind==='stomp'?4:5,b.color,b.kind==='stomp'?4:5);}if(b.kind==='enemyHit'){c.strokeStyle='#fff8e0';c.lineWidth=2.5;c.beginPath();c.moveTo(b.x-16-f*13,b.y-5);c.lineTo(b.x,b.y-13);c.lineTo(b.x+15+f*12,b.y-3);c.stroke();}}if(b.kind==='jump'||b.kind==='land'){for(let i=0;i<3;i++){const side=i-1,dx=(side*18)+(side*f*20),dy=(b.kind==='jump'?-1:1)*(5+f*12);star(c,b.x+dx,b.y+dy,2.5-f,b.color,4);}}c.restore();}bursts=bursts.filter(b=>b.life<b.total);
 for(const p of particles){p.life-=delta;p.x+=p.vx*delta;p.y+=p.vy*delta;p.vy+=220*delta;c.globalAlpha=Math.max(0,p.life/p.total);star(c,p.x,p.y,p.size,p.color,4);}c.globalAlpha=1;particles=particles.filter(p=>p.life>0);
 // Foreground stays below the route, keeping every landing edge readable.
 if(['forest','creek','garden','hollow','moon'].includes(l.theme))for(let i=0;i<14;i++)leaf(c,view.x+(i+.2)*view.worldWidth/13,view.y+view.worldHeight-(5+rnd(i+3)*16)/view.zoom,(22+rnd(i+9)*22)/view.zoom,theme.edge,-.5+rnd(i));
 }
 return {draw,event,get view(){return view?{...view}:null;},get backdrop(){return backdropSegments.map(s=>({...s}));},get backdropArtState(){return backdropSegments.map(s=>({art:s.art||null,ready:!!(s.art&&images[s.art]?.complete&&images[s.art]?.naturalWidth)}));},get characterArtState(){return ['boy','girl','tubao','rabbit'].map(name=>({name,wonder:!!(images['character-'+name+'-wonder']?.complete&&images['character-'+name+'-wonder']?.naturalWidth),legacy:!!(images['character-'+name]?.complete&&images['character-'+name]?.naturalWidth)}));},segmentAt};
}
