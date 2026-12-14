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

可进入 M1：架构边界与验收定义足够，允许开发资源替身；正式艺术/内容待确认不阻断 M1。此句为 2026-12-10 架构阶段边界；2026-12-11 已获 M1-A 初始化与实现授权，见下文。


## 6. M1-A 实施细化（2026-12-11）

- 使用本机已安装 Node 26.15.0/npm 12.2.3，替代此前 Node 24 候选；实际验证 Next 16.5.1、React 19.3.1、Motion 15.0.2、Vitest 5.1.2 组合，精确版本见 package-lock。未安装第二套 Node。
- 静态导出，hash 导航隔离于 NavigationPort；纯 reducer 防止重复 Enter，视图即时切换，动画不控制业务状态。返回/前进保持当前内存偏好；刷新只恢复 hash 视图。此阶段不引入存储、音频或完整 Emotion Profile 数据。
- 转场使用 Motion，装饰物 CSS 独立微漂浮；以 useSyncExternalStore 订阅系统减少动态偏好，覆盖运行中切换。出场内容 inert，恢复场景依据 presence 恢复焦点。
- 三份本地原创 SVG prototype、CSS 光学层与 DOM 牌框；没有 Pinterest/OJO 原图进入网页。资产清单含来源和 SHA-256；不代表最终艺术获批。系统字体为临时排版替身。
- ESLint 10 虽能运行，但依赖树出现 peer 不兼容，因此保留兼容的 9.39.5；npm 提示其已停止支持，后续在 Next lint 插件兼容后升级。不得使用 force/legacy-peer-deps 掩盖依赖问题。
- 官方安装和静态导出文档用于核对约束，具体版本以本次 npm registry 与真实构建结果为证据，不将路线图候选当作已验证版本。

### 2026-12-12 · M1-A 艺术候选集成

沿用现有状态派生的 animate 控制 CSS 漂浮与 Motion 鼠标视差。暂停或系统减少动态时归零，触摸不触发视差。球体背部柔化，独立卡牌上方用径向遮罩限制同一 WebP 的边缘反射，保留 CSS 光照降级。两个视图共享 Orb。原生 radio 保留焦点、键盘及 disabled，label 承载整组点击，焦点和选中反馈移至球缘。静态预览补充 image/webp。无业务状态或范围变更。

### 2026-12-12 · M1-A 首页刺绣标题

按用户最新要求，仅 Entrance 的 h1 使用定制字标，保留可访问名称和失败时的文字回退。沿原图笔画描出 SVG 遮罩，浅底稿逐段显露深色绣线，独立闪光按笔顺定位。约 5.35 秒结束移除遮罩和高光，切语言不重播，暂停或 reduced-motion 直接完成，不阻塞进入。卡牌只调整入口 CSS 构图与边框，未改牌面文件或状态机。

### 2026-12-12 · M1-A 共享标题开场与卡牌展示

用户将首页标题动效扩展至两页 h1，统一紫罗兰色。每种文字使用独立笔画路径，复用绣线遮罩与闪光。场景进入时按视口居中放大、球体柔焦，完成后回到文档布局。输入、滚动、暂停和 reduced-motion 可结束或跳过开场。切语言保留选项，仪式标题直接展示译文。短屏显式导航从页首开始，避免沿用前一页滚动位置使回位标题离屏。原有 hash、原生 radio、禁用状态及状态机不变。

按最新要求，其余文字使用本机静态手写字体，次标题同为紫罗兰色。球内替换为 Pinterest 引导的原创正背候选，范围仅限已有展示，不接入牌库或抽取流程。

### 2026-12-12 · 首页柔焦开场与每日指引选中反馈

根据本轮体验反馈，首页首次进入按柔焦光影、居中绣字、标题归位与画面显现、进入按钮淡入的顺序播放。静态 HTML 即标记开场，避免球体与卡牌抢先绘制。点击主画面、滚动或按键可跳过，返回首页不重播。暂停、系统减少动态和标题加载失败时提供直接入口，慢请求最多等待 10 秒后跳过。

每日指引选中时球体上浮 10px，并显示暖白与浅紫光晕。保留原生单选和选中文字，键盘焦点移到选项标题。暂停或减少动态时保留光晕，取消位移。

选择页沿用同一开场。进入或直接打开仪式页时，先显示柔焦光影，再绣出当前语言的标题。标题回位时两个水晶球和选项文字一起显现，最后淡入底部操作区。仅当前场景控制背景与按钮延迟，避免退出中的首页内容残留。

### 2026-12-12 · M1-B 当日结果与声音

