# Implementation Plan

版本 0.11 · 2026-12-19。M1-A、M1-B 与 [M2 三重神谕](../verification/m2/verification.md)已通过用户体验验收。M3 第二版测试音乐与 [M4 收藏浏览](../verification/m4/verification.md)已通过用户验收。M1–M4 已完成相应代码复核与 Chromium 模拟验证。[逐牌配乐](../verification/m5/music.md)已通过听审。真机听审与低性能设备、Safari 验证待完成。M5 [全套 22 张](../verification/m5/deck-22.jpg)与[网页接入体验](../verification/m5/verification.md)已通过用户验收，生产交付 0/22。

### M1-A — Foundation & Enter the Veil

本次用户授权限定为工程初始化、Design Tokens、基础组件、Entrance 独立图层与漂浮、Enter 转场、最小 Ritual Selection。验收包括键盘、重复点击防护、reduced-motion、响应式、真实生产浏览器截图、独立审查。最小实施顺序：文档审查修复 → 工具链与行为测试 → 独立视觉组件和导航 → 静态/测试/构建 → 浏览器视觉核对 → 独立审查及复盘。已执行证据见 [M1-A verification](../verification/m1-a/verification.md)。完整抽牌、Archive、三张牌阵及音频留在后续授权范围。

### M1-B — Daily Arcana

本轮授权覆盖下方 M1 第 2–5 项。先验证全牌库抽样、每日写入和异常恢复，再接通 22 张牌背的扇形排布、轻点确认、风中揭晓、双语阅读、收藏回廊、总览与基础详情。使用同一张临时正面配编号与名称，搭配两个测试音乐循环和一次揭晓音。跨日重复牌沿用同一格，按日期回看。正式音乐制作、三张牌阵、完整画廊与发布不在本轮范围。

## 工作方法

每次用户授权一个里程碑后：先检查是否已实现→选择一项可观察行为→写验收和失败测试→最小实现→分层验证→独立审查→记录复盘。里程碑不是一次大提交，也不自动授权 commit/push。详细流程见 [workflow](../workflows/code-change-workflow.md)。

## M1 — 可运行 Daily vertical slice

目标：真实本地应用中可完成 **Entrance → Daily Arcana → Card Draw → Revelation → Archive**，刷新后保持同日结果。优先打通一个可用闭环，不先造完整 UI 库。

顺序：

1. 核验 Node/Next/React/测试库兼容组合，初始化 Next+TS strict，配置静态导出、Tailwind/变量、Motion、Vitest/RTL、Playwright；npm 单 lockfile。定义实际 dev/build/lint/typecheck/test/e2e 脚本，README 写真实可执行命令。
2. 用合成 fixtures 写 deck 校验、单牌抽样、Daily 重复提交/恢复、state guards、Archive 投影的失败测试，再实现纯函数与 local adapter。
3. 实现最小五阶段 UI、保存状态、明确错误恢复、键盘按钮、手机布局。库里有 22 个唯一元数据槽，随机候选覆盖全 22；不是只抽有艺术的少数牌。
4. 临时卡面为开发者自制且可授权的测试艺术/编号板，标 `prototype` 与“临时测试艺术”；不得裁 OJO 图冒充牌面。允许一套重复底图配不同真实 cardId 标签，明确尚非 22 张原创。临时音乐使用两段可追溯、自制或许可明确的本地短音频与一个测试 reveal cue，UI 标“测试音频”；不是最终情绪配乐。本次不制作这些文件，由 M1 实施任务处理。
5. 先接通 serenity/hope 两种 profile 的派生链，以及音乐/音效独立控制和两曲 crossfade 最小路径；其余 profile 数据可标 draft 回落。未完成的三张模式不显示可用假入口。

