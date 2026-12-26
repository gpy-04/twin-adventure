# Wonder 角色动作图集审查

审查日期：2026-12-25

## 结论

新生成的 boy-wonder.webp、girl-wonder.webp、tubao-wonder.webp、tubao-bunny-wonder.webp 都是 1280×640 RGBA 图像，采用 4×2 排列，每帧 320×320。四张图都有完整透明 alpha；每帧角色像素完整，边框 alpha 为 0，格子之间没有串色。脚底基线在每张图集的所有动作帧之间最多只差 1 px，不会因换帧产生可见的垂直跳动。

| 帧号 | 现有游戏映射 | 图集内容 |
| --- | --- | --- |
| 0 | idle | 待机 |
| 1–3 | run | 三个连续跑姿，方向和身体重心变化自然 |
| 4 | jump | 腾空/跳跃 |
| 5 | cast | 施法 |
| 6 | land | 落地 |
| 7 | panic/death | 惊恐张开四肢 |

除了三个跑步帧，目前 characterPose() 每次跑动只在帧 1、2 之间切换，不会用到第 3 个跑姿。原有映射逻辑允许接入，不需要改画布裁切逻辑；如果要把跑步真正做成三帧，可以把跑步索引改成 1 + (Math.floor(time * 10.8) % 3)，然后验证脚底稳定和高速时画面不抖。

## 尺寸和角色观感

- 天天、夏夏图集与现有 drawPoseAtlas() 的 320 px 源格一致；缩放后站立高度与旧 atlas 接近。
- 兔宝人形保留原有 214 px source-height 比例；兔形保留 194 px 比例。与旧图对应帧高度差很小，不需要调整碰撞体或人物基线。
- 四张图动作均位于各自单元格内，没有边缘截肢；不同姿态的宽度变化合理。兔形跑姿更贴近地面，跳跃帧明显腾空。
- 兔宝跳跃图内自带环绕魔法光迹，施法帧内含法杖光团。当前运行时也会绘制角色光晕和技能粒子；接入后应目视检查叠加是否过亮，若需调节只降低局部覆盖光效，保留新动作图。
- screenshots/wonder-atlas-contact.png 为逐格检查图。

## 低风险接入

game.js 已经预载新图集到 character-*-wonder 键，同时保持现有活动键仍指向旧图集。正式接入时只需把现有活动表里的四个文件名改成：

    character-boy -> boy-wonder
    character-girl -> girl-wonder
    character-tubao -> tubao-wonder
    character-rabbit -> tubao-bunny-wonder

这样 render.js 继续读取 character-boy / character-girl / character-tubao / character-rabbit，图片来源切换但游戏状态机、帧索引、碰撞与物理都不动。确认后可移除多余的 character-*-wonder 预载条目，避免重复下载。新 WebP 已被 build 脚本纳入静态包，无需改资产打包器。

## 验收检查

1. 运行 python tools/inspect_wonder_atlases.py：尺寸、alpha、每格可见面积、格间边缘与脚底基线自动断言通过。
2. 运行 node tests/animation.mjs：Chromium 和 WebKit 中待机、跑动、跳跃、技能、惊恐死亡各姿态实际绘制成功，死亡恢复行为无报错。
3. 更新动画测试，让跑步采样覆盖帧 1、2、3；当前测试的两个时间采样尚不足以确认第三格实际进入渲染。
4. 桌面 1440×900、手机横屏 844×390、手机竖屏 390×844 进入双人、兔宝人形和兔形；检查脚底落点、相机内人物尺寸、技能特效叠亮度，并截图记录。
5. 执行 npm run check、npm test、npm run build，然后核对独立 HTML 和静态网页都引用新图集。

审查脚本：tools/inspect_wonder_atlases.py
