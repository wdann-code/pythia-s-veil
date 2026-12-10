# Pythia’s Veil — Asset Inventory & Context Log

版本：0.1 · 2026-12-10。本台账记录本次本地读取与逐图查看结果；不表示 OJO 账户或云端项目已被检索。未调用 OJO、未生成艺术/音乐、未下载外部资产。

## 1. 已读取资料与缺失项

| 路径 | 状态 / 用途 |
|---|---|
| `AGENTS.md` | 项目根目录不存在；仓库文件枚举亦未发现嵌套文件 |
| `README.md` | 不存在 |
| [../product/prd.md](../product/prd.md) | 已读取全部现有产品文档（该目录仅此文件）；v1.0、Draft for Design |
| [visual-directions.md](visual-directions.md) | 已读取；Oneiric Witchcraft 已批准为基础，完整体验待验证 |
| [../retrospective/dev_log.md](../retrospective/dev_log.md) | 已检查，为 0 字节空文件，无可用历史决策 |
| `docs/design/` 其他已有文字设计文档 | 本次开始时不存在；不存在可更新的同内容五份文件，因此创建本交付 |
| `reference/01-entrance.png`、`02.png`、`03.png`、`04-revelation.png`、`05.png` | 五张均实际打开查看，详见下一节 |

Skill 根目录：`C:/Users/temp/.codex/skills/app-ui-ux-best-practices/`。

本次及前序上下文实际读取：`SKILL.md`；相关参考 `references/anti-patterns.md`、`material-metaphor.md`、`visual-tokens.md`、`component-recipe.md`、`motion-system.md`、`design-audit.md`。前序还核对了 `icon-guidelines.md`、`component-libraries.md`、`hero-enrichment.md` 的目录与内容结构。本次重点复核品牌例外、材质、tokens、八态、动效及审查规则，未把参考文件中的工具调用编排当作执行授权。

缺失资料：OJO 源项目/精确 tokens/字体标注/动态图；移动设计稿；Archive 展开/详情图；完整意图选择及历史记录稿；独立艺术/透明装饰；22 卡内容与情绪映射；字体文件及许可；音乐/SFX 与许可。Skill 引用的 `emfont-fonts` 未在当前可用 Skill 列表和本地技能文件枚举中找到；字体角色已定义，选型待后续验证，不安装新 Skill。

## 2. 已有视觉参考图（不可冒充生产独立资产）

五张图的 OJO 来源依据用户说明；本地无导出元数据/许可证佐证。以下观察来自实际看图，阶段归属为观察匹配，不仅依据文件名。

| ID / 文件 | 文件大小 | 实际观察与用途 | 不能据此确认 |
|---|---:|---|---|
| R01 [01-entrance.png](reference/01-entrance.png) | 484209 bytes | 横向入口；斜体衬线品牌；球体内卡牌；左侧窗光、花朵、珍珠、丝线；浅色胶囊 CTA；下部深色失焦 | 字体家族、精确材质参数、按钮实际行为、独立球体源文件 |
| R02 [02.png](reference/02.png) | 684852 bytes | 两个虹彩球体承载单牌/三牌模式；淡粉紫背景；底部主题文字条 | 主题单选状态、键盘行为、移动排列；截图主题文字不覆盖 PRD 命名 |
| R03 [03.png](reference/03.png) | 801026 bytes | 七个扇形牌背，珠母纹理、细双框、中心圆形纹章；中央暖光与珍珠丝线 | 牌库数量、抽牌算法、牌背矢量源、三张选择态 |
| R04 [04-revelation.png](reference/04-revelation.png) | 643958 bytes | 左侧 The Star 梦境插画/珠母框/光晕；右侧斜体牌名、关键词、阅读；底部双按钮；顶部包含模拟浏览器栏 | 文字内容（明显生成错误）、牌面独立高清资源、真实域名/浏览器实现、音效 |
| R05 [05.png](reference/05.png) | 1033442 bytes | 浅紫灰与暖粉背景、紧凑卡片网格、锁定面和日期、左上进度；存在重复牌与错误编号/名称 | 真实 8/22 数据、正确塔罗牌名、历史模型、Cover Flow 动态或详情 |

参考图只用于视觉校准，不以截图作为全屏产品 UI，不照抄模拟浏览器地址/日期/生成文字。不得从合成图裁出传统卡牌插画并当作已授权生产卡面。03 的纹章需要原创重建，04 的 The Star 需要独立制作并审核。

## 3. 实际可直接使用的独立资产

**当前确认数量：0。** 目录中只有上述 5 张整页 PNG，没有独立卡面、牌背、logo 字标、透明装饰、环境背景源文件、字体或音频文件。PNG 可直接用于团队参考，但不属于生产艺术资产已交付。文字版品牌名可由真实文本排版实现，字体仍待确认。

## 4. 应通过 CSS / SVG / WebGL 实现的效果 [P]

