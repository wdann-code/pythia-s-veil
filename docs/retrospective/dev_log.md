## Lesson 001 — Visual Exploration Requires Visual Deliverables

**Problem**

设计 Agent 在收到多个视觉方向的探索需求后，仅返回文字创意方案，并要求用户选择方向。

**Potential Cause**

Prompt 没有充分区分文字概念探索、静态视觉设计与交互原型三个阶段。

**Adjustment**

明确要求生成具有相同产品内容的高保真静态设计稿，以便进行横向视觉比较。

**Reusable Principle**

对于视觉体验驱动的产品，不应仅根据文字描述确定最终艺术方向。

应当遵循：

Concept Exploration → Visual Mockups → Human Review → Interactive Prototype → Engineering Implementation

**Resource Optimization**

视觉探索阶段仅生成代表性页面，不提前制作完整应用、全部艺术资产或复杂交互动效。

**Status**

Draft — 等待实际生成结果验证。


## Lesson 002 — Synthesize Principles, Not Elements

### Problem

When asked to merge two visual aesthetics, the design agent produced superficial visual combinations instead of a coherent new art direction.

Its written design rationale was significantly stronger than its visual execution.

### Suspected Cause

The prompt described the desired fusion through lists of recognizable visual elements, allowing the agent to satisfy requirements through literal object placement and image compositing.

### Corrective Strategy

1. Separate aesthetic principles from visual symbols.
2. Extract the emotional, spatial, and material qualities of each reference.
3. Define a new, unified creative direction.
4. Explicitly prohibit direct reuse and compositing of previous concepts.
5. Encourage original visual metaphors.
6. Validate the direction using one representative screen before scaling.

### Reusable Principle

When combining visual styles, specify how their underlying design principles should interact rather than simply listing elements from each style.

Evaluate generated visual artifacts independently of the agent's written explanation.

### Resource Optimization

Resolve fundamental art-direction problems on a single representative screen before generating additional pages.

### Status

Draft — corrective strategy pending validation in the next design iteration.

## 2026-12-11 — Pinterest 参考研究

实际完成：MCP 读取 22 项并分批查看全部预览，对照 5 张本地 OJO 稿，新增逐图笔记并更新资产台账；未下载图片或编写业务代码。保留本文件原有 Lesson 001/002 修改。

问题与预防：Board MCP 省略 Pin ID，公开页面只提供匿名 e1_ 标识；已用原图 URL 对应并明确数字 ID 缺失，后续同步不得把资源哈希或 Board ID 冒充 Pin ID。静图只支持空间意象分析，不能声称动态交互已验证。首次只读文档检查受 PowerShell 管道编码影响，改用 ASCII 检查表达式重新执行，避免中文正则经管道变形。

遗留：稳定数字 Pin 去重、作者/许可核验、独立审查 pending；研究参考不升级为生产资产，M1/M1-A 未实施。


## 2026-12-11 — M1-A 实施复盘

实际完成：初始化静态 Next 工程、独立材质/装饰层、Entrance 转场与最小选择页；lint/typecheck/build 通过，6 个单元/集成测试与 13 个生产 Chromium 测试通过，保存并实际查看桌面/移动截图。核心文本独立审查问题已修复；人工视觉验收 pending，未进入 M1-B。证据及审查边界见 [verification](../verification/m1-a/verification.md)。

实际问题与预防：AnimatePresence 中快速反向导航不保证重新 mount，焦点必须绑定 presence 而非仅 mount；真实竞态测试先失败后修复。Motion 的减少动态读取未覆盖本次运行中切换，改为媒体查询订阅并增加真实浏览器回归。最新 ESLint 主版本可执行不代表 peer 兼容，恢复 9.39.5 并核验完整依赖树；记录其停止支持风险，后续一起升级插件。PowerShell 默认管道编码使中文匹配失败，改为显式 UTF-8 后成功，避免静默损坏文档。

视觉经验：矢量花瓣、程序珠母与 CSS 球体能验证构图和交互，但仍弱于 OJO 的自然复杂度。保留 prototype 标签和来源清单，真实截图揭示差异，不能用实现说明替代艺术验收。全部已有用户修改保留，未 commit/push/部署。


## 2026-12-11 — ImageGen 花朵单候选实验

实际使用三张 Pinterest MCP 图像预览作为会话视觉输入，仅一次内置生成，保存原始透明 PNG 与来源/Prompt/alpha 检查。未修改网页或替换 SVG。图像脉络与卷曲优于矢量替身，但留白不足、弱 alpha 杂点触边；近不透明主体仍以明暗模拟透光，未把有效 alpha 等同于完美半透明材质。Pillow 不存在，改用项目已有 sharp 读取和合成诊断，不安装依赖。停止于人工艺术验收，未自动重试。

## 2026-12-12 — M1-A Art 01

