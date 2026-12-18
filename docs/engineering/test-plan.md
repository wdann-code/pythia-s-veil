# Test Strategy

版本 0.1 · 2026-12-10。当前没有应用或测试依赖；以下均为**待实现的测试契约**，不是已通过结果。设计验收用例 I01–I14 位于 [interaction-spec](../design/interaction-spec.md)。

> 2026-12-17 用户确认的 M4 调整取代下文独立 Cover Flow 的相关要求。收藏主场景沿用星月回廊，总览直接打开详情。连续浏览后返回来源场景，定位最后查看的牌。详见[验收路径](../verification/m4/verification.md)。

## 1. 分层与确定性

- Unit / Vitest Node：Tarot、Reading、Ritual reducer、Emotion selector、Archive 投影、校验/迁移。禁止依赖 DOM、真实时间或真实随机。
- Integration / Vitest + RTL：Provider/runner、Repository fake storage/locks、Audio fake port、资源加载、locale；证明层间结果一致与副作用去重。
- E2E / Playwright：真实 localStorage、双 page 同 origin、History、输入事件、静态构建与焦点。首轮 Chromium；关键流程扩到 Firefox/WebKit。
- 人工：实际触摸、iOS 音频政策、读屏、听感、材质与设计保真；不能把 jsdom/mock 或截图通过等同于这些结果。

fixture 注入 ClockPort/RngPort，采用合法 22 ID、固定 UTC instant+本地 dateKey+timeZone、0/8/22 收藏、同卡多日期、坏 JSON、未来 schema、旧版本、失效资源、超长中英文。所有内容为合成数据，无真实私人记录。测试覆盖行为/不变量，不复刻实现内部步骤。

## 2. 覆盖矩阵

| ID / 需求 | Unit | Integration / E2E | 人工或边界 |
|---|---|---|---|
| T01 随机与唯一 | count=1/3/22、越界、重复 deck；固定抽样序列；rejection 边界 | 确认一次只调用一次生产 RNG 路径 | 分布实验用固定 seed 大样本作诊断，不用非确定随机统计造成 CI 偶发失败 |
| T02 Daily 一致 | 日期键/复用策略、已存在不再 RNG | 同日刷新/重进/双击；两 page 同时提交同一 key，最终 resultId 相同 | 清站点数据后的丢失属于已说明边界 |
| T03 收藏历史 | 唯一 cardId 计数；重复卡保留不同日期 | Threefold 不写历史；旧版本 snapshot 回看不变 | 05 参考图错误计数/编号不能成为 fixture 真值 |
| T04 状态合法性 | 各态允许与禁止 event；无结果不得 reading；旧 command 丢弃 | Strict Mode 双 effect、快速20次确认、返回再进入 | 不依赖动画 completion 保存 |
| T05 刷新/损坏 | schema/date/ID/牌数/NaN/范围/超大记录校验与纯 migration | storage 拒绝、QuotaExceeded、坏 JSON、未来 schema、迁移失败保持原值 | reset 必须确认；不把坏记录自动替换为新牌 |
| T06 日期变化 | DST、跨午夜、跨时区、日期倒退、当地日与 UTC 日不同 | 获锁前后变日返回 DATE_CHANGED；后台回来重查 | 测试 timezoneId 如 Asia/Hong_Kong、America/Los_Angeles |
| T07 语言切换 | 字典 key/模板插值齐全，双语 snapshot 相同语义引用 | draw/reveal/detail 中切换 resultId/selection/cue 不变 | 长中文/英文与 200% 文本缩放 |
| T08 音频控制 | gain 包络边界/同曲不切、事件去重 | play reject、decode失败、8s timeout、静音、suspend/resume；最后请求生效 | 真实用户手势、扬声器/耳机、无点击爆音/大幅响度跳变 |
| T09 Crossfade | 等功率值、重定向和 requestVersion | 最多两个 BGM voice；未 ready 不停旧曲；Mute 优先、音效晚到不补播 | 听审不同曲与同源曲，不从 mock 推断听感 |
| T10 Archive | selectedId 单源、边界 clamp、无效 recordId 拒绝 | overview→flow→detail→换卡→返回选中；Back/Escape、Home/End、焦点恢复 | 鼠标、真实触摸、键盘；拖动后 click 抑制，纵滚与缩放 |
| T11 锁定保护 | accessContext 区分 Threefold reading 与 Archive | 拦截网络断言锁卡 art/srcset 不请求；DOM/alt/style 不含完整图/描述；直接URL锁定 | 不宣称抵挡手动获取静态公开文件的 DRM |
| T12 资源失败 | fallback 不循环、不存在路径不请求 | 图片404/慢解码、字体失败、audio404；旧请求完成不更改新卡 | 核心文字和返回可用 |
| T13 Responsive | 不对布局写无意义函数测试 | 320/390/768/1440px，横屏、动态断点；无全页横溢出 | safe-area、触摸目标、长文自然滚动 |
| T14 Reduced motion | motion policy 输出禁用3D/惯性 | emulateMedia reduce，状态/焦点/音效语义仍成立 | 环境暂停、前庭敏感体验，无闪烁 |
| T15 视觉回归 | tokens 数据校验 | 固定日期/随机/字体/资源ready后截图，常规及reduced模式 | 与实际 OJO 参考并排检查，不复制截图乱码 |
| T16 浏览器能力 | capability policy、无 locks 拒绝首写 | 缺 locks、音频不可用、SSR hydrate；只读/Threefold 降级正确 | 目标浏览器矩阵与实际设备记录 |

