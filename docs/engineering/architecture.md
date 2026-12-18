# Technical Architecture

版本 0.1 · 2026-12-10 · 设计契约。2026-12-11 已实现 M1-A 入口与最小选择层；下述完整仪式、存储与音频契约尚未全部实现，见 implementation-plan。选型理由/外部来源见 [decisions.md](decisions.md)，实施边界见 [implementation-plan.md](implementation-plan.md)。视觉数值只引用 [design-system](../design/design-system.md)，此处不复制 tokens。

> 2026-12-17 用户确认的 M4 调整取代下文独立 Cover Flow 的相关要求。收藏主场景沿用星月回廊，总览直接打开详情。连续浏览后返回来源场景，定位最后查看的牌。详见[验收路径](../verification/m4/verification.md)。

## 1. Emotion as State, Not Decoration

`RitualState + committed result + versioned EmotionProfile + user preferences → ExperienceConfig`。

ExperienceConfig 是纯函数派生值，包含视觉 profile、动效许可、目标音乐 cue、阅读内容引用；不持久化一份可与业务脱节的“当前背景色/歌曲”状态。音频运行状态（加载/播放/失败）单独存在，不反向改变抽牌结果。一次揭晓音效属于事件，不属于每次 render 重播的派生状态。

```mermaid
flowchart LR
  UI[用户意图] --> R[纯 reducer]
  R --> S[仪式与画廊状态]
  R --> C[有限命令]
  C --> A[浏览器适配器]
  A --> E[结果事件]
  E --> R
  S --> D[纯体验 selector]
  P[版本化内容与情绪] --> D
  D --> V[视觉与阅读组件]
  D --> Q[目标音频配置]
  Q --> A
```

不引入通用事件总线、插件系统、CQRS 框架或泛型仓储。少量 discriminated unions、纯 reducer 和显式调用足够。异步命令有 commandId/sessionId，runner 去重并忽略过期结果；React Strict Mode 重挂载不得重新抽牌、写历史或播放音效。

## 2. 技术栈决定

| 领域 | 决定 | 边界 |
|---|---|---|
| 应用 | Next.js App Router + TypeScript strict | 静态导出；一个持久 client experience root；不使用 Server Actions/API routes |
| 样式 | Tailwind CSS 4 + CSS Variables | 原始语义变量为源，Tailwind 映射为工具类；不运行时拼接动态类名 |
| 动效 | Motion for React（`motion/react`） | 一个动画库；共享元素、拖动和 reduced-motion；不同时安装 framer-motion |
| 共享状态 | React reducer + 拆分 state/dispatch Context | 不引入 Zustand；高频手势保留 MotionValue/ref，不每帧更新全局状态 |
| 音频 | HTMLAudioElement 长音乐 + Web Audio gain graph；短 SFX buffer | 单 AudioContext、两个音乐 voice、独立 music/sfx bus；用户手势创建/恢复 |
| 持久化 | localStorage，Web Locks 协调 Daily 写入 | 小 JSON；不存图片/音频；sessionStorage 只保存未完成会话 |
| 国际化 | 类型化双语字典 + Intl | 仅 zh-CN/en，无需先引入 i18n 框架 |
| 验证 | Vitest + React Testing Library、Playwright | Node 纯函数；DOM 集成；真实浏览器 E2E/截图 |

首轮以 Node 24 LTS 为候选工具链，在 M1 检查官方兼容要求后锁定实际版本；不把候选等同于已验证环境。Next/React/Motion/Vitest 等精确版本在 M1 统一核验并写 lockfile，不能现在声称已安装。使用 npm，避免多份锁文件。暂不引入 Zustand、XState、Three.js/WebGL、后端或数据库。

