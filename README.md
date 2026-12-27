# Pythia’s Veil

**换电脑从这里开始** · [快速同步与运行](docs/workflows/computer-sync.md) · [PROJECT_HANDOFF 项目断点与 Codex 接管提示词](PROJECT_HANDOFF.md)

沉浸式塔罗艺术、情绪音乐与私人收藏网页应用。艺术方向：**Oneiric Witchcraft**。工程原则：**Emotion as State, Not Decoration.**

## 当前状态

**M5 发布准备中。** [核查记录与待办](docs/verification/m5/release.md) · `npm run test:assets` 检查素材校验逻辑，`npm run build` 自动核对原型导出清单。

2026-12-19 · M1-A、M1-B 与 M2 三重神谕均已通过用户体验验收。M3 第二版测试音乐与 M4 收藏浏览已通过用户验收，已完成[代码复核与 Chromium 验证](docs/verification/m4/verification.md)。手机真机及 Safari 仍待验证。M5 [22 张牌面](docs/verification/m5/deck-22.jpg)与[网页接入体验](docs/verification/m5/verification.md)已通过用户验收。[双语解读 draft-3](docs/verification/m5/content.md)覆盖 22 张牌与 5 个主题。22 张牌的解读已通过用户验收。[逐牌配乐](docs/verification/m5/music.md)已通过听审，发布授权待核。详见[项目交接](PROJECT_HANDOFF.md)。

**星星收藏** · 每日指引和三重神谕翻牌后，点牌面右上角的空心星星即可加入星月回廊。再点一次金色实心星即可取消。两种仪式共享同一张牌的收藏状态。已有收藏保留，未收藏或取消收藏都不会删除每日记录。收藏仅保存在当前浏览器。

**M4 收藏浏览已通过用户验收** · 打开「我的收藏」先进入深紫色星月回廊。滚动或滑动漫步，轻点已收藏的牌靠近，再点「查看解读」。也可以点「总览」从 22 个牌位中直接打开详情。滑动牌面、点前后按钮或用左右方向键换牌。详情文字可纵向滚动。Esc 或浏览器返回回到回廊或总览中最后查看的那张牌。已收藏的牌可按日期查看历史，未收藏的牌只显示封印、编号、牌名和解锁提示。M5 已接入每张牌对应的独立插画。见[验收说明](docs/verification/m4/verification.md)。

**情绪与声音** · 直接打开收藏或刷新后，首次点击牌面或扬声器即可按已保存的偏好启动声音，无需拖动音量滑杆。主动静音和零音量会保留。22 张牌使用七类情绪。新记录中太阳配好奇与启程，倒吊人和恶魔配未知与直觉。每日指引翻面后，解读页会显示情绪名称，配以局部光晕和对应音乐。三重神谕在全部揭晓后切换到组合情绪。收藏回廊中点近已解锁的牌，停留 300 毫秒后切换。音频仍为本地合成的测试编曲。旧结果保留原有的情绪与文字。

**三重神谕** · 在仪式页选择右侧三牌球体和主题，开始后横滑或用方向键浏览，轻点中央牌或按 Enter 选取。选中的牌依次升至过去、现在、未来三个位置。确认前轻点悬浮牌可放回中央，后面的牌依次前移。确认后轻点发光的牌背逐张翻开，也可查看全部。当前标签页只保存最近一组成功写入的牌阵及进度，刷新原结果链接可恢复。拒绝存储时请先阅读或重试保存。单独点星的牌会保留本次双语解读，不会占用当天的每日指引。[选牌实拍](docs/verification/m2/ritual/float-1280.png) · [手机尺寸解读](docs/verification/m2/spread-390.png)

**每日指引** · 22 张牌组成一把牌扇。横滑、拖动、滚轮、方向键或点两侧都能换牌。轻点中央的牌或按回车确定今日牌。牌群被风吹开，选中牌掠近镜头，沿弧光旋转升起，其余 21 张落在下方，随后自动进入解读。收藏页可沿回廊滑动或滚动，点牌靠近，再次点已收藏的牌打开详情，也可切换到总览。

每日指引首次抽牌需要 HTTPS 或 localhost 和支持 Web Locks 的浏览器。确认后按当地日期保存至当前浏览器，每日一次。刷新可恢复解读，记录不会同步到其他浏览器或设备。重复测试请用独立浏览器上下文，保留已有记录。

入口使用 ImageGen 花朵、珍珠、球体与环境 WebP 候选，球内使用[抽象正面 02](docs/verification/m1-a/veil-card-02/entrance-desktop.png)与牌背 01（上方录屏保留前一版人物正面），纹理沿用本地 SVG。全部为 prototype，详见[资产台账](docs/design/asset-inventory.md)。Pinterest/OJO 图片只用于视觉研究，未作为网页素材。首页及仪式页主标题使用紫罗兰色十字绣字标与柔焦开场，其余文字使用系统手写字体；最终艺术、字体与音乐需独立确认来源与许可。

## 阅读入口

- [产品需求](docs/product/prd.md)（现有文件状态为 Draft for Design）
- [已批准艺术方向](docs/design/visual-directions.md)
- [设计系统](docs/design/design-system.md)、[交互规范](docs/design/interaction-spec.md)
- [情绪系统](docs/design/emotion-system.md)、[音频设计](docs/design/audio-design.md)、[资产台账](docs/design/asset-inventory.md)
- [技术架构与数据契约](docs/engineering/architecture.md)
- [决策及来源](docs/engineering/decisions.md)
- [开发里程碑](docs/engineering/implementation-plan.md)、[测试计划](docs/engineering/test-plan.md)
- [项目代理规范](AGENTS.md)、[开发工作流](docs/workflows/code-change-workflow.md)

## 本地运行

已验证 Node 26.15.0、npm 12.2.3。依赖精确锁定于 package-lock.json。PowerShell 使用 npm.cmd，避免 npm.ps1 执行策略问题。

```powershell
npm.cmd ci
npm.cmd run dev
```

访问 http://127.0.0.1:3000 。生产静态预览：

```powershell
npm.cmd run build
npm.cmd run start
```

开发与静态预览使用同一端口，请只运行其中一个。start 仅在本地提供 out/ 静态文件，不是产品后端。

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npx.cmd playwright install chromium
npm.cmd run test:assets
npm.cmd run test:e2e
npm.cmd run test:release
```

浏览器测试先运行 `npm run build`，关闭占用 3000 端口的开发服务。默认使用 Playwright 的 Chromium，已有系统浏览器时可通过 `CHROMIUM_PATH` 指定其可执行文件。发布检查使用新的浏览器上下文与合成记录，将截图和入口加载数据写到 `test-results/release/`。请在下次运行全量浏览器测试前另存所需证据。详见[实机验收单](docs/verification/m5/device.md)和[素材来源核对](docs/verification/m5/clearance.md)。

测试会自动启动静态预览。实现使用 Next App Router 静态导出、TypeScript strict、Tailwind/CSS Variables、Motion、纯 reducer 与拆分 Context、Vitest/RTL、Playwright。

## 仓库与授权

M1-A 验收提交为 `83048f0`，M1-B 为 `47b8379`。换机前请核对最新远端提交和未提交文件。首版不引入账户、服务端、数据库、LLM、支付或 WebGL。提交、推送与部署各按当次授权执行。
