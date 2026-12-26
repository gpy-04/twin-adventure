# 林地花草素材接入（2026-12-26）

素材通过用户指定的 Change2Pro 无限画布生成，使用原创梦境绘本风格提示词。采用透明 WebP：`assets/grass-bloom-wonder.webp`（768 × 768）。画面是一簇层叠草叶、露珠和三朵小花。

渲染器把它锚定在可落脚平台的边缘，在森林、花园与河谷主题中做轻微摆动。中间落脚区域保持清空；它只绘制图像，不创建平台、碰撞体、拾取物或机关。

该 WebP 已加入站点打包和 Service Worker v31 离线缓存。后续验收需同时确认透明边缘、落点可读性、移动端缩放和离线可用。


本轮接入：森林章节 1—5 关使用 chapter-forest-1-single.webp 至 chapter-forest-5-single.webp，溪谷段使用 chapter-creek-wonder.webp。联系表 PNG 与未使用的拼版 WebP 不进入运行包；这些独立场景以关卡的世界坐标分段绘制。