Next 静态导出不能依赖默认服务端图像优化；使用预生成尺寸资源和原生 picture/img，或明确的 unoptimized 图像模式。未来迁移托管方式不改变纯业务层。当前只设 `/` 一个静态入口；仪式、Archive 与详情通过 reducer + History adapter 表达，避免导航卸载音频/root。URL 只放视图/cardId/本地 recordId，不放完整解读或用户意图文本。直接访问无有效本地记录的阅读目标退回选择页；锁定卡 deep link 仍执行访问策略。

## 3. 规划目录（均尚未创建）

| 路径 | 职责 |
|---|---|
| `src/app/layout.tsx`, `page.tsx` | 静态元信息、入口壳；不在构建时读取 localStorage |
| `src/features/experience/` | Provider、command runner、场景组合、history adapter 绑定 |
| `src/domain/tarot/` | card/spread 类型、牌库校验、无放回抽样 |
| `src/domain/reading/` | 纯模板组合与版本快照 |
| `src/domain/ritual/` | 状态/event/command 定义与纯 reducer |
| `src/domain/emotion/` | profile 类型、组合规则、deriveExperience selector |
| `src/domain/archive/` | 图鉴投影、历史查询、gallery reducer、访问策略 |
| `src/content/` | 双语元数据/模板、七类 profile、版本化资源 manifest；不含可执行任意模板代码 |
| `src/adapters/persistence/` | JSON 验证、迁移、localStorage/Web Locks/sessionStorage |
| `src/adapters/audio/` | 播放器、gain 调度、事件去重与浏览器生命周期 |
| `src/adapters/platform/` | 时钟、随机源、visibility、URL/history |
| `src/adapters/assets/` | 合法资源解析、加载/解码、取消与缓存 |
| `src/components/` | Card、按钮、阅读面、音频控件等展示组件 |
| `src/features/{entrance,ritual,draw,reading,archive}/` | 场景 UI 与局部交互绑定 |
| `src/styles/` | tokens、材质/光效、字体与全局无障碍规则 |
| `public/assets/` | 已核准生产资源；临时资源隔离 `prototype/` 并有 manifest 标记 |
| `tests/{unit,integration,e2e,fixtures}/` | 按 test-plan 分层；截图与 trace 分离 |

可以先把小模块放一个文件，增长后再拆目录，禁止为上述表格提前创建空架构骨架。纯 domain 不 import React、window、Audio、storage 或 Motion。

## 4. 数据契约（文档示意，不是业务实现）

所有外部/持久化数据运行时验证；TypeScript 类型不能代替校验。ID 是经校验字符串，CardId 仅允许 manifest 的 22 个唯一 ID；DateKey 是严格有效的当地 `YYYY-MM-DD` 日期，不是任意字符串。

| 类型 | 必需字段与约束 |
|---|---|
| `Localized<T>` | `zh-CN: T`, `en: T`；禁止把英文 fallback 冒充完整中文 |
| `CardMetadata` | id、number(0..21 唯一)、names:Localized<string>、artAssetId、keywords:Localized<string[]>、symbolism:Localized<string>、primaryEmotionId、secondaryEmotionIds、contentVersion |
| `ReadingTemplate` | templateId/version、cardId、themeId(open/general/love/career/inner)、position(single/past/present/future)、Localized 的 interpretation/reflection/suggestion 字段；仅允许已定义插值键 |
| `EmotionProfile` | id/version、双语名、artDirection、atmosphere token 引用、motion token 引用、musicCueId/revealCueId、copyTone、fallbackId；七个 ID 见设计文档 |
| `Spread` | `daily: [CardId]` 或 `threefold: [CardId,CardId,CardId]` 判别联合；后者三个唯一且有序，位置不可互换 |
| `ReadingSnapshot` | contentVersion、templateIds、profileVersion、combinedEmotionId、双语每卡五段内容、三牌总结（仅 threefold）、draft/approved 标记 |
| `CommittedResult` | resultId、sessionId、mode、themeId、spread、createdAt(UTC ISO)、localDate、timeZone、deckVersion、readingSnapshot；不含播放节点/动画进度 |
| `DailyRecord` | schemaVersion、dateKey、result（mode 必须 daily 且 localDate=dateKey）；同日一条不可变结果 |
| `ArchiveProjection` | 每个 cardId 的 unlocked、firstCollectedAt、lastCollectedAt、recordIds；由有效 Daily records 派生，不另存计数 |
| `Preferences` | schemaVersion、locale、music:{enabled,volume}、sfx:{enabled,volume}、ambientMotionPaused；音量有限数 0..1 |
| `ArtworkRef` | assetId/status、cardId、variants(src,width,height,format)、alt:Localized<string>、licenseRef、focalPoint、version；missing 的 src 为空 |
| `AudioRef` | assetId/status、cueIds、src/codec、duration/loop、gainNormalization、licenseRef、version；不能虚构可播放地址 |
| `AssetStatus` | reference / prototype / approved / missing / retired；prototype 是本次获准的开发专用扩展 |

