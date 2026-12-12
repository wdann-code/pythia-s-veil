# M1-A Art 01 · 2026-12-12

仅 Entrance 与 Ritual Selection。对照 [OJO 01](../../../design/reference/01-entrance.png)、[02](../../../design/reference/02.png)、[上一版截图](../verification.md)和[候选台账](../../../design/asset-inventory.md)。自查完成，独立审查和人工艺术验收 pending。

| Chromium 静态导出截图 | 入口 | 仪式选择 |
|---|---|---|
| 1440×900 | [桌面](entrance-desktop.png) | [桌面](ritual-desktop.png) |
| 390×844 | [移动](entrance-mobile.png) | [移动](ritual-mobile.png) |
| 390×844 中文 | [移动](entrance-mobile-zh.png) | [键盘选中](ritual-mobile-zh.png) |
| 补查 | [768×1024](entrance-768.png) · [1920×1440](entrance-1920.png) | — |

主截图暂停环境漂浮，移动长页完整截取。补查截图开启动效。相较旧版，花瓣、珠母轮廓和窗光有更自然的层次，球缘干涉色更明显。没有看到矩形底或明显切边。与 OJO 相比，球缘仍偏厚，未模拟真实折射，花朵玻璃感较强，两颗珍珠复用同一物件。高屏底部留白较多。保留系统字体、原型卡与 M1-A 文案。

- npm.cmd test 通过 6 项，typecheck、lint、build 通过。npm.cmd run test:e2e 最终 17/17 通过（59.9s）。包括 320px、横屏、键盘、禁用、历史、重复激活、加载失败、视差暂停与动态 reduced-motion。另在 390px 触摸模拟进入并选中 Daily。
- 本地无节流，四个 WebP 响应体合计移动 257,322 B，桌面 277,300 B。两种宽度各取一份环境，球壳前后共用请求。非全站加载时间。
- Chromium 每组采样 45 个 requestAnimationFrame 间隔。高屏定位修正前 1440 和 390 中位数均 16.7ms，无超过 50ms；修正后 768 为 16.7ms，1920 为 33.3ms，有 1 帧超过 50ms。短样本受本机负载影响，真机及跨浏览器性能未验。
- 复核 src/components/artwork.tsx、src/features/experience/experience.tsx、src/styles/globals.css、scripts/serve.mjs 与 tests/e2e。重点检查光学遮罩、独立卡牌、暂停归零、原生 radio 语义及静态交付范围。源码仍为未跟踪文件，普通 git diff 不包含这些文件。
