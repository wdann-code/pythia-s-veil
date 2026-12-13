# Pythia’s Veil · 项目交接

**换机先看[快速同步手册](docs/workflows/computer-sync.md)。** 打开包含本文件和 `package.json` 的仓库根目录。Codex 负责开发与验证，VS Code 用于人工编辑。无需旧对话即可接管。

## 当前断点 · 2026-12-13

从 main 接管，M1-A 验收提交为 `83048f0`。2026-12-13 用户确认 M1-B 验收成功，并授权提交和推送至 origin/main。本次仅归档已验收成果，后续开发等待用户指示。换机先核对实际分支及远端提交。

**2026-12-13，M1-B 已通过用户人工体验验收。** [入口及选择页](src/features/experience/experience.tsx)可进入每日指引，桌面和手机展示 22 张牌，中央完整、两侧收紧。[横滑、拖动、滚轮、方向键或点侧牌](src/features/experience/use-fan-scroll.ts)让牌沿弧线转到中央。轻点中央牌或回车确认。风迅速打散牌群，背景转入暮紫，选中牌靠近、悬停、随弧光旋转上浮，其余 21 张缓慢落在画面下方，随后自动进入解读，可跳过。[每日记录](src/adapters/daily.ts)在本机按当地日期保存，首次写入需要 Web Locks。刷新或同日再进入可回看。收藏默认进入[星月回廊](src/features/experience/passage.tsx)，滑动、滚动或用方向键移动，点牌靠近，再点已收藏牌看解读。“总览”保留 22 格。用户已于 2026-12-13 通过当前音乐验收。音乐和揭晓音可独立控制。三重神谕仍禁用。

仓库基线的 [AGENTS.md](AGENTS.md) 中“无应用或测试脚本”已过时。接管时核对 [package.json](package.json)、源码、Git 和验收证据，保留其余项目规则。不要重新初始化工程。

## 已确定的视觉选择

**2026-12-12，用户已通过 M1-A 当前版本的人工视觉与交互验收。** 确认的效果包括整体风格、首页与仪式选择页的柔焦开场、刺绣标题显现与回位、球体与文字显现后按钮淡入，以及选中 Daily Arcana 时球体上浮发光。仓库内旧截图和录屏早于本次调整，详见[开场与选中决策](docs/engineering/decisions.md)。

| 项目 | 当前决定与证据 |
|---|---|
| 品牌 | 保持 [Oneiric Witchcraft](docs/design/visual-directions.md)、自然逆光、珠母、虹彩薄膜和独立漂浮物。虹彩留在物体材质上。 |
| 标题 | 首页和仪式页主标题用紫罗兰色十字绣。先放大居中，球体柔焦，逐笔显现并伴随细碎闪光，完成后回位。其余文字用静态系统手写体，各设备字形可能不同。见[标题组件](src/components/embroidered-title.tsx)。 |
| 展示牌 | 用户已确认[抽象正面 02](public/assets/prototype/veil-card-02/face.webp)，认可[月相珍珠牌背 01](public/assets/prototype/veil-card-01/back.webp)。保留帷幕、海浪与珍珠的抽象表达，避免回到人物与宗教光轮构图。它们只用于当前展示，未定义整套 22 张牌。 |
| 验收边界 | 上述牌面确认不等同于整个里程碑关闭或发布许可。其余候选、正式字体、授权核查与独立审查仍待完成。详见[资产台账及生成记录](docs/design/asset-inventory.md)。 |

查看当前[桌面首页](docs/verification/m1-a/veil-card-02/entrance-desktop.png)、[手机首页](docs/verification/m1-a/veil-card-02/entrance-mobile.png)、[球体特写](docs/verification/m1-a/veil-card-02/orb.png)及[仪式页](docs/verification/m1-a/veil-card-02/ritual-desktop.png)。[开场录屏](docs/verification/m1-a/ritual-title-01/titles.webm)用于核对动效，录制时仍是旧人物正面。

## 下一步

1. 先完成 M1 收尾，安排独立审查及手机真机兼容性复核。用户体验验收已通过，独立审查仍 pending。
2. 收尾后建议进入 M2，开发 Threefold 三张牌阵、有序不重复抽牌、逐张揭晓与全部揭晓、会话恢复和双语解读快照。M2 尚未开始。
3. 正式 22 张插画、最终配乐和部署留至后续阶段，按当次授权执行。

已有证据：双语开场版本通过 6 项单元及集成测试、24 项 Chromium 测试。替换正面 02 后通过构建、类型、lint 和 11 项相关浏览器测试。以上是原机历史结果，新机须单独验证。

## 工具与权限

- 环境为 Node 26.15.0、npm 12.2.3，依赖由锁文件恢复。普通本地预览不需要 API 密钥、数据库、Pinterest 或生成服务。
- UI 设计、实现和审查使用 `app-ui-ux-best-practices`，以现有品牌决定和实际浏览器截图为准。新增位图时使用 `imagegen`。在新机检查技能是否可用，缺失时报告。不要用 `pixel-paper-editorial` 替换主产品风格。
- 仅在需要参考研究时确认 Pinterest MCP 的账号与 Board 权限。已有[参考笔记](docs/design/references/reference-notes.md)、源图和 Prompt 可复用。参考图不直接用于网页。未经授权不要调用 OJO 或付费服务。
- 本机另有未提交的 Codex 路由设置及配套说明，涉及 `.codex/config.toml`、`AGENTS.md`、工程决策和复盘。它们不随本次交接推送，不影响网页运行。如需迁移，另行核对设置，不复制凭据或整个用户配置目录。
- 不擅改 [PRD](docs/product/prd.md)，不自动进入下一里程碑。提交、推送、部署均按当次授权执行。上次授权不延续。

## 复制给新电脑上的 Codex

> 接管当前文件夹中的 Pythia’s Veil。先只读核对工作目录、git status --short --branch、最近提交，读取 AGENTS.md、README.md、PROJECT_HANDOFF.md、相关 PRD、设计与工程文档、最近复盘。用实际源码和验收证据核实断点，注意早期文档阶段描述已过时。保留所有本地修改。请汇报已实现范围、本机缺失工具、未完成验收和建议的下一步。不要重新初始化、重新生成素材、自动进入 M2、提交、推送或部署。

后续换机前，如项目进度有变化，更新本文的应用基线、验收结果、未完成事项及仅存在于本机的内容。不要写入密钥或私人数据。
