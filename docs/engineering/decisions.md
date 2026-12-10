# Engineering Decisions & Sources

版本 0.1 · 2026-12-10。这里的“采用”指本次架构决定，不表示代码已经实现或测试。产品/艺术方向仍以原文件为准；原设计中 [P] 参数不因本次记录自动变成最终视觉批准。

## 1. Context loading 与仓库基线

开始状态：`main`，最近提交 `57fcff2 docs: add Oneiric Witchcraft design handoff`；五份设计交付已跟踪，无已跟踪文件修改。未跟踪：`docs/product/`、`docs/design/visual-directions.md`、`docs/design/reference/`、`docs/retrospective/`。README/AGENTS/engineering/workflows 原先不存在。

实际读取：[PRD](../product/prd.md)（产品目录仅此文档）、[视觉方向](../design/visual-directions.md)、[设计系统](../design/design-system.md)、[交互规范](../design/interaction-spec.md)、[情绪系统](../design/emotion-system.md)、[音频设计](../design/audio-design.md)、[资产台账](../design/asset-inventory.md)。复盘 `docs/retrospective/dev_log.md` 为 0 字节，未发现可复用的历史结论。

实际打开查看 `reference/01-entrance.png`、`02.png`、`03.png`、`04-revelation.png`、`05.png`：球体入口、双仪式选择、扇形牌背、左卡右阅读、紧凑收藏网格。沿用已有观察，不新做视觉方向探索；Cover Flow 动态不是静图已证明的能力。

Skill 采用会话已提供/读取的 `app-ui-ux-best-practices` 及前序读取的 anti-patterns、material-metaphor、visual-tokens、component-recipe、motion-system、design-audit；本次将其用于工程工作流中的设计保真要求，不调用其云端编排。

## 2. ADR 摘要

| ADR | 状态 | 决定、理由与后果 |
|---|---|---|
| 01 客户端静态应用 | 采用 | Next.js App Router + TS strict，静态导出、一个持久 experience root。满足用户优先栈且不需服务端；Vite 更轻但本阶段不再增加一套方案。限制默认图片优化/动态服务端能力 |
| 02 体验状态 | 采用 | 纯 reducer+Context；Emotion 为统一派生模型。暂不加 Zustand/XState：22 卡、单应用流程无需额外框架；仅在实测 Context 重渲染难以局部化或跨 root 状态需求出现时再 ADR |
| 03 样式与动画 | 采用 | Tailwind 4 + CSS Variables；Motion `motion/react`；共享元素与 Cover Flow 外内层分离，CSS 3D 即可。无 WebGL 视觉必要证据，暂不引入 |
| 04 Daily 一致性 | 采用，有兼容验证关口 | localStorage 逐日不可变记录 + 同源 Web Lock；通知不是互斥锁。缺少 Web Locks 不允许首次 Daily 写入，仍可读旧结果/用 Threefold。M1 验证目标浏览器；若需支持旧环境，由用户确认降级范围或另作存储协调 ADR，不静默放宽同日一致性 |
| 05 日界与恢复 | 采用工程细化 | 本地日期非 UTC；确认/获锁跨午夜需重确认；跨时区以当前本地日期查旧键，旧记录不搬家。写失败保留候选、不重复随机；原日期过期不自动补写。设备改时、清数据不提供防作弊保证 |
| 06 解读与收藏 | 采用 | Reading Engine 确定性、保存双语文本快照+版本；图鉴由 Daily 历史派生，Threefold 不解锁。代价是文本存储增长，按日拆 key、配额失败显式处理 |
| 07 音频 | 采用 | 长音频 media element+Web Audio gain；短音效 buffer；目标配置与实际播放状态分开。无需 Howler 等额外库；真实设备音频政策仍需验收 |
| 08 国际化 | 采用 | 双语 typed dictionaries+Intl，root 不因语言切换重挂载；首版不加重型路由国际化框架 |
| 09 临时资源 | 按本次用户授权采用开发例外 | M1 可自制明确标记的测试卡面/短测试音频，复用在 22 元数据槽，不宣称 22 张原创已完成；隔离 manifest/status，不裁参考图当生产牌面。发布阻断 prototype/missing/无授权资源 |
| 10 验证与工作流 | 采用 | Vitest/RTL + Playwright；业务 TDD，文档不伪造红绿测试；浏览器视觉审查独立于截图像素回归。提交/推送/部署必须获明确授权 |
| 11 部署与版本 | 暂不执行 | npm 单锁文件；Node 24 LTS 候选，M1 核验 patch/兼容性后锁定。部署平台与最终域名未选，不调用托管服务 |

替代方案未采用：localStorage 自制 lease 锁无法可靠处理竞争和挂起标签；用日期固定 seed 会改变随机与用户差异；把音频塞入每个场景组件会产生多实例和重播；以动画 callback 生成/保存结果会在跳过/刷新时破坏业务；把全局 emotion 作为每个组件都可任意改写的字符串会造成音画不同步。

## 3. 外部工作流来源与适配