每张卡元数据、主题模板、解读快照分开，避免在 UI 内散布牌义。快照同时保存两种语言，语言切换不会重抽/重新组合，旧内容版本退休仍能回看；只保存文本小 JSON，不存艺术 base64。文本按纯文本渲染，禁止未净化 HTML。三张组合遵循设计建议的多数情绪、平局取“现在”，规则版本化并待内容确认。

## 5. 纯函数、共享状态、副作用

| 模块 | 纯职责 | 状态归属 / 副作用 |
|---|---|---|
| Tarot Engine | validateDeck、sampleWithoutReplacement(deck,count,randomValues) | 随机值由外部 RngPort 提供；不读时间/存储、不在 render 调用 |
| Reading Engine | composeReading(cards,theme,positions,version) | 只接收经校验内容；输出双语 snapshot，无 LLM/网络 |
| Ritual | transition(state,event)→state+commands | Experience provider 共享；runner 执行有限命令，命令完成返回事件 |
| Emotion | resolveProfile、combineEmotion、deriveExperience | 只派生，不复制储存；prefs/reduced-motion 作为输入 |
| Archive | buildCollection(records)、filterHistory、galleryTransition | 共享 selectedId/view/recordId；拖动像素和速度局部 |
| Persistence | validate、migrate、冲突判定 | adapter 读写/锁/广播；schemaVersion 与 contentVersion 分开 |
| Audio | deriveAudioTarget、crossfade envelope 计算 | service 保存播放节点、gain、requestVersion；UI 仅订阅 status |
| i18n | translate(key,locale)、format 参数选择 | locale 在偏好状态；Intl 实际格式化可注入测试 |
| Asset loading | resolveVisibleAsset(accessContext,manifest) | image decode/fetch 在 adapter；旧请求由 token 忽略/AbortController 取消 |

随机策略：无放回 Fisher–Yates 部分洗牌，输入整数必须均匀覆盖所需区间；生产 RngPort 使用浏览器 crypto.getRandomValues + rejection sampling 避免模偏差，测试注入固定值。不得 `sort(() => random-.5)`。Daily 一致性来自持久化的首份结果，不来自日期 seed（否则所有用户可能抽同牌）。错误 count、重复牌库、未知 ID、非有限随机输入直接返回结构化错误。

## 6. Ritual state machine

状态是判别联合，不允许 `reading` 而 result 为空，也不允许 `committing` 同时接受第二个确认。

