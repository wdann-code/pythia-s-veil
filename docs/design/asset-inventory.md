# Pythia’s Veil — Asset Inventory & Context Log

版本：0.3 · 2026-12-11。下文第 1–9 节保留前序研究快照；M1-A 实际新增资产及审查状态见第 10 节。本台账保留 2026-12-10 本地设计交接记录，并新增公开 Pinterest Board 审美研究。未检索 OJO 账户/云端项目，未调用 OJO、未生成艺术/音乐、未下载外部图片素材。Pinterest 预览只用于实际看图研究。

## 1. 已读取资料与缺失项

| 路径 | 状态 / 用途 |
|---|---|
| `AGENTS.md` | 2026-12-11 已存在并读取；早期设计交接时尚不存在 |
| `README.md` | 2026-12-11 已存在并读取；当前明确为文档/架构阶段 |
| [../product/prd.md](../product/prd.md) | 已读取全部现有产品文档（该目录仅此文件）；v1.0、Draft for Design |
| [visual-directions.md](visual-directions.md) | 已读取；Oneiric Witchcraft 已批准为基础，完整体验待验证 |
| [../retrospective/dev_log.md](../retrospective/dev_log.md) | 2026-12-11 已有 Lesson 001/002：要求真实视觉交付、提炼原则而非机械拼贴；进入任务时已有用户修改，保留 |
| `docs/design/` 其他已有文字设计文档 | 2026-12-10 建立设计交接；本次读取现有规范，不重新批准方向或改动 tokens |
| `reference/01-entrance.png`、`02.png`、`03.png`、`04-revelation.png`、`05.png` | 五张均实际打开查看，详见下一节 |
| [references/reference-notes.md](references/reference-notes.md) | 2026-12-11 新增；22 张 Board 预览、多标签、OJO 对比、应用建议与增量规则 |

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

**已批准生产资产：0；M1-A 临时 SVG：3（见第 10 节）。** 前序研究时 目录中只有上述 5 张整页 PNG，没有独立卡面、牌背、logo 字标、透明装饰、环境背景源文件、字体或音频文件。PNG 可直接用于团队参考，但不属于生产艺术资产已交付。文字版品牌名可由真实文本排版实现，字体仍待确认。

## 4. CSS / SVG 与独立艺术资产的边界 [P]

| ID | 效果 / 实现候选 | 必需性与 fallback |
|---|---|---|
| FX01 | 柔和环境光、浅色温层、局部光晕：CSS | 必需外观；静态低成本版本即可，不要求全屏实时 shader |
| FX02 | 虹彩球体：原创/已许可静态透明资产为保真候选，CSS 局部光学层为简化候选 | 保留品牌；薄膜折射/层理不能仅靠普通 UI 渐变保真。按现有工程 ADR 03，第一版不引入 WebGL；本条纠正旧台账的可选措辞，不新增工程决策 |
| FX03 | 珠母牌框/牌背基础表面：CSS + 原创 SVG 纹章 | 必需；纹章待定稿，不能假称已有 SVG |
| FX04 | 细丝曲线：SVG；环境微漂浮：transform | 装饰；reduced-motion 静止，低性能可减少数量 |
| FX05 | 颗粒与模拟梦境质感：静态纹理/SVG filter | 强度低；不能影响正文，必要时关闭 |
| FX06 | 翻牌、共享元素、Cover Flow：CSS 3D / 动画层 | 交互必需，3D 表现可降级；不需要 3D 渲染整个应用 |
| FX07 | 真实焦点环、选中框、进度、按钮与文字 | 真实 DOM/CSS；不能烘焙到图片里 |

珍珠可以 CSS/3D 小物体实现，但真实植物花朵和复杂艺术不以通用渐变 blob 替代；若没有合格装饰资产，先减少装饰，保留信息与主卡，不能伪称视觉已完整。

## 5. 尚待制作的艺术资产

| ID | 数量 / 状态 | 规格与验收 | 优先级 |
|---|---|---|---|
| ART01 | 22 张独立牌面，艺术验收与网页原型接入 22/22，生产交付 0/22 | 建议 3∶5、1440×2400、sRGB、图文分离 | [验收总览](../verification/m5/deck-22.jpg) · [原图选版及 SHA-256](references/m5-review.json) · [接入验证](../verification/m5/verification.md)。发布授权和独立审查待完成 |
| ART02 | 统一牌背 1 套，未交付 | 珠母、细框、原创圆形纹章；不透出卡面信息 | 原型视觉关键 |
| ART03 | 花朵/花瓣、珍珠、丝线组合的透明源资产，未交付 | 建议 2–3 个植物主体、透明边缘干净、无白底矩形；有一致光向 | 视觉保真所需，可先少量 |
| ART04 | 环境背景/球体静态 fallback，未交付 | 桌面/移动独立构图、安全文字区、无烘焙 UI | 低性能与失败降级所需 |
| ART05 | 字标排版/字体家族与许可，未交付 | 双语字形、斜体、许可、网络失败 fallback | 字体审查所需 |

2026-12-11 研究补充：ART03 优先探索透明百合/花瓣脉络与细丝（B10/B18/B20）；ART04 研究局部虹彩、暖冷反射与焦散（B03/B14）；ART02 研究不规则珠母层理及原创细纹章（B03/B13/B15/B17）。均为制作建议，未批准新资产、未替换原方向。详见下方第 9 节。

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

每项至少记录：assetId、kind、status（reference / prototype / approved / missing / retired，与 architecture 一致）、sourcePath/URI、author、source、license 与凭证路径、reviewer、version、checksum、locale（如含文字）、fallbackId。图像另加 dimensions/aspectRatio、format、colorSpace、focalPoint、safeArea、alt.zh-CN/en、cardId（如有关）、variants；音频另加 cueIds、duration、loopStart/End、响度/峰值、编码、预加载优先级。