来源仓库：[viviannnl/ai-workflows](https://github.com/viviannnl/ai-workflows)。读取时间：2026-12-10（Asia/Hong_Kong 日期）。固定提交：`21dcc5859fb053cd3c18641037e2407ed9be17eb`，提交时间 `2026-06-05T02:27:30Z`。重点文件：[code-change-workflow.md 固定版本](https://github.com/viviannnl/ai-workflows/blob/21dcc5859fb053cd3c18641037e2407ed9be17eb/code-change-workflow.md)。文件 front matter：version `1.0.0`，author `Hermes Agent`，license `MIT`；GitHub 仓库元数据的 license 字段为空，不能据此补造仓库许可证。本文为原则提炼，不复制整份上游文本或把它安装为新 Skill。

| 上游原则 | 本项目适配 |
|---|---|
| 先确认仓库、行为与验收，再实现 | 保留，读取本项目实际路径；以当前 PRD/设计为准 |
| 非平凡任务维护计划、复执行先核验 | 保留；按里程碑逐项证据，已有实现不重复搭建 |
| Red–Green–Refactor 与最小变更 | 业务/bug 必须先失败再修；文档和小样式采用读回/浏览器验证，不强行 TDD |
| 测试→类型/lint/build→手动浏览器 | 保留；区分 dev server 与生产静态构建 |
| 对照批准设计检查实际渲染 | 保留；临时资源标记与最终视觉门槛分开 |
| 独立审查、解决意见 | 保留；人类或已获授权独立 reviewer，作者自查不冒充独立审核 |
| 验证后 commit/push、CI/部署跟进 | 改为明确授权后的条件步骤；不会因为流程提到就自动执行 |
| 自动 amend 原提交、发布与环境专用案例 | 不采纳默认 amend；删去数据库/LLM/Clerk/Vercel 等与首版无关流程 |
| 收尾报告 | 保留并增加工程复盘：事实、根因、预防和待验证项 |

适配后的唯一执行规范为 [docs/workflows/code-change-workflow.md](../workflows/code-change-workflow.md)，AGENTS 只保留关键入口与边界。以后更新来源先比对固定版本，不自动跟随 main 覆盖本项目约束。

## 4. 官方技术资料核对（2026-12-10）

以下是本次实际读取的官方资料，页面为滚动版本，精确依赖组合留 M1 安装前核验。选型是项目判断，不代表文档保证我们的实现已经满足要求。

| 来源 | 本次用于核对 |
|---|---|
| [Next static export](https://nextjs.org/docs/app/guides/static-exports) | 无 Node 服务可导出，默认图像优化/Server Actions 等服务端能力不适用 |
| [Next installation](https://nextjs.org/docs/app/getting-started/installation) | M1 按官方版本与系统要求锁环境，不现在初始化 |
| [Node releases](https://nodejs.org/en/about/previous-releases) | Node 24 仍为 LTS；选为候选，不盲目追逐最新主版本 |
| [Tailwind theme variables](https://tailwindcss.com/docs/theme) | tokens 通过 CSS 变量映射工具类 |
| [Motion installation](https://motion.dev/docs/react-installation)、[layout animations](https://motion.dev/docs/react-layout-animations) | 单用 motion 包；layoutId 表达共享元素，仍需自行验证 3D/中断/焦点 |
| [MDN localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)、[Web Locks](https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API) | 存储可能被拒；同源锁和安全上下文要求，不把通知当事务 |
| [MDN Web Audio](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Using_Web_Audio_API) | media source 与 gain graph、用户控制；不能据自动化状态断言听感 |
| [Vitest guide](https://vitest.dev/guide/)、[Playwright visual comparisons](https://playwright.dev/docs/test-snapshots) | 纯逻辑与真实浏览器分层；截图基线需固定运行环境 |

## 5. 风险与人工决策

| 项目 | 影响 / 处理关口 |
|---|---|
| 最终 22 卡内容、编号/译名、情绪映射、三牌组合规则 | 可用 draft fixture 开发；正式内容冻结前由产品/内容负责人确认 |
| 字体、艺术、音乐、许可缺失 | 不阻断标记清楚的 M1；阻断最终视觉/声音发布验收 |
| 目标浏览器最低范围 | 建议当前及前一稳定桌面浏览器 + iOS Safari 真机；Web Locks/Web Audio 能力在 M1/M3 验证，旧浏览器支持需明确取舍 |
| localStorage 配额、禁用、清除、损坏 | 提供明确恢复/只读状态，不静默重置；没有云备份，无法保证清除后恢复 |
| 3D 共享元素与拖动性能 | M4 先验证代表性手机；必要时降 3D 表现，不删选择/焦点连续性 |
| 参考图片尚未跟踪 | 后续新克隆缺上下文；未来用户授权提交时处理，本次不替用户提交 |
| 自动化听感/屏幕阅读器覆盖有限 | 人工听审、真机与读屏是发布前关口，不能由 mock 通过替代 |

可进入 M1：架构边界与验收定义足够，允许开发资源替身；正式艺术/内容待确认不阻断 M1。**本次未获应用实现授权，因此不会初始化或安装。**
