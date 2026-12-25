const STORY_SAVE='twin-adventure-story-v1';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const TAU=Math.PI*2;

const HEROES={
  boy:{id:'boy',name:'天天',title:'曜光突击者',short:'快攻型光之英雄',color:'#63d8ff',accent:'#ffb45f',glow:'#baf5ff',ability:'光刃冲击',hint:'快速连射，适合打断怪兽前摇。',shape:'hero'},
  girl:{id:'girl',name:'夏夏',title:'星辉守护者',short:'防护型光之英雄',color:'#ff8ecf',accent:'#8fe8ff',glow:'#ffe0f4',ability:'星盾回响',hint:'展开护盾，能救援市民并抵挡一次攻击。',shape:'hero'},
  rabbit:{id:'rabbit',name:'兔宝',title:'月兔魔法少女',short:'灵活型魔法少女',color:'#f4a9d8',accent:'#9bdbff',glow:'#ffe5f5',ability:'月环束缚',hint:'变成小兔子高跳，魔法环可以束缚怪兽。',shape:'rabbit'}
};
const heroArtPath=id=>`./assets/${id==='rabbit'?'tubao-magic-v4':`${id}-hero-v1`}.png`;
const storyAssetUrl=path=>globalThis.__TWIN_ADVENTURE_ASSETS?.[path]||path;
const CHARACTER_ART={boy:new Image(),girl:new Image(),rabbit:new Image()};
for(const [id,img]of Object.entries(CHARACTER_ART))img.src=storyAssetUrl(heroArtPath(id));
const CHARACTER_MOTION={boy:new Image(),girl:new Image(),rabbit:new Image(),bunny:new Image()};
for(const [id,file]of Object.entries({boy:'boy-hero',girl:'girl-hero',rabbit:'tubao-magical',bunny:'tubao-bunny'}))CHARACTER_MOTION[id].src=storyAssetUrl('./assets/'+file+'.webp');
const CITY_ART=new Image();CITY_ART.src=storyAssetUrl('./assets/story-city-2.5d.png');
const MONSTER_ART={crawler:new Image(),brute:new Image(),wing:new Image()};
MONSTER_ART.crawler.src=storyAssetUrl('./assets/enemy-beetle.png');
MONSTER_ART.brute.src=storyAssetUrl('./assets/enemy-ghost.png');
MONSTER_ART.wing.src=storyAssetUrl('./assets/enemy-bee.png');

function loadSave(){try{const n=JSON.parse(localStorage.getItem(STORY_SAVE)||'null');if(!n||n.version!==1)return {version:1,completed:{},best:0,lastHero:'boy'};return {version:1,completed:n.completed&&typeof n.completed==='object'?n.completed:{},best:Number.isFinite(n.best)?n.best:0,lastHero:HEROES[n.lastHero]?n.lastHero:'boy',checkpoint:n.checkpoint&&HEROES[n.checkpoint.hero]?n.checkpoint:null};}catch{return {version:1,completed:{},best:0,lastHero:'boy'};}}
function writeSave(save){try{localStorage.setItem(STORY_SAVE,JSON.stringify(save));return true;}catch{return false;}}

