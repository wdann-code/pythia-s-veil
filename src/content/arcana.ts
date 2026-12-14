import type { Profile } from '@/domain/emotion';
// Draft, upright-only Major Arcana. Number is canonical (Strength VIII, Justice XI).
// Freeze draft-1 identities for validation of existing snapshots.
export const originalProfiles = ['hope','hope','serenity','hope','serenity','serenity','hope','hope','serenity','serenity','hope','serenity','serenity','hope','serenity','serenity','hope','hope','serenity','hope','hope','serenity' ] as const;
type Entry = [number, Profile, string, string, string, string, string, string, string, string];
export const arcana: Entry[] = [
  [0,'wonder','The Fool','愚者','Beginnings · Trust','启程 · 信任','A small bundle leaves room for the unexpected.','轻便的行囊，为意料之外的风景留出了位置。','What might you try as a beginner?','如果允许自己做个新手，你会尝试什么？'],
  [1,'power','The Magician','魔术师','Focus · Skill','专注 · 创造','The tools on the table are abilities already within reach.','桌上的器具象征你手边已有的能力。','Which skill have you been overlooking?','你忽略了自己的哪一种能力？'],
  [2,'mystery','The High Priestess','女祭司','Silence · Intuition','静默 · 直觉','Behind the veil, a quiet knowing takes shape.','帷幕后，安静的觉察正慢慢成形。','What becomes clearer in silence?','安静下来时，什么变得更清楚了？'],
  [3,'harmony','The Empress','皇后','Care · Growth','滋养 · 生长','A garden grows through repeated acts of care.','花园的繁盛，来自一次次细微的照料。','What needs gentleness today?','今天，什么值得被温柔地照顾？'],
  [4,'power','The Emperor','皇帝','Structure · Boundaries','秩序 · 边界','A stone seat offers support and a place to stand firm.','石座象征安稳的支撑与清晰的界限。','Which boundary would help you rest?','哪一道边界能让你安心休息？'],
  [5,'serenity','The Hierophant','教皇','Learning · Tradition','传承 · 学习','Crossed keys represent wisdom passed between generations.','交叠的钥匙象征代代相传的经验。','Which inherited belief still fits you?','沿袭至今的信念中，哪一条仍适合你？'],
  [6,'harmony','The Lovers','恋人','Connection · Choice','联结 · 选择','Two figures meet without losing their separate outlines.','两个人相遇，仍保有各自的轮廓。','What choice would honour your values?','怎样的选择更贴近你珍视的事物？'],
  [7,'power','The Chariot','战车','Direction · Will','方向 · 意志','Two opposing forces can carry a single chariot.','两股不同的力量，也能牵引同一辆车。','Where would you like to steer your energy?','你想把精力引向哪里？'],
  [8,'power','Strength','力量','Courage · Tenderness','勇气 · 温柔','A gentle hand reaches towards the lion.','伸向狮子的手，象征柔和而坚定的勇气。','When has kindness taken courage?','哪一次温柔也需要勇气？'],
  [9,'serenity','The Hermit','隐者','Solitude · Insight','独处 · 洞察','A lantern lights just enough of the path for one step.','提灯不必照亮整条路，只需照见下一步。','What can you hear away from the crowd?','离开人群，你能听见什么？'],
  [10,'transformation','Wheel of Fortune','命运之轮','Cycles · Change','循环 · 变化','A turning wheel reminds us that circumstances shift.','轮子的转动提醒我们，境遇始终在变化。','What remains in your hands as things change?','变化之中，什么仍由你掌握？'],
  [11,'serenity','Justice','正义','Balance · Honesty','平衡 · 诚实','Scales invite us to weigh more than one perspective.','天平邀请你为不同的视角留出分量。','Whose perspective is missing?','还有谁的视角没有被看见？'],
  [12,'serenity','The Hanged Man','倒吊人','Pause · Perspective','停顿 · 视角','The world looks different from an inverted position.','当身体倒悬，熟悉的世界也有了新的样子。','What changes if you wait a little?','如果再等一会儿，会有什么不同？'],
  [13,'transformation','Death','死神','Release · Transition','放下 · 转化','An ending can make space for another season.','一个阶段的谢幕，为下一个季节腾出空间。','What are you ready to put down?','有什么已可以轻轻放下？'],
  [14,'harmony','Temperance','节制','Rhythm · Integration','节奏 · 调和','Water passes between two cups, finding a balance.','水流往返于两只杯子之间，寻找恰好的平衡。','Where could a slower pace help?','在哪件事上慢一点会更好？'],
  [15,'mystery','The Devil','恶魔','Attachment · Awareness','依恋 · 觉察','Loose chains suggest a habit worth seeing clearly.','松动的锁链提示你重新看清某个习惯。','Which habit no longer serves you?','哪一个习惯已不再适合你？'],
  [16,'transformation','The Tower','高塔','Clarity · Rebuilding','清醒 · 重建','A flash of light reveals the structure beneath the surface.','一束闪电照见外表之下的结构。','What deserves a firmer foundation?','有什么值得你重新打好基础？'],
  [17,'hope','The Star','星星','Hope · Renewal','希望 · 新生','Starlight reflected in water suggests a quiet return of hope.','星光落在水中，像希望悄悄回到心里。','What small light has stayed with you?','哪一点微光一直陪伴着你？'],
  [18,'mystery','The Moon','月亮','Dreams · Uncertainty','梦境 · 未知','Moonlight softens the line between feeling and fact.','月光让感受与事实之间的界线变得朦胧。','What would you like to understand before deciding?','做决定前，你还想弄清什么？'],
  [19,'hope','The Sun','太阳','Joy · Vitality','喜悦 · 活力','An open sky makes room for uncomplicated delight.','开阔的天空容得下最简单的快乐。','What brought you an effortless smile?','什么让你不由自主地笑了？'],
  [20,'transformation','Judgement','审判','Awakening · Reflection','觉醒 · 回望','A distant call invites a fresh look at an old story.','远处的呼唤邀请你重新看待一段往事。','What story could you tell differently now?','现在的你会怎样重述那段故事？'],
  [21,'harmony','The World','世界','Wholeness · Completion','完整 · 圆满','A wreath holds the many parts of a journey together.','环形花冠把旅程中散落的片段连成整体。','Which part of your journey deserves recognition?','这段旅程里，哪一步值得被肯定？'],
];
