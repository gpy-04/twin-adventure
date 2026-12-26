import {levelsFor,W,H,FLOOR} from '../levels.js';
import {hiddenLevelsFor} from '../secret-levels.js';

const themeAliases={leaf:'forest',prism:'crystal',wind:'cloud',star:'moon',ice:'creek',gear:'workshop'};
const themes=['forest','creek','workshop','cloud','crystal','sunset','garden','hollow','moon'];
const candidates=[
  ...levelsFor('twins'),
  ...levelsFor('rabbit'),
  ...hiddenLevelsFor('twins'),
  ...hiddenLevelsFor('rabbit')
];
const scenes=new Map();

for(const level of candidates){
  const segments=level.mapSegments||[];
  for(let index=0;index<segments.length;index++){
    const segment=segments[index];
    const theme=themeAliases[segment.theme]||segment.theme;
    if(!themes.includes(theme)||scenes.has(theme))continue;
    const toWorld=(value)=>value>0&&value<=1?value*W:value;
    const start=toWorld(segment.at??0);
    const end=Math.max(start+160,toWorld(segments[index+1]?.at??W));
    const overlaps=(item)=>item.x<end&&(item.x+(item.w||0))>start;
    scenes.set(theme,{
      theme,mode:level.mode,levelId:level.id,title:level.title,
      start,end,worldWidth:W,worldHeight:H,floorY:FLOOR,
      platforms:(level.platforms||[]).filter(overlaps),
      floor:(level.floor||[]).filter(overlaps),
      pools:(level.pools||[]).filter(overlaps),
      gates:(level.gates||[]).filter(overlaps),
      movers:(level.movers||[]).filter(overlaps),
      targets:(level.targets||[]).filter(item=>item.x>=start&&item.x<=end),
      levers:(level.levers||[]).filter(item=>item.x>=start&&item.x<=end),
      items:(level.items||[]).filter(item=>item.x>=start&&item.x<=end),
      trail:(level.trail||[]).filter(item=>item.x>=start&&item.x<=end)
    });
  }
}

process.stdout.write(JSON.stringify([...scenes.values()]));