| 当前态 / event | guard | 下一态 / 命令 |
|---|---|---|
| boot / RESTORE_OK | 存储与 manifest 有效 | entrance 或可恢复 reading；禁止重播 firstReveal |
| boot / RESTORE_INVALID | JSON/schema/ID 失败 | recovery；保留原数据、提示恢复，不自动新建 Daily |
| entrance / ENTER | 用户动作 | selection；请求 audio unlock（失败不挡流程） |
| selection / BEGIN | mode/theme 有效 | draw(0/N)；若 Daily 已存在直接 reading |
| draw / SELECT_SLOT | 未提交、slot 合法 | draw(n/N)，选择/取消顺序由 reducer 定义 |
| draw / CONFIRM | n=N、storage 已读、无 inFlight | committing(commandId)；ResolveDaily 或 ResolveThreefold |
| committing / RESULT_RESOLVED | session/command 匹配 | reveal(result, revealedIndices=[])；持久化状态另字段 |
| committing / WRITE_FAILED | 已确定候选 result | reveal(result, saveStatus=unsaved)；允许阅读、重试同一结果 |
| committing / RESOLVE_FAILED | 无安全候选、存储损坏或日期冲突 | recovery/selection 提示；不猜一个新结果 |
| reveal / REVEAL_ONE 或 SHOW_ALL | 未揭晓 index 有效、无相同 pending | 标记 pendingReveal 并发出展示命令；重复点击不重复排队 |
| reveal / FACE_VISIBLE | 当前 result/index/pending token 匹配 | 更新 revealedIndices，首次事件只产生一次音效许可；showAll 共用一组许可 |
| reveal / ALL_VISIBLE | 所有正面已显示或用户跳过 | reading；无需等待声音完成 |
| reading / RETURN_TO_RITUAL | 始终 | selection，已保存 Daily 不删除 |

语言/音量变化为正交事件，不改变 phase/result。迟到的异步事件必须匹配 commandId，旧会话事件丢弃。已确定 result 不因动画取消重新随机。动画只通知 faceVisible 的展示时点；跳过/减少动态效果走同一语义入口；持久化从不在 animationComplete 中发生。

ExperienceConfig 只在 FACE_VISIBLE 后采用对应牌面的 profile，不在点击揭晓时提前暴露结果。跳过动画立即提交 FACE_VISIBLE；刷新恢复直接使用 revisit reading，不补发首次事件。非正常中断仍提供“直接查看”入口，不能因漏掉动画回调永久卡在 reveal。

Threefold session 在确认后把完整结果存 sessionStorage，刷新恢复且不写 Daily 历史。无法保存 session 时说明刷新风险。Archive 打开作为 overlay view 保存 returnTo（原阶段/结果引用），关闭返回不创建新仪式；Gallery 点击不能派发 DRAW 事件。

## 7. Daily persistence、日期与恢复

选择逐日独立 key：`pv:daily:v1:<YYYY-MM-DD>`；偏好 `pv:prefs:v1`；会话 `pv:session:v1`（sessionStorage）。不用一个不断覆盖的巨大历史数组。图鉴与历史通过验证后的逐日记录排序/派生，重复 cardId 不增完成度。

提交步骤：

1. 用户确认生成一次 commandId，捕获 intent；获取同源 `pv:daily-write` exclusive Web Lock。
2. 获锁后读取一次 ClockPort，确定当地 dateKey/timeZone；与用户确认时显示日期不同时返回 DATE_CHANGED，提示后重新确认，不静默算到另一日。
3. 在锁内重新读取并验证该日期记录；存在则返回原结果，忽略新主题/选择，不调用 RNG。
4. 若不存在，创建候选结果和双语 snapshot；写一次完整 JSON，再读回验证 resultId；成功才发布“已保存/已收藏”。释放锁后广播/由 storage event 通知其他标签刷新投影。
5. 写失败时保留内存候选和其日期，标 unsaved；重试仍先获锁重读，若其他标签已有结果则以已保存记录为准，明确“已恢复本日已保存结果”，不能覆盖。若已跨日且原日期无记录，停止后台重试，保留阅读并解释过期，不把旧结果写成新日结果。