function createStoryMode({canvas,toast,onExit}){
  const ctx=canvas.getContext('2d');
  const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  // Use generated identity-aware costume art for the story-mode hero cards.
  for(const card of document.querySelectorAll('[data-story-hero]')){
    const id=card.dataset.storyHero,old=card.querySelector('.hero-portrait');
    if(old){const portrait=new Image();portrait.className='hero-portrait';portrait.src=storyAssetUrl(heroArtPath(id));portrait.alt=`${HEROES[id].name}的${HEROES[id].title}形象`;old.replaceWith(portrait);}
  }
  const save=loadSave();
  let hero=HEROES[save.lastHero]||HEROES.boy,phase='select',transformAt=0,last=0,raf=0,active=false;
  let input=new Set(),touches=new Set(),world=null,view={width:1280,height:720,anchor:430};
  const ui={
    screen:document.querySelector('#story-screen'),select:document.querySelector('#story-select'),battle:document.querySelector('#story-battle'),result:document.querySelector('#story-result'),
    title:document.querySelector('#story-title'),quest:document.querySelector('#story-quest'),heroName:document.querySelector('#story-hero-name'),heroPower:document.querySelector('#story-hero-power'),heroForm:document.querySelector('#story-form'),heroTip:document.querySelector('#story-hero-tip'),
    transform:document.querySelector('#story-transform'),transformName:document.querySelector('#transform-name'),transformLine:document.querySelector('#transform-line'),
    hp:document.querySelector('#story-hp'),rescue:document.querySelector('#story-rescue'),defeat:document.querySelector('#story-defeat'),crystals:document.querySelector('#story-crystals'),form:document.querySelector('#story-form-label'),ability:document.querySelector('#story-ability'),
    resultTitle:document.querySelector('#story-result-title'),resultText:document.querySelector('#story-result-text'),resultActions:document.querySelector('#story-result-actions')
  };
  function resize(){canvas.width=1280;canvas.height=720;canvas.style.aspectRatio='16 / 9';const scale=Math.max(innerWidth/1280,innerHeight/720);view.width=innerWidth/scale;view.height=innerHeight/scale;view.anchor=Math.min(430,view.width*.45);}
  function makeWorld(checkpoint=null){
    const w={time:0,x:150,y:492,surfaceY:492,vx:0,vy:0,ground:true,coyote:.1,jumpBuffer:0,form:'human',move:0,moveBlend:0,face:1,pose:'idle',poseTime:0,poseDuration:0,poseSerial:0,landTime:0,stepTimer:.08,noticeText:'',noticeTime:0,deadTimer:null,hp:5,maxHp:5,invuln:0,shield:0,abilityCd:0,transformCd:0,rescue:0,defeat:0,crystalCount:0,score:0,shake:0,shots:[],bursts:[],dust:[],
      platforms:[{x:410,y:410,w:190,depth:18,kind:'awning'},{x:720,y:360,w:180,depth:18,kind:'rail'},{x:1130,y:400,w:190,depth:18,kind:'garden'},{x:1480,y:350,w:200,depth:18,kind:'rail'},{x:1910,y:410,w:185,depth:18,kind:'garden'},{x:2260,y:365,w:200,depth:18,kind:'awning'}],
      crystals:[{x:500,y:330,collected:false},{x:1225,y:320,collected:false},{x:2000,y:330,collected:false}],
      civilians:[{x:510,y:410,saved:false},{x:1230,y:400,saved:false},{x:2020,y:410,saved:false}],
      monsters:[{x:860,y:500,hp:3,max:3,kind:'crawler',dir:-1,tele:0,cooldown:.2,bind:0,dead:false},{x:1540,y:500,hp:4,max:4,kind:'brute',dir:1,tele:0,cooldown:.8,bind:0,dead:false},{x:2350,y:500,hp:5,max:5,kind:'wing',dir:-1,tele:0,cooldown:1.4,bind:0,dead:false}],gate:2920,done:false,dirty:true};
    if(checkpoint){w.x=clamp(Number(checkpoint.x)||150,40,2850);w.form=checkpoint.form==='bunny'&&hero.id==='rabbit'||checkpoint.form==='giant'&&hero.id!=='rabbit'?checkpoint.form:'human';w.hp=clamp(Number(checkpoint.hp)||5,1,5);w.rescue=clamp(Number(checkpoint.rescue)||0,0,3);w.defeat=clamp(Number(checkpoint.defeat)||0,0,3);w.score=clamp(Number(checkpoint.score)||0,0,10000);w.civilians.forEach((c,i)=>c.saved=i<w.rescue);w.monsters.forEach((m,i)=>{if(i<w.defeat){m.dead=true;m.hp=0;}});}
    return w;
  }
  function setPhase(next){phase=next;ui.select.hidden=next!=='select';ui.battle.hidden=next!=='play';ui.result.hidden=next!=='result';ui.transform.hidden=next!=='transform';if(next==='play'){ui.screen.dataset.state='play';}else ui.screen.dataset.state=next;}
  function choose(id){hero=HEROES[id];save.lastHero=id;const cp=save.checkpoint?.hero===id?save.checkpoint.world:null;world=makeWorld(cp);writeSave(save);transformAt=performance.now();ui.transformName.textContent=`${hero.name} · ${hero.title}`;ui.transformLine.textContent=hero.id==='rabbit'?'月光落下，兔耳与魔杖同时亮起。':'光粒汇聚，装甲在城市上空完成。';setPhase('transform');}
  function finishTransform(){if(phase!=='transform')return;setPhase('play');ui.title.textContent='城市守护行动';ui.quest.textContent='救援市民 · 击退怪兽 · 星晶可选';updateHud();}
  function end(win){world.done=true;phase='result';const key=hero.id;save.completed[key]=Math.max(save.completed[key]||0,win?1:0);save.best=Math.max(save.best,world.score);save.checkpoint=null;writeSave(save);ui.resultTitle.textContent=win?'城市恢复平静！':'先回到安全屋再试一次';ui.resultText.textContent=win?`${hero.name}完成了本次城市守护，获得 ${world.score} 点守护徽章。`:'别担心，市民和城市都在等你。再试一次会保留已解锁英雄。';ui.resultActions.replaceChildren();const again=document.createElement('button');again.className='primary-button';again.textContent=win?'再来一次':'重新挑战';again.onclick=()=>{world=makeWorld();transformAt=performance.now();setPhase('transform');};const back=document.createElement('button');back.className='secondary-button';back.textContent='返回故事选择';back.onclick=()=>{setPhase('select');};ui.resultActions.append(again,back);}
  function saveNow(){if(!world)return false;const out={version:1,hero:hero.id,world:{x:world.x,form:world.form,rescue:world.rescue,defeat:world.defeat,score:world.score,hp:world.hp}};try{save.lastHero=hero.id;save.checkpoint=out;localStorage.setItem(STORY_SAVE,JSON.stringify(save));world.dirty=false;toast?.('故事模式已保存');return true;}catch{toast?.('当前浏览器无法保存故事进度');return false;}}
  function resetInput(){input.clear();touches.clear();document.querySelectorAll('[data-story-control]').forEach(b=>b.classList.remove('pressed'));}
  function setPose(kind,duration=.24){world.pose=kind;world.poseTime=duration;world.poseDuration=duration;world.poseSerial++;}
  function setFeedback(text,duration=.72){world.noticeText=text;world.noticeTime=duration;}
  function tryJump(){if(!world||world.deadTimer!==null||world.jumpBuffer<=0||(!world.ground&&world.coyote<=0))return false;const bunny=hero.id==='rabbit'&&world.form==='bunny';world.vy=bunny?-700:-500;world.ground=false;world.coyote=0;world.jumpBuffer=0;setPose('jump',.3);setFeedback('起跳');world.bursts.push({x:world.x,y:world.y+4,t:.4,color:hero.glow});return true;}
  function action(name){if(phase!=='play'||!world||world.deadTimer!==null)return;if(name==='jump'){world.jumpBuffer=.14;tryJump();return;}if(name==='ability'&&world.abilityCd<=0){cast();}if(name==='transform'&&world.transformCd<=0){world.form=hero.id==='rabbit'?(world.form==='bunny'?'human':'bunny'):(world.form==='giant'?'human':'giant');world.transformCd=0.45;setPose('transform',.42);setFeedback(world.form==='bunny'?'月兔变身！':world.form==='giant'?'巨人变身！':'恢复人形');world.bursts.push({x:world.x,y:world.y-42,t:0.8,color:hero.color});}}
  function cast(){const dir=world.face||1;setPose('attack',.38);setFeedback(`${hero.ability}！`);world.attackDir=dir;if(hero.id==='girl'){world.abilityCd=1.8;world.shield=2.2;world.shots.push({x:world.x+dir*35,y:world.y-48,vx:dir*470,life:1.25,damage:world.form==='giant'?2:1,kind:'girl'});world.bursts.push({x:world.x,y:world.y-45,t:.8,color:hero.glow});return;}world.abilityCd=hero.id==='rabbit'?1.15:(world.form==='giant'?.9:.48);world.shots.push({x:world.x+dir*35,y:world.y-(hero.id==='rabbit'&&world.form==='bunny'?28:48),vx:dir*(hero.id==='rabbit'?390:world.form==='giant'?620:560),life:1.4,damage:hero.id==='rabbit'?1:world.form==='giant'?2.4:1,kind:hero.id});world.bursts.push({x:world.x+dir*25,y:world.y-42,t:.5,color:hero.accent});}
  function update(dt){
    if(phase==='transform'){if(performance.now()-transformAt>2100)finishTransform();return;}
    if(phase!=='play'||!world||world.done)return;
    const previousY=world.y;let fallSpeed=0;
    world.time+=dt;world.dirty=true;world.noticeTime=Math.max(0,world.noticeTime-dt);world.poseTime=Math.max(0,world.poseTime-dt);world.landTime=Math.max(0,world.landTime-dt);
    if(world.poseTime<=0&&['attack','transform','hurt','block','land','jump'].includes(world.pose))world.pose='idle';
    world.abilityCd=Math.max(0,world.abilityCd-dt);world.transformCd=Math.max(0,world.transformCd-dt);world.invuln=Math.max(0,world.invuln-dt);world.shield=Math.max(0,world.shield-dt);world.shake=Math.max(0,world.shake-dt);world.jumpBuffer=Math.max(0,world.jumpBuffer-dt);
    world.coyote=world.ground?.1:Math.max(0,world.coyote-dt);
    for(const b of world.bursts)b.t-=dt;world.bursts=world.bursts.filter(b=>b.t>0);for(const puff of world.dust)puff.t-=dt;world.dust=world.dust.filter(puff=>puff.t>0);
    if(world.deadTimer!==null){world.deadTimer+=dt;if(world.deadTimer>=1.05)end(false);return;}
    if(world.jumpBuffer>0)tryJump();
    const left=input.has('left')||touches.has('left'),right=input.has('right')||touches.has('right'),dx=(right?1:0)-(left?1:0);
    const speed=world.form==='giant'?175:hero.id==='rabbit'&&world.form==='bunny'?275:hero.id==='girl'?220:hero.id==='boy'?260:235;
    const targetVx=dx*speed,acceleration=world.ground?2400:1100;world.vx+=clamp(targetVx-world.vx,-acceleration*dt,acceleration*dt);
    if(!dx&&Math.abs(world.vx)<20)world.vx=0;
    world.move=clamp(world.vx/speed,-1,1);world.moveBlend+=(Math.abs(world.move)-world.moveBlend)*(1-Math.exp(-dt*(dx?12:18)));
    if(Math.abs(world.vx)>18)world.face=Math.sign(world.vx);else if(dx)world.face=dx;
    world.x=clamp(world.x+world.vx*dt,40,world.gate+80);
    if(world.ground&&world.surfaceY<492){const stillSupported=world.platforms.some(p=>Math.abs(p.y-world.surfaceY)<2&&world.x>=p.x-13&&world.x<=p.x+p.w+13);if(!stillSupported){world.ground=false;world.coyote=.1;}}
    if(Math.abs(world.move)>.35&&world.ground){world.stepTimer-=dt;if(world.stepTimer<=0){world.dust.push({x:world.x-world.face*15,y:world.surfaceY,t:.34,face:world.face});world.stepTimer=.2;}}else world.stepTimer=.06;
    if(!world.ground){const bunny=hero.id==='rabbit'&&world.form==='bunny';world.vy+=(bunny?1000:1200)*dt;fallSpeed=world.vy;world.y+=world.vy*dt;
      const landing=world.vy>=0?world.platforms.find(p=>world.x>=p.x-18&&world.x<=p.x+p.w+18&&previousY<=p.y&&world.y>=p.y):null;
      if(landing||world.y>=492){world.y=landing?landing.y:492;world.surfaceY=world.y;world.vy=0;world.ground=true;world.landTime=.2;setPose('land',.2);setFeedback('稳稳落地');world.bursts.push({x:world.x,y:world.surfaceY,t:.34,color:'#e8d4aa'});}
    }
    for(const crystal of world.crystals){if(crystal.collected)continue;const centerY=world.y-78;if(Math.hypot(world.x-crystal.x,centerY-crystal.y)<36){crystal.collected=true;world.crystalCount++;world.score+=25;world.bursts.push({x:crystal.x,y:crystal.y,t:.72,color:'#ffe18a'});setFeedback('星晶收集！');}}
    for(const m of world.monsters){if(m.dead)continue;
      if(fallSpeed>120&&previousY<=m.y-70&&world.y>=m.y-70&&Math.abs(world.x-m.x)<48){m.hp-=world.form==='giant'?2:hero.id==='boy'?1.5:1;m.hitUntil=world.time+.18;m.tele=0;m.cooldown=1.05;m.lunge=0;world.y=m.y-70;world.ground=false;world.surfaceY=492;world.vy=hero.id==='rabbit'&&world.form==='bunny'?-510:-360;setPose('jump',.2);setFeedback('踩中怪兽！');world.shake=Math.max(world.shake,.07);world.bursts.push({x:m.x,y:m.y-70,t:.55,color:hero.glow});if(m.hp<=0){m.dead=true;world.defeat++;world.score+=100;}continue;}
    }
    for(const s of world.shots){s.x+=s.vx*dt;s.life-=dt;for(const m of world.monsters){if(m.dead)continue;if(Math.abs(s.x-m.x)<48&&Math.abs(s.y-(m.y-35))<60){m.hp-=s.damage;s.life=0;m.tele=0;m.cooldown=1.05;m.lunge=0;m.hitUntil=world.time+.16;world.shake=Math.max(world.shake,.07);if(s.kind==='rabbit')m.bind=1.5;world.bursts.push({x:m.x,y:m.y-40,t:.5,color:hero.accent});if(m.hp<=0){m.dead=true;world.defeat++;world.score+=100;}}}}
    world.shots=world.shots.filter(s=>s.life>0&&s.x>0&&s.x<world.gate+300);
    for(const m of world.monsters){if(m.dead)continue;m.bind=Math.max(0,m.bind-dt);m.cooldown=Math.max(0,(m.cooldown||0)-dt);
      if(m.tele>0){m.tele-=dt;if(m.tele<=0){m.tele=0;m.cooldown=1.15;m.lunge=.2;m.dir=Math.sign(world.x-m.x)||1;}}
      else if(m.cooldown<=0&&Math.abs(world.x-m.x)<230){m.tele=.82;m.dir=Math.sign(world.x-m.x)||1;}
      if(m.lunge>0){m.x=clamp(m.x+m.dir*210*dt,60,world.gate-60);m.lunge=Math.max(0,m.lunge-dt);if(Math.abs(world.x-m.x)<70&&Math.abs(world.y-m.y)<125)hurt(1);}
    }
    for(const c of world.civilians){const radius=hero.id==='girl'&&world.shield>0?100:hero.id==='rabbit'&&world.form==='bunny'?72:56;if(!c.saved&&Math.abs(c.x-world.x)<radius&&Math.abs(c.y-world.y)<54){c.saved=true;world.rescue++;world.score+=40;world.bursts.push({x:c.x,y:c.y-34,t:.8,color:'#ffe78c'});toast?.(hero.name+'救出了市民');}}
    if(world.rescue>=3&&world.defeat>=3&&world.x>world.gate-35)end(true);
  }
  function hurt(n){if(world.invuln>0||world.deadTimer!==null)return;if(world.shield>0){world.shield=0;world.invuln=.55;setPose('block',.32);setFeedback('星盾格挡');world.bursts.push({x:world.x,y:world.y-42,t:.7,color:hero.glow});toast?.('星盾替你挡下了冲击');return;}world.hp-=n;world.invuln=1.1;world.shake=.3;setPose('hurt',.3);world.vx-=world.face*110;setFeedback('受到冲击');world.bursts.push({x:world.x,y:world.y-40,t:.45,color:'#ff7676'});if(world.hp<=0){world.deadTimer=0;world.pose='defeat';world.poseTime=1.05;world.poseDuration=1.05;world.vx=0;world.move=0;setFeedback('最后一颗心！');}}
  function roundRect(c,x,y,w,h,r,fill,stroke){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}}
  function star(c,x,y,r,fill,points=5){c.beginPath();for(let i=0;i<points*2;i++){const a=-Math.PI/2+i*Math.PI/points,radius=i%2?r*.42:r;c.lineTo(x+Math.cos(a)*radius,y+Math.sin(a)*radius);}c.closePath();c.fillStyle=fill;c.shadowColor=fill;c.shadowBlur=8;c.fill();c.shadowBlur=0;}
  function stroke(c,points,color,width=2){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke();}
  function drawPlatform(c,p,time){
    const palettes={awning:['#f3d28f','#d88a5f','#79505c'],rail:['#cbe8df','#6d9eb0','#345765'],garden:['#b3dc8d','#68a06d','#3a685c']},colors=palettes[p.kind]||palettes.rail;
    c.save();c.globalAlpha=.24;c.fillStyle='#162a32';c.beginPath();c.ellipse(p.x+p.w*.5,p.y+p.depth+17,p.w*.55,9,0,0,TAU);c.fill();c.globalAlpha=1;
    const side=c.createLinearGradient(0,p.y,0,p.y+p.depth+13);side.addColorStop(0,colors[1]);side.addColorStop(1,colors[2]);c.fillStyle=side;c.strokeStyle='#233f4b88';c.lineWidth=2;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x+p.w,p.y);c.lineTo(p.x+p.w+9,p.y+p.depth);c.lineTo(p.x+9,p.y+p.depth);c.closePath();c.fill();c.stroke();
    const top=c.createLinearGradient(0,p.y-10,0,p.y+8);top.addColorStop(0,'#fff3cf');top.addColorStop(.4,colors[0]);top.addColorStop(1,colors[1]);roundRect(c,p.x,p.y-9,p.w,15,7,top,'#fff5df');
    c.strokeStyle='#ffffffa0';c.lineWidth=2;c.beginPath();c.moveTo(p.x+9,p.y-5);c.lineTo(p.x+p.w-11,p.y-5);c.stroke();
    if(p.kind==='awning'){for(let i=0;i<6;i++){const x=p.x+12+i*(p.w-24)/6;c.fillStyle=i%2?'#fff0cc':'#df9573';c.beginPath();c.moveTo(x,p.y+5);c.lineTo(x+(p.w-24)/6,p.y+5);c.quadraticCurveTo(x+(p.w-24)/12,p.y+13,x,p.y+5);c.fill();}}
    if(p.kind==='garden'){for(let i=0;i<5;i++){const x=p.x+22+i*(p.w-44)/5,lean=Math.sin(time*1.5+i)*3;c.strokeStyle='#49764f';c.lineWidth=2;c.beginPath();c.moveTo(x,p.y-8);c.quadraticCurveTo(x+lean,p.y-22,x+lean+4,p.y-28-(i%2)*4);c.stroke();c.fillStyle=i%2?'#acd678':'#79bd78';c.beginPath();c.ellipse(x+lean+6,p.y-25-(i%2)*4,5,3,-.35,0,TAU);c.fill();}}
    if(p.kind==='rail'){c.fillStyle='#b4d4d6';c.fillRect(p.x+14,p.y-20,p.w-28,4);for(let i=0;i<5;i++){const x=p.x+18+i*(p.w-36)/4;c.fillStyle='#8db8bf';c.fillRect(x,p.y-20,4,12);}}
    c.restore();
  }
  function drawCrystal(c,g,time){
    if(g.collected)return;const bob=Math.sin(time*3+g.x*.01)*5,spin=Math.sin(time*2.2+g.x*.02)*.18;
    c.save();c.translate(g.x,g.y+bob);c.rotate(spin);c.globalAlpha=.78;c.fillStyle='#ffd970';c.shadowColor='#ffe79d';c.shadowBlur=22;c.beginPath();c.ellipse(0,0,24,24,0,0,TAU);c.fill();c.globalAlpha=1;
    const gem=c.createLinearGradient(-14,-21,14,20);gem.addColorStop(0,'#fff9d5');gem.addColorStop(.34,'#ffd875');gem.addColorStop(.72,'#f4a64d');gem.addColorStop(1,'#fff0aa');c.fillStyle=gem;c.strokeStyle='#fff8d1';c.lineWidth=2;c.beginPath();c.moveTo(0,-19);c.lineTo(14,-7);c.lineTo(11,11);c.lineTo(0,19);c.lineTo(-11,11);c.lineTo(-14,-7);c.closePath();c.fill();c.stroke();c.strokeStyle='#fff7d5aa';c.lineWidth=1.5;c.beginPath();c.moveTo(0,-17);c.lineTo(0,15);c.moveTo(-11,-6);c.lineTo(11,-6);c.stroke();c.globalAlpha=.9;star(c,-20+Math.sin(time*4+g.x)*2,-22,3,'#fff6c8',4);c.restore();
  }
  function drawCityMotion(c,time,drift,offset,tileWidth=1280){
    const rate=reduceMotion.matches?.22:1,wrap=(n,m)=>((n%m)+m)%m;
    c.save();c.globalCompositeOperation='lighter';
    // Slow cloud layers keep the city alive even when the player stands still.
    for(let i=0;i<5;i++){const x=wrap(i*315+time*(8+i%2*3)*rate-drift*.025+170,1480)-150,y=74+(i%3)*47,rx=65+i%2*25;const haze=c.createRadialGradient(x,y,4,x,y,rx);haze.addColorStop(0,'#fff7d72b');haze.addColorStop(.55,'#e8f7ff14');haze.addColorStop(1,'#e8f7ff00');c.fillStyle=haze;c.beginPath();c.ellipse(x,y,rx,23+i%2*7,0,0,TAU);c.fill();}
    // Small birds and air motes move at a slower rate than the road.
    c.globalAlpha=.45;for(let i=0;i<3;i++){const x=wrap(i*420+time*24*rate-drift*.08,1500)-80,y=174+(i%2)*58+Math.sin(time*1.1+i)*7;c.strokeStyle='#314d56';c.lineWidth=2;c.beginPath();c.moveTo(x-8,y);c.quadraticCurveTo(x-4,y-6,x,y);c.quadraticCurveTo(x+4,y-6,x+8,y);c.stroke();}
    c.globalAlpha=.7;for(let i=0;i<8;i++){const x=wrap(i*183+time*(9+i%3*2)*rate-drift*.12,1440)-40,y=235+i%4*63+Math.sin(time*1.4+i)*10;c.fillStyle=i%2?'#fff0ba':'#c8f4f0';c.globalAlpha=.14+.12*Math.sin(time*2+i);c.beginPath();c.arc(x,y,1.5+i%2,0,TAU);c.fill();}
    // Warm shop and street lamps breathe gently at a different depth.
    c.globalCompositeOperation='source-over';for(let tile=-1;tile<=1;tile++)for(let j=0;j<2;j++){const x=tile*tileWidth-offset+(j?tileWidth*.91:tileWidth*.15),y=412,pulse=.58+.28*(.5+.5*Math.sin(time*1.4+tile+j));const glow=c.createRadialGradient(x,y,2,x,y,42);glow.addColorStop(0,'#ffe4a5aa');glow.addColorStop(1,'#ffe4a500');c.globalAlpha=pulse;c.fillStyle=glow;c.fillRect(x-45,y-45,90,90);}c.globalCompositeOperation='lighter';
    // Water arcs and droplets animate over the fountain in each repeated city tile.
    c.globalAlpha=.64;c.strokeStyle='#d5ffff';c.lineWidth=2;for(let tile=-1;tile<=1;tile++){const x=tile*tileWidth-offset+tileWidth*.72,y=455,beat=Math.sin(time*4.2*rate+tile);c.beginPath();c.moveTo(x-42,y);c.quadraticCurveTo(x-34,y-34-5*beat,x-8,y-37);c.moveTo(x+42,y);c.quadraticCurveTo(x+34,y-31+4*beat,x+9,y-35);c.moveTo(x-23,y+4);c.quadraticCurveTo(x,y-20-4*beat,x+23,y+4);c.stroke();for(let j=0;j<4;j++){const drop=(time*52*rate+j*29+tile*13)%44;c.globalAlpha=.28+.3*(1-drop/44);c.fillStyle='#d9ffff';c.beginPath();c.arc(x-28+j*19,y-8-drop*.38,1.5,0,TAU);c.fill();}}
    // Two tiny cars pass along the lower road with foreground-speed parallax.
    const car=(x,y,color,dir)=>{c.save();c.translate(x,y);c.scale(dir,1);const body=c.createLinearGradient(0,-15,0,6);body.addColorStop(0,'#fff0c4');body.addColorStop(.35,color);body.addColorStop(1,'#253943');c.fillStyle=body;c.beginPath();c.moveTo(-25,1);c.lineTo(-18,-10);c.quadraticCurveTo(-9,-17,4,-16);c.lineTo(18,-9);c.lineTo(25,0);c.lineTo(24,6);c.lineTo(-24,6);c.closePath();c.fill();c.fillStyle='#bfe7e7aa';c.beginPath();c.moveTo(-13,-10);c.lineTo(-7,-15);c.lineTo(3,-14);c.lineTo(9,-9);c.closePath();c.fill();c.fillStyle='#17252d';c.beginPath();c.arc(-14,6,4,0,TAU);c.arc(15,6,4,0,TAU);c.fill();c.restore();};
    for(let i=0;i<2;i++){const dir=i?1:-1,x=wrap(time*(46+i*14)*rate+drift*.52+i*690,1660)-120;car(x,625+i*24,i?'#6f9faf':'#df9868',dir);}
    // Near leaves sway on their own clock; this layer sits closest to the camera.
    c.globalCompositeOperation='source-over';for(let i=0;i<8;i++){const x=wrap(i*177+time*(13+i%3*2)*rate-drift*.82,1420)-40,y=55+(i%3)*30+Math.sin(time*2+i)*8;c.save();c.translate(x,y);c.rotate(Math.sin(time*1.7+i)*.35);c.fillStyle=i%2?'#7a9b57b5':'#a1b96b9c';c.beginPath();c.moveTo(-12,0);c.quadraticCurveTo(-4,-12,11,-5);c.quadraticCurveTo(7,7,-12,0);c.fill();c.restore();}
    c.restore();
  }
  function drawCity(c,displayTime=performance.now()/1000){
    const drift=world?.x||0,zone=Math.floor(drift/900)%3;
    if(CITY_ART.complete&&CITY_ART.naturalWidth){
      const tileWidth=CITY_ART.naturalWidth*(720/CITY_ART.naturalHeight);
      const offset=((drift*.045)%tileWidth+tileWidth)%tileWidth;
      c.save();c.globalAlpha=.97;
      for(let i=-1;i<=1;i++)c.drawImage(CITY_ART,i*tileWidth-offset,0,tileWidth,720);
      c.globalAlpha=1;
      const tint=['#16445b12','#243d5818','#5a385c12'][zone];c.fillStyle=tint;c.fillRect(0,0,1280,720);
      const ground=c.createLinearGradient(0,470,0,720);ground.addColorStop(0,'#15283600');ground.addColorStop(.25,'#1528362a');ground.addColorStop(1,'#15283678');c.fillStyle=ground;c.fillRect(0,460,1280,260);
      c.fillStyle='#f6d98c66';for(let i=0;i<9;i++){const x=i*190-(drift*.2%1710);c.fillRect(x,526,70,4);}
      const vignette=c.createRadialGradient(640,330,250,640,360,850);vignette.addColorStop(0,'#07152300');vignette.addColorStop(1,'#07152355');c.fillStyle=vignette;c.fillRect(0,0,1280,720);drawCityMotion(c,displayTime,drift,offset,tileWidth);c.restore();return;
    }
    const skies=[['#6ba9c6','#d6c8a8','#f2dba4'],['#4f7694','#b6c6c5','#ebdfbc'],['#6293a7','#d5c9b6','#f7d8b5']][zone];
    const sky=c.createLinearGradient(0,0,0,540);sky.addColorStop(0,skies[0]);sky.addColorStop(.53,skies[1]);sky.addColorStop(1,skies[2]);c.fillStyle=sky;c.fillRect(0,0,1280,720);
    const sun=c.createRadialGradient(940,195,8,940,195,230);sun.addColorStop(0,'#fff6d9aa');sun.addColorStop(1,'#fff0d900');c.fillStyle=sun;c.fillRect(700,0,540,450);
    c.globalAlpha=.13;c.fillStyle='#f3fbfa';for(let i=0;i<4;i++){const x=(i*370-drift*.035%1480);c.beginPath();c.ellipse(x+120,130+(i%2)*35,110,13,0,0,TAU);c.ellipse(x+185,127+(i%2)*35,80,17,0,0,TAU);c.fill();}c.globalAlpha=1;
    const palette=zone===0?['#35516a','#4b6477','#627b88']:zone===1?['#425766','#6a7478','#937f71']:['#3d6472','#4d7981','#698f8d'];
    for(let i=0;i<16;i++){
      const worldX=i*103, x=worldX-(drift*.16%1648), w=63+(i%4)*13, h=96+(i*47%180), y=368-h;
      c.fillStyle='#253b4b45';c.fillRect(x+8,368-h+8,w,h);
      c.fillStyle=palette[i%palette.length];c.fillRect(x,y,w,h);
      c.fillStyle='#91a5a3';c.beginPath();c.moveTo(x,y);c.lineTo(x+9,y-8);c.lineTo(x+w+9,y-8);c.lineTo(x+w,y);c.closePath();c.fill();
      c.fillStyle='#263e50';c.beginPath();c.moveTo(x+w,y);c.lineTo(x+w+9,y-8);c.lineTo(x+w+9,y+h-8);c.lineTo(x+w,y+h);c.closePath();c.fill();
      c.fillStyle='#d5c49b';c.fillRect(x+5,y+7,3,h-10);
      for(let row=0;row<Math.floor((h-25)/28);row++)for(let col=0;col<2+(i%2);col++){
        const wx=x+12+col*19,wy=y+18+row*27;const glow=(i+row+col+zone)%4!==0;
        c.fillStyle=glow?'#f4da9d':'#344c5c';c.fillRect(wx,wy,10,14);
        if(glow){c.fillStyle='#fff3c0';c.fillRect(wx+1,wy+1,2,4);}
      }
      if(i%5===zone){c.fillStyle='#b75f56';c.fillRect(x+7,y-20,w-4,11);c.fillStyle='#f4e4c1';c.fillRect(x+13,y-18,w-19,4);}
    }
    // Mid-ground storefronts with awnings, glass and chunky facade trim.
    for(let i=0;i<7;i++){
      const x=i*220-(drift*.3%1540),w=140+(i%2)*18;
      c.fillStyle='#2d4650';c.fillRect(x+5,394,w,112);c.fillStyle=i%2?'#8b7462':'#607d7d';c.fillRect(x,382,w,112);
      c.fillStyle='#b99b72';c.fillRect(x-5,377,w+10,12);c.fillStyle='#d4bc91';c.fillRect(x,390,w,5);
      for(let q=0;q<4;q++){c.fillStyle=q%2?'#d8ba8a':'#6b8390';c.beginPath();c.moveTo(x+q*w/4,397);c.lineTo(x+(q+1)*w/4,397);c.lineTo(x+(q+1)*w/4-4,407);c.lineTo(x+q*w/4+4,407);c.closePath();c.fill();}
      c.fillStyle='#304a58';c.fillRect(x+13,414,w-26,63);c.fillStyle='#91b2b1';c.fillRect(x+18,418,(w-42)/2,48);c.fillRect(x+w/2+5,418,(w-42)/2,48);c.fillStyle='#e6d3a6';c.fillRect(x+18,418,4,48);c.fillRect(x+w/2+5,418,4,48);
      c.fillStyle='#4d5e5c';c.fillRect(x+8,482,w-16,10);
    }
    // Raised curb, asphalt and perspective-like lane markings.
    c.fillStyle='#756e67';c.fillRect(0,492,1280,228);c.fillStyle='#b9aa91';c.fillRect(0,492,1280,12);c.fillStyle='#e1d3b6';c.fillRect(0,492,1280,4);c.fillStyle='#414c52';c.fillRect(0,504,1280,216);
    c.fillStyle='#d0b77d';for(let i=0;i<14;i++){const x=i*128-(drift*.58%1792);c.beginPath();c.moveTo(x,586);c.lineTo(x+61,586);c.lineTo(x+54,591);c.lineTo(x-7,591);c.closePath();c.fill();}
    c.fillStyle='#ece0bf';for(let i=0;i<9;i++){const x=i*190-(drift*.34%1710);for(let j=0;j<4;j++){c.beginPath();c.moveTo(x+j*21,476);c.lineTo(x+j*21+14,476);c.lineTo(x+j*21+9,490);c.lineTo(x+j*21-5,490);c.closePath();c.fill();}}
    for(let i=0;i<8;i++){const x=i*180-(drift*.38%1440);c.fillStyle='#3c5558';c.fillRect(x+62,459,38,33);c.fillStyle='#e5ad60';c.beginPath();c.arc(x+81,460,21,Math.PI,0);c.fill();c.fillStyle='#f7d88e';c.fillRect(x+77,460,8,31);c.fillStyle='#334950';c.fillRect(x+58,489,46,5);}
    const vignette=c.createRadialGradient(640,345,250,640,360,840);vignette.addColorStop(0,'#11233600');vignette.addColorStop(1,'#12263755');c.fillStyle=vignette;c.fillRect(0,0,1280,720);
  }
  function drawContactShadow(c,x,height,time){
    const compression=clamp(1-height*.0045,.52,1),alpha=clamp(.31-height*.0015,.08,.31),pulse=1+Math.sin(time*4)*.025;
    c.save();c.globalAlpha=alpha;const g=c.createRadialGradient(x,492,2,x,492,52*compression);g.addColorStop(0,'#18272e99');g.addColorStop(.55,'#23333d66');g.addColorStop(1,'#18272e00');c.fillStyle=g;c.beginPath();c.ellipse(x,492,52*compression*pulse,11*compression,0,0,TAU);c.fill();
    c.globalAlpha=alpha*.56;c.fillStyle=hero.color;c.beginPath();c.ellipse(x-4,490,24*compression,4*compression,0,0,TAU);c.fill();c.restore();
  }
  function drawHero(c,x,y,displayTime=world.time){
    const giant=world.form==='giant',bunny=hero.id==='rabbit'&&world.form==='bunny',h=hero.id==='rabbit'?158:154,scale=(giant?1.34:1)*(bunny?.78:1);
    const move=world.moveBlend,walk=world.ground&&move>.12,step=Math.sin(displayTime*11),dead=world.deadTimer!==null;
    const progress=world.poseDuration?clamp(1-world.poseTime/world.poseDuration,0,1):0,attack=world.pose==='attack'?Math.sin(progress*Math.PI):0;
    const airTilt=world.ground?0:clamp(world.vy/850,-.12,.13),deathProgress=dead?clamp(world.deadTimer/1.05,0,1):0;
    const bob=walk?Math.abs(step)*4*move:world.ground?Math.sin(displayTime*2.1)*1.2:0;
    const frame=dead?7:attack>.12?5:!world.ground?(world.vy>185?6:4):world.landTime>.09?6:walk?1+(Math.floor(displayTime*7.2)%2):0;
    const sprite=bunny?CHARACTER_MOTION.bunny:CHARACTER_MOTION[hero.id],reference=bunny?194:hero.id==='rabbit'?214:220;
    const bodyHeight=h*scale,frameSize=bodyHeight*320/reference,tilt=dead?Math.sin(deathProgress*Math.PI*3)*.18:walk?-world.move*.055:airTilt-attack*.12;
    c.save();c.translate(x+(walk?world.move*2.5+step*1.5:0),y+bob+(dead?-Math.sin(deathProgress*Math.PI)*54:0));
    if(world.invuln>0&&Math.floor(world.invuln*12)%2===0)c.globalAlpha=.58;
    const drawFrame=(dx=0,opacity=1)=>{c.save();c.translate(dx,0);c.scale(world.face<0?-1:1,1);c.rotate(tilt);const squash=world.landTime>.08?Math.min(.12,world.landTime*.18):attack*.035;c.scale(1+squash,1-squash);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.shadowColor=hero.glow;c.shadowBlur=attack>.08?18:10;c.shadowOffsetY=5;c.globalAlpha*=opacity;if(sprite.complete&&sprite.naturalWidth)c.drawImage(sprite,(frame%4)*320,Math.floor(frame/4)*320,320,320,-frameSize/2,-frameSize+5,frameSize,frameSize);c.restore();};
    if(walk&&sprite.complete&&sprite.naturalWidth){drawFrame(-world.face*7,.12);drawFrame(-world.face*13,.07);}
    drawFrame(0,1);
    const effectColor=hero.id==='boy'?'#86eeff':hero.id==='girl'?'#f4a7e6':'#ffe5a2';
    c.save();c.globalCompositeOperation='lighter';c.strokeStyle=effectColor;c.shadowColor=hero.glow;c.shadowBlur=12;c.globalAlpha=walk?.4:attack>.08?.8:.32;c.lineWidth=2;
    if(walk||world.landTime>.08){c.beginPath();c.ellipse(-world.face*4,1,18+Math.min(12,move*12),4,0,0,TAU);c.stroke();}
    if(attack>.08){c.beginPath();c.arc(world.face*frameSize*.28,-bodyHeight*.48,24+attack*20,-.85,1.2);c.stroke();for(let i=0;i<5;i++){const a=displayTime*3+i*TAU/5;star(c,world.face*frameSize*.28+Math.cos(a)*28,-bodyHeight*.48+Math.sin(a)*18,2.5,effectColor,5);}}
    if(hero.id==='girl'&&world.shield>0){c.globalAlpha=.45;c.beginPath();c.ellipse(0,-bodyHeight*.5,frameSize*.42,bodyHeight*.43,Math.sin(displayTime*3)*.07,-1.1,1.15);c.stroke();}
    for(let i=0;i<(attack>.08?4:2);i++){const a=displayTime*(hero.id==='boy'?1.8:1.2)+i*TAU/4;c.globalAlpha=(attack>.08?.82:.34)*(0.65+0.35*Math.sin(a*2));star(c,Math.cos(a)*frameSize*.36,-bodyHeight*(.45+i%2*.18)+Math.sin(a)*12,attack>.08?3.6:2.4,i%2?hero.glow:effectColor,5);}
    c.restore();c.restore();
  }
  function drawMonster(c,m){
    if(m.dead)return;
    const t=world.time,alert=m.tele>0?clamp(1-m.tele/.75,0,1):0,hit=m.hitUntil>t?clamp((m.hitUntil-t)/.16,0,1):0,flap=m.kind==='wing'?Math.sin(t*11+m.x*.01)*.06:0;
    const im=MONSTER_ART[m.kind],size=m.kind==='brute'?116:m.kind==='wing'?84:94,bob=Math.sin(t*4+m.x*.012)*2.2-alert*3;
    c.save();c.globalAlpha=.4;c.fillStyle='#17262d';c.beginPath();c.ellipse(m.x,492,size*.35,8,0,0,TAU);c.fill();c.restore();
    c.save();c.translate(m.x,492+bob);c.scale(1+hit*.11-alert*.045+flap,1-hit*.08+alert*.04-flap);
    if(m.tele>0){c.save();c.globalAlpha=.11+alert*.23;c.fillStyle='#ff5f70';c.beginPath();c.ellipse(0,-1,size*.48+alert*8,12+alert*2,0,0,TAU);c.fill();c.globalAlpha=.82;c.strokeStyle='#ff9288';c.lineWidth=2;c.setLineDash([5,6]);c.beginPath();c.ellipse(0,-1,size*.45+alert*7,10+alert*2,0,0,TAU);c.stroke();c.setLineDash([]);c.restore();}
    if(m.bind>0){c.save();c.globalAlpha=.72;c.strokeStyle='#baf5ff';c.lineWidth=4;c.shadowColor='#8be9ff';c.shadowBlur=9;c.setLineDash([8,5]);c.beginPath();c.ellipse(0,-2,size*.48,13,0,0,TAU);c.stroke();c.setLineDash([]);c.restore();}
    if(im.complete&&im.naturalWidth){const frame=Math.floor(t*8+m.x*.01)%8;c.imageSmoothingQuality='high';c.save();c.shadowColor=hit>.1?'#fff':'#1423318c';c.shadowBlur=hit>.1?18:10;c.shadowOffsetY=3;c.filter=hit>.1?'brightness(1.9) saturate(.7)':'saturate(1.06) contrast(1.04)';c.drawImage(im,frame*128,0,128,128,-size*.5,-size*.88,size,size);c.restore();c.filter='none';}
    else{c.fillStyle=m.kind==='brute'?'#6f75a9':m.kind==='wing'?'#8b6aa5':'#5a8c82';c.beginPath();c.ellipse(0,-size*.42,size*.34,size*.38,0,0,TAU);c.fill();}
    const hp=clamp(m.hp/m.max,0,1);roundRect(c,-27,-size*.93,54,7,4,'#182a3add');roundRect(c,-25,-size*.93+2,50*hp,3,2,hp>.45?'#c0ef89':'#ff9187');
    if(alert>.82){c.globalAlpha=.85;c.fillStyle='#ffb0a1';c.font='bold 19px sans-serif';c.textAlign='center';c.fillText('!',0,-size*.99);}
    c.restore();
  }
  function drawCivilian(c,civi,index){
    if(civi.saved)return;
    const t=world.time+index*1.7,near=Math.abs(civi.x-world.x)<180,bob=Math.sin(t*3.1)*1.6,coat=['#77c7c6','#e1a2b3','#e7b86a'][index%3];
    c.save();c.globalAlpha=.34;c.fillStyle='#17272f';c.beginPath();c.ellipse(civi.x,civi.y,18,5,0,0,TAU);c.fill();c.restore();
    c.save();c.translate(civi.x,civi.y+bob);c.strokeStyle='#415563';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(-5,-10);c.lineTo(-6,-1);c.moveTo(5,-10);c.lineTo(7,-1);c.stroke();
    const body=c.createLinearGradient(0,-39,0,-8);body.addColorStop(0,'#fff8e6');body.addColorStop(.18,coat);body.addColorStop(1,'#536b78');c.fillStyle=body;c.strokeStyle='#fff8e6';c.lineWidth=1.5;roundRect(c,-12,-40,24,31,8,true,true);
    const wave=Math.sin(t*5)*5;c.strokeStyle='#f2c7a2';c.lineWidth=5;c.beginPath();c.moveTo(-10,-32);c.lineTo(-17,-24);c.moveTo(10,-32);c.lineTo(17,-27+wave*.25);c.stroke();c.beginPath();c.arc(18,-28+wave*.25,3.3,0,TAU);c.fillStyle='#f2c7a2';c.fill();
    c.fillStyle='#f1c5a0';c.beginPath();c.arc(0,-50,13,0,TAU);c.fill();c.fillStyle=['#65443e','#533a49','#765037'][index%3];c.beginPath();c.arc(0,-53,13,Math.PI,TAU);c.lineTo(12,-49);c.quadraticCurveTo(0,-58,-12,-48);c.fill();c.fillStyle='#37414a';c.beginPath();c.arc(-4,-49,1.4,0,TAU);c.arc(4,-49,1.4,0,TAU);c.fill();c.fillStyle='#cb7e77';c.beginPath();c.arc(0,-44,1.8,0,TAU);c.fill();
    if(near){c.save();c.globalAlpha=.88;c.translate(0,-76-Math.sin(t*4)*2);roundRect(c,-27,-10,54,20,10,'#203b50e6','#ffffff9c');c.fillStyle='#fff2c7';c.font='bold 10px sans-serif';c.textAlign='center';c.fillText('救援',0,4);c.restore();}
    c.restore();
  }
  function drawBurst(c,b){
    if(!Number.isFinite(b.life))b.life=b.t;
    const p=1-clamp(b.t/b.life,0,1),fade=clamp(b.t/b.life,0,1),r=8+p*33;
    c.save();c.globalAlpha=fade;c.strokeStyle=b.color;c.lineWidth=Math.max(1.5,4*(1-p));c.beginPath();c.arc(b.x,b.y,r,0,TAU);c.stroke();c.lineWidth=2;
    for(let i=0;i<8;i++){const a=i*TAU/8+p*.25,inner=r*.45,outer=r+7;c.beginPath();c.moveTo(b.x+Math.cos(a)*inner,b.y+Math.sin(a)*inner);c.lineTo(b.x+Math.cos(a)*outer,b.y+Math.sin(a)*outer);c.stroke();}
    c.fillStyle='#fff7cf';for(let i=0;i<5;i++){const a=i*TAU/5+p*1.7,dist=r*(.65+.08*(i%2));c.beginPath();c.arc(b.x+Math.cos(a)*dist,b.y+Math.sin(a)*dist,1.5+fade,0,TAU);c.fill();}c.restore();
  }
  function drawStoryShot(c,s,time){
    const dir=Math.sign(s.vx)||1,fade=clamp(s.life/.16,0,1);c.save();c.translate(s.x,s.y);c.scale(dir,1);c.globalCompositeOperation='lighter';c.globalAlpha=fade;
    const trailColor=s.kind==='boy'?'#ff9c4a':s.kind==='girl'?'#9ceeff':'#ffe7a6',trail=c.createLinearGradient(-58,0,14,0);trail.addColorStop(0,'#ffffff00');trail.addColorStop(.55,trailColor+'55');trail.addColorStop(1,'#fff8da');c.strokeStyle=trail;c.lineCap='round';c.lineWidth=s.kind==='girl'?7:5;c.beginPath();c.moveTo(-58,0);c.quadraticCurveTo(-22,Math.sin(time*18)*2,14,0);c.stroke();
    if(s.kind==='boy'){c.shadowColor='#ff9c4a';c.shadowBlur=25;c.fillStyle='#ff9950';c.beginPath();c.moveTo(18,0);c.bezierCurveTo(2,-15,-20,-9,-30,0);c.bezierCurveTo(-14,10,5,13,18,0);c.fill();c.fillStyle='#ffe39a';c.beginPath();c.ellipse(2,0,9,5,0,0,TAU);c.fill();for(let i=0;i<4;i++){star(c,-23-i*8,Math.sin(time*15+i)*5,2.2,'#ffd079');}}
    else if(s.kind==='girl'){c.shadowColor='#9ceeff';c.shadowBlur=24;c.fillStyle='#b9f2ff';c.beginPath();c.moveTo(18,0);c.lineTo(0,-10);c.lineTo(-22,-4);c.lineTo(-27,0);c.lineTo(-22,4);c.lineTo(0,10);c.closePath();c.fill();c.fillStyle='#f2ffff';c.beginPath();c.moveTo(16,0);c.lineTo(0,-4);c.lineTo(-16,0);c.lineTo(0,4);c.closePath();c.fill();for(let i=0;i<3;i++){stroke(c,[[-22-i*9,-8],[-29-i*9,0],[-22-i*9,8]],'#d8fbff9c',1.5);}}
    else{c.shadowColor='#ffe7a6';c.shadowBlur=22;star(c,0,0,15,'#ffd77d',5);star(c,0,0,7,'#fff8d9',4);c.strokeStyle='#fff2c4';c.lineWidth=2;c.beginPath();c.ellipse(0,0,22,9,time*6,0,TAU);c.stroke();}
    c.restore();
  }
  function drawTransform(c,displayTime=performance.now()/1000){
    drawCity(c,displayTime);
    const elapsed=Math.max(0,(performance.now()-transformAt)/1000),t=clamp(elapsed/1.9,0,1),ease=t*t*(3-2*t);
    c.fillStyle=`rgba(9,22,39,${.34+.27*Math.sin(t*Math.PI)})`;c.fillRect(0,0,1280,720);
    const flash=Math.exp(-Math.pow((t-.48)/.075,2));
    if(flash>.015){c.fillStyle=`rgba(225,250,255,${flash*.38})`;c.fillRect(0,0,1280,720);}
    c.save();c.translate(640,355);
    const zoom=t<.56?1+1.2*(t/.56)*(t/.56):2.2-.35*((t-.56)/.44);
    const glow=.28+.28*Math.sin(t*Math.PI)+flash*.38;
    const im=CHARACTER_ART[hero.id];
    const closeFade=1-clamp((t-.31)/.15,0,1),revealRaw=clamp((t-.32)/.16,0,1),reveal=revealRaw*revealRaw*(3-2*revealRaw);
    if(closeFade<=.01){
      c.globalAlpha=glow;c.fillStyle=hero.glow;c.beginPath();c.ellipse(0,126,104+54*ease,230+38*ease,0,0,TAU);c.fill();c.globalAlpha=1;
      c.save();c.rotate(elapsed*1.1);c.strokeStyle=hero.glow;c.lineWidth=3;c.globalAlpha=.72;c.beginPath();c.ellipse(0,126,130+55*ease,220+32*ease,0,0,TAU);c.stroke();c.setLineDash([8,13]);c.lineWidth=1.5;c.beginPath();c.ellipse(0,126,168+38*ease,250+45*ease,0,0,TAU);c.stroke();c.setLineDash([]);c.restore();
    }else{
      c.globalAlpha=glow*.4;c.strokeStyle=hero.glow;c.lineWidth=2;c.beginPath();c.ellipse(0,10,190,150,elapsed*.025,0,TAU);c.stroke();c.globalAlpha=1;
    }
    for(let i=0;i<12;i++){const a=elapsed*1.8+i*TAU/12,r=270-130*ease;const sx=Math.cos(a)*r,sy=126+Math.sin(a)*r*.72;c.globalAlpha=.35+.55*Math.sin(t*Math.PI);star(c,sx,sy,3.2+(i%3),i%3===0?'#fff3bd':hero.glow,5);}
    if(im?.complete&&im.naturalWidth&&closeFade>0){
      c.save();c.translate(0,48+Math.sin(elapsed*4)*2);c.globalAlpha=closeFade;c.shadowColor=hero.glow;c.shadowBlur=14;
      c.beginPath();c.ellipse(0,-38,190,150,0,0,TAU);c.clip();
      const sx=im.naturalWidth*.11,sy=im.naturalHeight*.015,sw=im.naturalWidth*.78,sh=im.naturalHeight*.45;
      const dw=360,dh=dw*sh/sw;c.imageSmoothingQuality='high';c.drawImage(im,sx,sy,sw,sh,-dw/2,-38-dh/2,dw,dh);
      c.restore();c.save();c.globalAlpha=closeFade*.84;c.strokeStyle=hero.glow;c.lineWidth=3;c.beginPath();c.ellipse(0,10,190,150,0,0,TAU);c.stroke();c.restore();
    }
    if(reveal>0){c.globalAlpha=reveal;c.scale(zoom,zoom);drawHero(c,0,125,elapsed*7);}
    c.restore();
  }
  function draw(c,displayTime=performance.now()/1000){
    c.clearRect(0,0,1280,720);if(phase==='select'){drawCity(c,displayTime);return;}if(phase==='transform'){drawTransform(c,displayTime);return;}
    c.save();if(world.shake>0){const strength=world.shake/.3;c.translate(Math.sin(world.time*61)*strength*8,Math.cos(world.time*47)*strength*5);}drawCity(c,displayTime);
    const cam=clamp(world.x-view.anchor,0,world.gate-view.width);c.save();c.translate(-cam,0);
    for(const platform of world.platforms)drawPlatform(c,platform,displayTime);
    for(const crystal of world.crystals)drawCrystal(c,crystal,displayTime);
    for(let i=0;i<world.civilians.length;i++)drawCivilian(c,world.civilians[i],i);
    for(const monster of world.monsters)drawMonster(c,monster);
    const ready=world.rescue>=3&&world.defeat>=3;const gate=c.createLinearGradient(world.gate-14,0,world.gate+54,0);gate.addColorStop(0,ready?'#fff0ab':'#8297a0');gate.addColorStop(.5,ready?'#f2bd5c':'#405766');gate.addColorStop(1,ready?'#fff4c9':'#9aa9a7');
    c.save();c.globalAlpha=.85;c.shadowColor=ready?'#ffe183':'#a7d3e0';c.shadowBlur=ready?25:12;roundRect(c,world.gate-18,365,54,128,20,gate,'#fff4ce');c.restore();
    c.save();c.strokeStyle=ready?'#fff6c4':'#d5e3e0';c.lineWidth=3;c.beginPath();c.ellipse(world.gate+9,430,18,48,0,0,TAU);c.stroke();c.fillStyle='#fff4da';c.font='bold 13px sans-serif';c.textAlign='center';c.fillText('回家',world.gate+9,350);c.restore();
    for(const puff of world.dust){const fade=clamp(puff.t/.34,0,1);c.save();c.globalAlpha=fade*.35;c.fillStyle='#f2dec0';c.beginPath();c.ellipse(puff.x,puff.y,7+(1-fade)*15,3+(1-fade)*5,0,0,TAU);c.fill();c.restore();}
    drawContactShadow(c,world.x,Math.max(0,492-world.y),displayTime);drawHero(c,world.x,world.y+7,displayTime);
    for(const shot of world.shots)drawStoryShot(c,shot,displayTime);for(const burst of world.bursts)drawBurst(c,burst);
    c.restore();c.restore();
  }
  function updateHud(){if(!world)return;ui.hp.textContent='❤'.repeat(world.hp)+'♡'.repeat(world.maxHp-world.hp);ui.rescue.textContent=`${world.rescue}/3`;ui.defeat.textContent=`${world.defeat}/3`;ui.crystals.textContent=String(world.crystalCount)+"/3";ui.form.textContent=hero.id==='rabbit'?(world.form==='bunny'?'小兔形态':'人形'):world.form==='giant'?'巨人形态':'人形';ui.ability.textContent=hero.id==='girl'&&world.shield>0?'星盾已展开':hero.ability;ui.heroName.textContent=`${hero.name} · ${hero.title}`;ui.heroPower.textContent=hero.ability;}
  function loop(now){const dt=Math.min(.05,(now-last||16)/1000);last=now;if(active){update(dt);if(phase==='play')updateHud();draw(ctx,now/1000);raf=requestAnimationFrame(loop);}}
  canvas.addEventListener('contextmenu',e=>e.preventDefault());window.addEventListener('resize',resize);window.addEventListener('blur',resetInput);document.addEventListener('visibilitychange',()=>{if(document.hidden)resetInput();});window.addEventListener('beforeunload',e=>{if(active&&world&&phase==='play'&&world.dirty){e.preventDefault();e.returnValue='';}});window.addEventListener('pagehide',()=>{if(active&&world&&phase==='play')saveNow();});
  document.querySelectorAll('[data-story-hero]').forEach(b=>b.addEventListener('click',()=>choose(b.dataset.storyHero)));
  document.querySelector('#story-back')?.addEventListener('click',()=>{saveNow();active=false;cancelAnimationFrame(raf);resetInput();onExit?.();});
  document.querySelector('#story-save')?.addEventListener('click',saveNow);
  document.querySelector('#story-skip')?.addEventListener('click',finishTransform);
  document.querySelectorAll('[data-story-control]').forEach(b=>{const ctl=b.dataset.storyControl;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);if(['left','right'].includes(ctl))touches.add(ctl);else action(ctl);b.classList.add('pressed');};const up=()=>{touches.delete(ctl);b.classList.remove('pressed');};b.onpointerup=up;b.onpointercancel=up;b.onlostpointercapture=up;});
  document.addEventListener('keydown',e=>{if(!active)return;const map={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'};if(map[e.code]){input.add(map[e.code]);e.preventDefault();}if(e.repeat)return;if(e.code==='Space'||e.code==='ArrowUp'){action('jump');e.preventDefault();}if(e.code==='KeyJ'){action('ability');e.preventDefault();}if(e.code==='KeyE'){action('transform');e.preventDefault();}if(e.code==='Escape'&&phase==='play'){saveNow();resetInput();active=false;onExit?.();}});document.addEventListener('keyup',e=>{const map={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'};if(map[e.code])input.delete(map[e.code]);});
  return {enter(){resetInput();active=true;resize();setPhase('select');ui.title.textContent='城市守护行动';ui.quest.textContent='选择一位守护者开始故事';last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);},leave(){active=false;cancelAnimationFrame(raf);resetInput();},resize,save:saveNow,get phase(){return phase},get world(){return world},get hero(){return hero}};
}

export {createStoryMode};