复用四类候选和五份 WebP，保留原图及旧截图。Playwright trace 显示 locator.click 等待禁用控件可用，改用球心鼠标点击并核对两个 radio 状态。高屏前景按比例定位会让白字落在亮底，限制阴影起点，补查平板与高屏。以后按候选版本隔离截图，保留高屏检查。[验证记录](../verification/m1-a/art-01/README.md)含 6 项单元/集成与 17 项浏览器检查、帧间隔波动和人工待验项。

## 2026-12-12 — 首页刺绣字标

两项新浏览器测试在旧页面因无字标图失败。接入透明字标、笔画遮罩和紫色调后，补测细碎闪光自然结束及清理。按时间点复查起笔、连笔和收尾，可发现静态完稿截图遗漏的时序偏差。保留 Art 01 基线与[本轮录屏和检查](../verification/m1-a/wordmark-01/README.md)。移动端细纤维受像素密度限制，待人工与真机验收。

## 2026-12-12 — 仪式标题开场与球内卡牌

新双语标题与牌面候选已接入。320×568 从入口底部切页时，旧滚动位置使标题回位到视口外。用浏览器断言复现后，在显式导航时回到页首，新增开场和完成态的位置检查。全页截图会掩盖这个问题，后续应同时检查视口坐标。[24 项浏览器检查与录屏](../verification/m1-a/ritual-title-01/README.md)。系统手写字体的跨设备差异与独立审查待验。

## 2026-12-12 — The Veil 正面 02

保留获认可的 01 牌背，入口正面换成抽象帷幕与海浪。早期特写仅有牌框，浏览器已读到图片尺寸仍不代表绘制完成。等待 decode 并留出绘制时间后重新截图，确认[球内效果](../verification/m1-a/veil-card-02/orb.png)及桌面、手机布局。仅换静态图，未加行为测试。build、typecheck、lint 与 11 项相关 Chromium 检查通过；正面人工确认与独立审查 pending。

## 2026-12-12 — M1-A 云端预览复核

英文入口的暂停符号与箭头在 Linux Chromium 中显示为方框。补充系统符号字体后，已对照桌面及手机宽度录屏确认显示正常。后续换机需检查实际字形，控件可操作并不保证符号可读。

浏览器自动探测缺失的 favicon 导致控制台报错，本地静态服务对该请求返回 204，其他缺失资源仍返回 404。网络记录还显示同页偶发两次请求 wordmark.webp。图片改用 private, no-cache 后，390px 和 1440px 各重复 5 次均通过。使用系统 Chromium 156，指定浏览器下载仍受限。真机体验、整页视觉验收和独立审查待完成。

## 2026-12-12 — 首页首帧和选中光晕

原先按刺绣遮罩的挂载时机隐藏画面，故意延迟标题图时，牌面加载后主画面不透明度已为 1。现从静态 HTML 开始控制开场，布局显现后再浮现进入按钮。选中效果改为球体上浮和光晕，键盘焦点移至文字。新增测试在改动前分别复现提前显示和球体不移动，改动后通过。后续应同时检查冷加载首帧、标题回位及按钮出现顺序。

lint、typecheck、build、6 项单元和集成测试、系统 Chromium 26 项浏览器测试通过。已查看桌面和模拟手机画面，用户认可整体风格，新节奏和选中光晕待体验反馈。

## 2026-12-12 — 仪式选择页首帧

延迟加载仪式标题时，两个球体仍以 1 和 0.68 的不透明度提前显示。改为两页共用开场状态后，录屏又发现首页按钮在退出时短暂残留，将延迟淡入限定到当前场景。新增慢加载和中英文转场断言。系统 Chromium 分组运行 27 项通过，最后调整后复测相关 5 项通过。已核对桌面与模拟手机录屏。

用户于 2026-12-12 确认 M1-A 当前阶段验收通过。两页开场及 Daily Arcana 选中效果作为后续视觉基线。手机真机复核和独立审查仍待完成。

## 2026-12-12 — M1-B 每日指引

M1-A 已按指示单独提交为 `83048f0`，未推送。先写抽样与存储失败测试，再接入双语解读、收藏和测试音频。两个标签同时确认只保存一条，配额失败可原牌重试。异常记录导出和图片重试均先复现缺失路径。转场期间旧解读尚在 DOM 中，断言改为读取当前可访问正文。320×568 下选择页父级缩放使开场中心短时偏移约 5px，移除该入场缩放，保留原测试阈值。

Node 26.15.0、npm 12.2.3。lint、typecheck、生产构建、11 项单元与集成测试、33 项生产静态页面 Playwright 测试通过。浏览器下载受限，使用系统 Chromium 和仓库外配置，保留仓库中的 M1-A 旧证据。1280、390 和 320 像素宽度走通每日流程，无整页横向溢出。已核对中英文录屏和音轨，未验证手机真机、其他浏览器和实际听感。`app-ui-ux-best-practices` 不可用，依据既有参考图、品牌规范和浏览器实测自查。M1-B 人工验收及独立审查待完成。

