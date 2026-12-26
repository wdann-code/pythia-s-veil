// Draft art, music and writing direction share one profile. The version
// belongs to the saved content so earlier readings keep their own tone.
function profile(en:string, zh:string, artDirection:string, color:string, intensity:number,
  tempo:number, floatPx:number, energy:number, lead:string, introduction:string) {
  return {
    label:{en, 'zh-CN':zh}, artDirection, atmosphere:{color,intensity},
    motion:{tempo,floatPx}, audio:{energy, reveal:'chime', crossfade:1.5},
    copyTone:{en:lead, 'zh-CN':introduction},
  };
}

export const profiles = {
  wonder:profile('Wonder','好奇与启程','晨光透过薄膜','#DFE8DC',.35,1,4,.92,
    'To explore something new, you might ','带着一点好奇，不妨'),
  serenity:profile('Serenity','平静与沉思','冷白薄雾与留白','#DDE8E8',.25,1.15,2,1,
    'When you have a quiet moment, you might ','等有一点安静的时间，可以'),
  harmony:profile('Harmony','联结与温暖','柔玫瑰反射与交织的丝线','#EAD8D5',.35,1.1,3,.95,
    'With room for another perspective, you might ','给不同的感受留点空间，试着'),
  power:profile('Power','勇气与力量','珍珠暖光勾勒清晰轮廓','#DFD7C5',.45,.9,2,.94,
    'For one step within your reach, you might ','从力所能及的地方开始，可以'),
  transformation:profile('Transformation','改变与重生','灰紫薄雾中的一道光隙','#DCD9E3',.4,1.15,3,.94,
    'As things shift, you might ','在变化里，可以慢慢'),
  mystery:profile('Mystery','未知与直觉','浅紫灰雾与若隐若现的细线','#D7D6E3',.3,1.2,2,.9,
    'Without rushing to an answer, you might ','先不急着寻找答案，不妨'),
  hope:profile('Hope','希望与治愈感','冷光中的暖珍珠高光','#DCEBE5',.4,1,4,1,
    'As a small experiment, you might ','可以做个小尝试，'),
};
export type Profile = keyof typeof profiles;
export const baseline:Profile = 'serenity';
export const currentVersion = 'draft-4';
export type ContentVersion = 'draft-1' | 'draft-2' | 'draft-3' | typeof currentVersion;
export function supportedVersion(version:unknown):version is ContentVersion {
  return version==='draft-1' || version==='draft-2' || version==='draft-3' || version===currentVersion;
}