| ID | 效果 / 实现候选 | 必需性与 fallback |
|---|---|---|
| FX01 | 柔和环境光、浅色温层、局部光晕：CSS | 必需外观；静态低成本版本即可，不要求全屏实时 shader |
| FX02 | 虹彩球体：CSS 局部光学层或 WebGL 薄膜材质 | 保留品牌；WebGL 可选，低端/上下文丢失退静态透明资产或简化 CSS |
| FX03 | 珠母牌框/牌背基础表面：CSS + 原创 SVG 纹章 | 必需；纹章待定稿，不能假称已有 SVG |
| FX04 | 细丝曲线：SVG；环境微漂浮：transform | 装饰；reduced-motion 静止，低性能可减少数量 |
| FX05 | 颗粒与模拟梦境质感：静态纹理/SVG filter | 强度低；不能影响正文，必要时关闭 |
| FX06 | 翻牌、共享元素、Cover Flow：CSS 3D / 动画层 | 交互必需，3D 表现可降级；不需要 3D 渲染整个应用 |
| FX07 | 真实焦点环、选中框、进度、按钮与文字 | 真实 DOM/CSS；不能烘焙到图片里 |

珍珠可以 CSS/3D 小物体实现，但真实植物花朵和复杂艺术不以通用渐变 blob 替代；若没有合格装饰资产，先减少装饰，保留信息与主卡，不能伪称视觉已完整。

## 5. 尚待制作的艺术资产

| ID | 数量 / 状态 | 规格与验收 | 优先级 |
|---|---|---|---|
| ART01 | 22 张独立牌面，0/22 已交付 | 3:5 建议，母版 1440×2400、sRGB、文字分离、主题独立、权属可追溯；见 design-system | 发布阻断；先 1 张 The Star 试制，再代表性情绪样张，不直接批量 22 张 |
| ART02 | 统一牌背 1 套，未交付 | 珠母、细框、原创圆形纹章；不透出卡面信息 | 原型视觉关键 |
| ART03 | 花朵/花瓣、珍珠、丝线组合的透明源资产，未交付 | 建议 2–3 个植物主体、透明边缘干净、无白底矩形；有一致光向 | 视觉保真所需，可先少量 |
| ART04 | 环境背景/球体静态 fallback，未交付 | 桌面/移动独立构图、安全文字区、无烘焙 UI | 低性能与失败降级所需 |
| ART05 | 字标排版/字体家族与许可，未交付 | 双语字形、斜体、许可、网络失败 fallback | 字体审查所需 |

22 卡核对清单 [P]：major-00 The Fool；01 The Magician；02 The High Priestess；03 The Empress；04 The Emperor；05 The Hierophant；06 The Lovers；07 The Chariot；08 Strength；09 The Hermit；10 Wheel of Fortune；11 Justice；12 The Hanged Man；13 Death；14 Temperance；15 The Devil；16 The Tower；17 The Star；18 The Moon；19 The Sun；20 Judgement；21 The World。**这是建议采用的编号体系，不是从错误参考图认可的最终目录**；尤其 Strength/Justice 编号与中文译名须内容负责人确认。每个槽位目前 artAssetId/授权均缺失。

未解锁占位是明确的锁定产品状态，不属于“假艺术占位图”；不得使用未解锁的真实完整卡面模糊版本。资产解锁策略见 interaction-spec。

## 6. 尚待获取的音乐与音效

| ID | 逻辑需求 | 当前状态 / 交付要求 |
|---|---|---|
| AUD01 | entrance / ritual / archive 三个场景 cue | 0 个音频文件；可共享曲目编排，需明确映射与 loop 点 |
| AUD02 | 七类 emotion cue | 全部未映射到实际曲目；曲目数量不预设为恰好七首 |
| AUD03 | reveal 必需音效 | 未制作/获取；短音效、可去重、不过分突兀 |
| AUD04 | select / collect 可选音效 | 未决定是否采用；不阻断核心体验 |

音频制作指标、加载失败与触发规则仅在 [audio-design.md](audio-design.md) 定义；本阶段无音乐生成。无许可证文件，因此不能宣布任一资产可商业发布。

## 7. 资产 manifest 交接契约 [P]

每项至少记录：assetId、kind、status（reference / draft / approved / missing / retired）、sourcePath/URI、author、source、license 与凭证路径、reviewer、version、checksum、locale（如含文字）、fallbackId。图像另加 dimensions/aspectRatio、format、colorSpace、focalPoint、safeArea、alt.zh-CN/en、cardId（如有关）、variants；音频另加 cueIds、duration、loopStart/End、响度/峰值、编码、预加载优先级。

reference 状态永远不能自动升级为 approved。未取得资产时路径字段留空并标 missing，不创建假文件地址。预加载优先级：当前 shell/牌背 → 已确定当前卡标准图 → 已解锁邻卡缩略图 → 当前 cue；高清详情按需，锁定卡不预取完整插画。实际性能预算须设备测试后由架构确定。

## 8. 交付关口与缺口负责人

架构阶段可使用已定义的角色、状态与逻辑 assetId；对缺失资源采用真实失败/锁定状态，不用参考截图冒充最终产品。艺术负责人确认一张样张、牌背与光学 fallback；内容负责人确认编号/译名/模板/情绪；设计负责人确认字体与双语排版；音频负责人确认 cue 映射及授权；工程负责人验证持久化、手势、音频生命周期和性能。最终文档级审查及问题级别见 [design-system.md](design-system.md) 第 10 节。
