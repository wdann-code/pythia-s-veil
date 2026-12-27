# Pythia’s Veil · 项目交接

**换机先看[快速同步手册](docs/workflows/computer-sync.md)。** 打开包含本文件和 `package.json` 的仓库根目录。Codex 负责开发与验证，VS Code 用于人工编辑。无需旧对话即可接管。

## 当前断点 · M5 发布准备

**用户已确认新版星标收藏。** 新的每日与三牌结果仅在点星后加入原星月回廊，旧收藏和每日记录保留。同一张牌在两种仪式中共用一颗星。见[存储规则](src/adapters/favorites.ts)与[验收截图](docs/verification/m5/stars/rounded/)。

**M5 发布准备**　本轮基于配乐验收提交 `0acee59`，包含素材归档、静态导出检查及语言、动效、收藏的无障碍修正。另已修复日期链接在存储不可读时丢失目标、跨标签页恢复旧候选两项问题。新增 `npm run test:release` 检查。旧候选已从 `public` 移入 `docs/design/references`，避免随网页导出。接管时核对远端 `main` 和本地工作区状态。

**恢复工作**　先核对[发布准备记录](docs/verification/m5/release.md)。若检查未完成，依次运行 `npm run test:assets`、`npm run build` 和受影响的浏览器测试。继续[实机与读屏验收](docs/verification/m5/device.md)及[素材授权核实](docs/verification/m5/clearance.md)。已验收的原画、文案、配乐保留，不自动重做。提交、推送与部署需要新的授权。

## 既有验收

**M5 全部 22 张牌面及网页接入体验已通过用户验收。** [全套](docs/verification/m5/deck-22.jpg) · [版本清单](docs/design/references/m5-review.json) · [浏览器验证](docs/verification/m5/verification.md) · [面试复盘](docs/retrospective/ai-native.md)。 M3、M4 已完成独立代码审查与修复，复核基线为 `9ac27ff`。接管时先核对 Git 状态和本地未提交文件。

**网页验收基线为 `de5142f`，双语解读验收基线为 `36632fa`。** 22 张牌的双语解读 draft-3 已通过用户验收。[逐牌审阅说明](docs/verification/m5/content.md)提供离线导出方法。验收新版请用独立浏览器上下文，已有的今日牌会保留抽取当天的文字。

[星星 03](docs/design/references/star-pilot-03/original.png)沿用[第二版](docs/design/references/star-pilot-02/original.png)的雾林、珠母八芒星与星链，右上和左下改为相互呼应的十字绣铃兰藤蔓。见[四张参考 B23–B26](docs/design/references/reference-notes.md)与[资产台账](docs/design/asset-inventory.md)。

