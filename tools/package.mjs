import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';

const root=path.resolve(import.meta.dirname,'..');
execFileSync(process.execPath,[path.join(root,'tools/build.mjs')],{cwd:root,stdio:'inherit'});
const out=path.join(root,'dist'),stage=path.join(out,'双子奇遇-家庭版');
await fs.rm(stage,{recursive:true,force:true});
await fs.mkdir(stage,{recursive:true});
const files=['README.md','VERIFICATION.md','FEEL_TUNING.md','ART_SOURCES.md','关卡合理性审查.md','技能与合作设计.md','关卡企划大纲.md','兔宝的秘密花园-游戏企划.md','index.html','style.css','game.js','story.js','world.js','render.js','levels.js','sw.js','manifest.webmanifest','icon.svg','icon.png','serve.mjs','启动游戏.cmd','package.json','package-lock.json'];
for(const file of files)await fs.copyFile(path.join(root,file),path.join(stage,file));
for(const dir of ['assets','tests','tools'])await fs.cp(path.join(root,dir),path.join(stage,dir),{recursive:true});
await fs.mkdir(path.join(stage,'dist'),{recursive:true});
await fs.copyFile(path.join(out,'双子奇遇.html'),path.join(stage,'dist','双子奇遇.html'));
await fs.copyFile(path.join(out,'双子奇遇.html'),path.join(stage,'双子奇遇.html'));
await fs.cp(path.join(out,'web'),path.join(stage,'dist','web'),{recursive:true});
await fs.mkdir(path.join(stage,'screenshots'),{recursive:true});
for(const file of ['release-20261206-7.json','loading-render-public-tests.json','loading-fixed-chromium-public.png','perfect-routes.json','reward-effects-tests.json','rewards-chromium.png','loading-render-tests.json','loading-fixed-chromium.png','browser-tests-all.json','delivery-tests.json','responsive-camera-tests.json','animation-tests.json','mobile-run-tests.json','deployed-github-tests.json','deployed-cloudflare-tests.json','chapter-art-sheet.jpg','character-animation-poses.png','character-animation.gif','home-desktop.png','home-portrait.png','play-desktop.png','play-phone.png','play-portrait.png','rabbit-desktop.png','map-desktop.png','adaptive-390x844.png','adaptive-844x390.png'])await fs.copyFile(path.join(root,'screenshots',file),path.join(stage,'screenshots',file));
await fs.writeFile(path.join(stage,'先看这里.txt'),`双子奇遇 · 家庭版 1.2

电脑直接玩：双击本文件旁边的“双子奇遇.html”，用浏览器打开。
无需安装依赖，图片、人物和程序均已内置，可断网游玩。

天天＆夏夏 30 关：A/D 或方向键移动，空格跳跃，E 切换，J 冰火技能。
兔宝 15 关：A/D 移动，空格跳跃，J 变身；人形靠近把手按 J 拉动。
手机使用屏幕按钮，可以同时移动和跳跃。
画面铺满屏幕，竖屏放大并跟随人物，横屏展开更多路线。
点“全图”或电脑 M 可暂停查看路线；画外伙伴提示可以直接切换。
人物已有跑步、跳跃、落地、施法动作；失败时惊恐张开四肢，弹起下落后复活。

请记得：退出前点右上角“保存进度”，看到保存成功再退出。
刷新后先选择原来的模式，再点“继续冒险”。选关页可以备份、导入存档。
不同文件位置、网址、浏览器和设备不保证共享进度，转移前请备份。

手机与电脑同一 Wi-Fi：电脑安装 Node.js 后双击“启动游戏.cmd”，
手机 Safari 打开窗口里显示的手机地址，游玩时保留电脑和窗口运行。
正式网络入口：https://twin-adventure.pages.dev/
备用网络入口：https://gpy-04.github.io/twin-adventure/
手机直接打开正式网址，不需要电脑保持开机。Safari 可分享 → 添加到主屏幕。
原本地网址的存档需先备份，再到新网址选关页导入；进度不自动跨网址同步。

交付前已完成 70 项核心测试、19 项浏览器检查、11 项交付专项检查、12 项自适应镜头检查、6 项人物动画检查，
以及冒烟和截图检查。已测 Chromium、WebKit 与触控模拟，未进行真实 iPhone 测试。
详细结果见 VERIFICATION.md；功能和美术范围见 README.md 与两份关卡企划。
`,'utf8');
const hashes=[];
async function visit(dir){for(const entry of await fs.readdir(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isDirectory())await visit(file);else if(entry.name!=='SHA256SUMS.txt')hashes.push(createHash('sha256').update(await fs.readFile(file)).digest('hex')+'  '+path.relative(stage,file).replaceAll('\\','/'));}}
await visit(stage);await fs.writeFile(path.join(stage,'SHA256SUMS.txt'),hashes.sort().join('\n')+'\n');
const zip=path.join(out,'双子奇遇-家庭版.zip');
const quote=s=>"'"+s.replaceAll("'","''")+"'";
await fs.rm(zip,{force:true});
const command=`Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::CreateFromDirectory(${quote(stage)}, ${quote(zip)}, [System.IO.Compression.CompressionLevel]::Optimal, $true)`;
execFileSync('powershell.exe',['-NoProfile','-EncodedCommand',Buffer.from(command,'utf16le').toString('base64')],{stdio:'inherit'});
console.log(`Family package: ${zip} (${((await fs.stat(zip)).size/1024/1024).toFixed(1)} MB)`);
