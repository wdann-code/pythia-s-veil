// Original procedural layers for the prototype. Mix into the music buffer
// so the musical gestures and the soundscape share one loop and one fader.
export const rate = 22050;
const tau = 2*Math.PI;
const hz = (note:number)=>440*2**((note-69)/12);

export function texture(buffer:AudioBuffer) {
  const left=buffer.getChannelData(0), right=buffer.getChannelData(1);
  let seed=11397;
  function random(){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  }
  const noise=()=>2*random()-1;

  // Tails wrap over the downbeat, including the room at the end of a phrase.
  function mix(at:number,length:number,pan:number,sample:(t:number)=>number) {
    const start=Math.round(at*rate), frames=Math.round(length*rate);
    for(let i=0;i<frames;i++){
      const j=(start+i)%left.length;
      const value=sample(i/rate);
      left[j]+=value*(1-pan);
      right[j]+=value*(1+pan);
    }
  }

  function percussion(at:number,beat:number,bar:number,deep:boolean) {
    function drum(offset:number,level:number,frequency:number) {
      const decay=deep ? .145 : .081;
      mix(at+offset*beat,.65,0,t=>{
        // Pitch drops as the drum head relaxes. The second partial carries
        // the beat on small speakers.
        const phase=tau*(frequency*t+1.32*(1-Math.exp(-t*51)));
        const skin=Math.sin(phase)+.36*Math.sin(phase*2.01)+.13*Math.sin(phase*3.14);
        return level*Math.min(1,t/.006)*Math.exp(-t/decay)*skin;
      });
    }
    if(deep){
      drum(0,.19,57);
      drum(1.5,.095,76);
      drum(2,.16,57);
      drum(bar%2 ? 3.5 : 3,.08,86);
    } else {
      drum(0,.092,104);
      drum(2,.064,118);
      if(bar%2) drum(2.75,.046,144);
      for(const offset of [1,3]){
        mix(at+offset*beat+.012,.18,.19,t=>.052*Math.min(1,t/.003)*Math.exp(-t*33)*
          (Math.sin(tau*372*t)+.47*Math.sin(tau*563*t)+noise()*.7));
      }
    }
    for(let i=0;i<4;i++){
      let previous=0;
      mix(at+beat*(i+.52),.14,i%2 ? .36 : -.36,t=>{
        const n=noise(), brush=n-previous;
        previous=n;
        return (deep ? .009 : .014)*Math.min(1,t/.009)*Math.exp(-32*t)*brush;
      });
    }
  }

  // A low, breathing flame underneath small clusters of embers.
  function* hearth(at:number) {
    for(const pan of [-.62,.62]){
      let low=0,mid=0;
      mix(at,3.5,pan,t=>{
        const n=noise();
        low+=.027*(n-low);
        mid+=.29*(n-mid);
        const edge=Math.min(1,t/.5,(3.5-t)/.5);
        const swell=.83+.17*Math.sin(5*t+at+pan);
        return edge*swell*(.053*low+.009*mid+.0018*n);
      });
    }
    yield;
    for(let i=0;i<10;i++){
      const start=at+3*random(),pan=noise()*.68;
      const pitch=480+random()*1950;
      const level=.016+.068*random()**3;
      for(let j=0;j<3;j++) {
        const decay=.003+random()*.014;
        mix(start+j*(.024+.06*random()),.11,pan,t=>
          level/(j+1)*Math.min(1,t/.0008)*Math.exp(-t/decay)*
          (.68*noise()+.42*Math.sin(tau*pitch*t*(1-2*t))));
      }
    }
  }

  // Band-limited tables approximate the changing vocal tract and the
  // resonant wooden body of a bowed instrument. Normalize each to unit RMS.
  const tables=new Map<string,Float32Array>();
  function table(tone:Tone, pitch:number) {
    const key=tone+Math.round(pitch/10);
    const cached=tables.get(key);
    if(cached) return cached;
    const wave=new Float32Array(512);
    const bowed=tone==='bow';
    for(let h=1;h<=Math.min(36,Math.floor(6500/pitch));h++){
      const f=h*pitch;
      let weight=bowed ? .52 : .12;
      for(const [center,width,strength] of resonances[tone]){
        weight+=strength/(1+((f-center)/width)**2);
      }
      weight/=h**(bowed ? 1.15 : 1.3);
      for(let i=0;i<wave.length;i++) wave[i]+=weight*Math.sin(tau*h*i/wave.length);
    }
    const rms=Math.sqrt(wave.reduce((sum,x)=>sum+x*x,0)/wave.length);
    for(let i=0;i<wave.length;i++) wave[i]/=rms;
    tables.set(key,wave);
    return wave;
  }

  // Scatter short overlapping vowel and consonant gestures across the room.
  // The voices have different pitches, cadences and distances, with no words.
  function* gathering(){
    const vowels:Tone[]=['ah','oh','ee','oo','eh'];
    for(let person=0;person<18;person++){
      const base=104+random()*142,pan=.82*noise(),pace=.135+.11*random();
      const level=person<3 ? .0062 : .0041;
      let start=random()*1.2;
      while(start<24){
        const syllables=3+Math.floor(7*random());
        const direction=noise();
        for(let i=0;i<syllables && start<24;i++){
          const duration=pace*(.65+random()*.78);
          const pitch=base*(1+.1*noise()+direction*.19*i/syllables);
          const wave=table(vowels[Math.floor(random()*vowels.length)],pitch);
          const volume=level*(.4+.72*random()),slope=.08*noise();
          const hiss=random()<.24 ? 1 : .18;
          mix(start,duration,pan,t=>{
            const u=t/duration;
            const phase=pitch*t*(1+slope*u);
            return volume*Math.sin(Math.PI*u)*
              (lookup(wave,phase)+hiss*noise()*Math.exp(-11*u));
          });
          start+=duration*(.83+.39*random());
        }
        start+=.26+random()*1.4;
      }
      yield;
    }
  }

  function sustain(at:number,length:number,note:number,volume:number,pan:number,voice:boolean){
    const f=hz(note)*(1+.005*noise());
    const closed=table(voice?'oo':'bow',f), open=voice ? table('ah',f) : closed;
    const vibrato=tau*(4.4+random()*1.2), offset=random()*tau;
    let phase=random(),air=0;
    mix(at,length,pan,t=>{
      const u=t/length;
      const depth=Math.min(1,t*1.6)*(voice ? .006 : .004);
      const inflection=depth*Math.sin(vibrato*t+offset)+.002*Math.sin(t*6+offset);
      phase+=f/rate*(1+inflection-(voice ? .028 : .008)*Math.exp(-t*14));
      const swell=Math.sin(Math.PI*u);
      const vowel=voice ? .75*swell*swell : 0;
      const sound=(1-vowel)*lookup(closed,phase)+vowel*lookup(open,phase);
      air=.66*air+.34*noise();
      const bow=voice ? .066 : .042;
      return volume*Math.min(1,t/.18,(length-t)/.24)*Math.sqrt(swell)*
        (sound+bow*air)*(1+.09*Math.sin(8*t+offset));
    });
  }

  function* ensemble(at:number,bar:number,voice:boolean){
    const [bass,mid,high,answer]=voice ? chant[bar] : strings[bar];
    // Stagger entrances and bow changes so held tones overlap bar lines.
    const level=voice ? .018 : .015;
    sustain(at+.07,3.21,bass,level*.78,-.36,voice);
    yield;
    sustain(at+.18,3.05,mid,level*.86,.44,voice);
    yield;
    const length=answer ? 1.92 : 3.17;
    sustain(at+.09,length,high,level,-.12,voice);
    sustain(at+.14,length,high,level*.6,.19,voice);
    yield;
    if(answer) sustain(at+1.73,1.55,answer,level,.13,voice);
  }

  return {percussion,hearth,gathering,ensemble};
}

function lookup(wave:Float32Array,phase:number) {
  const pos=(phase-Math.floor(phase))*wave.length;
  const i=Math.floor(pos);
  return wave[i]+(pos-i)*(wave[(i+1)%wave.length]-wave[i]);
}

const resonances={
  oo:[[350,90,1],[900,150,.6],[2300,220,.22]],
  oh:[[500,95,1],[1000,130,.9],[2350,190,.3]],
  ah:[[770,115,1],[1210,140,.87],[2700,220,.55]],
  ee:[[320,80,1],[2210,160,1.7],[2950,160,.73]],
  eh:[[540,120,1],[1770,170,1.3],[2520,180,.58]],
  bow:[[275,65,.65],[480,95,1.1],[950,210,.64],[2580,480,1.25]],
};
type Tone=keyof typeof resonances;

// D major, two independent lines above a slow moving bass.
const strings=[
  [47,62,66],[42,61,66,69],[40,59,67],[45,64,69,71],
  [43,62,71],[43,59,74,71],[45,61,76],[50,62,81,78],
];
const chant=[
  [50,57,66],[45,61,69,64],[47,59,66],[43,55,59,62],
  [50,57,69],[47,59,66,62],[43,59,67],[45,57,64,61],
];
