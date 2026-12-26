# 美术素材来源与许可

整理日期：2026-12-24。运行时所有资源随网站本地提供，无外部素材请求。

## 人物

天天、夏夏、兔宝的人物三视图由家长提供。待机、侧向跑步及失败动作沿用原图的脸、发型和服装，由 `prepare_animation.py`、`prepare_run.py` 分件后在 Canvas 中驱动关节。人物不属于以下第三方 CC0 素材。

## Quaternius Ultimate Platformer Pack

- 官方页面：https://quaternius.com/packs/ultimateplatformer.html
- 下载与评价：https://quaternius.itch.io/ultimate-platformer-pack
- 本次查看时页面显示 5.0 / 5，37 条评分；评分会变化。
- 许可：CC0 1.0；原文保留于 `assets/source/quaternius/License.txt`。
- 使用：Enemy、Crab、Bee 三种小怪模型与原有动画，Rock_1 等自然道具。
- 处理：Blender 4.5 正交相机、灯光烘焙、8 帧动画图集、透明裁切与缩放。内部文件名 slime / ghost 都来自 Enemy，beetle 来自 Crab，不表示额外购买或下载过其他怪物包。
- 复现：`tools/render_assets.py`、`tools/finish_assets.py`。

## Poly Haven

- 许可说明：https://polyhaven.com/license （CC0）
- 苔石：https://polyhaven.com/a/mossy_rock
- 林地：https://polyhaven.com/a/forest_floor
- 木板：https://polyhaven.com/a/wood_planks
- 岩面：https://polyhaven.com/a/rock_face
- 枯木扫描：https://polyhaven.com/a/dead_tree_trunk
- 使用：1k 颜色与法线素材，缩至 512 像素，依据法线预烘焙方向光，用于平台正面、顶面。下载原件保留于 `assets/source/`；枯木与道具烘焙作为可复用工程资源保留。

## 背景

九个章节背景 assets/chapter-{forest,creek,workshop,cloud,crystal,sunset,garden,hollow,moon}.jpg 由家长指定的图像工作台制作，再从九格拼版裁切、统一为 1440×810。图面沿用柔和绘本的色彩与带体积感的 2.5D 场景构图；它们是本项目专用背景，不是从游戏截图拆取的素材。render.js 按章节选择对应背景，并在其上绘制机关、角色、粒子和少量景深动效。选关页保留原来的立体地图。

故事模式城市使用项目内的原创城市场景图。story.js 在主景之上持续绘制慢速云层、飞鸟、空气微光、路灯呼吸、喷泉水弧与水滴、道路车辆和近景树叶；这套环境时钟独立于人物输入，玩家站立不动时也继续运行。系统启用减少动态效果时，环境移动会放慢。

## 故事模式素材边界（新增需求）

故事模式的城市、怪兽、变身光效和变身特写在公开部署版中均使用原创占位设计或本项目已有的 CC0 素材，不抓取、打包或热链奥特曼官方剧照、官方角色立绘、Logo、音频或视频。天天、夏夏、兔宝的家庭照片/三视图仍只作为家长提供的项目素材使用；“欧布奥特曼”“格丽乔奥特曼”在家庭自用草案中只作为玩法称呼，公开版应替换为原创的“城市守护者”形象与名称。

故事模式新增的 `assets/boy-hero-v1.png`、`assets/girl-hero-v1.png` 与 `assets/tubao-magic-v4.png` 是通过 Canva 生图工具生成的项目立绘。兔宝最终版按用户提供的三视图与迭代审阅要求生成，保留小女孩面容、双辫与黄色蝴蝶结，再加入兔耳发箍、星月魔杖和月白粉色服装。v4 是故事模式选择卡、变身动画和实战使用的统一版本。未使用奥特曼官方图像或标识。

