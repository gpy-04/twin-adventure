import fs from 'node:fs/promises';
import {levelsFor} from '../levels.js';
const table=mode=>'| 关 | 名称 | 实际路线与目标 |\n| --- | --- | --- |\n'+levelsFor(mode).map(l=>`| ${l.index+1} | ${l.title} | ${l.hint} |`).join('\n');
let p=await fs.readFile('关卡企划大纲.md','utf8');p=p.replace('版本：1.1','版本：1.2');
let n=0;p=p.replace(/\| 关 \| 名称 \| (?:当前关卡提示与目标|实际路线与目标) \|[\s\S]*?(?=\n\n|$)/g,()=>table(n++===0?'twins':'rabbit'));
if(!p.includes('1.2 补充：'))p+='\n\n1.2 补充：章节背景、路线与技能作用已分别重做；具体审查见《关卡合理性审查.md》，素材许可见 ART_SOURCES.md。\n';await fs.writeFile('关卡企划大纲.md',p);
p=await fs.readFile('兔宝的秘密花园-游戏企划.md','utf8');p=p.replace('版本：1.1','版本：1.2').replace(/\| 关 \| 名称 \| (?:当前关卡提示与目标|实际路线与目标) \|[\s\S]*?(?=\n\n|$)/,table('rabbit')).replace('每关 3 根胡萝卜是可选目标','胡萝卜是可选目标').replace('部分关卡共用基础布局，变化来自通路与机关组合。','各关使用单独编排的高低路线；后五关终点与顶层人形把手相邻。').replace('没有独立贴纸册、可操纵的野餐篮轨道、剧情动画或角色骨骼动画','没有独立贴纸册、可操纵的野餐篮轨道或剧情动画；人物采用原图分件关节动画');await fs.writeFile('兔宝的秘密花园-游戏企划.md',p);
