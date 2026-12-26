# Pinterest Board 视觉参考笔记

研究日期：2026-12-11（Asia/Hong_Kong）。状态：审美研究完成；数字 Pin ID 核验未完成；不是生产素材批准。

后续状态（2026-12-11）：用户已授权 M1-A 工程初始化与首页实现，本文“尚未定义/未实现/未启用子代理”均是研究当时快照。独立 reviewer 已审查传入的文档契约摘录（非重新逐图视觉复核），指出资产状态集合、WebGL 与旧开发禁令的同步问题，已在 M1-A 开始前修复。数字 Pin ID 按用户要求不阻塞开发。

## 1. 来源、范围与验收证据

- 用户精选 Board：[pythia's veil-visual borad](https://jp.pinterest.com/wdannpythia/pythias-veil-borad/)。
- 首先读取 README、PRD、visual-directions、design-system、asset-inventory、implementation-plan、decisions、工作流与最近复盘，并实际查看本地 OJO 参考 R01–R05。OJO 来源依据既有用户说明；未调用 OJO 服务、没有源文件/tokens/动画。
- 使用 app-ui-ux-best-practices 的参考适配模式，读取 anti-patterns 与 design-audit；已批准品牌优先。不重选方向、不创建组件/tokens、不编写业务代码。
- `pinterest_board_pins(board=用户 URL, limit=100, media=any, previews=0)` 返回 22 项，Board pin_count=22，无 next_bookmark，因此本次无需分页。
- `pinterest_preview_images(size=474x)` 分 8/8/6 三批实际查看全部 22 图。下述观察来自预览，不以 alt/title 作视觉证据。原图尺寸是 MCP 元数据，未下载原图检查。
- 22 项均有独立研究价值；部分仅作边界反例，不代表推荐采用。当前无视频字段、未播放动态内容；Motion 分类仅为静图空间/运动意象推导。
- 本次验收：逐图对应、来源字段、多标签、应用建议、品牌边界、授权状态和增量规则均记录。尚不能通过“稳定数字 Pin ID 去重”验收，原因见下一节。
- 本文 M1-A 仅沿用用户本次“首页”的范围称呼；现有 implementation-plan 仅定义 M1，尚无独立 M1-A 验收或实现。本次不创建里程碑，不宣称首页已存在。

## 2. Pin ID 缺口与增量规则

MCP 的 22 条记录均未返回 id/pin_id 或 Pin URL。为补齐标识，尝试公开页面：web open 失败，内置浏览器 host 不可用；随后只读获取公开 Board HTML 的内嵌 JSON，按原图 URL 精确匹配到 22 个 `e1_…` 匿名 ID。页面无数字 Pin 页面链接。数字 `245727792107855591` 属于 Board 数据，不是其中任何一张图的 Pin ID。

下列 `pin_id` 全部保留 `null`；`observed_anonymous_id` 是真实返回值，但不能作为已验证稳定的数字 Pin ID，也不构造 `/pin/e1_…/` 假链接。原图 URL 是 Pinterest CDN 链接，**不等于原作者页面或授权凭证**。source_link 仅有 8 项，按原返回值记录，未访问/核验其作者或授权。Board 返回项中的路径为 `pythias-veil-visual-borad`，与用户入口的 `pythias-veil-borad` 不同；保留用户入口与该观察，不擅改 Board 地址。

后续同步规则（流程约定，本次未实现同步代码）：

1. 每次完整读取 Board，有 next_bookmark 就继续；记录总数、获取数与失败页。只有完整读取才能将缺席项标记为 no-longer-seen，不能删除研究记录。
2. 有真实数字 Pin ID 时以其为主键 upsert；同一 Pin 多次出现合并标签/来源，保留 first_seen，更新 last_seen，保留人工笔记。
3. 缺少数字 ID 时进入待核验区；以图片 URL 中的 32 位资源哈希（忽略尺寸前缀与扩展名）作**临时图像匹配键**，并保留匿名 ID。它不是 Pin ID，同图可能被多个 Pin 收藏，不自动宣称同 Pin。
4. 后续数字 ID 出现且原图键精确匹配时补齐旧记录，保留旧匿名 ID 为历史别名；若一图对应多个数字 Pin，分别记录，不丢来源。
5. 数字 ID、原图都变化时不凭标题或视觉相似自动合并；追加待核验项。没有预览的新项不能标为 visually_reviewed。
6. 未来要满足稳定 Pin 去重，需要 MCP 返回数字 ID/Pin permalink，或获得用户提供的逐 Pin 分享链接；本次无需为此下载图片或登录账户。

全部条目：first_seen=2026-12-11；last_seen=2026-12-11；status=reference；license=unknown；visually_reviewed=true；production_use=false。下文 B01–B22 只是本笔记的引用编号。

## 3. 共同审美与已有方向

### 色彩、材质、光影与构图

共同点并非“所有东西都粉紫”：B03/B14 的暖金与冷蓝粉相互反射，B10 的灰绿与烟粉只附着在透明花瓣，B20 的高饱和蓝天衬出薄膜花。多个黑底图（B01/B10/B18）用于隔离物体、显露边缘光，不能推导用户要把网站改成黑底。保留低彩度环境，把较鲜明色彩集中于折射边缘、花心和光学峰值。

材质偏好比 OJO 稿的均匀光滑表面更复杂：粗壳/光滑内壁、透明花瓣/可见花蕊、丝带软折/珍珠硬高光、薄膜/水滴并置。虹彩依附曲率、层理、厚薄与光向，不是普通 UI 渐变。B15 的层纹、B03 的壳缘和 B20 的花脉说明“细节有方向且不规则”很重要。

光线同时包含自然侧逆光（B14/B20）、孤立物体的暗背景轮廓光（B01/B10/B18）、艺术化星芒（B07/B11）。主界面仍以批准的自然逆光为锚；高光有少量尖锐峰值，不必把一切磨成雾。截图可确认颗粒/刷痕/纸感（B04/B05/B11），无法确认真实胶片工艺，不将“胶片拍摄”写成来源事实。

构图有两组互补语言：用于首页的单主体、大留白、偏心花枝与弧线（B01/B10/B18）；用于收藏艺术的中心纹章、边框、对称或近对称装饰（B05/B17/B19/B22）。B06/B21 的密集拼贴适合研究单张卡内的叙事，不能机械扩散到整个页面。

### Skill register：从证据到约束

| 维度 | 证据 | 本项目研究结论 |
|---|---|---|
| Energy | PRD 内省体验，B10/B18 大留白；B07/B12 局部强光 | 首页安静，局部光学峰值；高彩度不占满环境 |
| Finish | B03 壳层、B10 花丝、B11 刷痕 | 精细但有自然不规则；保留纹理，避免通体塑料光滑 |
| Density | R01 单球体；B01 偏边植物；B06/B22 密集卡内拼贴 | UI 稀疏、卡内可密；不把艺术密度变成功能密度 |
| Weight | 透明花瓣、细线、亮边，R01 轻衬线 | 轻量轮廓和细装饰；操作文字仍达到既有可读性要求 |
| Seriousness | PRD 娱乐与反思，B05/B21 象征叙事 | 私密、沉思但非权威预言；不引入神殿或严肃宗教仪轨 |

与 Oneiric Witchcraft 的核心高度一致：虹彩、珠母、轻盈植物、丝线、梦境记忆均有直观证据。需要选择性转译的部分是 B02 的色块拼贴、B08/B16/B19 的宫廷/建筑装饰、B17 的黑金秘学。用户收藏的价值不等于将所有风格批准为主 UI。保留收藏本身，明确借鉴层面，不删除与主方向有张力的图。

### OJO 五稿尚未充分体现的特征

| 对照 | OJO 已有表现 | Board 补充及建议 |
|---|---|---|
| R01/R02 球体与花 | 均匀柔彩球、少量干花式植物 | B10/B18/B20 的透明厚薄、花脉、花丝与液滴；优先丰富单个主体，不增加物体数量 |
| R03 牌背 | 云状珠母底与规则圆纹章 | B03/B15 的有方向层理、B13 的细浅浮雕；制作独立纹理样张，保留既有细框结构 |
| R01/R03 窗光 | 明确窗光，但大部分物体表面柔化 | B14 的焦散与冷暖互映、B03 的局部深影；强化光与材质相互影响，保留稳定文字底 |
| R04 The Star | 花、丝线、珠体与星光的简洁组合 | B04/B11 的颜料/颗粒与更独立的符号叙事；探索艺术内部语言，避免只给每张牌换色 |
| R05 Archive | 重复传统牌图、浅色网格 | B05/B21/B22 的可区分构图与收藏物感；这是卡面资产需求，不是重做 Archive 信息架构 |
| 字体 | R01/R04 衬线斜体清晰 | Board 仅 B06/B21 有可辨排版参考，证据不足以支持换字体；优先保持现有字体系 |

## 4. 阶段应用与资产边界

M1-A 首页优先顺序：B10/B18/B20（原创透明植物）→ B03/B14（球体、珍珠及自然光）→ B01（边饰与留白）→ B13/B08（少量细线、柔折）。沿用 R01 的品牌标题—单球体内主卡—进入按钮关系；只选择一个主要植物主体与少数伴随珍珠，不能同时拼进贝壳、海浪、楼梯、人物、宫殿。

后续塔罗：B04/B05/B11/B12/B21/B22 用于不同叙事构图；B03/B13/B15/B17/B19 用于牌框/牌背研究。卡牌与 Emotion Profile 的对应只是候选，未改牌义、编号或情绪映射。先做一张原创样张，不能把参考裁为 22 张产品牌。

后续 Archive：B05/B06/B21 的物件式边框、标题分区和缩略图轮廓有价值；B09/B16 仅提供空间层级观察，不增添楼梯导航、云涡旋转或新交互。继续采用既有总览/画廊/详情规范。静图不能验证拖拽、过渡时长、缓动或 reduced-motion。

| 表现 | 需要独立艺术资产 | 可由 CSS/SVG 承担 |
|---|---|---|
| B10/B18/B20 透明植物、花丝、液滴遮挡 | 原创/已许可透明位图，统一光向；复杂折射不能仅靠通用渐变拟真 | 少量位移/淡入；独立细丝可原创 SVG |
| B03/B14/B15 壳层、薄膜、焦散 | 独立光学纹理/球体静态资产及移动构图；不能把 CDN 原图当生产素材 | 环境低频色温、遮罩、层叠；简化 CSS 球仅为降级 |
| B04/B05/B11/B21/B22 卡内叙事 | 每张独立原创艺术，来源/许可/样张批准后交付 | 牌框、真实文字、翻牌与层级 |
| B07 高光、B13 浮雕纹饰 | 复杂衍射可用原创贴图；纹章必须独立设计 | 简单原创线条与一次性透明度变化 |
| 字体与功能 UI | 实际字体文件与许可证；不能从图片猜家族 | 真实 DOM 排版、焦点、按钮、布局、可访问状态 |

本次不新增 WebGL；不以一堆 CSS 彩色渐变替代独立艺术。持续动画应可暂停，reduced-motion 静止；这些沿用已有规范，未从静图推导已验证交互。正文、按钮与标题不烘焙到图内。尚无立即本地保存需求，链接与研究笔记足够；若未来需要制作样张，再针对少量已核验权属素材讨论保存。

## 5. 逐图记录

### B01 — 透光粉百合边饰

- Pin ID（数字）：`null`（未取得）；Pin 页面原始链接：未取得。
- observed_anonymous_id：`e1_AfqPShyiwWgNqBCeUIOynujeQFMwBaQE3jOaWcdtWWNXwPWCdNgB`。
- 临时图像匹配键：`pinimg:fc5e8f1fc0383525ef5ecb142c48b4ce`。
- [原始图片 URL](https://i.pinimg.com/originals/fc/5e/8f/fc5e8f1fc0383525ef5ecb142c48b4ce.jpg)；尺寸元数据：736 × 1308。
- 外部来源线索：未返回；作者/许可证未知。
- 多标签：Material/透明薄膜；Objects/花朵；Atmosphere/边缘光。
- 实际视觉观察：黑底大留白，粉百合沿右边裁切；花瓣呈细脉络、半透明亮边，局部烟雾般逸散。
- 应用场景：M1-A：借鉴单侧植物与标题安全区；ART03。
- 借鉴建议与边界：只取透光轮廓与偏心节奏；不把黑底移植为主页主题，不用发光滤镜覆盖正文。
- 预览证据：第 1 批第 1 张；474x；已实际查看。研究参考，禁止直接进入生产 manifest。

### B02 — 花枝与色块拼贴

- Pin ID（数字）：`null`（未取得）；Pin 页面原始链接：未取得。
- observed_anonymous_id：`e1_AfqPShw185UPpGozS0o3XDktxUqyG3uNNkVVeRhCYWnRh2TIbt76`。
- 临时图像匹配键：`pinimg:93b4b595374d62734c147a87fc2c4b81`。
- [原始图片 URL](https://i.pinimg.com/originals/93/b4/b5/93b4b595374d62734c147a87fc2c4b81.jpg)；尺寸元数据：736 × 1041。
- 外部来源线索：未返回；作者/许可证未知。
- 多标签：Objects/植物；Artwork/拼贴；Other/取色研究。
- 实际视觉观察：粉色百合、绿枝构成斜向纵轴，粉绿蓝矩形色块与植物交叠，黑底保留大片空隙。
- 应用场景：后续卡面构图研究；M1-A 仅作植物色温参考。
- 借鉴建议与边界：借鉴枝条方向和有限色彩呼应；几何色块属于已拒绝的主界面拼贴语法，不直接采用。
- 预览证据：第 1 批第 2 张；474x；已实际查看。研究参考，禁止直接进入生产 manifest。

### B03 — 贝壳与珍珠

- Pin ID（数字）：`null`（未取得）；Pin 页面原始链接：未取得。
- observed_anonymous_id：`e1_AfqPShwr59CZdYmKU_kgzJjSKcNYV8JFCcSpsmtTY7y7RVK4Dfp8`。
- 临时图像匹配键：`pinimg:13bdfe9e76afc05fdf25f9598a64e4b3`。
- [原始图片 URL](https://i.pinimg.com/originals/13/bd/fe/13bdfe9e76afc05fdf25f9598a64e4b3.jpg)；尺寸元数据：736 × 1104。
- 外部来源线索：未返回；作者/许可证未知。
- 多标签：Material/虹彩/珠母/珍珠；Atmosphere/光线。
- 实际视觉观察：粗糙深色壳缘围住光滑凹面，蓝紫青金色沿壳层折转；珍珠高光集中、阴影有深度。
- 应用场景：M1-A 球体/珍珠材质校准；牌框与牌背；ART02/04。
- 借鉴建议与边界：借鉴粗细与明暗对比、局部虹彩层理；不铺满同强度彩虹，不据此断言摄影或真实材质来源。
- 预览证据：第 1 批第 3 张；474x；已实际查看。研究参考，禁止直接进入生产 manifest。

### B04 — 海上百合与流光

- Pin ID（数字）：`null`（未取得）；Pin 页面原始链接：未取得。
- observed_anonymous_id：`e1_AfqPShwlcNMsoK46txGNk3ZKqerKdS3vFg3ghmmM-AY-qB652F0j`。
- 临时图像匹配键：`pinimg:19a78d37312c07c4a2c45c45b67d08a2`。
- [原始图片 URL](https://i.pinimg.com/originals/19/a7/8d/19a78d37312c07c4a2c45c45b67d08a2.jpg)；尺寸元数据：1080 × 1920。
- 外部来源线索：[source_link](https://www.shffls.com/shuffles/5456247729841816362)（MCP 返回，未核验）。
- 多标签：Artwork/梦境拼贴；Objects/百合；Atmosphere/海水/光线。
- 实际视觉观察：深青海面、白百合、圆环、下坠光滴与纵向乳色流光形成中心轴；细粒纹理统一多个景层。
- 应用场景：后续 The Star 或 Hope 卡面探索候选；非牌义定稿。
- 借鉴建议与边界：提取花与光的纵向关系及统一颗粒；减去堆叠光滴，不把完整海景作为首页。
- 预览证据：第 1 批第 4 张；474x；已实际查看。研究参考，禁止直接进入生产 manifest。

### B05 — 天鹅太阳纹章

- Pin ID（数字）：`null`（未取得）；Pin 页面原始链接：未取得。
- observed_anonymous_id：`e1_AfqPShxq2zpSkgfW1wGSI3OJ-L4JrtdKrMZ-Eo_ImtJUDcqEbkni`。
- 临时图像匹配键：`pinimg:d75fadf7074e867d8aead3b6980cd57c`。
- [原始图片 URL](https://i.pinimg.com/originals/d7/5f/ad/d75fadf7074e867d8aead3b6980cd57c.jpg)；尺寸元数据：1080 × 1920。
- 外部来源线索：[source_link](https://www.shffls.com/shuffles/5428744433795396998)（MCP 返回，未核验）。
- 多标签：Artwork/复古拼贴；Card Design/中心纹章；Atmosphere/旧纸。
- 实际视觉观察：灰粉织物/纸感底，四角玫瑰，中间金灰太阳框包围水面天鹅；低对比磨损贯穿画面。
- 应用场景：后续联结主题卡面、Archive 收藏物感。
- 借鉴建议与边界：借鉴中心图像与外围框架层级；不要原样复用天鹅/玫瑰组合，不添加功能区旧纸噪声。
- 预览证据：第 1 批第 5 张；474x；已实际查看。研究参考，禁止直接进入生产 manifest。

### B06 — 复古植物博览海报

- Pin ID（数字）：`null`（未取得）；Pin 页面原始链接：未取得。
- observed_anonymous_id：`e1_AfqPShx8_Z5eLYczUOWimT6hKOs-6y4mb81YWM4CpOO8I_unuq2Y`。
- 临时图像匹配键：`pinimg:1dae26618c973d03944806a32404b8c3`。
- [原始图片 URL](https://i.pinimg.com/originals/1d/ae/26/1dae26618c973d03944806a32404b8c3.jpg)；尺寸元数据：720 × 900。
- 外部来源线索：[source_link](https://www.instagram.com/p/DZhZPZrDV-b/)（MCP 返回，未核验）。
- 多标签：Artwork/拼贴；Objects/花鸟/果实；Typography/横幅/手写层。
- 实际视觉观察：对称花鸟与果实边框，中心建筑，绿底暖纸，黑色横幅大写字与细手写字叠层；画面密度高。
- 应用场景：后续收藏说明/卡面边缘叙事参考；非首页布局。
- 借鉴建议与边界：提取标题—图像—注记的层级；不沿用建筑、对称装饰堆叠与整套复古海报风。字体家族无法确认。
- 预览证据：第 1 批第 6 张；474x；已实际查看。研究参考，禁止直接进入生产 manifest。

### B07 — 乳白衍射星芒

- Pin ID（数字）：`null`（未取得）；Pin 页面原始链接：未取得。
- observed_anonymous_id：`e1_AfqPShzk0vtMmqUSrk0Ry_aeQkuJTP_l3nDq5nic98pO1UDtklcd`。
- 临时图像匹配键：`pinimg:b5240682c86dd76fbd8f5ec048e4d5c0`。
- [原始图片 URL](https://i.pinimg.com/originals/b5/24/06/b5240682c86dd76fbd8f5ec048e4d5c0.jpg)；尺寸元数据：1179 × 1123。
- 外部来源线索：未返回；作者/许可证未知。
- 多标签：Atmosphere/光学高光；Material/虹彩；Other/峰值效果。
- 实际视觉观察：过曝白色核心、细长放射线、柔雾灰底与小散景，彩色集中于亮线邻近。
- 应用场景：后续揭晓瞬间光学资产；M1-A 低优先级。
- 借鉴建议与边界：只研究一次性高光焦点；不变成常驻星屑/闪烁 UI，静态图不证明任何动画时序。
- 预览证据：第 1 批第 7 张；474x；已实际查看。研究参考，禁止直接进入生产 manifest。

### B08 — 丝带珍珠静物

- Pin ID（数字）：`null`（未取得）；Pin 页面原始链接：未取得。
- observed_anonymous_id：`e1_AfqPShx6V2JIy3pDSnmnnGy-_uiH9YyB-EU_NmnpMlF8bpnc7S9o`。
- 临时图像匹配键：`pinimg:068ed381455dfffc6a736ae0a0345ccc`。
- [原始图片 URL](https://i.pinimg.com/originals/06/8e/d3/068ed381455dfffc6a736ae0a0345ccc.jpg)；尺寸元数据：800 × 1200。
- 外部来源线索：未返回；作者/许可证未知。
- 多标签：Material/缎面/珍珠；Objects/丝带/链饰；Atmosphere/明暗。
- 实际视觉观察：大白粉缎带折面呈尖锐高光，珍珠链穿过暗绿阴影，蕾丝薄纱、金属镜框与烛台形成近景重叠。
- 应用场景：M1-A 丝线/珍珠的反射与遮挡参考；后续收藏细节。
- 借鉴建议与边界：借鉴纤维软折与珍珠链尺度；剔除宫廷金框、冠饰与厚重摆设，防止偏向奢华神殿。
- 预览证据：第 1 批第 8 张；474x；已实际查看。研究参考，禁止直接进入生产 manifest。

### B09 — 云中虹彩阶梯

- Pin ID（数字）：`null`（未取得）；Pin 页面原始链接：未取得。
- observed_anonymous_id：`e1_AfqPShwra3CtVihd_h2eng9lV7PeNvsrJcfLMVqVGP5rWqvdt_UW`。
- 临时图像匹配键：`pinimg:0a39f5048c80eb705c03adf3e7ab09c6`。
- [原始图片 URL](https://i.pinimg.com/originals/0a/39/f5/0a39f5048c80eb705c03adf3e7ab09c6.jpg)；尺寸元数据：1179 × 1777。
- 外部来源线索：未返回；作者/许可证未知。
- 多标签：Atmosphere/梦境空间；Material/虹彩；Motion/空间路径推导。
- 实际视觉观察：弧形阶梯从左前延伸向右上云层，阶面多色光斑，蓝灰云与粉色边光，远处消隐。
- 应用场景：后续 Archive 深度/前后层级研究；不作为首页场景。
- 借鉴建议与边界：借鉴由近及远的尺度递减和消隐，不造可行走楼梯或新导航；静图不能证明滚动/镜头动画。
- 预览证据：第 2 批第 1 张；474x；已实际查看。研究参考，禁止直接进入生产 manifest。

### B10 — 透明花与悬丝

- Pin ID（数字）：`null`（未取得）；Pin 页面原始链接：未取得。
- observed_anonymous_id：`e1_AfqPShyctC8H2Mx1EX07r7HxgVPKwWc9eqWbqyC6az-wH6jHaQT0`。
- 临时图像匹配键：`pinimg:b81c8df92586730c0cf3a1670f1589aa`。
- [原始图片 URL](https://i.pinimg.com/originals/b8/1c/8d/b81c8df92586730c0cf3a1670f1589aa.png)；尺寸元数据：928 × 1232。
- 外部来源线索：[source_link](https://www.instagram.com/coldpink.archive)（MCP 返回，未核验）。
- 多标签：Material/透明/薄膜；Objects/花朵/丝线；Atmosphere/暗部留白。
- 实际视觉观察：不规则透明花瓣带灰绿与烟粉反射，金橙细花蕊可见，多根长丝穿过花组，黑底突出负空间。
- 应用场景：M1-A 优先：ART03 主植物与丝线关系。
- 借鉴建议与边界：制作原创少量主体，统一自然逆光；保留不规则花瓣及细丝尺度，不把整束密度搬进标题区。
- 预览证据：第 2 批第 2 张；474x；已实际查看。研究参考，禁止直接进入生产 manifest。

### B11 — 手绘虹彩星体

- Pin ID（数字）：`null`（未取得）；Pin 页面原始链接：未取得。
- observed_anonymous_id：`e1_AfqPShw3s7DPHfnNHrJsYwT7AsPFXuakPf4PPnQ_arJ4J-MMeNDV`。
- 临时图像匹配键：`pinimg:d7556a8bd9505e63b1136cedd46016c2`。
- [原始图片 URL](https://i.pinimg.com/originals/d7/55/6a/d7556a8bd9505e63b1136cedd46016c2.jpg)；尺寸元数据：590 × 884。
- 外部来源线索：未返回；作者/许可证未知。
- 多标签：Artwork/绘画；Atmosphere/颜料纹理；Material/虹彩表现。
- 实际视觉观察：深灰紫有刷痕的底，三个不规则放射星体，细长扭转彩带围绕亮色中心，小悬垂装饰穿插。
- 应用场景：后续 The Star/情绪差异样张候选；不直接改变 Emotion Profile。
- 借鉴建议与边界：借鉴有机、非几何对称的光形和颜料痕；不将深紫底与高饱和星形套给全站。
- 预览证据：第 2 批第 3 张；474x；已实际查看。研究参考，禁止直接进入生产 manifest。

### B12 — 掌中流光

- Pin ID（数字）：`null`（未取得）；Pin 页面原始链接：未取得。
- observed_anonymous_id：`e1_AfqPShyioI59k_c8yVZpNpCHER1LutOigw3XG1nNFOywzTBP7X8f`。
- 临时图像匹配键：`pinimg:a3e76b42c08a4ad3800bdbe1a5b5903b`。
- [原始图片 URL](https://i.pinimg.com/originals/a3/e7/6b/a3e76b42c08a4ad3800bdbe1a5b5903b.jpg)；尺寸元数据：690 × 1072。
- 外部来源线索：未返回；作者/许可证未知。
- 多标签：Artwork/插画；Objects/手势；Motion/下坠路径推导。
- 实际视觉观察：上方手掌托住黄绿橙色光团，细小光滴纵向下降，大面积黑色留白；底缘有斜向框线。
- 应用场景：后续仪式性牌面叙事/揭晓动作概念。
- 借鉴建议与边界：借鉴动作因果与垂向节奏；不据静图定义互动，不复制手势图；高饱和仅限卡内局部。
- 预览证据：第 2 批第 4 张；474x；已实际查看。研究参考，禁止直接进入生产 manifest。

### B13 — 珠母弧线与星饰

- Pin ID（数字）：`null`（未取得）；Pin 页面原始链接：未取得。
- observed_anonymous_id：`e1_AfqPShxNvmADpZ7uuHgENcE3d_yEXcSrWo33bQNZSCP3WEFXl20e`。
- 临时图像匹配键：`pinimg:0c1b23f39a6ef1e3204e73ded2d6a191`。
- [原始图片 URL](https://i.pinimg.com/originals/0c/1b/23/0c1b23f39a6ef1e3204e73ded2d6a191.jpg)；尺寸元数据：801 × 1200。
- 外部来源线索：未返回；作者/许可证未知。
- 多标签：Material/珠母/浮雕；Objects/细线/星饰；Card Design/表面装饰。
- 实际视觉观察：雾粉灰浅底，弧形细线分出前后层次，银色与浅虹彩星饰/珠点投下细影，曲线穿出画框。
- 应用场景：M1-A 丝线光感；牌背/Archive 锁定表面细节。
- 借鉴建议与边界：借鉴线的弯曲连续性与浅阴影，减少星形数量；不把其不明文字识别为可用字体。
- 预览证据：第 2 批第 5 张；474x；已实际查看。研究参考，禁止直接进入生产 manifest。

### B14 — 暖光水面珠泡

- Pin ID（数字）：`null`（未取得）；Pin 页面原始链接：未取得。
- observed_anonymous_id：`e1_AfqPShz2c5h2xa4sX5ipiiJXES_hXypoJNDmyhOZdUc9nBnK4UBJ`。
- 临时图像匹配键：`pinimg:4a29a51863b3bfced236d06918cb2320`。
- [原始图片 URL](https://i.pinimg.com/originals/4a/29/a5/4a29a51863b3bfced236d06918cb2320.jpg)；尺寸元数据：1168 × 1752。
- 外部来源线索：未返回；作者/许可证未知。
- 多标签：Material/珍珠/透明/虹彩；Atmosphere/自然光/焦散。
- 实际视觉观察：大小珠泡聚于下左，右上强暖光在水面形成不规则焦散，珠体暖金与冷粉蓝互映，景深柔化边缘。
- 应用场景：M1-A 优先：球体与环境光融合；ART04。
- 借鉴建议与边界：取单个主体和少数伴随珠体、暖冷反射关系；不照搬浴缸场景，不用数量代替材质质量。
- 预览证据：第 2 批第 6 张；474x；已实际查看。研究参考，禁止直接进入生产 manifest。

### B15 — 紫色珠母层纹

- Pin ID（数字）：`null`（未取得）；Pin 页面原始链接：未取得。
- observed_anonymous_id：`e1_AfqPShzvoZ5eSwLk2cGGkteCWTXMPx9ci3arWdfYe0v1-JgYRXch`。
- 临时图像匹配键：`pinimg:1458fb84a4789724ad2b93f97e851cb8`。
- [原始图片 URL](https://i.pinimg.com/originals/14/58/fb/1458fb84a4789724ad2b93f97e851cb8.png)；尺寸元数据：1755 × 3120。
- 外部来源线索：[source_link](https://stock.adobe.com/uy/stock-photo/id/2099750481)（MCP 返回，未核验）。
- 多标签：Material/珠母/层理；Other/商业图库样张。
- 实际视觉观察：紫梅色沟壑与淡蓝粉反射沿弯折层纹流动；中央小框重复放大纹理并带商业文字。
- 应用场景：后续牌背/牌框纹理研究；M1-A 仅局部纹理校准。
- 借鉴建议与边界：借鉴不规则层理、方向性细节；不采用整屏紫色，不复制广告框与文案。图库地址只是来源线索，尚未核验许可证。
- 预览证据：第 2 批第 7 张；474x；已实际查看。研究参考，禁止直接进入生产 manifest。

### B16 — 云涡与建筑

- Pin ID（数字）：`null`（未取得）；Pin 页面原始链接：未取得。
- observed_anonymous_id：`e1_AfqPShyqEGGwWXMRaY5-5iwswYMBIfNSgKrDFp-uUMOut8v8F9LM`。
- 临时图像匹配键：`pinimg:f43f7aee620492b3f509a61923f13370`。
- [原始图片 URL](https://i.pinimg.com/originals/f4/3f/7a/f43f7aee620492b3f509a61923f13370.jpg)；尺寸元数据：675 × 1200。
- 外部来源线索：未返回；作者/许可证未知。
- 多标签：Atmosphere/梦境空间；Motion/环形深度推导；Other/边界反例。
- 实际视觉观察：环形云涡向中心收束，四周古典柱廊/浮雕以倾斜视角围合，灰金和青灰主调，空间方向失常。
- 应用场景：后续空间研究的边界案例；首页不采用。
- 借鉴建议与边界：仅保留透视收束与尺度感的抽象观察；古典宫殿违反现有方向，不将云涡转成持续旋转背景。
- 预览证据：第 2 批第 8 张；474x；已实际查看。研究参考，禁止直接进入生产 manifest。

### B17 — 月相细线牌背

- Pin ID（数字）：`null`（未取得）；Pin 页面原始链接：未取得。
- observed_anonymous_id：`e1_AfqPShzjQGIY7DgEYwxqYi22gJwMdHuwCaGAeo5Gg35qO7z5v5Dj`。
- 临时图像匹配键：`pinimg:68910cf0e86060ca8ef81a9788b0ac49`。
- [原始图片 URL](https://i.pinimg.com/originals/68/91/0c/68910cf0e86060ca8ef81a9788b0ac49.jpg)；尺寸元数据：1190 × 2048。
- 外部来源线索：[source_link](https://payhip.com/WitchyWiccanDesigns/blog/news/25-witchy-wiccan-clipart-bundles-you-didn-t-know-you-needed/?back-card)（MCP 返回，未核验）。
- 多标签：Card Design/牌背；Artwork/线描；Objects/月相/手。
- 实际视觉观察：黑底金棕细线外框，月相环、星芒与上下手势构成纵轴，中心空圆提供停顿；整体并非严格旋转对称。
- 应用场景：后续 ART02 原创纹章结构研究。
- 借鉴建议与边界：借鉴细框/中心留白及重复节奏；重画原创符号并改为既有珠母表面，不复制黑金秘学主题。
- 预览证据：第 3 批第 1 张；474x；已实际查看。研究参考，禁止直接进入生产 manifest。

### B18 — 白百合与悬滴

- Pin ID（数字）：`null`（未取得）；Pin 页面原始链接：未取得。
- observed_anonymous_id：`e1_AfqPShzB9SKCtGP8Xxu0MVfPS18T-8PwcTJ-2QIKPNybhvJWL9gk`。
- 临时图像匹配键：`pinimg:9e7f0e8112f525e71cf00f59fd0113e3`。
- [原始图片 URL](https://i.pinimg.com/originals/9e/7f/0e/9e7f0e8112f525e71cf00f59fd0113e3.jpg)；尺寸元数据：1573 × 2048。
- 外部来源线索：未返回；作者/许可证未知。
- 多标签：Objects/花朵/液滴；Material/透明；Atmosphere/定格感。
- 实际视觉观察：乳白百合粉色花心，暗绿弯茎与下方花苞；多颗透明液滴悬在花瓣边与下方，黑底增强轮廓。
- 应用场景：M1-A 优先：单朵植物与垂向装饰；ART03。
- 借鉴建议与边界：借鉴花的重量与水滴悬停张力；保持光向一致，少量滴形即可。悬停只是画面观察，非已验证运动。
- 预览证据：第 3 批第 2 张；474x；已实际查看。研究参考，禁止直接进入生产 manifest。

### B19 — 玫瑰镜框牌面

- Pin ID（数字）：`null`（未取得）；Pin 页面原始链接：未取得。
- observed_anonymous_id：`e1_AfqPShzet7n7NXbu9BPRV3Y3EMSPIy88v6sNPvXWI3oXLDDyIy1k`。
- 临时图像匹配键：`pinimg:4b7ed681095526300f71a69f765c37f8`。
- [原始图片 URL](https://i.pinimg.com/originals/4b/7e/d6/4b7ed681095526300f71a69f765c37f8.png)；尺寸元数据：1000 × 1500。
- 外部来源线索：未返回；作者/许可证未知。
- 多标签：Card Design/牌框/潜在牌背；Artwork/装饰插画；Objects/玫瑰。
- 实际视觉观察：暖棕底上细玫瑰藤线描，中央厚重粉铜色卷草镜框包围烟云，月亮在顶端；层层框架密集。
- 应用场景：后续牌框边界研究，低优先级。
- 借鉴建议与边界：提取中心与边缘的信息分区；不采用厚雕花/棕金总色调，不替换现有细珠母框。
- 预览证据：第 3 批第 3 张；474x；已实际查看。研究参考，禁止直接进入生产 manifest。

### B20 — 逆光虹彩百合

- Pin ID（数字）：`null`（未取得）；Pin 页面原始链接：未取得。
- observed_anonymous_id：`e1_AfqPShwD4QwFgyuDeng0xbAkmoTwj7tM9EqpdzZPhZ9DvSPYtW0Q`。
- 临时图像匹配键：`pinimg:baae6749b9cf3a1f6a596df26dc84368`。
- [原始图片 URL](https://i.pinimg.com/originals/ba/ae/67/baae6749b9cf3a1f6a596df26dc84368.jpg)；尺寸元数据：736 × 977。
- 外部来源线索：未返回；作者/许可证未知。
- 多标签：Material/虹彩/透明薄膜；Objects/花朵；Atmosphere/日光。
- 实际视觉观察：蓝天白云后衬，花瓣乳白内侧与透明卷边并置，细密纵脉呈粉金青色折光，局部高光而非整片等亮。
- 应用场景：M1-A 优先：ART03 花瓣材质与自然光；ART04 光学关系。
- 借鉴建议与边界：借鉴脉络引导折射、薄边厚心；不照搬高饱和蓝天，避免花体与主球体同等抢眼。
- 预览证据：第 3 批第 4 张；474x；已实际查看。研究参考，禁止直接进入生产 manifest。

### B21 — The Moon 人物花卉卡

- Pin ID（数字）：`null`（未取得）；Pin 页面原始链接：未取得。
- observed_anonymous_id：`e1_AfqPShwoibmeeQAL6yfVKg8Hb6o1B7Rm4q8IxVD4z4HCwGF4usf-`。
- 临时图像匹配键：`pinimg:8d3ad4c7be8f026be5ae57bef5ec7f77`。
- [原始图片 URL](https://i.pinimg.com/originals/8d/3a/d4/8d3ad4c7be8f026be5ae57bef5ec7f77.jpg)；尺寸元数据：675 × 1200。
- 外部来源线索：[source_link](https://rentry.co/140-tarot-card-bundles-for-celestial-gothic-mystical-designs?moon-tarot-collages-for-tarot-design-aesthetic)（MCP 返回，未核验）。
- 多标签：Artwork/人物拼贴；Card Design/牌面；Typography/衬线大写。
- 实际视觉观察：黑底中央古典人物、巨大花卉包围，细浅色框与底部 THE MOON 衬线标题，星形剪贴分散其间。
- 应用场景：后续 22 卡独立叙事、Archive 缩略图识别研究。
- 借鉴建议与边界：借鉴人物主轴、框内艺术/底部标题分区；正文名称仍真实 DOM。不能按标题推断完整月亮牌义，也不直接复用人物/花剪贴。
- 预览证据：第 3 批第 5 张；474x；已实际查看。研究参考，禁止直接进入生产 manifest。

### B22 — 珍珠天穹拼贴

- Pin ID（数字）：`null`（未取得）；Pin 页面原始链接：未取得。
- observed_anonymous_id：`e1_AfqPShxCuXjBYWpwFb60ZHruJ3v8DkLD8FnWmRzuil7HUS9z7x-J`。
- 临时图像匹配键：`pinimg:cdae568b262f36d87af514bf782e222f`。
- [原始图片 URL](https://i.pinimg.com/originals/cd/ae/56/cdae568b262f36d87af514bf782e222f.jpg)；尺寸元数据：1080 × 1920。
- 外部来源线索：[source_link](https://www.shffls.com/shuffles/5300190912152912980)（MCP 返回，未核验）。
- 多标签：Material/珍珠/虹彩；Artwork/拼贴；Atmosphere/云层；Card Design/中心纹章。
- 实际视觉观察：中心珍珠与扇贝状圆盘，云层、纹理切片、左右斜向物体和外圈星芒相叠，粉蓝灰与局部白光。
- 应用场景：后续 The World/收藏封面构图探索候选；首页只参考中心宝物层级。
- 借鉴建议与边界：借鉴圆心重心和层次色温；减少碎片与闪星，不能把拼贴作为主界面语法。
- 预览证据：第 3 批第 6 张；474x；已实际查看。研究参考，禁止直接进入生产 manifest。

## 6. 自查、限制与下一次更新

- 22/22 原图键唯一、22/22 匿名 ID 已按公开页面原图地址对应；数字 Pin ID 0/22，不能宣称稳定 Pin 去重已完成。
- 多标签是基于图像的研究判断，不是 Pinterest 官方分类；Typography 证据集中于 B06/B21，Motion 只有静态意象，无动态预览证据。
- 来源作者、正版/授权、图像生成方式均未确认。保留平台水印/署名线索，不移除水印、不当作许可。
- 已对照 R01–R05 自查，未改变 PRD、批准方向、tokens 或交互契约。未做浏览器产品视觉验收：没有应用/UI 变更。
- 文档任务不运行 TDD、应用测试或构建；执行文本、来源映射、唯一性和本地链接检查。独立审查 pending，本次未启用子代理。

## 7. 2026-12-19 · 新增四张参考

Pinterest MCP 读取同一 Board，返回 26/26。按原图 URL 的文件名主干与旧记录比对，原 22 项都在。以下四项按本次差集顺序编号，均已实际查看 474x 预览。尺寸取自元数据。仅作 reference，未下载到仓库或用作网页素材。后续按用户要求将这四张预览依次传入内置 ImageGen，用于[星星 02](star-pilot-02/original.png)的风格参考。作者、授权及数字 Pin ID 未核实。

| 参考 | 原图尺寸 | 观察和可尝试的做法 |
|---|---|---|
| B23 [银燕和星链](https://i.pinimg.com/originals/c5/0f/26/c50f26c4065b759e33fa04e1fcd2cea0.jpg) | 1206×2081 | 两只银白燕子穿过黑与象牙白的接缝。翅膀有分层的亮片，细金链把不同大小的星串起来。让亮度落在羽缘和小珠上。 |
| B24 [雾林绣样](https://i.pinimg.com/originals/32/c3/7d/32c37dd921d1d75910c9b24a321963c6.jpg) | 474×593 | 树林和倒影柔焦，白色 X 针与细方格清楚地悬在前面。花茎有断点，空处透出蓝色林光。试用清晰针脚表现水中的碎光。 |
| B25 [彩饰书页](https://i.pinimg.com/originals/88/e4/d2/88e4d22e90a21cbf5c8013362129c106.jpg) | 1011×1200 | 旧纸的大块留白让金色、灰绿、酒红的卷草沿左上角生长。借其不对称和停笔位置，保留牌名与编号的独立排版。 |
| B26 [林间剪影](https://i.pinimg.com/originals/71/40/50/7140502eca1ed27607a1ed473b9ee13b.webp) | 736×983 | 深蓝与紫色的实景底片上，白剪影、星点和游丝般的线框在不同深度相叠。借明暗与遮挡关系，现有抽象牌面不引入人物和字样。 |

用户希望保留这四张的氛围。我的理解是让远景像失焦的记忆，近处能辨出手工材料。若再试「星星」，可用雾蓝水面托起边缘清楚的银线珠母星，让倒影断成疏密不一的针脚。先看缩小后星与水能否独立读出，再决定一角是否需要卷草。此为建议，未确认为整套牌规范。首张样张生成早于本次补充。

## 8. 力量与高塔的参考复核

2026-12-19 通过[公开 Board](https://www.pinterest.com/wdannpythia/pythias-veil-borad/)和图片链接只读复核。页面显示 26 项。首批列表有 25 个不同的图像键，画板预览列表另含 B22。两组取并集与 B01–B26 一一对应，实际查看 26 张，未发现新增图像。此次未使用 MCP，未取得稳定数字 Pin ID。未将参考图片加入仓库，授权状态不变。

已按用户要求，将下列两组参考按所列顺序分别传入 ImageGen，生成[第三版试稿](../../verification/m5/pilots-03-300.png)。高塔 03 已通过用户艺术验收。力量 03 的侧身步态力度不足，已据此改为[迎面迈步的第四版](strength-pilot-04/original.png)。用户认为第四版玻璃感过强。[第五版](strength-pilot-05/original.png)保留步态，重新参考 B24 雾林绣样和 B26 林间剪影，将折射高光换成哑光针脚与褪粉丝带。用户已确认[力量 05、高塔 03、星星 03](../../verification/m5/pilots-05-300.png)均通过艺术验收。

- **力量**。借 B26 的逆光剪影、B12 的掌心与暗部留白、B23 的银线和羽缘高光。让两只手之间的细链承托一只行走的银狮，用微微下沉的弧度表现重量。缩小时要看清迈出的前爪和链的弧度。
- **高塔**。借 B16 的仰视透视、B09 的云中阶梯和 B11 的细长星芒。站在塔底向上看，旋梯在半空断开，几级浮起的台阶折射出局部虹彩。保留狭长拱窗和断裂的塔冠，避免只看出漩涡。

## 9. 第二批的闪光参考

用户截图中的银燕与林间剪影对应 B23 和 B26。第二版分别借用前者银线串起的细长八芒星、后者失焦背景上的小十字光点。星光跟随各自的主体，保持哑光底色。见[两版对照](../../verification/m5/batch-02-compare.png)与[逐张来源](../asset-inventory.md)。仅调整第二批，首批三张未改。