兔宝 v4 生图结果：[Canva 媒体](https://www.canva.com/M/MAHdZHrdrKI?utm_source=OC-AaBlKrqBJJNF&utm_campaign=agent_connector_create_image_asset_opened)。

兔宝的公开版变身形象采用原创“小兔魔法守护者”方向：保留兔宝的脸部、发型和主色，增加兔耳、短披风、星杖、护腕与可变的耳朵姿态；不使用任何官方角色服装、徽记、台词、变身音效或素材。城市中的怪兽使用项目现有 Quaternius Enemy / Crab 的 CC0 烘焙图集或新绘制的几何剪影，技能特效由 Canvas 程序绘制。

## 可复核的工程技能参考（仅作实现参考，不是运行时依赖）

- [`gamedev-skills/awesome-gamedev-agent-skills`](https://github.com/gamedev-skills/awesome-gamedev-agent-skills)：README 汇总 79 项游戏开发技能。本项目按其 Router 的自定义引擎路径保留现有 Canvas 架构，并挑选平台跳跃、关卡设计、game feel、素材、UI、输入和性能相关技能指导迭代；没有把整套技能或引擎加入网页运行时。

以下页面用于核对浏览器游戏的动画循环、触控输入和高 DPI 适配；本项目仍保持纯前端 Canvas 实现，没有把外部框架或远程 CDN 加入交付包。

- MDN《Anatomy of a video game》：https://developer.mozilla.org/en-US/docs/Games/Anatomy
- MDN `requestAnimationFrame()`：https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame
- MDN Pointer Events：https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events
- MDN `devicePixelRatio`：https://developer.mozilla.org/en-US/docs/Web/API/Window/devicePixelRatio
- Phaser 官方 GitHub（MIT，2D Canvas/WebGL 游戏框架，作为输入、场景与移动端适配的参考）：https://github.com/phaserjs/phaser
- PixiJS 官方 GitHub（MIT，2D WebGL/Canvas 渲染参考）：https://github.com/pixijs/pixijs
- PlayCanvas Engine 官方 GitHub（MIT，WebGL/WebGPU 参考；本项目不引入其 3D 引擎）：https://github.com/playcanvas/engine

这些仓库的星数、版本和示例会变化，采用链接页面当前内容为准；没有把“高星”当作素材授权依据。真正加入公开版本的每一份图片、模型、音频和字体，仍需同时保留原始许可文件和来源 URL。

## 后续公开素材候选（未打包，仅待逐包复核）

- Kenney 许可说明：https://kenney.nl/support
- Kenney Roguelike Modern City：https://kenney.nl/assets/roguelike-modern-city
- Kenney Monster Builder Pack：https://kenney.nl/assets/monster-builder-pack

Kenney 页面公开说明其资源按 CC0 释出，但在把任一压缩包加入仓库前仍要保留下载包中的许可文件，并核对具体资源包页面；本版当前没有把这些候选包作为故事模式的运行时依赖。


## 故事角色能力参考

- 圆谷官网欧布奥特曼角色页（武器/必杀技信息，仅参考战斗节奏，不复用名称或造型）：https://tsuburaya-prod.com/heroes/ultraman-orb
- 圆谷官网格丽乔奥特曼角色页（防护、支援定位的参考）：https://tsuburaya-prod.com/heroes/ultrawoman-grigio
- 圆谷官方同人指南：https://tsuburaya-prod.com/news/8599
- 圆谷官方授权业务说明：https://tsuburaya-prod.com/business

故事公开版据此采用原创、功能性角色设计：天天的快速光刃连射、夏夏的护盾救援、兔宝的小兔高跳与束缚技能；不使用官方角色名称、徽记、音效、台词或图像。上线前仍需为所有外部资源保留可核验的许可文件与来源。

## 2026-12-25 新增动作与材质图集

- 生图服务：用户指定的 Change2Pro 无限画布，https://canvas.change2pro.com/image。通过页面里已配置的模型出图，不在仓库保存密钥。
- 参考图：项目自有 assets/boy-front.png、assets/girl-front.png、assets/tubao-front.png，以及同一项目中已有的两位原创故事英雄造型 assets/boy-hero-v1.png、assets/girl-hero-v1.png。人物图保留为家庭提供的私人参考素材；公开仓库是否应继续包含原始照片需家长决定，本次不改变其现有发布状态。
- 结果：boy-adventure.webp、girl-adventure.webp、tubao-magical.webp、tubao-bunny.webp、boy-hero.webp、girl-hero.webp。每张是 4×2 透明姿势表，含待机、跑动循环、空中、施法、落地与惊吓跌倒姿势。仅加工后图集进入运行包，原始高分辨率生成稿留在本地下载目录。
- 处理脚本：tools/process_character_sheets.py。它把生图工作台导出的浅色棋盘预览转为透明通道、统一人物脚底线与尺度，并清除邻格串入的离散块。脚本运行依赖 Pillow、NumPy 与 SciPy；它仅用于离线处理。Canvas 页面只读取压缩后的 WebP 图集，不引入这些 Python 包。
- 使用约束：生成角色只由家长提供的自家孩子三视图作参考；场景、服饰和游戏设计为本项目原创。未把任何游戏截图、现成角色素材或第三方品牌美术放入图集。游戏碰撞和技能命中仍使用原坐标；法术光环、残影与落地光环由程序绘制。


## 2026-12-26 奇幻林地场景接入

- `chapter-forest-1-single.webp` 至 `chapter-forest-5-single.webp` 是从家长指定的 Change2Pro 生成拼版中裁出的五张独立 2048×1152 林地场景；`chapter-creek-wonder.webp` 是溪谷瀑布场景。它们延续封面确定的深蓝、荧光植物与厚实平台的奇幻 2.5D 定调。
- 运行时按世界关卡分段选择素材：森林章节的 1—5 关各使用一张独立林地，溪谷主题使用瀑布场景；其它章节继续使用各自章节插画。前景碰撞平台、机关和角色仍由 Canvas 依据关卡数据绘制，背景中的台阶不会参与碰撞。
- `chapter-forest-1.png` 等拼版 PNG、非 single 的拼版 WebP 以及 review/source 图只作为本地审阅资料，不进入 `dist` 运行包；静态网站和单文件版只打包实际引用的独立场景。Service Worker 使用 `twin-adventure-v31` 预缓存这些独立场景。