七个槽位只承载选择反馈。确认时在 Web Locks 排他锁内核对当地日期、校验已有记录，再从完整 22 张大阿卡纳中均匀抽取。每日本地记录保存两种语言的解读快照。写入后回读一致才计入收藏。失败保留内存候选，跨日不挪用旧候选。无法读取的记录保留原值，收藏页可导出异常条目到本机，未提供删除或重置。

揭晓前维持 serenity，看到正面后视觉和音乐采用同一个情绪值。测试循环较短，采用两个 Web Audio 缓冲源与独立音乐、音效通道，常规交叉淡化 1.5 秒。首次明确进入或操作声音控件才启用，刷新等待手势。正式长音乐的流式加载与完整音频生命周期留给后续工作。

### 2026-12-13 · M1-B 风中抽牌与回廊

按本轮反馈替换交互规范第 4–6 节中关于每日抽牌和收藏入口的初版提议。七张牌在两端都呈扇形，位置只在辅助技术标签中保留。轻点或键盘激活即确认，滑动和取消不提交。先锁定结果再播放 4.5 秒的翻飞、停顿、升起和飘落。移除额外确认和揭晓步骤，保留直接查看。减少动态时直接阅读，刷新和历史回看不会重抽或重播。

从用户提供的 Lanterns 长廊参考提取环形路线、灯光、点选靠近与二次打开的交互。用 CSS 透视变换投影两侧的 22 个位置，保留键盘和总览入口。未接入第三方脚本、商店功能或原图。锁定格只显示绘制的封印与牌序，详情依旧只读已保存记录。

### 2026-12-13 · 每日牌扇与风停后的落点

最新反馈将每日牌扇扩展为全部 22 张。中央一张完整展示，两翼间距逐渐缩小。桌面与移动端共用连续环绕的牌序。触摸、鼠标拖动和方向键可调整中央位置，滑动本身不提交。确认时在原有写锁内随机切牌，以选择位置为偏移量。每个位置对应不同的牌，所有位置的抽中概率一致。读取旧结果或重试保存不再次切牌。

首阵风约 0.7 秒内将整副牌打散，选中牌旋转上浮，其余牌错开漂落。落点以抽牌区域的高度为基准，确保其余 21 张在屏内停住，随后淡入解读。用户已验收当前音乐，本轮保留原音频实现。

### 2026-12-13 · 弧形滑动与近景翻转

按用户提供的 Curved VHS Archive 交互参考，仅中央牌确认抽取。点侧牌将它移到中央，快速滑动中按停不消耗当日次数。用连续位置控制牌背侧转、间距与进深。拖动时快速跟手，松手减速吸附。减少动态时立即定位。轮播不触发读写或音频。

用户上传的录屏用于观察近大远小、快速展开后的悬停与光迹。沿用珠母牌背，抽取的 4.4 秒内短暂转为暮紫逆光，选中牌斜掠近景，再沿弧光翻转上浮。保留原有屏内落点和进入解读时的正面揭晓。未引入参考中的图像、文字、声音或运行时依赖。

## Daily 恢复与三重神谕（2026-12-13）

- Daily 仅接受与 draft-1 牌库身份匹配的双语牌名和情绪。保留历史正文及异常原文。读取失败时可展示上次已校验的同日解读，优先级高于本标签页拒写的候选。收藏仍只使用本次校验通过的磁盘记录。
- 两种仪式共享 22 张牌扇和手势。Daily 仍用单牌切牌规则。三张模式确认后才用拒绝采样和 Fisher–Yates 洗牌，按选位顺序读过去、现在、未来。取消会让后面的选择前移。五主题 × 三位置使用双语草稿。情绪仅随已揭晓牌变化，全部揭晓后多数优先，平局取现在。首版沿用 serenity 与 hope。
- 三张确认和每次揭晓都同步写入 sessionStorage 的 pv:session:v1，仅保存最近一次成功写入的会话。链接只带随机 ID，刷新时与有效会话匹配后恢复，无匹配时说明并提供重抽。拒写的快照按 ID 暂留在当前页面内存，可重试。损坏数据不自动清理或覆盖。无需 Web Locks，不写 Daily，不解锁收藏。
- 普通浏览器回归截图写到被忽略的 test-results，历史人工验收截图保持原样。新的验收证据按里程碑单独存放。

## 三重神谕的选牌与翻面（2026-12-14）

用户希望牌从扇面飞出，依次悬浮在过去、现在、未来，确认后直接点击牌背。扇面只显示剩余牌，原始位置编号保持稳定。点击悬浮牌将其退回中央，其余牌保持相对顺序并前移。三张选满仍需单独确认。确认后只有下一张牌背可操作，保留查看全部。减少动态效果时直接就位和揭晓，切换呈现方式不影响抽牌、进度与收藏逻辑。