## 2026-12-13 — M1-B 风中揭晓、回廊与声音

以旧版的七个可见编号、缺少回廊和单声道循环为起点补充回归测试。轻点直接确定每日结果，横滑只改变扇面位置。模拟触摸暴露两个鼠标测试遗漏的问题。触摸捕获从图片移交到容器时，子元素的 lostpointercapture 曾中断拖动。滑动后的下一次轻点有时只有 pointerup，浏览器会省略兼容 click。现在按指针和移动阈值识别轻点并去重。320×568 复测两轮通过，回廊切换也在首屏内。

lint、typecheck、build、11 项单元和集成测试、35 项系统 Chromium 生产页面测试通过。检查了实际扇面、翻飞、升起、阅读和回廊拉近画面。桌面及移动尺寸用合成记录，未接入远程画廊素材。专用 UI 技能与 Motion MCP 在本环境不可用。配乐已替换为立体声分解和弦和铃音。手机真机、主观听感及独立审查待完成。

## 2026-12-13 — 22 张牌扇与落点

旧版只有 7 个牌背，末帧把未选牌移出屏幕。先用测试复现数量和牌位映射问题，改为按牌库长度生成牌扇，均匀切牌后取所选位置。使用实际 CSS 动画检查起始、打散、下落和停稳四个时刻。首轮回归发现 320px 下英文长主题换行挤到中央牌，收紧日期行后复测通过。桌面和手机模拟视口都可逐张拨过 22 个位置，未确认前不写入。

lint、typecheck、生产构建、12 项单元与集成测试和 40 项系统 Chromium 浏览器测试通过。五种尺寸验证 21 张未选牌均落在屏内。已复核桌面和手机模拟录屏。用户已验收当前音乐，音频实现校验值未变。抽牌视觉验收、手机真机和独立审查待完成。

## 2026-12-13 — 弧形换牌与暮紫逆光

旧版滚轮无法换牌，选中牌也没有掠过近景。加入连续弧形滑动和透视翻转后，用同一帧内的滚动与按下复现误抽。现在先判断牌扇是否还在快速移动，再停止动画，按停不提交。对照用户录屏检查近景悬停、弧光与下落，调整了牌的倾角和小屏光晕。

lint、typecheck、生产构建、12 项单元与集成测试及 42 项系统 Chromium 浏览器测试通过。320 和 1280 像素宽均完整遍历 22 张并回到起点，无每日写入。五种尺寸验证近景高度、短暂停留和落点，已复核中英文模拟操作录屏。音乐源码校验值未变。未使用本环境缺失的专用 UI 技能或 Motion MCP。真机、用户体验验收与独立审查待完成。

## 2026-12-13 — M1-B 用户验收归档

用户确认当前版本验收成功，授权 commit 与 push。本轮仅更新验收与交接状态并归档现有实现。M2 未开始，独立审查和手机真机兼容性复核仍 pending。

## 2026-12-13 — M1 收尾与 M2 三重神谕

从 origin/main 的 47b8379 接续，保留本机路由改动。M1 独立审查发现牌号与快照冲突仍解锁、拒读或后退丢解读、回廊焦点丢失和揭晓音续响。增加身份校验、阅读与收藏分离的恢复路径、稳定焦点和音源回收。320 像素英文提示换行压住中央牌，已补留白并核对[短屏截图](../verification/m1-b/draw-320.png)。

M2 复用牌扇并接入双语三牌会话。独立复核发现浏览器后退可替换拒写的第二组结果，刷新后重抽也会丢主题。已按 ID 暂存失败快照，重抽沿用已确认主题。今后保留多标签竞争后拒读、跨会话前进后退和刷新重抽用例。Astra high 只读复核通过。Sol high 负责回廊、音效与三牌领域及存储，主线程整合界面和回归。

26 项单元与集成测试通过。Chromium 生产页首轮 45/47，另两项分别沿用禁用透明度和假定切语言一定跨帧。修正为检查可用状态、动画对象连续性和实际进度后定向复测通过。[验收记录](../verification/m2/verification.md)含未验证设备与人工验收范围。

## 2026-12-14 — M2 悬浮牌阵与点牌翻面

原选牌只加标记，22 张牌仍全部留在扇面。现按原始槽位从可见牌扇取出，并从实际坐标飞入悬浮牌位。使用真实牌背按钮和双面旋转。逐帧检查发现翻转时上缘碰到位置文字，已收窄前移幅度。独立审查发现长按 Enter 可能在第三次选牌后直接确认，以及暂停取消动画时没有结束事件。已拦截重复确认并在暂停时清空翻转标记，补相应用例。

