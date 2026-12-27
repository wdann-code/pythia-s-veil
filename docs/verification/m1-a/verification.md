# M1-A 验证记录

2026-12-11。工程实现及自动化检查通过；**等待用户人工视觉验收，停止在 M1-A**。不是 M1 完整业务验收或发布批准。

## 实施与验收

按 app-ui-ux-best-practices 的 Innovation Track，在既定 Oneiric Witchcraft 内实施；实际查看本地 OJO 首页并与浏览器截图对照。没有重新探索艺术方向，没有调用 OJO 云端或付费服务。

| 验收范围 | 实际交付与结果 |
|---|---|
| 工程基础 | Next App Router 静态导出、TS strict、Tailwind/CSS tokens、Motion、纯 reducer/拆分 Context、Vitest/RTL/Playwright、精确依赖与 lockfile |
| Entrance | 真实 DOM 标题/按钮，独立球体、卡牌、花朵、珍珠、丝线与环境图层；没有整页截图背景 |
| 动效 | 各物体独立低幅微漂浮，850ms 进入转场；暂停控件、系统 reduced-motion（含运行中改变） |
| 最小选择页 | Daily 单选、三张模式和开始按钮明确禁用并解释后续开放；不实现抽牌/Archive/音频/存储 |
| 操作 | 原生键盘按钮/单选，快速重复 Enter 只新增一次历史；hash 深链接/刷新/前进后退，焦点恢复，出场层 inert |
| 响应式 | Chromium 1440×900、390×844、320×568、844×390；中英文窄屏，无横向溢出；移动选择页正常纵向滚动 |

实现文件按职责分组：`src/app/` 页面壳；`src/styles/` tokens/响应式/材质/微动效；`src/components/` 按钮及独立艺术层；`src/domain/experience.ts` 纯状态和派生值；`src/adapters/platform/` 导航及系统偏好边界；`src/features/experience/experience.tsx` 页面编排；`src/content/copy.ts` 双语文本。测试位于 `tests/`，静态本地服务器为 `scripts/serve.mjs`。

## 真实验证

环境：Windows，Node 26.15.0，npm 12.2.3；Next 16.5.1、React 19.3.1、Motion 15.0.2；Playwright 1.66.0 Chromium 160.0.8195.19。浏览器针对 `out/` 生产构建运行，不是 jsdom 截图。

| 命令 / 检查 | 结果 |
|---|---|
| `npm.cmd run lint` | pass，0 warnings |
| `npm.cmd run typecheck` | pass |
| `npm.cmd test` | pass，2 files / 6 tests |
| `npm.cmd run build` | pass，静态页面导出到 out/ |
| `npm.cmd run test:e2e` | pass，13 tests（最近完整运行 14.0s） |
| `npm.cmd ls --all --json` | dependency problems: [] |
| 安装时 npm audit | 0 vulnerabilities；不等于独立安全审计 |
| `git diff --check` | pass；仅 Windows LF/CRLF 提示 |

E2E 包括键盘进入、历史往返、重复点击、英文/中文窄屏、初始和动态 reduced-motion、暂停/恢复的真实 animation-play-state、快速反向导航焦点、深链接刷新、艺术请求失败仍可导航。标准入口路径监听 pageerror、console.error 与 HTTP >=400，未观察到错误。

TDD 记录：先写行为测试再实现模块，初次 Red 为模块不存在导致两套测试无法加载，不把它表述为断言失败。后续独立审查提出竞态后，真实浏览器新增回归测试复现两项断言失败：快速返回焦点丢失；运行中系统 reduced-motion 不更新。分别用 presence 驱动焦点、订阅媒体查询修复，全部 Green。低影响样式没有镜像测试，以实际截图审查；测试中只模拟浏览器媒体查询边界，不 mock Motion。

未运行：Firefox/WebKit、手机真机、屏幕阅读器人工操作、性能/对比度完整审计、音频听审。音频和完整业务不属于本节点；跨浏览器与人工可访问性仍需后续验收，不宣称已覆盖。

## 实际截图与视觉差异

- [Entrance 桌面](entrance-desktop.png)、[Entrance 移动](entrance-mobile.png)
- [Ritual 桌面](ritual-desktop.png)、[Ritual 移动](ritual-mobile.png)
- [中文 Entrance](entrance-mobile-zh.png)、[中文 Ritual](ritual-mobile-zh.png)

截图由 Playwright 保存并实际打开检查，截取时暂停漂浮以便复核。构图对照 [OJO Entrance](../../design/reference/01-entrance.png)：保留斜体衬线、单球体内卡牌、右侧花朵、少量珍珠丝线、左侧暖窗光与下方入口；新增必要的语言/动效控制和明确 prototype 页脚。

当前差异：花瓣和卡面偏矢量插画，花朵对称性较强；球体折射与珠母层理未达到设计稿写实复杂度；系统字体字形和比例不等同 OJO；下部深色区域和页脚较明确，移动布局为依据桌面稿适配而非已有移动定稿。透明脉络、不规则表面、局部清晰高光与冷暖反射均有近似实现，但不能据此宣布艺术保真已获批。

三个原创 SVG 均为 prototype，来源与 SHA-256 见 [manifest](../../design/references/m1-studies/manifest.json)；无 Pinterest/OJO 原图进入网页。后续需要独立透明植物、光学球体/珠母素材、正式卡面与牌背、字体许可。详见 [资产台账](../../design/asset-inventory.md)。

## 独立审查范围与处理

另一位审查者 `/root/independent_review` 完成独立文字审查。因其环境无法直接访问工作区，主代理提供实际文档摘录及核心代码全文；**这是独立核心文本快照审查，不是全仓审计，也不是独立浏览器验收**。测试与截图验证由主代理执行，用户视觉批准仍 pending。

文档审查发现并修复：资产状态枚举缺少 prototype；旧设计规范允许 WebGL 与已批准架构冲突；工作流仍称不能初始化；研究快照里 M1-A/审查状态过时。保留历史研究记录并增加日期与当前状态。

代码审查发现并修复：P2 转场未结束就反向导航可能不重新 mount，从而焦点丢失；P3 系统减少动态时按钮仍描述“暂停”。presence 恢复焦点、系统偏好禁用且说明控件，并补充真实竞态/动态偏好测试。审查者复核核心修改后关闭上述问题，未提出新的阻塞项；这不扩大其实际审查范围。

## 遗留与停止点

兼容的 ESLint 9.39.5 已停止支持；尝试 10.16.0 后发现插件 peer 约束不兼容，已恢复 9.39.5，依赖树无 invalid。后续在插件兼容时升级，不强行忽略约束。

Pin ID 稳定去重仍为研究后续项，不阻塞本节点。没有修改已批准艺术方向，没有 commit/push/部署。保留任务开始前的资产台账、研究笔记与复盘修改。M1 后续节点不自动执行。工程经验见 [dev_log](../../retrospective/dev_log.md)。
