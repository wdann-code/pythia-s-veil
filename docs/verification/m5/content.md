# M5 · 逐牌内容审阅

网页和[全套插画](deck-22.jpg)已通过体验验收。draft-3 更新每日解读、建议、牌面象征与三牌中的主题解读。用户已确认 22 张牌的双语解读通过验收。七段测试音乐与全部 22 张牌的配对均已通过听审。

## 一次看完每日指引

在仓库根目录运行 `node scripts/review-readings.mjs readings.pdf`。需要 Node 26、项目依赖和 Playwright Chromium，也可以设置 `CHROMIUM_PATH` 指向本机 Chromium。导出的 PDF 只供审阅，提交前请移到仓库外。每张牌一页，按 0 至 XXI 排列。页首是插画、象征和反思问题，正文为五个主题的中英文解读与建议，页脚为当前配乐分类。源数据来自 [compose](../../../src/domain/daily.ts) 和[情绪配置](../../../src/domain/emotion.ts)，不读取个人收藏。

先读第 9 页「力量」，比较同一张牌的五种选择。再对照第 14、16、17 页的「死神」「恶魔」「高塔」，检查有没有给读者制造焦虑、暗示必然结果或替人做主的语句。反馈可直接写页码、主题和想改的一句话。

## 在网站补验

使用独立浏览器上下文抽取新版每日指引，检查中文和英文建议是否表达同一个动作。在三重神谕里选择相同主题，读完三个位置和总结。三牌使用相同的主题解读，建议随牌位和主题变化。旧收藏和已经翻到一半的牌阵沿用抽取时保存的文字。无需清除原有记录。

## 情绪映射

[逐牌听审与三张牌的 A/B 对照](music.md)列出了全部章节、备选原因和复现方法。

draft-4 采用太阳 B、倒吊人 B、恶魔 A，其余 19 张保持原配。解读正文沿用 draft-3。下表为新抽取结果，旧记录保留抽牌时的配乐。

| 牌 | 当前情绪 | 关键词 | 反思问题 |
|---|---|---|---|
| 00 · 愚者 / The Fool | 好奇与启程 | Beginnings · Trust / 启程 · 信任 | What might you try as a beginner?<br>如果允许自己做个新手，你会尝试什么？ |
| 01 · 魔术师 / The Magician | 勇气与力量 | Focus · Skill / 专注 · 创造 | Which skill have you been overlooking?<br>你忽略了自己的哪一种能力？ |
| 02 · 女祭司 / The High Priestess | 未知与直觉 | Silence · Intuition / 静默 · 直觉 | What becomes clearer in silence?<br>安静下来时，什么变得更清楚了？ |
| 03 · 皇后 / The Empress | 联结与温暖 | Care · Growth / 滋养 · 生长 | What needs gentleness today?<br>今天，什么值得被温柔地照顾？ |
| 04 · 皇帝 / The Emperor | 勇气与力量 | Structure · Boundaries / 秩序 · 边界 | Which boundary would help you rest?<br>哪一道边界能让你安心休息？ |
| 05 · 教皇 / The Hierophant | 平静与沉思 | Learning · Tradition / 传承 · 学习 | Which inherited belief still fits you?<br>沿袭至今的信念中，哪一条仍适合你？ |
| 06 · 恋人 / The Lovers | 联结与温暖 | Connection · Choice / 联结 · 选择 | What choice would honour your values?<br>怎样的选择更贴近你珍视的事物？ |
| 07 · 战车 / The Chariot | 勇气与力量 | Direction · Will / 方向 · 意志 | Where would you like to steer your energy?<br>你想把精力引向哪里？ |
| 08 · 力量 / Strength | 勇气与力量 | Courage · Tenderness / 勇气 · 温柔 | When has kindness taken courage?<br>哪一次温柔也需要勇气？ |
| 09 · 隐者 / The Hermit | 平静与沉思 | Solitude · Insight / 独处 · 洞察 | What can you hear away from the crowd?<br>离开人群，你能听见什么？ |
| 10 · 命运之轮 / Wheel of Fortune | 改变与重生 | Cycles · Change / 循环 · 变化 | What remains in your hands as things change?<br>变化之中，什么仍由你掌握？ |
| 11 · 正义 / Justice | 平静与沉思 | Balance · Honesty / 平衡 · 诚实 | Whose perspective is missing?<br>还有谁的视角没有被看见？ |
| 12 · 倒吊人 / The Hanged Man | 未知与直觉 | Pause · Perspective / 停顿 · 视角 | What changes if you wait a little?<br>如果再等一会儿，会有什么不同？ |
| 13 · 死神 / Death | 改变与重生 | Release · Transition / 放下 · 转化 | What are you ready to put down?<br>有什么已可以轻轻放下？ |
| 14 · 节制 / Temperance | 联结与温暖 | Rhythm · Integration / 节奏 · 调和 | Where could a slower pace help?<br>在哪件事上慢一点会更好？ |
| 15 · 恶魔 / The Devil | 未知与直觉 | Attachment · Awareness / 依恋 · 觉察 | Which habit no longer serves you?<br>哪一个习惯已不再适合你？ |
| 16 · 高塔 / The Tower | 改变与重生 | Clarity · Rebuilding / 清醒 · 重建 | What deserves a firmer foundation?<br>有什么值得你重新打好基础？ |
| 17 · 星星 / The Star | 希望与治愈感 | Hope · Renewal / 希望 · 新生 | What small light has stayed with you?<br>哪一点微光一直陪伴着你？ |
| 18 · 月亮 / The Moon | 未知与直觉 | Dreams · Uncertainty / 梦境 · 未知 | What would you like to understand before deciding?<br>做决定前，你还想弄清什么？ |
| 19 · 太阳 / The Sun | 好奇与启程 | Joy · Vitality / 喜悦 · 活力 | What brought you an effortless smile?<br>什么让你不由自主地笑了？ |
| 20 · 审判 / Judgement | 改变与重生 | Awakening · Reflection / 觉醒 · 回望 | What story could you tell differently now?<br>现在的你会怎样重述那段故事？ |
| 21 · 世界 / The World | 联结与温暖 | Wholeness · Completion / 完整 · 圆满 | Which part of your journey deserves recognition?<br>这段旅程里，哪一步值得被肯定？ |

## 工程复核记录

- 基线 [de5142f](https://github.com/wdann-code/pythia-s-veil/commit/de5142fb4fd63d7deb7ceb0d393e06e47336eb50) 下，[内容测试](../../../tests/unit/reading-copy.test.ts)测出每种语言仅 5 条不同的每日行动建议。draft-3 每种语言有 110 条不同的解读和 110 条不同的建议。逐字去重无法评估近义重复或翻译质量。
- 从该提交导出原版牌组、情绪、每日和三牌模块，按每个主题和每张牌构造合成记录。三牌用固定顺序取连续三个牌号，到末尾后绕回开头，分别保存已翻开 0、1、2、3 张的状态。新版读取后逐字段比较，110 条每日记录与 440 个三牌状态均与原结果相同。此检查未枚举所有三牌排列。
- 按两个语言版本的解读字段总字符数各取最长样本，分别为中文「高塔」和英文「审判」的爱与关系。Chromium 模拟 320 × 640，滚动后均可看到完整行动建议，正文横向溢出为 0。真机与 Safari 待验。
- 使用审阅脚本导出 22 页，在 PDF 中核对页数、页脚及「力量」「高塔」样页。工程独立审查待完成。
