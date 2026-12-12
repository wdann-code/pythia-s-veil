# M1-A 首页刺绣标题 · 2026-12-12

[Chromium 录屏](entrance.webm) · [桌面完成态](complete.png) · [手机完成态](mobile-complete.png) · [中文手机](entrance-mobile-zh.png) · [Art 01 基线](../art-01/README.md)

按真实页面动画时间取样：[起笔](stitch-370.png) · [连笔](stitch-2110.png) · [大写 V](stitch-3660.png) · [末尾闪光](stitch-4980.png)。录屏为 1280×840 自然播放，静帧以浏览器动画时间定位。WebM 已通过 Chromium 播放检查。

相较旧版，首页标题改为一行紫色手写十字绣，球内卡牌宽度由球径的 39% 收到 36%，倾角 13° 调至 9°，拱窗细框保留原型画面。X 形交叉在放大时更清楚，手机尺寸下毛绒和单股纤维会合并。底稿为低透明度同形字标，按笔画遮罩显露，未模拟单根绣针穿线。

生产静态构建通过。npm.cmd test 6/6，lint、typecheck 通过，npm.cmd run test:e2e Chromium 20/20。包含 320、390、844 横屏与 1440 桌面，标题降级、语言切换、暂停、系统减少动态、闪光消失及入口操作。字标增加 240,382 B。自查已完成，未跑真机 Safari、Firefox，独立审查、人工艺术确认与授权审核 pending。

审查入口：[标题组件](../../../../src/components/embroidered-title.tsx) · [样式](../../../../src/styles/globals.css) · [测试](../../../../tests/e2e/wordmark.spec.ts) · [来源](../../../design/asset-inventory.md)。
