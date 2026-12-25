import fs from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..'),out=path.join(root,'dist');await fs.mkdir(out,{recursive:true});
const read=f=>fs.readFile(path.join(root,f),'utf8');
const runtimeAsset=name=>/\.(png|jpg|webp)$/.test(name)&&!/^review-/.test(name)&&name!=='tubao-bunny-portrait.webp'&&!/(?:-(?:side|back)|^prop-(?:ledge|tree|trunk))\.png$/.test(name);
const asset={};for(const name of await fs.readdir(path.join(root,'assets'))){if(!runtimeAsset(name))continue;const mime=name.endsWith('.jpg')?'jpeg':name.endsWith('.webp')?'webp':'png';asset[`./assets/${name}`]=`data:image/${mime};base64,${(await fs.readFile(path.join(root,'assets',name))).toString('base64')}`;}
asset['./icon.png']='data:image/png;base64,'+(await fs.readFile(path.join(root,'icon.png'))).toString('base64');asset['./icon.svg']='data:image/svg+xml;base64,'+(await fs.readFile(path.join(root,'icon.svg'))).toString('base64');
const withoutImports=s=>s.replace(/^import .*?;\s*$/gm,'').replace(/^export\s*\{[^}]+\};?\s*$/gm,'').replace(/\bexport\s+(?=(const|function|class)\b)/g,'');
const levels=withoutImports(await read('levels.js'));
const world=withoutImports(await read('world.js'));
const render=withoutImports(await read('render.js'));
const story=withoutImports(await read('story.js'));
let game=withoutImports(await read('game.js'));
game=game.replace(/if\('serviceWorker'in navigator&&location\.protocol!=='file:'\)navigator\.serviceWorker\.register\('\.\/sw\.js'\)\.catch\(\(\)=>\{\}\);/,'');
game=game.replace('im.src=`./assets/${n}.png`','im.src=ASSETS[`./assets/${n}.png`]');
game=game.replace('im.src=`./assets/${n}.jpg`','im.src=ASSETS[`./assets/${n}.jpg`]');
game=game.replace('im.src=`./assets/${n}-${v}.png`','im.src=ASSETS[`./assets/${n}-${v}.png`]');
game=game.replace("$('map-art').src=`./assets/map-${m==='twins'?'forest':'garden'}.png`","$('map-art').src=ASSETS[`./assets/map-${m==='twins'?'forest':'garden'}.png`]");
game=game.replace("im.src='./assets/'+file+'.webp'","im.src=ASSETS['./assets/'+file+'.webp']");
// Template fragments are inserted into the DOM later; substitute image sources at that boundary.
game=game.replaceAll("$('partner-avatar').innerHTML=", "$('partner-avatar').innerHTML=");
game=game.replace("`<img src=\"./assets/${av}-front.png\" alt=\"${name}\">`","`<img src=\"${ASSETS[`./assets/${av}-front.png`]}\" alt=\"${name}\">`");
for(const [src,data] of Object.entries(asset))game=game.replaceAll(`src="${src}"`,`src="${data}"`);
let html=await read('index.html');html=html.replace('<link rel="stylesheet" href="./style.css">',`<style>${await read('style.css')}</style>`).replace('<link rel="manifest" href="./manifest.webmanifest">','');for(const [src,data]of Object.entries(asset))html=html.replaceAll(`src="${src}"`,`src="${data}"`).replaceAll(`href="${src}"`,`href="${data}"`);
const script=`const ASSETS=${JSON.stringify(asset)};globalThis.__TWIN_ADVENTURE_ASSETS=ASSETS;\nconst LEVELS=(()=>{${levels}\nreturn {W,H,FLOOR,REGIONS,GARDENS,TWIN_LEVELS,RABBIT_LEVELS,levelsFor};})();\nconst WORLD=(()=>{const {W,H,FLOOR,levelsFor}=LEVELS;${world}\nreturn {createWorld,restoreWorld,snapshot,step,switchPartner,jump,skill,retry,heightOf,gateOpen,moverAt,powered};})();\nconst RENDER=(()=>{const {W,H,FLOOR,REGIONS,GARDENS}=LEVELS;const {heightOf,gateOpen,moverAt,powered}=WORLD;${render}\nreturn {createRenderer};})();\nconst STORY=(()=>{${story}\nreturn {createStoryMode};})();\n(()=>{const {W,H,REGIONS,GARDENS,levelsFor}=LEVELS;const {createStoryMode}=STORY;const {createWorld,restoreWorld,snapshot,step,switchPartner,jump,skill,retry,heightOf,gateOpen}=WORLD;const {createRenderer}=RENDER;${game}})();`;
html=html.replace('<script type="module" src="./game.js?v=20261225-5"></script>',`<script type="module">${script.replaceAll('</script','<\\/script')}</script>`);
await fs.writeFile(path.join(out,'双子奇遇.html'),html,'utf8');console.log(`Standalone game: ${path.join(out,'双子奇遇.html')} (${Math.round(Buffer.byteLength(html)/1024)} KB)`);
const runtime=['index.html','style.css','game.js','story.js','levels.js','world.js','render.js','sw.js','manifest.webmanifest','icon.svg','icon.png'];const site=path.join(out,'web');await fs.rm(site,{recursive:true,force:true});await fs.mkdir(site,{recursive:true});for(const f of runtime)await fs.copyFile(path.join(root,f),path.join(site,f));await fs.mkdir(path.join(site,'assets'),{recursive:true});for(const f of await fs.readdir(path.join(root,'assets')))if(runtimeAsset(f))await fs.copyFile(path.join(root,'assets',f),path.join(site,'assets',f));console.log('Static website: dist/web/');