RNG 验证不能只断言“结果在数组里”：检查小牌库所有边界选择路径、排除重复、固定输入重现以及生产整数生成器 rejection 逻辑。统计均匀性是补充，不证明密码安全或占卜有效性。

## 3. 核心 E2E 脚本场景

E01（M1）：干净 storage→用户进入→Daily→选槽→双击确认→揭晓→Archive→刷新→查看今日结果；断言一条记录、一个唯一收藏、相同 resultId。随后换测试日期抽到同卡，历史=2、完成度仍=1。

E02（M1）：同一 browser context 两 page 在 barrier 后同时 CONFIRM；真实锁在场，任意赢家允许但两页读取同一记录；失败重试不能覆盖赢家。无锁能力时明确阻止首次 Daily 写入，不能因测试走 fake lock 而漏掉此分支。

E03（M2）：Threefold→三次选择→取消中间→重选→确认→逐张与 showAll 路径；牌数/位置正确、三 ID 唯一、不增收藏；中途切语言和刷新保留结果。

E04（M4）：图鉴第4张→flow第9张→detail第10张→收拢→第10张可见且有焦点；用三种输入重复；中途 resize/快速反向操作，最后 selectedId 唯一。

E05（M1/M3）：阻断音乐/图片请求、拒绝 storage、损坏一条记录；所有错误有恢复路径，读结果不等待声音；没有 false success、未处理 promise rejection 或控制台相关错误。

## 4. 视觉回归与设计保真

Playwright 基线固定 OS、浏览器版本、viewport、DPR、字体和语言；CI 截图不跨平台直接比较。等待 font/image decode 与目标状态，冻结装饰时钟，保留真实 UI 状态；不要 mask 掉关键卡牌、焦点、锁定面或主操作。以单独动画行为测试/录屏覆盖中间过渡，不能只用静止截图证明共享元素连续。

截图集合：入口；模式选中；单/三牌抽牌；揭晓/阅读；Archive 0/8/22；flow/detail/锁定；音频失败；焦点；移动与长文；reduced-motion。prototype 与 final 资源基线分开，替换艺术需人工审查后更新，不为消除失败自动接受新 baseline。

设计 fidelity 人工检查：球体/珠母/自然背光、字形与层级、阅读对比、卡片比例、留白、组件态、移动重排、锁定信息和回到当前卡连续性。参照 `app-ui-ux-best-practices` design-audit，但保留已批准虹彩光学例外。最终插画/音乐缺失时只验几何与流程，报告“艺术/听感未验证”。

## 5. 执行关口与证据

拟议脚本：`test`（Vitest run）、`test:watch`、`test:e2e`、`test:visual`、`lint`、`typecheck`、`build`；这些目前不存在，M1 创建并验证后更新 README。UI 改动必须运行相关测试、类型、lint、生产静态构建和浏览器冒烟；dev 正常不替代 build。

业务引擎目标是关键不变量和错误分支全部有用例，不以机械 100% 行覆盖替代质量。CI 初版可规划 lint/type/unit/integration/build 与核心 E2E，但启用远端运行须按授权，不在本次添加平台配置。实测性能预算在 M4 记录设备/帧时间与资源体积后确定，当前不虚构 FPS。

每次记录命令、版本、结果、覆盖与未覆盖、截图/trace、review 状态。阻断项：结果重复/丢失、锁定泄露、关键键盘不可达、未处理持久化故障、生产构建失败。文档阶段验证仅包括链接、编码、事实一致性及决策检查；不执行不存在的应用测试。
