# 2026-12-12 · M1-A 双语标题开场与卡牌

[两页自然播放录屏](titles.webm) · [上一版](../wordmark-01/README.md) · [资产与生成记录](../../../design/asset-inventory.md)

| 视口 | 首页 | 仪式选择 |
|---|---|---|
| 1440×900 英文 | [绣制](entrance-1440-intro.png) / [回位](entrance-1440-final.png) | [绣制](ritual-1440-intro.png) / [回位](ritual-1440-final.png) |
| 390×844 中文 | [绣制](entrance-390-intro.png) / [回位](entrance-390-final.png) | [绣制](ritual-390-intro.png) / [回位](ritual-390-final.png) |
| 320×568 英文 | [绣制](entrance-320-intro.png) / [回位](entrance-320-final.png) | [绣制](ritual-320-intro.png) / [回位](ritual-320-final.png) |

1280×840 录屏为生产静态网页，WebM 17.4 秒，Chromium 解码到片尾。静态对照取样将浏览器中笔画及闪光动画定位到 3680ms，再结束针脚并等待回位。录屏时两页标题分别从约 691、739px 宽回到 412、440px。320px 视口的仪式页标题回位后顶部从约 −77px 修正至 167px。球体柔焦达 12px，完成后清晰。已对照 OJO 与首页字标 01，保留自然逆光、独立球壳和浮动卡牌，标题及正文按本轮要求调整。

npm.cmd run build、typecheck、lint 通过，npm.cmd test 6/6，npm.cmd run test:e2e 24/24。覆盖两种语言的标题、开场居中与回位、柔焦、图像失败、减少动态、键盘、禁用和历史往返。色彩、手写字体与插图使用浏览器目视自查。设备字体存在差异，尚未在真机、Safari 或 Firefox 验证。

复核入口为 src/components/embroidered-title.tsx、ritual-lettering.ts、artwork.tsx，src/styles、src/features/experience/experience.tsx、src/adapters/platform/navigation.ts、tests/e2e/ritual-title.spec.ts。原有未跟踪源码不会出现在普通 git diff 中。待独立审查、人工艺术验收与发布前授权检查。