验收：冷启动有可用入口；单日只一结果；双击与两个标签竞争不产生两个保存结果；刷新恢复；22 槽图鉴、重复 cardId 跨日不增计数；静音/资源 404/写入拒绝仍能读本次结果且不虚假保存；锁定面不取完整艺术；正常与 reduced-motion 可走通；桌面/390px 无全页横向溢出；类型/lint/build、相关单元/集成和关键 E2E 通过。运行至少一次生产静态构建浏览器检查。M1 包含音频真实手势冒烟与简单 gain 切换验证，不要求最终听感或全部画廊动画。

国际化从第一天使用双语结构和稳定 locale 状态；M1 UI 可先完善一种语言，另一种有明确 draft fixture，M2 才关闭完整双语验收。M1 图鉴可先普通总览+基础详情，回廊与连续浏览留 M4；不得把 M1 宣称为完成全部 PRD。

## M2 — Threefold、动态解读与双语

依赖 M1。实现四主题+open、三张有序不重复、依次揭晓/showAll、五段单卡解读与三牌总结、session 刷新恢复、确定性双语 snapshot；两种语言全面排版，切换不重建会话。三张结果不写 Daily 收藏。

验收：Threefold 连续多轮无组内重复；各位置与主题组合得到确定性内容；旧记录不随模板改版变化；切语言保持 resultId/profile；showAll 音效一次；历史重复卡按日期可回看。内容标 draft 时明确标识，正式文案审核可后续关闭。

## M3 — 七类情绪与音频可靠性

依赖 M2。实现全部 profile schema、组合情绪、舞台光照/动作/声音/文案映射；强化 latest-wins crossfade、资源失败/超时、静音/后台恢复、同曲不重启和去重。资源可继续用可追溯 prototype，但不能声称七类最终音乐已制作。

验收：同一 profile 驱动全部表现；音频 10 次快速切换最后请求生效、最多双 BGM；失败旧曲保持；reveal 晚到不补播；独立音量记忆；手机实际播放与暂停恢复；音频状态/事件集成测试与人工听审分开报告。

## M4 — 完整 Archive 空间浏览

依赖 M2，音频稳定体验依赖 M3。以原星月回廊为主场景。实现紧凑 22 卡总览、详情连续滑动、返回当前选中卡、共享元素、焦点/浏览器返回、历史记录入口。按用户确认取消单独的横向画廊，其他交互沿用 interaction-spec I05–I14。不引入全屏 WebGL。

验收：回廊靠近力量→查看解读→切到隐者→返回回廊中的隐者，另从总览进入详情并返回当前格子；鼠标/触摸/键盘都成立；移动纵向阅读和 pinch zoom 不被横拖拦截；锁定卡不展示完整图/专属音频；快速返回/改断点没有悬空动画层；reduced-motion 保留功能与焦点；真实低性能设备验证后才关闭画廊里程碑。

## M5 — 最终艺术、声音与发布就绪

依赖 M1–M4。先批准一张 The Star 和两个不同情绪代表样张，再替换全 22 张；牌背、字体、透明装饰、音频全部有许可。执行双语内容审阅、真实浏览器视觉保真、完整响应式/读屏/性能/视觉回归；迁移与损坏恢复使用真实边界 fixtures。

验收：生产 manifest 无 prototype/missing/reference 资产混入；22 卡内容与映射 approved；全部关键测试通过；无未解决严重数据丢失、锁定泄露、键盘阻断或音频突发；用户人工批准视觉与声音。M5 是“可发布”评估，不包含自动部署/推送。

## 每个里程碑证据模板

记录目标行为、相关验收 ID、修改范围、观察到的 Red/Green、实际命令及退出状态、浏览器/视口/截图路径、人工视觉/听审结果、独立 reviewer 与意见、已修复/待修复项、复盘链接。状态只能为 pass/fail/blocked/not-applicable；命令没运行不能写 pass。

2026-12-11 用户授权 M1-A，2026-12-12 用户确认当前阶段验收通过。用户随后授权 M1-B 开发，并于 2026-12-13 要求调整动效、收藏和配乐。付费采购与外部发布另行授权。
