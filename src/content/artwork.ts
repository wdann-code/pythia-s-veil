import type { Locale } from '@/domain/experience';

// Descriptions follow the selected illustrations, including for older saved readings.
const descriptions: Record<string, [string, string]> = {
  'major-00': ['A traveller steps onto a lace path in the clouds, a white dog at her heels.', '旅人踏上云间的蕾丝小径，白犬紧随，燕子在前方引路。'],
  'major-01': ['A silver swallow rises from an embroidery hoop as a hand loops the thread into an infinity sign.', '银燕从绣绷上飞起，手中的银线绕成无限符号。'],
  'major-02': ['A pale moth rests on a violet veil above closed eyes.', '紫纱后双眼轻闭，额前停着一只浅色月蛾。'],
  'major-03': ['A woman pours stars onto a rose. A tiny garden grows in the folds of her dress.', '女子用星滴浇灌玫瑰，裙褶间长出一座微缩花园。'],
  'major-04': ['A crowned shadow falls on an empty stone throne above the clouds.', '云端石座空无一人，椅背上却映着戴冠的侧影。'],
  'major-05': ['Two ornate keys cross high above a teacher and two pupils.', '两把雕花钥匙交叠，悬在老师和两位学生上方。'],
  'major-06': ['Two profiles face one another above two swans linked by a red thread.', '两道侧影隔空相望，下方的两只天鹅由红线相连。'],
  'major-07': ['A black horse and a white horse pull a chariot across the surf.', '一黑一白两匹马拉着战车踏浪疾驰。'],
  'major-08': ['A lion steps over a fine thread held between two hands.', '雄狮迎面迈步，前爪越过双手牵起的细线。'],
  'major-09': ['A solitary figure sits beside a flame inside a flower lantern in a dark wood.', '幽暗森林里，一人守着微火，独坐在花瓣提灯中。'],
  'major-10': ['A wheel carries roses from bud to bloom to falling petals.', '轮上的座舱盛着不同花期的玫瑰，从含苞、绽放到凋落。'],
  'major-11': ['A feather balances a heart-shaped stone on scales suspended from a sword.', '剑身支撑着天平，一根羽毛与一块心形石头恰好平衡。'],
  'major-12': ['A man hangs upside down by one ankle. His reflection is upright in the pond.', '男子单脚倒悬，池中的倒影却正立着。'],
  'major-13': ['A white lily grows from a horse skull beside a fading rose.', '一株白百合从马头骨中生长，旁边有一朵凋谢的玫瑰。'],
  'major-14': ['Water curves between two cups, echoing the winding river below.', '水流在两只杯子间弯转，与下方蜿蜒的河流呼应。'],
  'major-15': ['A horned black kitten sits by an open heart-shaped lock, casting a winged shadow.', '长角的黑猫坐在敞开的心形锁旁，墙上投出带翼的影子。'],
  'major-16': ['Lightning strikes a spiral staircase. Broken steps float above the tower.', '闪电击中旋梯，碎裂的台阶悬在塔中。'],
  'major-17': ['An eight-pointed star reflects in a forest pool between embroidered lilies of the valley.', '绣线铃兰之间，八芒星在林间水面投下倒影。'],
  'major-18': ['A dog and a wolf watch the tide beneath a sleeping crescent moon.', '犬与狼注视潮水，月牙上的侧脸安静沉睡。'],
  'major-19': ['A woman swings above sunflowers, a red ribbon streaming across the sun.', '女子在向日葵上方荡秋千，红丝带在阳光中飘扬。'],
  'major-20': ['Three white doves rise from a photo album toward a trumpet in the clouds.', '三只白鸽从旧相册中飞起，迎向云端的号角。'],
  'major-21': ['A dancer floats inside a wreath high above the curved horizon of Earth.', '舞者飘浮在花环内，下方是地球弧形的天际线。'],
};

export function describeArt(id: string, locale: Locale) {
  return descriptions[id][locale === 'en' ? 0 : 1];
}