localStorage 没有跨标签 compare-and-swap；storage/BroadcastChannel 是通知而非锁。v1 对 HTTPS/localhost + Web Locks 作为可靠 Daily 写入能力基线；缺少锁时允许回看与 Threefold，不以伪锁保证 Daily 首次提交，提示需要支持的浏览器。这项兼容性取舍须在 M1 功能探测与目标浏览器验证中确认，见 ADR-04。不能偷偷退到有竞争的读后写。

日期来源为浏览器当地年月日（不是 `toISOString().slice(0,10)`），时间/时区通过 ClockPort 注入。跨午夜/从后台返回重查日期，旧记录保留原当地日期不随时区重算。设备时间可被修改，纯客户端不做防作弊承诺；清站点数据会失去一致性与收藏，这是产品边界而非服务器身份。

每次读取检查 JSON 大小上限（建议单记录 128KiB、偏好 8KiB）、版本、日期键、合法卡 ID、牌数/唯一性、时间字段、双语结构、音量有限性。异常类别区分 unavailable/quota/corrupt/unsupportedVersion。偏好损坏可用会话默认但不静默覆盖原始值；Daily 损坏隔离逻辑标记，不删除/覆盖原 key。提供“导出原始数据”和确认后的恢复/重置选项（导出不上传）；重置只针对明确同意的范围。若隔离副本写入也失败，原 key 保持不动。

未来 migration 为纯 version→version 转换，先验证新结果再在同一写锁内替换，保留可恢复备份；不支持的未来 schema 只读，不降级覆盖。写失败不能说“已收藏”。未知卡 ID 不被自动换成另一张。原始损坏数据及个人历史不进日志/遥测。

## 8. Archive Gallery state 与共享元素

`GalleryState = {view: overview|flow|detail, selectedId:CardId|null, recordId?:string, overviewScroll, returnTo}`。flow/detail 必须有合法 selectedId；recordId 若存在必须匹配该卡的 Daily 记录，否则拒绝。一个 selectedId 驱动三种视图，不能另存 centerIndex 再让它漂移。

OPEN_CARD→flow；SELECT_NEIGHBOR→更新 selectedId（边界 clamp，不环绕）；OPEN_DETAIL→detail；BACK→flow→overview→returnTo。滑动在 detail 中仍 SELECT_NEIGHBOR，收拢回当前卡并恢复焦点。History adapter 在 view 层级 push，换卡 replace，popstate 经过 reducer 校验；刷新只恢复有效本地资源，无法恢复则回 overview。总览 22 个 DOM 项无需虚拟列表；3D 舞台只绘制当前±2 张视觉卡，读屏/键盘列表保持完整。

Motion `layoutId=cardId` 在同一 LayoutGroup 内共享。外层负责共享几何，内层负责 Cover Flow rotateY/translateZ，避免同时争用 transform。手势门槛、焦点与 reduced-motion 以 interaction-spec 为准。transitionVersion 避免旧完成回调恢复错误焦点；缩放/断点变动重新测量，必要时短淡入降级。语义 DOM 不随动画副本重复。

访问策略是纯函数：`resolveCardAccess(context, cardId, records, result)`。Archive 只凭已保存 Daily 解锁；Threefold 当前 reading 可展示自己的结果，但不能用其会话许可解锁 Archive。锁定卡组件只接收 safe metadata+cardBackRef，不接收完整 art URL、srcset、alt 插画描述或专属音乐；禁止隐藏 full image 后 blur。公开静态文件不是 DRM，不对手动猜 URL 作安全承诺。

## 9. Audio、资源与浏览器副作用

音频 UI 状态 `idle→awaitingGesture→loading→playing`，另有 muted/suspended/failed；crossfade 为播放内部 `{from,to,requestVersion,gains}`，最多两个 BGM voice。HTMLAudioElement 流式长音乐接 MediaElementAudioSourceNode→每 voice GainNode→musicBus；SFX buffer→sfxBus；bus 到 destination。AudioContext/节点只在客户端手势后建立，每个 media element 只连接一次，退出释放监听/节点。

