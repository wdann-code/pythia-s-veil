# Pythia’s Veil — Emotion System

版本：0.1 · 2026-12-10。来源标签与品牌约束见 [design-system.md](design-system.md)。本文件将 PRD 的七类初步情绪转为配置契约；分类沿用 [A]，具体参数和映射方法为 [P]，22 张逐卡映射尚待内容负责人确认 [D]。

## 1. 统一配置与优先级

Emotion Profile 是卡牌艺术指导、环境、动效、声音和文案的共同引用，不允许各页面单独按卡名猜测颜色/音乐。它不改变已经完成的卡面插画，不对整张艺术进行实时染色，也不改变阅读正文/错误提示/焦点 tokens。

| 字段 | 约束与用途 |
|---|---|
| `profileId` | wonder / serenity / harmony / power / transformation / mystery / hope |
| `version` | 配置版本；历史结果保存使用过的版本 |
| `label.zh-CN` / `label.en` | 双语情绪名 |
| `artDirection` | 供插画创作使用的光照/象征提示；不能替代独立卡义 |
| `atmosphere` | 支持色、光线方向不变、局部光强、环境强度 0..1；不含正文色 |
| `motion` | 基础 motion token 引用、节奏倍率、漂浮幅度上限 |
| `audio` | musicCueId、revealCueId、相对能量、crossfade token；资产状态见台账 |
| `copyTone` | 用词倾向、避免语气、反思问题风格；不是预测模板 |
| `fallbackId` | 默认 serenity；禁止循环 fallback |

卡牌记录契约 [P]：cardId、number、双语 name、artAssetId、keywords、symbolism、themeTemplates、positionTemplates、primaryEmotionId、可选 secondaryEmotionIds、musicCueOverride（仅经审核）、contentVersion。缺少 emotionId 时回落 serenity，记录内容缺口但不阻断阅读。解读模板必须使用 cardId+themeId+position+emotionId+contentVersion 确定性组合，不能因重新播放或刷新随机更换文案。

优先级：用户静音/reduced-motion/可读性 → 当前阶段约束 → 当前牌/组合 profile → profile fallback。情绪不得改变随机抽牌概率，不宣称从用户文字推断心理状态，也不自动增强“负面牌”的恐惧感。

## 2. 七类情绪的表达 [P]

表中颜色仅为局部环境支持色建议，不是全屏主题或 OJO 精确取样。主光位置、珠母、丝线、衬线与浅色阅读底始终不变。

| ID / 中文 | 视觉与艺术指导 | 动效相对基线 | 音乐方向 / 文案 |
|---|---|---|---|
| wonder / 好奇与启程 | `#DFE8DC` 微绿晨光；开放构图、薄膜折射引向远处 | 环境强度 .35，节奏倍率 1.0，漂浮 ≤4px | 稀疏晶莹音色与柔和气息；“可以探索…”而非“即将发生…” |
| serenity / 平静与沉思 | `#DDE8E8` 冷白雾；平稳光场、较多负空间 | .25，1.15，≤2px | 持续柔和织体、稀疏旋律；留空间给反思 |
| harmony / 联结与温暖 | `#EAD8D5` 柔玫瑰反射；成对植物/丝线关系 | .35，1.1，≤3px | 温暖和声、轻柔共鸣；强调沟通与互相理解，不保证关系结果 |
| power / 勇气与力量 | `#DFD7C5` 珍珠暖光，主体更清晰；不加金色宫殿 | .45，.9，≤2px | 稳定低频脉动，避免战争鼓；强调可选择的行动，不命令用户 |
| transformation / 改变与重生 | `#DCD9E3` 灰紫薄雾与开裂光隙；变化但无惊吓 | .4，1.15，≤3px | 缓慢和声转移与解放感，无恐怖上升音；接纳转变、不预言损失 |
| mystery / 未知与直觉 | `#D7D6E3` 浅紫灰边缘失焦、细线若隐若现；正文清晰 | .3，1.2，≤2px | 低密度悬浮音色，无突发强音；承认不确定，邀请观察 |
| hope / 希望与治愈感 | `#DCEBE5` 柔冷光与暖珍珠小高光；向光生长 | .4，1.0，≤4px | 轻盈上行但不过分欢庆；支持和可能性，不作治疗承诺 |

倍率仅影响环境动作/氛围过渡，不改变按钮响应、共享元素的可操作时机或读取速度。实际最大位移仍受 design-system 的全局上限约束；阅读阶段全部环境漂浮归零。

[O] 04 的 The Star 旁有 Hope / Renewal / Serenity，可作为 **The Star → hope（主）+ serenity（次）** 的试制依据 [P]；其余 21 张没有经过确认的逐卡情绪映射，不能以行业刻板印象自动批准。多张插画需要共享材质语言，但具体象征不能只换一朵花或一个颜色。

## 3. 仪式阶段的情绪轨迹

| 阶段 | 输入与情绪表现 | 切换事件 |
|---|---|---|
| Entrance | serenity 基线，少量 mystery 的未知感；不读取未来结果 | 用户进入后音频允许启动 |
| Ritual Selection / Intention | serenity；选择主题不预示将抽到何牌 | 选择模式/主题只提供局部反馈 |
| Card Drawing | 同一基线，预期强度由 .25 到 .4；背面不编码结果 | 确认后一次集中光变化，不反复累积 |
| Revelation | 显示正面时启动该牌 profile，环境 1200ms 渐变 | `card.faceVisible`；音效独立 |
| Reading | 当前牌 profile 保持，环境静止；正文与反思优先 | 结果可见后不再周期变色 |
| Archive overview | serenity 的回忆氛围，所有缩略艺术保持原色 | `archive.overviewEntered` |
| Archive gallery/detail | 停留到当前已解锁卡后应用其 profile | `archive.selectionSettled`；锁定卡回落基线 |

Threefold [P]：每张首次揭晓只触发自己的短音效，保持仪式背景音乐，避免连续换三首。第三张/“查看全部”完成后再切到组合 profile。组合算法建议：主情绪多数优先；全部不同时选“现在”位置的主情绪，次情绪用于总结文案而非叠三层音乐。规则是确定性的，并记录 `combinedEmotionId`。需内容负责人以代表性组合审阅，不能将这项建议视为已批准牌义。逐张回看文本不自动换整套音乐；若以后引入单卡试听须明确用户操作。

Archive 锁定卡不播放专属音乐或提前暴露其艺术内容；快速滑过各卡只更新选中，环境与音乐待稳定 300ms 再切换。动作被新选择中断时只落实最新目标，不能排队轮播旧情绪。

## 4. 一致性验收与人工关口

- 相同结果、主题、版本与语言得到同一语义解读；语言切换保持 profile，不重播 reveal。
- profile 变化只作用于允许字段；主卡不染色，普通文本对比不下降，按钮/错误语义不变。
- 结果回看使用原 profile 版本；资源撤回或不可用时使用已记录 fallback 并保留原解读。
- 静音、reduced-motion、艺术加载失败分别独立降级，不改变牌名或结果。
- 审阅 The Star 试制卡、一个 power 与一个 transformation 代表样张，确认差异来自象征和情绪而非改换整体风格；本阶段不生成样张。
- [D] 最终 22 卡 primary/secondary 情绪表、主题与位置模板、Threefold 聚合规则须内容负责人批准。字体/音乐选择不会自动批准内容映射。