[力量 02](docs/design/references/strength-pilot-02/original.png)与[高塔 02](docs/design/references/tower-pilot-02/original.png)均未获用户采纳，第二版只作留档。见[三张并排](docs/verification/m5/pilots-02-300.png)和[缩略图](docs/verification/m5/pilots-02-110.png)。初版已留档。用户希望每张牌有自己的构图，铃兰角花与星光倒影只属于星星。力量改用熟睡的狮子和丝纱红花，高塔采用撕开的照片与断线。已查看公开 Board 的 26 张图，未发现新增图像。见[两组构图提案](docs/design/references/reference-notes.md#8-力量与高塔的参考复核)。

按用户要求，用上面两组参考各试制了一张。[力量 03](docs/design/references/strength-pilot-03/original.png)让银狮踏上双手悬起的细珠链，[高塔 03](docs/design/references/tower-pilot-03/original.png)从塔内仰望断裂的旋梯。见[三张并排](docs/verification/m5/pilots-03-300.png)与[缩略图](docs/verification/m5/pilots-03-110.png)。用户已验收高塔 03，认为力量 03 的侧身步态力度不足。

[力量 04](docs/design/references/strength-pilot-04/original.png)以第三版为底稿，银狮正面走来，一只前爪越过珠链，另一只压住链条。见[三张并排](docs/verification/m5/pilots-04-300.png)与[小图](docs/verification/m5/pilots-04-110.png)。用户指出第四版玻璃感过强，希望去掉贝壳般的折射光彩。

[力量 05](docs/design/references/strength-pilot-05/original.png)保留正面步态，改用哑光绣线和褪色织物。鬃毛藏有小玫瑰，双手悬起细线，前爪下方散落十字针。见[三张并排](docs/verification/m5/pilots-05-300.png)与[小图](docs/verification/m5/pilots-05-110.png)。本次艺术验收涵盖这三张原图。后续可参考三张的复古梦境氛围，构图与材质按牌意变化。

**第二批已验收** · [愚者 02、恋人 02、隐者 02、月亮 02](docs/verification/m5/batch-02-glints-300.png)分别覆盖好奇与启程、联结与温暖、平静与沉思、未知与直觉。按用户截图参考 B23、B26 增加局部星芒，保留无闪光的第一版。见[上下对照](docs/verification/m5/batch-02-compare.png)、[小图](docs/verification/m5/batch-02-glints-110.png)和[七张并排](docs/verification/m5/seven-glints-180.png)。

**第三批已验收** · [魔术师 01、女祭司 01、皇后 01、皇帝 01](docs/verification/m5/batch-03-300.png)将星光分别放在银线、月蛾、浇花的水滴与石台边角。见[缩略图](docs/verification/m5/batch-03-110.png)与[两批八张对照](docs/verification/m5/pending-eight.png)。

**第四批已验收** · [余下十一张](docs/verification/m5/batch-04.jpg)。用户明确确认其余 19 张通过并授权接入。回廊与总览使用小图，揭晓与详情使用大图。新旧记录都按原牌 ID 对应图片。

**M4 星月回廊、收藏详情与首次交互启动音乐已于 2026-12-18 通过用户验收。** [有声验收录屏](docs/verification/m4/hall-audio.mp4)保留网页默认的 35% 背景音乐音量。用户确认沿用深紫色星月回廊作为收藏主场景，取消独立横向画廊。靠近已收藏的牌后查看解读，也可从总览直接打开详情。连续换牌、返回时定位当前牌、键盘与触摸的验证路径见[验收说明](docs/verification/m4/verification.md)。真机手势与低性能设备待验证。

M3 的[情绪配置](src/domain/emotion.ts)驱动局部光晕、双语标签、组合总结语气和[音频](src/adapters/sound.ts)。新结果使用 draft-4，旧版 draft-1、draft-2 和 draft-3 保持原有的牌号、情绪和解读。收藏和会话仍沿用原存储键。组合取多数，三张各不相同时取现在位。[第二版七段编曲](docs/design/asset-inventory.md#2026-12-14--m3-七类情绪测试编曲)已于 2026-12-14 通过用户听审，22 张牌的配乐已获确认。

**2026-12-13，M1-B 已通过用户人工体验验收。** [入口及选择页](src/features/experience/experience.tsx)可进入每日指引，桌面和手机展示 22 张牌，中央完整、两侧收紧。[横滑、拖动、滚轮、方向键或点侧牌](src/features/experience/use-fan-scroll.ts)让牌沿弧线转到中央。轻点中央牌或回车确认。风迅速打散牌群，背景转入暮紫，选中牌靠近、悬停、随弧光旋转上浮，其余 21 张缓慢落在画面下方，随后自动进入解读，可跳过。[每日记录](src/adapters/daily.ts)在本机按当地日期保存，首次写入需要 Web Locks。刷新或同日再进入可回看。收藏默认进入[星月回廊](src/features/experience/passage.tsx)，滑动、滚动或用方向键移动，点牌靠近，再点已收藏牌看解读。“总览”保留 22 格。用户已于 2026-12-13 通过当前音乐验收。音乐和揭晓音可独立控制。

**2026-12-14 · 用户已确认验收 M2 三重神谕。** 验收覆盖[飞牌、三牌悬浮与点击牌背翻面](docs/verification/m2/verification.md)。点悬浮牌可撤回，按过去、现在、未来依次揭晓，开启减少动态效果后仍需手动揭晓，牌会直接就位和翻面。[牌阵界面](src/features/experience/threefold-scene.tsx)复用每日的 22 张牌扇，选择三张后显式确认。五种主题、三个位置、组合情绪和双语总结由[牌阵逻辑](src/domain/threefold.ts)生成。[会话适配器](src/adapters/threefold.ts)仅向本标签页 sessionStorage 保存最后一次成功写入的结果。刷新带结果 ID 的链接可恢复，无法访问或损坏时不会自动重抽。未确认的选牌不跨刷新保存。拒写仍能在当前页面阅读并重试。切勿把牌阵保存视为 Daily 收藏或云端同步。

## 已确定的视觉选择

**2026-12-12，用户已通过 M1-A 当前版本的人工视觉与交互验收。** 确认的效果包括整体风格、首页与仪式选择页的柔焦开场、刺绣标题显现与回位、球体与文字显现后按钮淡入，以及选中 Daily Arcana 时球体上浮发光。仓库内旧截图和录屏早于本次调整，详见[开场与选中决策](docs/engineering/decisions.md)。

| 项目 | 当前决定与证据 |
|---|---|
| 品牌 | 保持 [Oneiric Witchcraft](docs/design/visual-directions.md)、自然逆光、珠母、虹彩薄膜和独立漂浮物。虹彩留在物体材质上。 |
| 标题 | 首页和仪式页主标题用紫罗兰色十字绣。先放大居中，球体柔焦，逐笔显现并伴随细碎闪光，完成后回位。其余文字用静态系统手写体，各设备字形可能不同。见[标题组件](src/components/embroidered-title.tsx)。 |
| 展示牌 | 用户已确认[抽象正面 02](public/assets/prototype/veil-card-02/face.webp)，认可[月相珍珠牌背 01](public/assets/prototype/veil-card-01/back.webp)。保留帷幕、海浪与珍珠的抽象表达，避免回到人物与宗教光轮构图。它们只用于当前展示，未定义整套 22 张牌。 |
| 验收边界 | 上述牌面确认不等同于整个里程碑关闭或发布许可。其余候选、正式字体、授权核查与独立审查仍待完成。详见[资产台账及生成记录](docs/design/asset-inventory.md)。 |

查看当前[桌面首页](docs/verification/m1-a/veil-card-02/entrance-desktop.png)、[手机首页](docs/verification/m1-a/veil-card-02/entrance-mobile.png)、[球体特写](docs/verification/m1-a/veil-card-02/orb.png)及[仪式页](docs/verification/m1-a/veil-card-02/ritual-desktop.png)。[开场录屏](docs/verification/m1-a/ritual-title-01/titles.webm)用于核对动效，录制时仍是旧人物正面。

## 验收与下一步

M1 修复覆盖收藏身份校验、读取失败及跨标签页恢复、回廊键盘焦点、后台音效续响和短屏重叠。M1 与 M2 已完成独立代码复核。M2 实现验证通过 26 项单元与集成测试、20 项 Chromium 每日与三牌回归、类型检查、lint 和生产构建。可查看[中文操作录屏](docs/verification/m2/ritual/threefold.webm)、[桌面选牌](docs/verification/m2/ritual/float-1280.png)与[手机尺寸揭晓](docs/verification/m2/ritual/past-390.png)。

1. [M3 七类情绪与音频](docs/engineering/implementation-plan.md)已修复静音后串曲、同牌切页跳曲、快速返回及挂起超时。新版太阳配好奇与启程，倒吊人和恶魔配未知与直觉。
2. 手机真机与 Safari 兼容性待复核，重点检查滑动、短屏、横屏和后台音频恢复。
3. M4 已修复跨标签记录失效、暂时拒读后的日期恢复、回廊链接焦点和短横屏按钮可达性。见[横屏回廊](docs/verification/m4/review-1219/landscape-568.jpg)。
4. [逐牌听审](docs/verification/m5/music.md)已通过。下一步核对母版规格、正式配乐与发布授权，再完成独立审查。M5 尚未关闭。

## 工具与权限

- 环境为 Node 26.15.0、npm 12.2.3，依赖由锁文件恢复。普通本地预览不需要 API 密钥、数据库、Pinterest 或生成服务。
- UI 设计、实现和审查使用 `app-ui-ux-best-practices`，以现有品牌决定和实际浏览器截图为准。新增位图时使用 `imagegen`。在新机检查技能是否可用，缺失时报告。不要用 `pixel-paper-editorial` 替换主产品风格。
- 在另一台电脑继续制牌时先按[换机手册第 6 节](docs/workflows/computer-sync.md#6-在另一台电脑继续制作牌面)检查工具。已有星星原图、提示词和[参考笔记](docs/design/references/reference-notes.md)可复用。需要浏览 Board 时再检查 Pinterest MCP。参考图不直接用于网页。未经授权不要调用 OJO 或付费服务。
- 本机另有未提交的 Codex 路由设置及配套说明，涉及 `.codex/config.toml`、`AGENTS.md`、工程决策和复盘。它们不随本次交接推送，不影响网页运行。如需迁移，另行核对设置，不复制凭据或整个用户配置目录。
- 不擅改 [PRD](docs/product/prd.md)，不自动进入下一里程碑。提交、推送、部署均按当次授权执行。上次授权不延续。

## 复制给新电脑上的 Codex

> 接管当前文件夹中的 Pythia’s Veil。先只读核对工作目录、git status --short --branch、最近提交，读取 AGENTS.md、README.md、PROJECT_HANDOFF.md、相关 PRD、设计与工程文档、最近复盘。用实际源码和验收证据核实断点，注意早期文档阶段描述已过时。保留所有本地修改。请汇报已实现范围、本机缺失工具、未完成验收和建议的下一步。不要重新初始化、重新生成素材、自动接入未批准的样张、提交、推送或部署。

后续换机前，如项目进度有变化，更新本文的应用基线、验收结果、未完成事项及仅存在于本机的内容。不要写入密钥或私人数据。