26 项单元与集成测试、20 项 Chromium 每日与三牌回归、类型检查、lint 和生产构建通过。Astra high 完成独立代码复核。[截图与录屏](../verification/m2/verification.md)来自隔离的浏览器。用户已于 2026-12-14 确认验收三重神谕。本次与 M1 修复一并归档。手机真机和 Safari 兼容性仍待验证，M3 尚未开始。

## 2026-12-14 — M3 七类情绪与音频切换

从 origin/main 的 8eddeb9 快进接续。原校验直接对照最新牌组，调整映射会使旧记录失效。现在分别验证 draft-1 与 draft-2 的身份和组合，原记录不重写。揭晓前不切换结果音乐。按需合成七种测试编曲，验证十次快速请求、超时保留旧曲、重试、双路上限和过期任务取消。设备中断模拟发现仅监听页面隐藏无法清除铃音，补充音频上下文状态处理并复测。

lint、类型检查、生产构建、31 项单元与集成测试和 49 项系统 Chromium 生产页面测试通过。独立浏览器上下文中检查了七个代表结果和立体声循环，另导出每段前六秒供试听。专用 UI 技能不可用，按仓库参考与实际页面自查。手机真机、Safari、主观听感、逐牌映射审批和 M3 独立审查仍待完成。

## 2026-12-14 — M3 第二版编曲

七段循环加入节奏、环境声、弦乐、反射或吟唱。高音过零时相邻采样的自然变化也会超过固定阈值，改用首尾各 10 毫秒的相邻采样差作参照。浏览器导出的七个完整循环保留各曲相对增益，单曲 MP3 实测约 -22.8 至 -21.1 LUFS。未包含用户主音量或切换时的淡化。

32 项单元与集成测试、lint、类型检查和生产构建通过。Chromium 双进程首轮 48/49，前进恢复仪式页的单选项等待超时，原用例单进程连续两次通过，保留观察。试听页已验证切歌、循环与连播。用户于 2026-12-14 确认七段测试音乐验收通过。手机扬声器、Safari 和 M3 独立审查待完成。

## 2026-12-17 — M4 收藏连续浏览

保留回廊，从 22 槽总览进入横向画廊和连续详情。触摸模拟复现快速横滑后点击事件缺失，改为在触摸抬起时识别轻点并抑制重复点击。浏览器回退时会恢复旧滚动位置，现于恢复后重新检查当前牌是否可见。键盘、鼠标、320px 模拟触摸均已走通第 4→9→10 张与逐层返回。音频中断用例在合成完成前超时，等待首段循环的时限与其余合成测试统一，保留中断断言。

[验证证据](../verification/m4/verification.md)涵盖生产构建、34 项单元及集成测试和 55 项 Chromium 回归。指定 UI 技能不可用，已对照参考图与浏览器画面自查。手机、Safari、低性能设备与独立审查待完成。M3 逐牌情绪归类未作改动，仍待用户确认。

## 2026-12-17 — M4 星月回廊入口修正

上一版验收包直接打开总览，绕过了星月回廊。用户确认取消独立横向画廊。现在示例与正式收藏入口都先进入回廊。总览点牌直接进详情，退出详情时恢复最后查看的牌。新增回廊首屏与返回焦点回归用例，并实际解压验收包检查空收藏、8 张和 22 张三种入口。

[验证记录](../verification/m4/verification.md)包含首屏和换牌回退路径。56 项 Chromium 测试通过。并发运行时一项音频合成等待超时，单进程复测 34 项全部通过，未改动音乐。指定 UI 技能不可用，已用原回廊截图与浏览器实测自查。独立审查、Windows 启动脚本和手机真机验证待完成。

## 2026-12-17 — 直达收藏页时启动音乐

直达回廊会跳过两个启动音频的按钮。旧版在点击牌面或轻触扬声器后仍没有背景音乐，两个新增用例均复现。现在由各页面共用的首次点击、拖动结束或键盘操作启动音频，保留用户静音和零音量。待交互时扬声器不再显示静音叉号。

构建、类型检查、lint、34 项单元及集成测试通过。4 项声音测试和 4 项相关 Chromium 回归通过，其中前进恢复仪式页首次超时，独立复测连续两次通过。首页和回廊的首次点击均测到非零音乐输出，音量仍为 35%。实际设备听感和 Safari 尚待验证。

## 2026-12-18 — M4 用户验收通过

用户确认星月回廊、收藏详情和首次交互启动音乐通过验收。[有声录屏](../verification/m4/hall-audio.mp4)使用合成收藏记录，保留网页 35% 的音乐音量。后续声音验收需检查导出视频的音轨和实际输出，区分网页播放与云桌面音频传输。独立审查、Safari 和真机检查仍待完成。
