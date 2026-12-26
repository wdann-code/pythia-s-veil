import type { Profile } from '@/domain/emotion';
// Draft, upright-only Major Arcana. Number is canonical (Strength VIII, Justice XI).
// Freeze draft-1 identities for validation of existing snapshots.
export const originalProfiles = ['hope','hope','serenity','hope','serenity','serenity','hope','hope','serenity','serenity','hope','serenity','serenity','hope','serenity','serenity','hope','hope','serenity','hope','hope','serenity' ] as const;
// Both versions used the same map. Never validate saved results against a newer deck.
export const draft2And3Profiles = [
  'wonder', 'power', 'mystery', 'harmony', 'power', 'serenity', 'harmony', 'power',
  'power', 'serenity', 'transformation', 'serenity', 'serenity', 'transformation',
  'harmony', 'mystery', 'transformation', 'hope', 'mystery', 'hope', 'transformation', 'harmony',
] as const satisfies readonly Profile[];

type Entry = [number, Profile, string, string, string, string, string, string, string, string];
export const arcana: Entry[] = [
  [0,'wonder','The Fool','愚者','Beginnings · Trust','启程 · 信任','The lace path unfolds beneath the traveller one step at a time.','旅人每迈一步，脚下的蕾丝小径便多展开一寸。','What might you try as a beginner?','如果允许自己做个新手，你会尝试什么？'],
  [1,'power','The Magician','魔术师','Focus · Skill','专注 · 创造','A hand guides the silver thread, and a swallow takes flight from the hoop.','指尖牵引银线，绣绷上的燕子有了飞翔的姿态。','Which skill have you been overlooking?','你忽略了自己的哪一种能力？'],
  [2,'mystery','The High Priestess','女祭司','Silence · Intuition','静默 · 直觉','A moth rests on the veil, as still as the closed eyes beneath it.','月蛾停在紫纱上，和纱后轻闭的双眼一样安静。','What becomes clearer in silence?','安静下来时，什么变得更清楚了？'],
  [3,'harmony','The Empress','皇后','Care · Growth','滋养 · 生长','A rose catches drops of starlight as a garden grows in the folds of a dress.','玫瑰接住一滴滴星光，裙褶间也长出一座花园。','What needs gentleness today?','今天，什么值得被温柔地照顾？'],
  [4,'power','The Emperor','皇帝','Structure · Boundaries','秩序 · 边界','The crowned shadow on the empty throne hints at the reach of authority.','石座空着，戴冠的影子却还在，仿佛规则仍在起作用。','Which boundary would help you rest?','哪一道边界能让你安心休息？'],
  [5,'serenity','The Hierophant','教皇','Learning · Tradition','传承 · 学习','The crossed keys above teacher and pupils suggest knowledge handed on.','师生头顶交叠的钥匙，像是代代相传的经验。','Which inherited belief still fits you?','沿袭至今的信念中，哪一条仍适合你？'],
  [6,'harmony','The Lovers','恋人','Connection · Choice','联结 · 选择','A red thread links the swans, leaving each room to move.','红线牵着两只天鹅，也为彼此留出游动的余地。','What choice would honour your values?','怎样的选择更贴近你珍视的事物？'],
  [7,'power','The Chariot','战车','Direction · Will','方向 · 意志','A black horse and a white horse find a shared stride in the surf.','黑马与白马踏过浪花，奔向同一个方向。','Where would you like to steer your energy?','你想把精力引向哪里？'],
  [8,'power','Strength','力量','Courage · Tenderness','勇气 · 温柔','The lion lifts a great paw to clear a delicate thread.','雄狮迎面走来，抬起厚实的前爪，轻轻跨过一根细线。','When has kindness taken courage?','哪一次温柔也需要勇气？'],
  [9,'serenity','The Hermit','隐者','Solitude · Insight','独处 · 洞察','Within the petals of a lantern, a solitary figure tends a tiny flame.','花瓣提灯里，独坐的人守着一簇微火。','What can you hear away from the crowd?','离开人群，你能听见什么？'],
  [10,'transformation','Wheel of Fortune','命运之轮','Cycles · Change','循环 · 变化','Buds, open roses and falling petals share a single wheel.','同一只转轮上，玫瑰有的含苞，有的盛放，有的正飘落。','What remains in your hands as things change?','变化之中，什么仍由你掌握？'],
  [11,'serenity','Justice','正义','Balance · Honesty','平衡 · 诚实','A feather and a stone heart balance, each carrying its own weight.','一根羽毛与一颗石心恰好平衡，看似轻盈的也有分量。','Whose perspective is missing?','还有谁的视角没有被看见？'],
  [12,'mystery','The Hanged Man','倒吊人','Pause · Perspective','停顿 · 视角','The hanging figure stands upright in the reflection below.','人倒悬着，水中的倒影却站得端正。','What changes if you wait a little?','如果再等一会儿，会有什么不同？'],
  [13,'transformation','Death','死神','Release · Transition','放下 · 转化','A white lily grows from a horse skull as a rose fades beside it.','玫瑰渐渐凋谢，一株白百合从马头骨中生长出来。','What are you ready to put down?','有什么已可以轻轻放下？'],
  [14,'harmony','Temperance','节制','Rhythm · Integration','节奏 · 调和','Water bends between the cups like the winding river below.','杯间的水流转过一道弯，和下方的河流遥相呼应。','Where could a slower pace help?','在哪件事上慢一点会更好？'],
  [15,'mystery','The Devil','恶魔','Attachment · Awareness','依恋 · 觉察','The kitten casts an imposing shadow, yet the heart-shaped lock is already open.','小黑猫的影子张开双翼，身旁的心形锁却早已敞开。','Which habit no longer serves you?','哪一个习惯已不再适合你？'],
  [16,'transformation','The Tower','高塔','Clarity · Rebuilding','清醒 · 重建','A flash of lightning catches the broken steps of a once familiar climb.','闪电照亮断开的旋梯，熟悉的路忽然需要重新辨认。','What deserves a firmer foundation?','有什么值得你重新打好基础？'],
  [17,'hope','The Star','星星','Hope · Renewal','希望 · 新生','Between the lilies of the valley, a forest pool holds the light of a distant star.','铃兰之间，一汪池水接住了遥远的星光。','What small light has stayed with you?','哪一点微光一直陪伴着你？'],
  [18,'mystery','The Moon','月亮','Dreams · Uncertainty','梦境 · 未知','A dog and a wolf watch the same tide under a sleeping moon.','弯月沉睡，家犬与野狼望着同一片潮水。','What would you like to understand before deciding?','做决定前，你还想弄清什么？'],
  [19,'wonder','The Sun','太阳','Joy · Vitality','喜悦 · 活力','A red ribbon traces the sweep of a swing above the sunflowers.','向日葵上方，红丝带随着秋千划出轻快的弧线。','What brought you an effortless smile?','什么让你不由自主地笑了？'],
  [20,'transformation','Judgement','审判','Awakening · Reflection','觉醒 · 回望','At the sound of a trumpet, white doves rise from the pages of an old album.','号角响起，白鸽从旧相册的书页中振翅飞出。','What story could you tell differently now?','现在的你会怎样重述那段故事？'],
  [21,'harmony','The World','世界','Wholeness · Completion','完整 · 圆满','A wreath circles the dancer, echoing the curve of the Earth below.','舞者身边的花环，呼应着脚下大地的弧线。','Which part of your journey deserves recognition?','这段旅程里，哪一步值得被肯定？'],
];
