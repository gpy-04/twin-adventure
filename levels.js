export const W=1440,H=810,FLOOR=650;
export const REGIONS=[['森林入口','#a8cf9b'],['溪谷灯塔','#90c9c8'],['树屋工坊','#c5b888'],['风铃云顶','#b7cbdc'],['星光洞穴','#b8b0d4'],['回家的星桥','#e5c38c']];
export const GARDENS=[['胡萝卜花园','#b4d4a3'],['树洞工坊','#ccba96'],['月光花园','#b9bed8']];
const twinNames=['森林里的第一次出发','红色与蓝色的小池塘','第一道冰火印记','你先过去，我等你','树屋前的约定','藏在冰里的路','冻住一小段瀑布','火炬会记得你','两条路，一个终点','森林的第一盏灯','会听话的升降台','给齿轮降降温','温暖的动力室','木箱里的小秘密','大树肚子里的机器','先看看风往哪吹','冰面上的慢动作','云上的摆渡船','藏起来的冰火印记','云端的双子风铃','洞穴会反射光','两块镜子的答案','花苞里的通路','水下藏着一把钥匙','星光温室','回家的路变了','这一次换我帮你','两把钥匙的距离','最后的星桥','天天和夏夏，一起回家'];
const rabbitNames=['兔耳朵，变出来！','高高的胡萝卜','小身体，大办法','脚印通向哪里','花园的第一道门','树洞里的把手','木箱要用两次','停下来的风车','上去以后别忘了','野餐篮去哪了','月光下的花瓣路','池塘边的小近路','让篮子先过去','通往树顶的星桥','送给天天和夏夏'];
const slab=(x,y,w,h=28)=>({x,y,w,h});
function base(mode,i){return {id:`${mode}-${i}`,mode,index:i,title:(mode==='twins'?twinNames:rabbitNames)[i],region:Math.floor(i/5),floor:[slab(0,FLOOR,W,200)],platforms:[],pools:[],gates:[],plates:[],targets:[],crates:[],levers:[],bridges:[],movers:[],winds:[],ice:[],mirrors:[],items:[],doors:[],spawns:mode==='twins'?[{x:100,y:FLOOR,type:0},{x:166,y:FLOOR,type:1}]:[{x:100,y:FLOOR,type:2}],hint:'',mission:'两个人都走到自己的门前。',zone:mode==='twins'?REGIONS[Math.floor(i/5)][0]:GARDENS[Math.floor(i/5)][0]};}
function item(l,x,y,type,id){l.items.push({x,y,type,id:id||`${l.id}-${l.items.length}`});}
function pool(l,x,w,type){l.pools.push({x,y:FLOOR,w,type});}
function target(l,x,y,element,kind='seal'){const id=`t${l.targets.length}`;l.targets.push({id,x,y,element,kind});return id;}
function elementGate(l,x,element,kind='crystal'){const id=target(l,x,FLOOR-40,element,kind);l.gates.push({x:x-16,y:250,w:32,h:400,target:id,element,kind});return id;}
function pressureGate(l,x,px,{crate=false,leverX=x+110,bridge=false}={}){const id=`p${l.plates.length}`;l.plates.push({id,x:px,y:FLOOR,w:64,heavy:crate});const latch=`l${l.levers.length}`;l.levers.push({id:latch,x:leverX,y:FLOOR,auto:!crate});if(bridge){l.floor=[slab(0,FLOOR,x,200),slab(x+280,FLOOR,W-x-280,200)];l.bridges.push({x,y:FLOOR,w:280,h:30,plate:id,latch});}else l.gates.push({x,y:240,w:32,h:410,plate:id,latch,kind:'wood'});if(crate)l.crates.push({id:`c${l.crates.length}`,x:px-105,y:FLOOR,w:46,h:46});return latch;}
function upperExit(l,y=430){l.platforms.push(slab(1020,540,150),slab(1170,y,270));l.doors.forEach(d=>d.y=y);}
function twinLevel(i){const l=base('twins',i);const phase=i%5;
 l.doors=[{x:1300,y:FLOOR,type:0},{x:1380,y:FLOOR,type:1}];
 l.platforms.push(slab(360+phase*19,535,138),slab(580+phase*15,425,145));
 item(l,420+phase*19,500,'gem0');item(l,645+phase*15,390,'gem1');item(l,1175,610,'star');
 if(i>=2){l.doors.forEach(d=>d.target=target(l,d.x,d.y-38,d.type));l.mission='用冰火技能点亮各自门上的印记，两个人一起到达出口。';}
 switch(i){
 case 0:l.hint='A/D 或方向键移动，空格跳跃，E 切换伙伴。手机使用下方按钮。';break;
 case 1:pool(l,365,90,'fire');pool(l,760,90,'water');l.hint='天天不怕火，夏夏不怕水。遇到另一种池塘，跳过去。';break;
 case 2:pool(l,740,80,'water');l.hint='J 或“技能”发射。面朝出口，天天点火印，夏夏点冰印。';break;
 case 3:pressureGate(l,620,310);l.hint='留一位伙伴在叶子压板上，另一位过门，走到灯旁永久开门。';break;
 case 4:pressureGate(l,650,290);pool(l,870,85,'fire');l.hint='一起通过木门，再用各自的冰火弹点亮出口。';break;
 case 5:elementGate(l,590,0,'ice');l.hint='天天用火焰融开蓝色冰障，让夏夏也能过去。';break;
 case 6:{const t=target(l,660,FLOOR-40,1,'waterfall');l.gates.push({x:645,y:240,w:30,h:410,target:t,element:1,kind:'waterfall'});l.platforms.push({...slab(810,530,145),target:t,kind:'frozen'});l.hint='夏夏用冰弹冻结水帘，水帘会收起，留下冰台阶。';break;}
 case 7:elementGate(l,430,0,'torch');elementGate(l,820,1,'crystal');l.hint='天天先点亮火炬，夏夏接力开启冰晶锁，机关会记住你们。';break;
 case 8:pressureGate(l,550,290);upperExit(l);l.hint='一人开门，一人先走。通过后在高低两条路上寻找宝石。';break;
 case 9:elementGate(l,400,0,'ice');elementGate(l,790,1,'waterfall');upperExit(l);l.hint='融冰、冻水，再登上灯塔。两个人都需要来到高处出口。';break;
 case 10:l.movers.push({id:'lift',x:720,y:555,w:145,h:26,axis:'y',range:130,speed:.8});upperExit(l);l.hint='站稳等升降台。升到合适高度再起跳，也可以沿台阶探索。';break;
 case 11:elementGate(l,670,1,'gear');l.hint='夏夏的冰弹能冷却过热齿轮，安全检修后两人继续前进。';break;
 case 12:elementGate(l,440,0,'boiler');elementGate(l,850,1,'gear');l.hint='天天点燃锅炉，夏夏冷却温控锁，一冷一热启动工坊。';break;
 case 13:pressureGate(l,620,330,{crate:true});l.hint='把木箱推到重型压板上。过门后靠近拉杆，按技能永久开门。';break;
 case 14:pressureGate(l,550,280,{crate:true});elementGate(l,900,1,'gear');upperExit(l);l.hint='箱子负责压住开关，夏夏冷却齿轮，一起登上工坊屋顶。';break;
 case 15:l.winds.push({x:730,y:400,w:135,h:250});pool(l,910,65,'toxic');l.hint='叶片标记处有上升气流，可以借风跳高；绿色泥潭两人都要避开。';break;
 case 16:l.ice.push({x:480,w:230});pool(l,820,80,'water');l.hint='冰面有些滑，提前松开方向。安全地面上再切换伙伴。';break;
 case 17:pressureGate(l,610,370,{bridge:true,leverX:1010});l.movers.push({id:'ferry',x:630,y:525,w:130,h:24,axis:'x',range:220,speed:.7});l.hint='一人踩压板展开桥，另一人先过去，走到桥后的灯旁固定它。';break;
 case 18:l.targets=[];l.doors.forEach(d=>d.target=target(l,d.x,d.y-130,d.type));l.hint='这次门印在高处。面朝出口，跳起来发射冰火弹。';break;
 case 19:l.winds.push({x:790,y:360,w:140,h:290});upperExit(l);elementGate(l,570,0,'torch');l.hint='点亮风铃火炬，借风上高台。两种元素一起唤醒云顶。';break;
 case 20:{l.targets=[];l.doors.forEach(d=>{const m={x:d.x-160,y:FLOOR-36,w:34,h:50,dir:-1};l.mirrors.push(m);d.target=target(l,m.x,FLOOR-165,d.type);});l.hint='朝菱形反射晶镜发射，弹道会折向上方，点亮高处的印记。';break;}
 case 21:l.mirrors.push({x:720,y:614,w:34,h:50,dir:-1});elementGate(l,510,0,'ice');pressureGate(l,930,800,{crate:true,leverX:1060});l.hint='先融开冰墙，再推箱压住晶门。门后拉杆可以把通路固定。';break;
 case 22:elementGate(l,460,0,'flower');elementGate(l,850,1,'flower');l.hint='火焰唤醒暖光花，冰晶凝成冰铃花，分别打开两处花门。';break;
 case 23:pool(l,620,105,'water');item(l,670,625,'key');l.requiredKey=true;elementGate(l,970,0,'ice');l.hint='让夏夏进入蓝色浅水取钥匙，天天融开后面的冰障。';break;
 case 24:elementGate(l,400,0,'flower');elementGate(l,780,1,'flower');upperExit(l);l.hint='两种花都要唤醒。再把冰火弹送到高处出口，点亮温室。';break;
 case 25:elementGate(l,420,0,'boiler');elementGate(l,800,1,'waterfall');pool(l,1020,65,'toxic');l.hint='熟悉的森林换了一条路。先启动锅炉，再冻结水帘。';break;
 case 26:pressureGate(l,490,260);elementGate(l,860,1,'gear');l.hint='天天先留在压板上等夏夏开门；过门后，夏夏再帮天天冷却齿轮。';break;
 case 27:item(l,620,610,'key');l.requiredKey=true;pressureGate(l,440,250);elementGate(l,900,0,'ice');l.hint='合作穿过木门找钥匙，再一起打开冰封的回家路。';break;
 case 28:pressureGate(l,610,360,{bridge:true,leverX:1010});elementGate(l,1060,0,'ice');l.hint='先给伙伴留一座桥，再用火焰融开最后的路障。';break;
 case 29:elementGate(l,380,0,'torch');elementGate(l,760,1,'flower');upperExit(l);l.winds.push({x:955,y:390,w:100,h:260});l.hint='点亮火炬、唤醒冰铃花，再一起登上星桥。回家的门就在前面。';break;
 }
 // Raised exits carry their matching seal with them.
 for(const d of l.doors){const t=l.targets.find(t=>t.id===d.target);if(t&&i!==18&&i!==20)t.y=d.y-38;}
 return l;
}
function rabbitLevel(i){const l=base('rabbit',i);l.mission='兔形钻洞和高跳，人形推箱和拉杆。到达花园出口。';
 const tunnelX=390+(i%3)*35;const tx=tunnelX+180;
 l.gates.push({x:tunnelX,y:335,w:180,h:275,kind:'tunnel'});
 l.platforms.push(slab(790,480,160),slab(1015,365,180));
 const lock=`l0`;l.levers.push({id:lock,x:1210,y:FLOOR,auto:false});l.gates.push({x:1280,y:260,w:30,h:390,latch:lock,kind:'wood'});l.doors=[{x:1380,y:FLOOR,type:2}];
 item(l,tx-35,625,'carrot');item(l,870,445,'carrot');item(l,1100,330,'carrot');
 const starts=[
 '按技能变成小兔，钻过树根洞。出来变回人形，靠近拉杆按技能开门。',
 '人形把木箱推到高台旁，再变成小兔登上花架。右侧拉杆需要人形。',
 '先人形推箱压下重型踏板，过门后变兔钻洞，最后恢复人形操作拉杆。',
 '看地上的兔脚印，矮洞只能兔形通过。高处的胡萝卜是额外奖励。',
 '推箱开门、变兔钻洞，再到出口前变回来拉动把手。',
 '树洞后面的把手有点高，要变回人形才能够到。',
 '先把箱子推到叶子印记上，门后拉杆会固定通路，再去探索高台。',
 '人形拉动风车刹车把手，变兔穿过检修洞，前方还有一个出口把手。',
 '先以人形操作升降台把手，变兔登高，收集后从右侧下去。',
 '把木箱送到压板上，修好工坊门。兔宝发现野餐篮去了月光花园。',
 '人形启动花瓣船，变兔钻洞、高跳。等平台停靠再起跳。',
 '兔洞是树根下的小近路。绕过池塘，变回来打开栈桥门。',
 '人形打开货运门，再变兔钻洞到另一端，拉杆前别忘了变回来。',
 '压住踏板、穿过兔洞、登上星桥。每一段通路都会记住你的帮助。',
 '兔宝最后一次变身接力！走过兔洞和花架，打开门，把野餐篮带回去。'
 ];l.hint=starts[i];
 if([2,4,6,9,13,14].includes(i))pressureGate(l,330,255,{crate:true,leverX:360});
 if(i===1)l.crates.push({id:'c0',x:660,y:FLOOR,w:48,h:48});
 if([5,7,8,12].includes(i)){l.levers.push({id:'extra',x:250,y:FLOOR,auto:false});l.gates.push({x:330,y:270,w:30,h:380,latch:'extra',kind:i===7?'gear':'wood'});}
 if([8,10,13,14].includes(i))l.movers.push({id:'petal',x:970,y:525,w:130,h:24,axis:'y',range:125,speed:.65});
 if([11,12,13,14].includes(i))pool(l,1030,70,'water');
 if(i>=10){l.levers.push({id:'high',x:1110,y:365,auto:false});l.gates.find(g=>g.latch==='l0').latch='high';l.levers=l.levers.filter(v=>v.id!=='l0');l.mission='登上右上花架，变回人形拉动把手，再去出口。';}
 return l;}
export const TWIN_LEVELS=twinNames.map((_,i)=>twinLevel(i));
export const RABBIT_LEVELS=rabbitNames.map((_,i)=>rabbitLevel(i));
export const levelsFor=mode=>mode==='rabbit'?RABBIT_LEVELS:TWIN_LEVELS;