reference 状态永远不能自动升级为 approved。未取得资产时路径字段留空并标 missing，不创建假文件地址。预加载优先级：当前 shell/牌背 → 已确定当前卡标准图 → 已解锁邻卡缩略图 → 当前 cue；高清详情按需，锁定卡不预取完整插画。实际性能预算须设备测试后由架构确定。

## 8. 交付关口与缺口负责人

架构阶段可使用已定义的角色、状态与逻辑 assetId；对缺失资源采用真实失败/锁定状态，不用参考截图冒充最终产品。艺术负责人确认一张样张、牌背与光学 fallback；内容负责人确认编号/译名/模板/情绪；设计负责人确认字体与双语排版；音频负责人确认 cue 映射及授权；工程负责人验证持久化、手势、音频生命周期和性能。最终文档级审查及问题级别见 [design-system.md](design-system.md) 第 10 节。

## 9. Pinterest 研究素材登记（2026-12-11）

来源：[用户精选 Board](https://jp.pinterest.com/wdannpythia/pythias-veil-borad/)，名称 `pythia's veil-visual borad`。使用 Pinterest MCP 的 board_pins 读取 22/22 项，无下一页游标；preview_images 分 8/8/6 批查看全部图片。没有下载到仓库的素材，生产可用独立资产仍为 **0**。逐图记录以 [reference-notes.md](references/reference-notes.md) 为唯一明细源，避免在两份文档重复维护 Pin 字段。

| 研究集合 | 明细编号 | 当前用途 | 状态 / 许可 / 本地文件 |
|---|---|---|---|
| REF-PIN-MATERIAL | B03/B08/B10/B13/B14/B15/B18/B20 | 虹彩、珍珠、薄膜、缎面与珠母；ART02/03/04 制作依据 | reference / unknown / 无 |
| REF-PIN-ATMOSPHERE | B01/B04/B05/B07/B09/B11/B14/B16/B22 | 光影、颗粒、空间与记忆质感；区分首页和卡内氛围 | reference / unknown / 无 |
| REF-PIN-OBJECTS | B01/B02/B06/B08/B10/B13/B18/B20 | 花瓣、丝线、珠链与植物方向 | reference / unknown / 无 |
| REF-PIN-ARTWORK | B02/B04/B05/B06/B11/B12/B21/B22 | 后续独立卡面构图与叙事，不改变主 UI 语言 | reference / unknown / 无 |
| REF-PIN-CARD | B05/B13/B17/B19/B21/B22 | 牌框、纹章、艺术与标题分区；B17/B19 只选择性借鉴 | reference / unknown / 无 |
| REF-PIN-MOTION | B09/B12/B16/B18 | 静态空间/悬停/下坠意象；无动画播放证据 | reference / unknown / 无 |
| REF-PIN-TYPE | B06/B21 | 横幅、衬线标题层级；字体家族未知，不换现有字体体系 | reference / unknown / 无 |

这些集合允许多标签重叠，不能相加得出独立素材数。B02 色块拼贴、B08/B16/B19 宫廷装饰、B17 黑金主题不作为首页艺术方向；保留研究价值和具体限制。

**标识与来源限制：** MCP 未返回任何数字 Pin ID/Pin permalink。公开 Board HTML 与 22 个原图 URL 精确匹配到 22 个 `e1_…` 匿名 ID，已逐条登记；数字 pin_id 留 null。当前只能以原图资源键临时匹配，不能宣称按稳定数字 Pin ID 完成去重。未来读取时优先数字 Pin ID upsert，缺失项进入待核验区，规则见笔记第 2 节。仅 8 项返回外部 source_link，全部未核验作者/许可；CDN 原图不是版权凭证。

**当前 M1-A 首页建议：** 本次名称按用户语境指首页研究范围，工程计划未单列该里程碑。优先 ART03 透明植物和 ART04 自然光中的主球体；细丝/少量珍珠作辅助。保持 R01 的单视觉重心，不将整 Board 拼成场景，不下载一批图片试图充当成品。

**后续关口：** 一张原创塔罗样张、统一牌背、字体/许可、移动构图与实际浏览器 fidelity 仍待完成；参考图不能进入生产 manifest。需要保存素材时应先定位作者与许可，再建议少量具体条目；本次无立即保存需求。文档自查完成，独立审查 pending；未运行应用测试/构建/产品浏览器验收，因为没有代码或 UI 变更。


## 10. M1-A 原型资产与实际验证（2026-12-11）

前序“无应用 / 独立审查 pending”是研究阶段记录；现已完成核心文档摘录独立审查并修正文档矛盾，工程实现见 [验证记录](../verification/m1-a/verification.md)。没有调用 OJO、付费图像服务或下载 Pinterest 素材。

| 文件 / assetId | 来源、状态及用途 | 最终替换要求 |
|---|---|---|
| `docs/design/references/m1-studies/lily-study.svg` / prototype-lily-study | 本地原创 SVG，prototype；入口透明花瓣、细脉络 | 非对称真实植物形态、自然透光、明确光向与高光 |
| `public/assets/prototype/nacre-study.svg` / prototype-nacre-study | 本地原创 SVG filter，prototype；珠母表面 | 更真实的不规则层理、尺度与局部清晰反射 |
| `docs/design/references/m1-studies/veil-study.svg` / prototype-veil-study | 本地原创月亮/河流插画，prototype；装饰卡 | 经批准的独立塔罗艺术，不能把 The Veil 当作正式 cardId |

机器可读来源、尺寸和 SHA-256 见 [prototype manifest](references/m1-studies/manifest.json)。reviewer/license 凭证空值意味着未完成正式艺术批准；没有宣称商业发布许可已关闭。三项均为可丢弃的开发替身，页面页脚明确标记 Prototype artwork / 临时艺术。

球体、珍珠、高光、冷暖环境层、牌框及丝线另由 CSS/内联 SVG 构成；不是整张截图背景。吸收研究的四点：花瓣细脉络、纹理非均匀层理、局部高光、暖窗光与冷色反射；目前仅为可运行的近似。独立艺术仍需 ART01–05，尤其透明花朵和真实球体折射不能由当前矢量与渐变达到设计稿精度。系统衬线字体为临时替身，最终字体及中文搭配待审。生产 approved 数量仍为 0。


## 11. ImageGen 花朵 Pilot 01（2026-12-11）

一次内置 ImageGen 参考引导生成完成，B10/B18/B20 三张 MCP 实际预览通过会话图片引用传入；未下载参考原图。候选保存在 [flower-pilot-01](references/candidates/flower-pilot-01/README.md)，状态 prototype/candidate，未获批、未接入网页，原 SVG 保留。原始 PNG 1020×1542，有有效 alpha，但约 15px 留白不足、弱 alpha 杂点触边、花瓣主体多近不透明；人工艺术验收 pending。完整 Prompt、来源、校验与深浅底诊断均在候选目录；approved 生产资产数仍为 0。
## 2026-12-12 · M1-A Art 01 网页候选

以下记录更新此前 SVG 和 Pilot 的使用状态。花朵已通过初步人工艺术验收，获准网页测试。四类均为 prototype，最终人工批准、来源许可核查与独立审查 pending，生产 approved 仍为 0。保留旧 SVG；页面仍用 veil-study 和 nacre-study，未制作新牌面或牌背。

按上一会话 Pinterest MCP 的 736x 预览顺序与内置 ImageGen 完成记录核对。编号对应[研究笔记中的原图地址和来源限制](references/reference-notes.md)。Pilot 单独 1 次，其后三类各 1 次，本次恢复 0 次。未将 Pinterest 或 OJO 图用于页面。

| 物件 | 参考输入顺序 | 原始 PNG 与完整 Prompt | 网页 WebP |
|---|---|---|---|
| 花朵 | B10、B18、B20 | [1020×1542 与 Pilot 记录](references/candidates/flower-pilot-01/README.md) · [Prompt](references/candidates/flower-pilot-01/prompt.txt) | 840×1157 |
| 球体 | B14、B03 | [1254×1254](references/candidates/m1-a-art-01/sphere-original.png) · [Prompt](references/candidates/m1-a-art-01/sphere-prompt.txt) | 960×960 |
| 珍珠 | B03、B08 | [1254×1254](references/candidates/m1-a-art-01/pearl-original.png) · [Prompt](references/candidates/m1-a-art-01/pearl-prompt.txt) | 270×320 |
| 环境 | B14、B04 | [1536×1024](references/candidates/m1-a-art-01/environment-original.png) · [Prompt](references/candidates/m1-a-art-01/environment-prompt.txt) | 768×512、1536×1024 |

[网页目录](../../public/assets/prototype/art-01/) · [尺寸、字节、透明度及 SHA-256](references/candidates/m1-a-art-01/validation.json) · [离线脚本](../../scripts/prepare-art.mjs)。已核对全部文件哈希。花朵原件边界有 74 个非零像素，派生时仅移除周围 3px 内无 alpha ≥32 的弱像素 38,490 个，四周各加 110px 透明留白。三种物件 WebP 边界非零像素均为 0，分别保留 183,035、204,306、29,255 个部分透明像素。环境无 alpha。脚本由 Sharp 先缩放后扩边，参数 620 和 180 并非最终宽度，以实测为准。

M5 已将原图、诊断与 Prompt 移至 [设计档案](references/candidates/)，并从静态导出中排除。原型资源的发布授权仍待核实。

## 2026-12-12 · M1-A 首页刺绣字标 01

用户指定单行花体十字绣、偏紫绣线与随笔画出现的细碎闪光。仅适用于首页品牌标题，未替换全站字体。独立新增内置 ImageGen 1 次，纯文本输入，无参考图、无 CLI 或付费 API。沿用现有球体和牌面。状态 prototype，人工艺术验收及发布授权核查 pending。

- [完整 Prompt](references/wordmark-01/prompt.txt) · [透明 PNG 原件](references/wordmark-01/original.png)，2172×724，SHA-256 9567fe66ec06d34c07c6ac53fbce212e28980e4d252168fa27b326dcea187ce5。
- [透明 WebP](../../public/assets/prototype/wordmark-01/wordmark.webp)，Sharp 等比缩小到 1440×480，quality 94，alphaQuality 100，240,382 B，SHA-256 609faac311860f6ce1b8f200c09deb9b378548ad91a0d9b2a29b85d4235655c1。原件偏桑葚色，页面 CSS 光照和色相滤镜调为紫罗兰色。实际网页颜色见[浏览器验收](../verification/m1-a/wordmark-01/README.md)。

## 2026-12-12 · M1-A 仪式标题与球内卡牌 01

依据用户最新授权，为现有入口与选择页制作展示样张。新增两次内置 ImageGen，保留首页原始字标。仅用项目已安装 Sharp 做分图、弱 alpha 清理及网页转码，没有调用付费 API。全部为 prototype，独立审查、最终艺术批准和授权核验 pending。

- 仪式标题用[首页原件](references/wordmark-01/original.png)作实际图像输入，一次生成中英文[透明 PNG](references/ritual-title-01/original.png) 1774×887。[完整 Prompt](references/ritual-title-01/prompt.txt)。按 y=0 高 462、y=500 高 387 切分，缩小后清除 alpha <8 的弱杂点，两个 WebP 外边缘非零 alpha 均为 0。紫罗兰色由与首页相同的滤镜实现。
- 卡牌从[原 Board 笔记](references/reference-notes.md)按顺序选用 B04 海上百合与流光、B13 珠母弧线与星饰、B17 月相细线、B21 The Moon 人物花卉、B22 珍珠天穹。通过 Pinterest MCP 实际查看 474x 预览，并以连续五张会话图像作为内置生成参考。未将 Pinterest 图像放入网页。[完整 Prompt](references/veil-card-01/prompt.txt) · [正背合版 PNG](references/veil-card-01/original.png) 1374×1145。两侧各裁去接缝 2px。正面用于入口 The Veil，背面供两种模式共用，不绑定任何占卜结果。右图有近似对称的月相花饰，未验证旋转后完全一致。
- 正文与次级标题调用设备手写字体，无字体文件打包，无 CDN。具体字体取决于设备。见[页面截图和录屏](../verification/m1-a/ritual-title-01/README.md)。

| 网页文件 | 尺寸 | 字节 | SHA-256 |
|---|---|---:|---|
| [英文](../../public/assets/prototype/ritual-title-01/ritual-en.webp) | 1300×339 | 115050 | BD8412F039D97A70018E1E7EE569809D2EB602DB91CBE48F5F0371C18CB92792 |
| [中文](../../public/assets/prototype/ritual-title-01/ritual-zh.webp) | 1080×236 | 93532 | FBE79ACAD129CABA54844C92E48193654FEC694F3C40F1F8AEAC06754FB56D6E |
| [正面](references/veil-card-01/face.webp) | 510×852 | 194480 | 7195DE5C67F3D15361563A6B55A878F27138FB69F3967C61F06B09B8EAF4FD9B |
| [背面](../../public/assets/prototype/veil-card-01/back.webp) | 384×642 | 97562 | 851318AB6786E5F06836519B71BE6F9E3D8CE9DECDE52012555338BC00D40D71 |

## 2026-12-12 · The Veil 正面 02

用户认可 01 牌背候选，保留其文件与显示方式，最终发布授权仍待核查。用户反馈 01 正面人物的宗教女神感过重。新正面仅用于入口展示，以帷幕、花瓣和海浪之间的连续形态代替人物与光轮，偏心珍珠呼应牌背。01 人物正面仍保留。2026-12-12 用户确认正面 02 视觉验收通过，与已认可的牌背 01 配套使用。保留 prototype 标记，发布授权核查与独立审查另行完成。

- 按[Board 笔记](references/reference-notes.md)选 B04 海上百合与流光、B15 紫色珠母层纹、B22 珍珠天穹，按此次序实际查看 Pinterest MCP 474x 预览，并作为连续三张参考图输入内置 ImageGen 一次。未复制参考图到网页，无付费 API。
- [完整 Prompt](references/veil-card-02/prompt.txt) · [原始 PNG](references/veil-card-02/original.png) 971×1619，SHA-256 8C61A913A8BC91DFF7BE426A11CCCBC3FC48C216568FFBC04A2D0C8179B74E80。
- [正面 WebP](../../public/assets/prototype/veil-card-02/face.webp) 510×850，无 alpha，Sharp 等比缩放，quality 93，158002 字节，SHA-256 709C7C5CFB45DA9F4987059A6D1889E8A61C2463DC39E06BD68B15CAA621FEB9。裁切沿用原网页拱窗框。牌背 SHA-256 与 01 一致。

## 2026-12-12 · M1-B 临时牌面与测试音频

抽牌使用已认可的 01 牌背，阅读与解锁格复用 02 正面底图，标注各牌编号和牌名。未新增位图。22 张牌的正式插图仍待制作和授权审查。

[音频适配器](../../src/adapters/sound.ts)内以正弦波和包络直接合成两段 16 秒单声道测试循环 serenity、hope 及一段 1 秒揭晓音，采样率 22050 Hz。本轮自编音序，无外部音源、采样包或在线请求。仅作 M1 功能验证，正式配乐、设备听审、响度与发布核查待完成。

## 2026-12-13 · 回廊与测试音乐第二版

回廊的封印和星尘以本地 SVG 和 CSS 绘制。已收藏牌继续使用同一临时正面。用户粘贴的 Lanterns 提示词只作布局和镜头运动参考，未加载其中的外部图片、字体或库。

音频适配器已替换前一版单声道长音。两段 24 秒、22050 Hz 的立体声测试循环沿用 serenity 和 hope 标识，包含本地合成的分解和弦、上行短音与交叉回声。揭晓音为 1.6 秒四音铃声。本轮自编，未引入采样或第三方音源。

## 2026-12-14 · M3 七类情绪测试编曲

[本地合成器](../../src/adapters/sound.ts)保留 serenity 和 hope 的和弦素材，加入[打击乐、环境和持续声部](../../src/adapters/texture.ts)。以下为第二版 prototype，每首八小节、22050 Hz、立体声，揭晓音仍为独立的 1.6 秒四音铃声。

| 标识 | 循环 | 编曲方向 |
|---|---:|---|
| wonder | 20 秒 | 96 BPM，高音回应、轻鼓与错拍沙锤 |
| serenity | 24 秒 | 持续的炉火轻响与零星木柴爆裂声，也用于抽牌前的基线 |
| harmony | 24 秒 | 不同音高和语速的交谈声，无可辨识台词 |
| power | 18 秒 | 约 107 BPM，低音鼓与强调节拍的泛音 |
| transformation | 24 秒 | 低音托住上行弦乐，错开换弓和颤音 |
| mystery | 24 秒 | 减少音符，延长尾音并增加左右声道反射 |
| hope | 24 秒 | 三声部无词吟唱，元音由闭到开再收回 |

全部由波形、包络、共振峰和固定种子的噪声合成。无采样包、真人录音或外部音源。环境声与乐器跟随背景音乐音量。试听文件从浏览器循环缓冲区导出，保留各曲的相对增益。用户于 2026-12-14 确认本版七段测试音乐验收通过。最终制作、真机听感和发布授权待确认。

## 2026-12-19 · ART01 星星 The Star 试制 01

**candidate，用户未采纳，留档。** [原图](references/star-pilot-01/original.png) · [完整生成提示词](references/star-pilot-01/prompt.txt)。内置 ImageGen 一次，未调用付费 API，未重试。仅作独立预览，未导入 public 或运行时。正式牌面批准 0/22，发布许可未核实。

- 对照 R04 和展示正面 02。实际按顺序传入 Pinterest MCP 的三张 474x 预览，[B11 手绘星芒](https://i.pinimg.com/originals/d7/55/6a/d7556a8bd9505e63b1136cedd46016c2.jpg)、[B07 乳白衍射](https://i.pinimg.com/originals/b5/24/06/b5240682c86dd76fbd8f5ec048e4d5c0.jpg)、[B15 紫色珠母](https://i.pinimg.com/originals/14/58/fb/1458fb84a4789724ad2b93f97e851cb8.png)。仅作笔触、色光与层理参考。用户后续补充的 [B23–B26](references/reference-notes.md) 未传入此次生成。
- 原始 PNG，971×1619，2,810,894 字节，RGB 三通道，无 alpha，无嵌入 ICC，Sharp 识别为 sRGB。SHA-256 为 `21472059ACDE27BE92B97989D352CAFC5D4625C5BCF832482201E1FD39C8BC8A`。接近 3:5，低于建议的 1440×2400 母版。未拉伸或放大。
- 画面左上为八芒星，竖向光线落进紫蓝水面，断续的暖色倒影穿过珠母般的波纹。110px 宽预览仍能分辨星与倒影。未见文字、牌框、人物或宗教形象。星芒末端接近上沿与左沿，后续应核对圆角与拱窗。现稿的光和水融在同一笔触里，与新增参考强调的前景手工质感有距离。

## 2026-12-19 · ART01 星星 The Star 试制 02

**candidate，用户偏好此版，角花调整见 03。** [原图](references/star-pilot-02/original.png) · [完整提示词](references/star-pilot-02/prompt.txt)。用户未采纳初版，要求依新增参考重制。本轮内置 ImageGen 一次，两版共两次，未使用付费 API。未接入网页，正式牌面批准 0/22，发布授权待核。

- 再查同一 Board 26 项，实际查看并依序传入[参考笔记 B23–B26](references/reference-notes.md)的四张 474x 预览。B23 用于珠母和星链，B24 主导雾林与针脚，B25 用于角部卷草，B26 用于暗色摄影和浅色线条的层次。未传入旧版样张。
- 原始 PNG，971×1619，2,440,010 字节，RGB 三通道，无 alpha，无嵌入 ICC，Sharp 识别为 sRGB。SHA-256 为 `2F8F9FCAE87BC398336645539D25C2287BC78456E63C01F7FD033D2724B48301`。接近 3:5，低于建议母版尺寸，未放大。
- 银线八芒星悬于雾蓝林间，十字绣倒影与铃兰位于下方。无牌名、编号、人物或牌框。110px 宽预览可识别主星，单针细节减弱，右上卷草靠近边缘，后续若获认可需检查拱窗遮挡。

## 2026-12-19 · ART01 星星 The Star 试制 03

**艺术验收 approved · 2026-12-19 用户确认通过。** [原图](references/star-pilot-03/original.png) · [完整提示词](references/star-pilot-03/prompt.txt)。仅传入[第二版原图](references/star-pilot-02/original.png)做局部编辑。本轮内置 ImageGen 一次，三版合计三次。无付费 API，未接入网页，生产交付 0/22。

- 验收对象为 `major-17` 的第 03 版原图，按下方 SHA-256 锁定版本。通过范围为「星星」的视觉设计。母版规格、不同尺寸导出、网页适配与发布授权仍待核验。

- 用户希望两角统一为对称的十字绣花藤。右上和左下各五朵铃兰，卷须、叶片和花朵使用浅色 X 针。主星、星链、雾林和水中绣线倒影保留。150px 宽时对角关系可辨。右上花序略紧凑，枝叶与针脚近似旋转对称，未做到逐针重合。
- PNG，971×1620，2,168,780 字节，RGB，无 alpha，无嵌入 ICC，Sharp 识别为 sRGB。SHA-256 为 `8DDA797246292F4BAE61E62DB5FA08B036891D9F43AC4720E62EBCE08D77C832`。低于建议母版尺寸，边角进入拱窗前需核对遮挡。

## 2026-12-19 · ART01 力量与高塔试制 01

第一版留档。用户认为两张的构图过于接近星星，见下方第二版。以 `92220ad` 中的[星星 03](references/star-pilot-03/original.png)原图作为每次唯一的图片参考，沿用柔焦摄影、珠母贴绣与右上、左下的十字绣铃兰。本轮使用内置 ImageGen 各一次，未传入旧版云端样稿或 Pinterest 图片，未调用付费 API。无字 PNG 均为 971 × 1619，低于建议的 1440 × 2400 母版。未放大、未接入网页，发布授权与独立审查待完成。

| 样张 | 构图与情绪 | 文件字节数 | SHA-256 |
|---|---|---:|---|
| major-08 · [力量 01](references/strength-pilot-01/original.png) · [提示词](references/strength-pilot-01/prompt.txt) | 勇气与力量。暖光林地、闭眼雄狮与指尖，细链打成横向双环。 | 2470288 | `1cf12b7a81b5407deda477f57af3c107ece1e6b65f14a092ca25e87d299f0932` |
| major-16 · [高塔 01](references/tower-pilot-01/original.png) · [提示词](references/tower-pilot-01/prompt.txt) | 改变与重生。灰紫海雾、银线闪电和珠母塔，光从裂隙透出，双燕飞离塔顶。 | 2176946 | `2d9ef0b1b5c2aa5833b2a76ce9ea99af3886d760f9792d74eb8f658212786324` |

以 Chromium 单独排版原图，按[每张 300 CSS 像素](../verification/m5/pilots-300.png)和[每张 110 CSS 像素](../verification/m5/pilots-110.png)并排对照。牌名与编号仅在图外。窄屏下狮子、塔和星星的轮廓可辨，高塔的双燕、力量的指尖和角花针脚需放大查看。力量左侧少量鬃毛触边，后续需检查拱窗裁切。三张角花位置呼应，图案非逐针重合。

## 2026-12-19 · ART01 力量与高塔试制 02

两张均未获用户采纳，仅作留档。用户希望下一轮以 Pinterest Board 的视觉氛围为依据。内置 ImageGen 各一次，唯一图像输入为[星星 03](references/star-pilot-03/original.png)。保留底片颗粒、手工针脚与局部珠母光泽，按每张牌的含义另定视角、光线与刺绣位置。原始 PNG 均为 971 × 1619，低于建议的 1440 × 2400 母版。未接入网页，发布授权待核。

| 样张 | 画面 | 文件字节数 | SHA-256 |
|---|---|---:|---|
| [major-08 · 力量 02](references/strength-pilot-02/original.png) · [提示词](references/strength-pilot-02/prompt.txt) | 草丛视角。睡狮的鼻尖轻碰绣花，花茎的红线绕成双环。 | 2659007 | `6ec1586d6d64e5a1777f7a0bc444b92a581077ab53052d2678dc48fa20d5654d` |
| [major-16 · 高塔 02](references/tower-pilot-02/original.png) · [提示词](references/tower-pilot-02/prompt.txt) | 仰视石塔。底片斜向撕开，密针变成长线，线头散入天际。 | 2331841 | `f599467c442203ec30d4b23be7b025c4726355d50695eb564a483ac329127864` |

Chromium 独立排版自查：[每张 300 CSS 像素](../verification/m5/pilots-02-300.png)与[每张 110 CSS 像素](../verification/m5/pilots-02-110.png)。缩小后红花与狮脸相触、塔身斜裂清晰，细线和珍珠需放大。未来排版注意避开力量底部红线，复核「伸向狮子的手」与「闪电」两处旧文案。未变更历史记录。

## 2026-12-19 · ART01 力量与高塔试制 03

两张均为 prototype。用户于 2026-12-19 确认下表中的高塔 03 通过艺术验收。力量 03 的侧身步态力度不足，留档。使用内置 ImageGen 各一次，每次按表中顺序传入[公开 Board 的三张预览](references/reference-notes.md#8-力量与高塔的参考复核)。未输入星星或前两版样稿。参考图未加入仓库。两张原始无字 RGB PNG 均为 971 × 1619，低于建议的 1440 × 2400 母版，未放大。未接入网页，独立审查和发布授权核查待完成。

| 样张 | 输入与画面 | 文件字节数 | SHA-256 |
|---|---|---:|---|
| [major-08 · 力量 03](references/strength-pilot-03/original.png) · [提示词](references/strength-pilot-03/prompt.txt) | B26、B12、B23。失焦的蓝紫树林前，双手悬起珠链，银狮抬爪。 | 2403692 | `96948902a593c29725062091bbb4864d7012cb826aa44922d57deb62c1fdcdbf` |
| [major-16 · 高塔 03](references/tower-pilot-03/original.png) · [提示词](references/tower-pilot-03/prompt.txt) | B16、B09、B11。仰望云涡，星芒延至断口，三块虹彩台阶浮起。 | 2565488 | `5e69484f474cf08072201f4c3a3a231b17a76f954b3272968b4ff3ebb29da311` |

Chromium 独立排版自查，见[每张 300 CSS 像素](../verification/m5/pilots-03-300.png)与[每张 110 CSS 像素](../verification/m5/pilots-03-110.png)。小图仍能辨出银狮和下弯的链条，鬃毛珠饰需放大。高塔的断阶和云涡清晰，塔壁较暗，仰视构图可能先让人看到通天阶梯。牌名和编号仅在图外。

## 2026-12-19 · ART01 力量试制 04

[major-08 · 力量 04 原图](references/strength-pilot-04/original.png) · [提示词](references/strength-pilot-04/prompt.txt)。内置 ImageGen 编辑一次，唯一图像输入为[力量 03](references/strength-pilot-03/original.png)。保留雾林、珠母银狮与双手悬起的珠链。狮子迎面迈步，画面左侧前爪跨过链条，另一爪下压。用户认为玻璃感过强，希望去掉贝壳虹彩。第四版仅作留档，未接入网页。

原始 RGB PNG 为 971 × 1619，2,406,650 字节，低于建议母版尺寸。SHA-256 为 `e7169af2066cacf72120f49284a0ef5131c7526e39e58ddb57ec7a1cc827b37e`。Chromium 排版自查见[每张 300 CSS 像素](../verification/m5/pilots-04-300.png)和[每张 110 CSS 像素](../verification/m5/pilots-04-110.png)。缩小后仍能看出双爪前后错落，近爪透视较夸张，珠链细节减弱。

## 2026-12-19 · ART01 力量试制 05

[major-08 · 力量 05 原图](references/strength-pilot-05/original.png) · [提示词](references/strength-pilot-05/prompt.txt)。内置 ImageGen 编辑一次，依次输入[力量 04](references/strength-pilot-04/original.png)、[Board 的 B24 雾林绣样与 B26 林间剪影](references/reference-notes.md)。沿用迎面迈步的构图，改用哑光绣线，鬃毛中绣有小玫瑰，珠链换为系着褪粉蝴蝶结的细线。用户于 2026-12-19 确认力量 05、高塔 03、星星 03 三张样稿通过艺术验收。三张仍为 prototype，独立审查和发布授权核查待完成，未接入网页。

原始 RGB PNG 为 971 × 1619，2,528,520 字节，低于建议母版尺寸。SHA-256 为 `7eeaee7bf5e8f8a4c9739ff6b9cd6d0d55c8446d11d09c5d2ff902459e351ee8`。Chromium 排版自查见[每张 300 CSS 像素](../verification/m5/pilots-05-300.png)和[每张 110 CSS 像素](../verification/m5/pilots-05-110.png)。小图中迎面迈步仍清楚，细线较淡，鬃毛花朵和悬空针脚需放大查看。

## 2026-12-19 · ART01 第二批四张试制

[第二版四张](../verification/m5/batch-02-glints-300.png)已随全套通过艺术验收。第一版仅供对照。内置 ImageGen 每张生成一次、编辑一次。第一版按表中顺序输入[用户 Board 预览](references/reference-notes.md)，第二版依次输入同名第一版原图、B23 银燕和星链、B26 林间剪影。未将 Pinterest 图片加入仓库。闪光绘在第二版静态图中，未添加网页动效。

| 牌面 | 第一版参考及画面 | 第二版局部星光 |
|---|---|---|
| major-00 · 愚者 | B09、B21、B23。好奇与启程。旅人背着红包袱踏上蕾丝，白犬跟随，燕子领路。 | 鞋尖前的八芒星，沿蕾丝和燕尾延伸的碎光。 |
| major-06 · 恋人 | B05、B26、B23。联结与温暖。两张侧影保留间隙，湖面红线连着天鹅。 | 两道星弧各自在侧影里，红线圈和水纹上有微光。 |
| major-09 · 隐者 | B10、B18、B24。平静与沉思。花瓣提灯内的独坐者，烛光只照亮一块石头。 | 花瓣左侧垂星，暖色光点顺着花蕊落向踏石。 |
| major-18 · 月亮 | B15、B17、B04。未知与直觉。纱帘掠过月牙，犬与狼看潮水漫过地板。 | 银星悬在月牙之下，帘边与浪花有零星亮点。 |

两版均为无字 RGB PNG，未放大。01 为 971 × 1619，02 为 971 × 1620，均低于 1440 × 2400 建议母版。状态为 prototype，未接入网页，独立审查和发布授权核查待完成。

| 样稿与输入提示词 | 字节数 | SHA-256 |
|---|---:|---|
| [愚者 01](references/fool-pilot-01/original.png) · [提示词](references/fool-pilot-01/prompt.txt) | 2495442 | `1ba3431d88a762c36ab9ef3ff8b31fc9988dbe0edb066c43d9ce02086117dc76` |
| [愚者 02](references/fool-pilot-02/original.png) · [提示词](references/fool-pilot-02/prompt.txt) | 2466898 | `0ee794817153bc40adc4426f77e22af0488189123a6930562fd643567749839d` |
| [恋人 01](references/lovers-pilot-01/original.png) · [提示词](references/lovers-pilot-01/prompt.txt) | 2900039 | `fe9a9ab36a0976fb9ffa3104ee9f9d230989f514e740c607e159430a2518a8ee` |
| [恋人 02](references/lovers-pilot-02/original.png) · [提示词](references/lovers-pilot-02/prompt.txt) | 2811041 | `7fbf1380117c39ee389c61c8641e0900c0b185d074246481b4367cdb0c23a941` |
| [隐者 01](references/hermit-pilot-01/original.png) · [提示词](references/hermit-pilot-01/prompt.txt) | 2127769 | `3eb43e8dbaa1d81e3eaee38eb6149553190b32ceaa46a1b1442a5b11bfe7f7fc` |
| [隐者 02](references/hermit-pilot-02/original.png) · [提示词](references/hermit-pilot-02/prompt.txt) | 2098170 | `475c9a528abd1abf0af08e509bad0f63d81143c7f50fb381a58d839c5535b875` |
| [月亮 01](references/moon-pilot-01/original.png) · [提示词](references/moon-pilot-01/prompt.txt) | 2956517 | `07b619ea59ee2da8abe1cf44e6e37bce572bc3fe90d9a5441ac87532fbfd8bd6` |
| [月亮 02](references/moon-pilot-02/original.png) · [提示词](references/moon-pilot-02/prompt.txt) | 2786155 | `e19320279d0e4b20d76789cc4b7f614779cefa97ab9bc61f7f09fb287b6566dd` |

Chromium 独立排版，编号和牌名均在原图外。[上下两版](../verification/m5/batch-02-compare.png)可见第二版部分纸纹、色调与边缘细节也有变化。[第一版大图](../verification/m5/batch-02-300.png)和[第一版小图](../verification/m5/batch-02-110.png)留档。[第二版小图](../verification/m5/batch-02-glints-110.png)中四张主要轮廓可辨，燕翼亮点和红线较难看清。愚者的白犬及蕾丝、隐者右侧花瓣靠近边缘，接入时需检查拱窗遮挡。[七张初稿并排](../verification/m5/seven-180.png)与[加入闪光后的七张](../verification/m5/seven-glints-180.png)仅供比对。

## 2026-12-19 · ART01 第三批四张试制

[四张初稿](../verification/m5/batch-03-300.png)已随全套通过艺术验收。内置 ImageGen 每张生成一次，输入下表所列的[用户 Board 参考图](references/reference-notes.md)，顺序与提示词一致。沿用已保存的预览，未将 Pinterest 图片加入仓库。

| 牌面 | 参考顺序 | 画面与星芒 |
|---|---|---|
| major-01 · 魔术师 | B08、B12、B23 | 手指牵起银线，八芒星点亮无限符号的交叉处，绣燕从绣绷飞起。 |
| major-02 · 女祭司 | B15、B17、B26 | 闭眼肖像藏在紫纱后，星光落在前景月蛾的翅尖与尾端。 |
| major-03 · 皇后 | B06、B21、B10、B23 | 裙褶展开为微缩花园，水壶倾下三颗星，落向杏色玫瑰。 |
| major-04 · 皇帝 | B16、B09、B23 | 空石座的靠背上留有戴冠侧影。银线与星芒勾勒云上石台的边界。 |

四张均为无字 RGB PNG，971 × 1619，未放大，低于 1440 × 2400 建议母版。状态为 prototype，未接入网页，独立审查和发布授权核查待完成。

| 样稿与输入提示词 | 字节数 | SHA-256 |
|---|---:|---|
| [魔术师 01](references/magician-pilot-01/original.png) · [提示词](references/magician-pilot-01/prompt.txt) | 2823960 | `63378113c3b76850e365c8f63000687383c5a5c19c5bb8145d37a2022f1dc154` |
| [女祭司 01](references/high-priestess-pilot-01/original.png) · [提示词](references/high-priestess-pilot-01/prompt.txt) | 3206510 | `81471eb481b2659bbb2de83b45822400335a0b4ed43bab46b23f4c25a65f90e0` |
| [皇后 01](references/empress-pilot-01/original.png) · [提示词](references/empress-pilot-01/prompt.txt) | 2813810 | `7cfdc2c5c94a05eea120fce2714a4d323854fae361394bc362d253c2ab7d4cab` |
| [皇帝 01](references/emperor-pilot-01/original.png) · [提示词](references/emperor-pilot-01/prompt.txt) | 2739290 | `76904d11d53dc722cb7ee52e3ffe45222c141e14b22f0fa1bb5abfcace6e4d39` |

Chromium 离线排版，编号与牌名在原图外。对照[两批八张](../verification/m5/pending-eight.png)及[每张宽 110 像素的缩略图](../verification/m5/batch-03-110.png)，四张主轮廓可辨，皇后的星滴在浅底上较淡。女祭司的蛾翼、皇后的麦穗和皇帝石台的两侧星芒靠近边缘，接入时需核对拱窗裁切。

## 2026-12-19 · ART01 第四批与整套接入

用户查看[全套](../verification/m5/deck-22.jpg)后确认剩余 19 张通过，授权接入网页。前三张保留原验收版本，第二批选 02，第三、四批选 01。各版本原图与提示词独立留档。前文未接入的描述记录当时状态。

[第四批十一张](../verification/m5/batch-04.jpg)使用内置 ImageGen 各生成一次。按下表顺序使用[用户 Board 参考](references/reference-notes.md)此前保留的预览。未加入第三方原图。无字 RGB PNG 均为 971 × 1619，未放大。

| 牌面及输入 | 参考顺序 | 画面 | 原图字节 |
|---|---|---|---:|
| [major-05 · 教皇 01](references/hierophant-pilot-01/original.png) · [提示词](references/hierophant-pilot-01/prompt.txt) | B08、B16、B23 | 交叠的两把钥匙悬在师生头顶。 | 2832299 |
| [major-07 · 战车 01](references/chariot-pilot-01/original.png) · [提示词](references/chariot-pilot-01/prompt.txt) | B09、B26、B23 | 黑白双马拉车穿过浅滩。 | 2695945 |
| [major-10 · 命运之轮 01](references/wheel-of-fortune-pilot-01/original.png) · [提示词](references/wheel-of-fortune-pilot-01/prompt.txt) | B13、B09、B23 | 八个座舱载着不同花期的玫瑰。 | 2807528 |
| [major-11 · 正义 01](references/justice-pilot-01/original.png) · [提示词](references/justice-pilot-01/prompt.txt) | B17、B06、B23 | 剑形天平两侧分别是羽毛与心形石。 | 2747695 |
| [major-12 · 倒吊人 01](references/hanged-man-pilot-01/original.png) · [提示词](references/hanged-man-pilot-01/prompt.txt) | B24、B15、B23 | 脚踝悬于绸带，倒影在水面正立。 | 2627695 |
| [major-13 · 死神 01](references/death-pilot-01/original.png) · [提示词](references/death-pilot-01/prompt.txt) | B10、B18、B23 | 白百合从马头骨中长出，旁有蝶与枯花。 | 2494182 |
| [major-14 · 节制 01](references/temperance-pilot-01/original.png) · [提示词](references/temperance-pilot-01/prompt.txt) | B12、B04、B23 | 杯间水流与下方河道呼应。 | 2701366 |
| [major-15 · 恶魔 01](references/devil-pilot-01/original.png) · [提示词](references/devil-pilot-01/prompt.txt) | B08、B21、B23 | 长角小黑猫身边的心形锁已经敞开。 | 2579112 |
| [major-19 · 太阳 01](references/sun-pilot-01/original.png) · [提示词](references/sun-pilot-01/prompt.txt) | B06、B09、B23 | 红丝带随秋千飘过向日葵田。 | 2480506 |
| [major-20 · 审判 01](references/judgement-pilot-01/original.png) · [提示词](references/judgement-pilot-01/prompt.txt) | B26、B16、B23 | 白鸽从相册飞向云端号角。 | 3050033 |
| [major-21 · 世界 01](references/world-pilot-01/original.png) · [提示词](references/world-pilot-01/prompt.txt) | B05、B21、B23 | 舞者在地球上方的花环中飘浮。 | 2801777 |

脚本 [review-art.mjs](../../scripts/review-art.mjs) 对照业务牌组与[选版清单](references/m5-review.json)的 ID、目录、SHA-256 和验收状态，用 Sharp 导出 240 和 720 像素宽的 WebP，质量分别为 82 和 88。派生文件置于 [prototype/arcana](../../public/assets/prototype/arcana)，按牌 ID 和宽度命名。入口球内展示牌、统一牌背不变。原图宽度低于建议母版。艺术验收不包含最终发布授权。

## M5 · 导出边界

[原型网页清单](references/m5-web.json)固定当前 55 个文件。制作记录保存在 [candidates](references/candidates/)，旧纹理与旧清单保存在 [m1-studies](references/m1-studies/)，[第一版正面](references/veil-card-01/face.webp)仅供追溯。详见[导出核查和授权待办](../verification/m5/release.md)。
