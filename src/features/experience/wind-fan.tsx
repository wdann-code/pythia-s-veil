import { useEffect, useEffectEvent, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { useIsPresent } from 'motion/react';
import { StudyCard } from '@/components/artwork';
import { dailyCopy } from '@/content/daily-copy';
import { deck, themes } from '@/domain/daily';
import type { Locale } from '@/domain/experience';
import { relative, useFanScroll, wrap } from './use-fan-scroll';
import type { Daily } from './use-daily';

type Props = {
  daily: Daily; locale: Locale; animate: boolean; cue: (id: string) => void; children: ReactNode;
};

const count = deck.length;
const duration = 4400;
const cardBack = <StudyCard back />;

// As the centre opens, displace its neighbours by half a card. Project the
// remaining distance onto a shallow arc with tighter spacing at its ends.
function placement(index:number, center:number, chosen:number|null,count:number): CSSProperties {
  const distance = relative(index,center,count);
  const magnitude = Math.abs(distance);
  const side = Math.sign(distance);
  const left = Math.floor((count-1)/2);
  const t = Math.min(1,magnitude/(side<0 ? left : count-1-left));
  const arc = side*t*(1.42-.42*t);
  const opening = magnitude<1 ? distance+Math.sin(Math.PI*distance)/Math.PI : side;
  const a = Math.max(0,1-magnitude);
  const lift = a*a*(3-2*a);
  const size = (1+.065*lift)/(1+.5*t**1.6);
  const rest = {
    '--arc':arc, '--opening':opening, '--drop':arc*arc, '--angle':arc*27+'deg',
    '--turn':-side*(1-lift)*(62+11*t)+'deg', '--size':size,
    '--layer':count-Math.round(magnitude), '--lift':lift,
    '--shade':(1-lift)*(.08+.24*t),
  };
  if (chosen===null) return rest as CSSProperties;

  // Deterministic variation avoids changing trajectories on a locale switch.
  // Every unchosen card gets its own landing place, even after a wrap.
  const rank = wrap(index-chosen-1,count);
  const lane = ((rank*8) % (count-1))/(count-2)*2-1;
  const phase = (index+1)*2.4;
  const curl = Math.cos(phase);
  const gust = Math.sin(phase);
  return {
    ...rest,
    '--burst-x': .89*lane + .085*curl,
    '--burst-y': .055+.147*(rank%3)+.053*gust,
    '--depth': .46+.16*Math.sin(phase*1.4),
    '--tilt': (38*curl+12)+'deg',
    '--flip': (360+gust*54)+'deg',
    '--drift': .84*lane + .15*gust,
    '--drift-y': .03 + .114*Math.cos(phase*1.7),
    '--tumble': (365 + 48*curl)+'deg',
    '--sway': (curl*32)+'deg',
    '--lane': lane,
    '--tilt-end': (lane*19+gust*12)+'deg',
    '--floor': (.28+.025*curl+.02*Math.abs(lane)),
    '--lag': (arc+1)*65+'ms',
  } as CSSProperties;
}

export function CardFan({locale,animate,disabled,choose,slot=null,selected,flight,children}: {
  locale:Locale; animate:boolean; disabled:boolean; choose:(index:number)=>void; slot?:number|null;
  selected?:number[]; flight?:string|null; children?:ReactNode;
}) {
  const order=useMemo(()=>deck.map((_,i)=>i).filter(i=>!selected?.includes(i)),[selected]);
  const scroll = useFanScroll(animate,disabled,choose,order);
  return <div className="fan" {...scroll.gestures}>
    {order.map((id,i) => (
      <button key={id} data-slot={id} type="button" style={placement(i,scroll.center,slot,order.length)} disabled={disabled}
        className={flight && slot===i ? 'chosen' : undefined} aria-label={dailyCopy[locale].slot(id+1,count)}
        tabIndex={wrap(Math.round(scroll.center),order.length)===i ? 0 : -1}
        onKeyDown={e=>{
          if (e.repeat && (e.key==='Enter' || e.key===' ')) e.preventDefault();
          else scroll.onKeyDown(e,i);
        }}
        onPointerMove={scroll.tilt}
        onPointerUp={e=>scroll.onTap(e,i)}
        onClick={e=>scroll.onClick(i,e.detail===0)}>
        {cardBack}
      </button>
    ))}
    {children}
  </div>;
}

export function WindFan({ daily, locale, animate, cue, children }: Props) {
  const t = dailyCopy[locale];
  const [slot, setSlot] = useState<number | null>(null);
  const present = useIsPresent();
  const draft = daily.draft!;
  const changed = daily.today !== draft.date;
  const flight = daily.covered && daily.record ? daily.record.id : null;
  const disabled = !present || daily.busy || !!flight || changed;
  const playCue = useEffectEvent(cue);
  const reveal = daily.reveal;
  useEffect(() => {
    if (!flight || !present) return;
    const timer = window.setTimeout(() => {
      reveal(animate);
      playCue(flight);
    }, animate ? duration : 0);
    return () => window.clearTimeout(timer);
  }, [flight, present, animate, reveal]);

  function choose(index:number) {
    if (disabled) return;
    setSlot(index);
    void daily.commit(undefined,index);
  }

  return <section className={flight ? 'draw blowing' : 'draw'} style={{'--gust':duration+'ms'} as CSSProperties}>
    <div className="invitation">
      <p className="folio">{draft.date}　✦　{themes[draft.theme][locale]}</p>
      {children}
      <p>{t.drawHint}</p>
      {changed && !daily.issue && <p role="status">{t.dateChanged}</p>}
    </div>
    <CardFan {...{locale,animate,disabled,choose,slot,flight}}>
      {flight && <div className="gust" aria-hidden="true">
        <svg className="orbits" viewBox="-250 -160 500 320" fill="none" stroke="currentColor">
          {[-24,13,-12].map((angle,i)=><g key={angle} transform={'rotate('+angle+')'}>
            <ellipse rx={224-i*21} ry={48+i*15} pathLength="100" />
            <ellipse rx={224-i*21} ry={48+i*15} pathLength="100" className="spark" />
          </g>)}
        </svg>
        {Array.from({length:32},(_,i)=><i key={i} style={{
          '--y':(i*37%98)+'%', '--delay':(i*73%460)+'ms', '--size':(i%4+2)+'px',
        } as CSSProperties}/>)}
      </div>}
    </CardFan>
    <div className="wind-caption" role="status">
      {flight ? <>
        <span className="sr-only">{t.flying}</span>
        <button type="button" className="text-control" onClick={()=>{reveal(false);cue(flight);}}>{t.show}</button>
      </> : daily.busy ? t.pending : <><span className="swipe-hint">{t.swipe}</span><span aria-hidden="true">✧</span></>}
    </div>
  </section>;
}