音乐目标由 ExperienceConfig 提供，当前阶段的 reveal permit 独立去重。参数引用 audio-design；ready 后才能切换，新的请求取消旧加载/旧 gain 调度并从当前增益接续。使用 AudioContext.currentTime 调度，不以 React render 或 setInterval 作为音频时钟。静音/visibility 优先，拒绝 play promise 转 awaitingGesture/failed，不能用 UI 显示的 playing 冒充实际声音。不支持 Web Audio 时允许 HTML Audio 单曲淡出再淡入降级并标记能力，真正 crossfade 验收不能用此替代。测试 adapter 可完全替换真实节点。

资源 manifest 只给合法 path，missing 不发请求。牌背/shell 优先，当前已确定卡标准图随后，已解锁相邻缩略图最多±2，高清按需。每个请求 token 与当前选择匹配，晚到资源不触发 reveal/解锁。图片设置尺寸避免跳动；失败显示名称/文本与牌背、重试；字体失败有系统 fallback。只预加载当前音频 cue，不解码全音乐库，不引入 Service Worker 缓存层。静态资源没有离线保证。

音频转换约束：

| 当前/事件 | 下一状态与副作用 |
|---|---|
| idle / TARGET_CHANGED，尚无手势 | awaitingGesture，记录最新目标，不调用自动播放 |
| awaitingGesture / USER_GESTURE | resume context 并进入 loading；失败保留待手势状态 |
| loading / READY（最新 requestId） | 无旧曲则 playing；有旧曲则进入 crossfade 子状态 |
| playing / TARGET_CHANGED | 同曲无动作；异曲加载期间旧曲继续，ready 后才 crossfade |
| crossfade / NEW_TARGET | 取消旧调度，从实际 gain 续接到最新目标，回收多余 voice |
| crossfade / COMPLETED（最新版本） | playing 新曲，旧 voice 暂停/释放 |
| 任意 / MUTE 或 HIDDEN | muted 或 suspended；取消待播 SFX/包络，保留目标与偏好 |
| muted/suspended / RESUME | 只解析当前目标，依手势许可加载/播放，不重播历史事件 |
| loading / FAILED 或 TIMEOUT | 有旧曲继续 playing 并附错误；无旧曲 failed，允许重试 |

music/sfx 的 muted 独立，整体 service 状态不能覆盖两个通道的用户偏好。view 的 latest-wins 只影响播放目标，不撤销已经保存的结果。

i18n：UI dictionary 和卡义分开，zh-CN/en 从偏好初始化；构建/SSR 壳使用固定默认语言，hydrate 后读本地偏好，ready 前不允许 Daily 写入；避免服务端随机/日期造成 hydration mismatch。语言变化不 key 重建 Provider/AudioService。日期显示使用 Intl，存储日期键不随 locale 改变；真实文本不得烘焙到图里。

## 10. 接口边界与可测试性

文档级接口：`ClockPort.now(): {instant, localDate, timeZone}`；`RngPort.nextInt(exclusiveMax): number`；`DailyRepository.get(date): Result<DailyRecord|null,StorageError>`；`DailyRepository.resolve(intent): Promise<Resolution>`；`AudioPort.setTarget(target,requestId)`、`playOnce(eventKey,cue)`、`setPreferences(prefs)`、`suspend()`、`dispose()`；`AssetPort.load(ref,requestId): Promise<LoadResult>`。

`Resolution` 区分 existing/saved/unsaved(candidate)/dateChanged/corrupt/unavailable。repository 内调纯 Tarot/Reading engine，业务引擎本身不读取浏览器。runner 只把结果映射为 event；页面组件没有直接写 storage 或 new Audio 的权限。纯测试传固定 deck/clock/rng/record fixtures，集成测试用 fake ports，E2E 再验证真实浏览器适配器。错误恢复与用户行为测试详见 [test-plan.md](test-plan.md)。
