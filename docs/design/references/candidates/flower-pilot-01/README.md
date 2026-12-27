# Flower ImageGen Pilot 01

2026-12-11 · status: prototype / candidate · 人工艺术验收 pending。本目录未被业务代码引用，不是已批准网页资产。

## 输入与来源

Board：https://jp.pinterest.com/wdannpythia/pythias-veil-borad/ 。引用编号对应 docs/design/references/reference-notes.md；数字 Pin ID 仍为 null，不把资源键冒充 Pin ID。

| 输入顺序 | 参考及原始图片地址 | 本次实际看图后的选择理由与限制 |
|---|---|---|
| 1 / B10 | https://i.pinimg.com/originals/b8/1c/8d/b81c8df92586730c0cf3a1670f1589aa.png | 不规则膜状花瓣、厚薄差异、细花蕊和局部高光；不采用花束密度、黑底与悬丝。MCP 外部来源线索 https://www.instagram.com/coldpink.archive 未核验 |
| 2 / B18 | https://i.pinimg.com/originals/9e/7f/0e/9e7f0e8112f525e71cf00f59fd0113e3.jpg | 乳白/暖粉花色、自然卷瓣、弯茎；不采用液滴、多花、花苞和黑底 |
| 3 / B20 | https://i.pinimg.com/originals/ba/ae/67/baae6749b9cf3a1f6a596df26dc84368.jpg | 纵向细脉、逆光与局部清晰反射；降低彩虹饱和度，不采用蓝天和原构图 |

三图由 Pinterest MCP pinterest_preview_images(size=736x) 实际返回图像块并查看，然后立即调用内置 image_gen.imagegen，num_last_images_to_include=3、transparent_background=true。传入的是这三张会话图片，不是只有 URL 或文字；未额外下载参考图片。三图创作者、许可证、真实摄影/合成方式未核验，研究参考不视为已授权商业资产。

## 生成记录

只调用一次内置 ImageGen，得到一个候选；没有 CLI/API fallback、其他付费服务或购买 credits。准确完整 Prompt 见 [prompt.txt](prompt.txt)。没有传入 OJO 整页图或 SVG；OJO 与实际网页截图仅用于人工构图/风格校准。

原始工具输出：`C:/Users/temp/.codex/generated_images/01a2633b-bbfb-77d0-a9ba-7931d19b0c41/exec-167a859e-8258-46e0-a5a7-df7a754848e5.png`。原件保留，逐字节复制为本目录 `flower-original.png`。未裁切、重绘或修改生成主体。ImageGen 未在结果中提供可核验模型版本，不作猜测。

## 验收标准与结果

计划：读取规范/真实截图 → 实际查看三图并选择 → 一次参考图生成 → 检查文件/alpha/边缘 → 保存候选和来源 → 停止等待人工艺术验收。

- PNG，1020×1542，sRGB，4 channels / RGBA，1,236,870 bytes。
- SHA-256：`abf925462623d5216368e9a478b5385f4737d2ebe26905582c66ed6b5fde9b8c`。
- 完全透明 1,034,991 pixels；部分透明 537,599；完全不透明 250。实际 alpha 非全 255，透明成立。
- 其中 alpha ≥250 为 450,884 pixels：花瓣主体多数近不透明，视觉透光不等于物理正确的背景透射。不能单凭“部分透明像素很多”宣布材质透明完美。
- 非零 alpha bbox 为 [0,0,1010,1529)；顶边 14 pixels、左边 61 pixels 非零。alpha ≥8 主体 bbox 从 (14,15) 到 (1005,1526)，主要轮廓尚完整， stem tip 可见，但约 15px 留白不足；弱 alpha 杂点触边，存在边缘质量问题。
- 实际查看原图及浅底 #EFE8E3、深底 #30363B 的合成诊断预览；未见棋盘格、文字、边框、球体、卡牌或明显整块背景残留。细边与稀疏弱 alpha 杂点不能宣称无瑕疵。
- 单花与弯茎适合独立图层技术路径；**当前不建议直接替换网页资产**，需人工审查留白、边缘和材质。没有执行真实网页集成或动效验收。

机器结果见 [validation.json](validation.json)。`inspection-light.png` 与 `inspection-dark.png` 是同一候选缩放至 1000px 高的合成诊断图，不是额外生成的艺术资源，也不是透明网页资产。检查使用已安装 sharp；首次 Pillow 检查因未安装而未执行，没有为此安装依赖。没有运行 lint/test/build：本次未改业务、样式或依赖，验证对象为独立图像及文档。

## 与 SVG / 艺术方向的对照

当前 lily-study.svg 是规则重复的矢量花瓣与平滑曲线。候选具有不同卷曲方向、分叉细脉、自然花蕊细节和更复杂的局部反射，减少扁平插画感；颜色与 OJO 的淡白暖粉、自然逆光、轻植物一致。不同之处是花冠更张开、更繁复，脉络较密且珠光/玻璃感偏强，尚不能称为真实摄影或与 OJO 完全一致。未知原图摄影来源不因生成结果而变成已知。

候选为 AI 生成的参考引导试作，不直接复制参考的多花/滴水/天空构图；这不是原创性或权属的法律保证。来源许可与最终艺术批准仍待核验。本次自查不冒充独立审查，等待人工艺术验收。没有自动二次生成、未覆盖 SVG、未 Commit/Push。
