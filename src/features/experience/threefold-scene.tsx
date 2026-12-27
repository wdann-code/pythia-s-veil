import { CardStar } from './card-star';
import { profiles } from '@/domain/emotion';
import { useLayoutEffect, useRef, useState } from 'react';
import { useIsPresent } from 'motion/react';
import { threefoldRepository } from '@/adapters/threefold';
import { StudyCard } from '@/components/artwork';
import { Button } from '@/components/button';
import { dailyCopy } from '@/content/daily-copy';
import { threefoldCopy } from '@/content/threefold-copy';
import { deck, themes } from '@/domain/daily';
import { toggleSlot } from '@/domain/threefold';
import type { Locale,View } from '@/domain/experience';
import { Face } from './face';
import { Heading } from './daily-scene';
import type { Daily } from './use-daily';
import type { Oracle } from './use-threefold';
import { CardFan } from './wind-fan';

type Props = {daily:Daily; oracle:Oracle; locale:Locale; animate:boolean; view:View; cue:(id:string)=>void};

function Pick({daily,oracle,locale,animate}:Props) {
  const t=threefoldCopy[locale];
  const present=useIsPresent();
  const [slots,setSlots]=useState<number[]>([]);
  const [error,setError]=useState(false);
  const locked=useRef(false);
  const table=useRef<HTMLElement>(null);
  const confirmButton=useRef<HTMLButtonElement>(null);
  const start=useRef(new Map<number,DOMRect>());
  const full=slots.length===3;
  function choose(index:number) {
    if (!present || locked.current || (full && !slots.includes(index))) return;
    if (animate) {
      table.current?.querySelectorAll<HTMLButtonElement>('[data-slot]').forEach(card=>{
        const id=Number(card.dataset.slot);
        if (id===index || slots.includes(id)) start.current.set(id,card.getBoundingClientRect());
      });
    }
    setSlots(previous=>toggleSlot(previous,index));
  }
  useLayoutEffect(()=>{
    if (full) confirmButton.current?.focus({preventScroll:true});
  },[full]);
  useLayoutEffect(()=>{
    const scene=table.current!;
    const flights:Animation[]=[];
    if (animate && present) {
      for (const [id,from] of start.current) {
        const card=scene.querySelector<HTMLButtonElement>(`[data-slot="${id}"]`);
        if (!card?.animate) continue;
        // The fan will centre the returned card during this same layout pass.
        const target=slots.includes(id) ? card : scene.querySelector('.fan [tabindex="0"]');
        if (!target) continue;
        const to=target.getBoundingClientRect();
        const dx=from.x-to.x+(from.width-to.width)/2;
        const dy=from.y-to.y+(from.height-to.height)/2;
        if (!to.width || Math.hypot(dx,dy)<2) continue;
        const lift=dy>40;
        const angle=dx>0 ? -1 : 1;
        // Translate the new object from the old card's screen position. Individual
        // transforms preserve the perspective used by cards returning to the fan.
        flights.push(card.animate([
          {translate:dx+'px '+dy+'px',scale:String(from.width/to.width),rotate:'0deg'},
          {translate:dx*.48+'px '+(dy*.32-24)+'px',scale:lift?'1.22':'1.06',
            rotate:(lift?9:4)*angle+'deg',offset:.48},
          {translate:'0px -5px',scale:'1.03',rotate:-angle*2+'deg',offset:.83},
          {translate:'0px 0px',scale:'1',rotate:'0deg'},
        ],{duration:lift?880:510,easing:'cubic-bezier(.26,.08,.22,1)'}));
      }
    }
    start.current.clear();
    return ()=>flights.forEach(animation=>animation.cancel());
  },[slots,animate,present]);
  function confirm() {
    if (!present || !full || locked.current) return;
    locked.current=true;
    try {
      const result=threefoldRepository.create(daily.theme,slots);
      oracle.save(result);
      daily.go(`threefold/${result.id}`,true);
    } catch {
      locked.current=false;
      setError(true);
    }
  }
  return <section className="oracle-pick" ref={table}>
    <p className="folio">✦　{themes[daily.theme][locale]}　✦</p>
    <Heading>{t.draw}</Heading>
    <p role="status">{error ? t.error : full ? t.full : t.pick}</p>
    <ol className="oracle-order" aria-live="polite">
      {t.positions.map((label,i)=><li key={i} className={i===slots.length?'awaiting':undefined}>
        <p>{label}</p>
        <div className="oracle-place">
          {slots[i]===undefined ? <span aria-hidden="true">✦</span> :
            <button className="oracle-token" data-slot={slots[i]} onClick={()=>choose(slots[i])}
              aria-label={t.remove+label}><StudyCard back/></button>}
        </div>
      </li>)}
    </ol>
    <CardFan {...{locale,animate,choose}} disabled={!present || full} selected={slots}/>
    <Button ref={confirmButton} disabled={!full}
      onKeyDown={e=>{if(e.repeat && (e.key==='Enter' || e.key===' ')) e.preventDefault();}}
      onClick={confirm}>{t.confirm}</Button>
  </section>;
}

function Spread({oracle,daily,locale,view,cue,animate}:Props) {
  const t=threefoldCopy[locale], d=dailyCopy[locale];
  const session=oracle.session;
  const again=<Button onClick={()=>{
    if (session) daily.setTheme(session.result.theme);
    daily.go('threefold');
  }}>{t.again}</Button>;
  const summary=useRef<HTMLHeadingElement>(null);
  const backs=useRef<HTMLOListElement>(null);
  const [turning,setTurning]=useState<number[]>([]);
  // Cancelling a CSS animation by pausing motion does not fire animationend.
  if (!animate && turning.length) setTurning([]);
  if (!session) return <><Heading>{t.unavailable}</Heading>{again}</>;
  const {result,saved}=session;
  const {cards,revealed}=result;
  const complete=revealed===3;
  function reveal(count:number) {
    if (animate) setTurning(previous=>[...previous,...cards.map((_,i)=>i).slice(revealed,count)]);
    oracle.reveal(result,count,cue);
    requestAnimationFrame(()=>{
      const target=count===3 ? summary.current : backs.current?.querySelector<HTMLButtonElement>('.oracle-back:enabled');
      target?.focus({preventScroll:true});
    });
  }
  return <section className="oracle-spread">
    <p className="folio">{themes[result.theme][locale]}　✦　{d.draft}</p>
    <Heading>{t.spread}</Heading>
    {!saved && <div className="daily-notice">
      <p role="alert">{t.failed}</p>
      <button className="text-control" onClick={()=>oracle.save(result)}>{t.retry}</button>
    </div>}
    <ol className="oracle-cards" ref={backs}>
      {cards.map((entry,i)=>{
        const visible=i<revealed;
        const name=entry.reading[locale].name;
        return <li key={i}>
          <p>{t.positions[i]}</p>
          {visible ? <div className={turning.includes(i) ? 'oracle-turn turning' : 'oracle-turn'}
            onAnimationEnd={e=>{
              if (e.target===e.currentTarget) setTurning(previous=>previous.filter(index=>index!==i));
            }}>
            {turning.includes(i) && <StudyCard back/>}
            <Face locale={locale} card={deck.find(card=>card.id===entry.cardId)!} name={name} retry={d.artRetry}
              star={<CardStar daily={daily} locale={locale} id={entry.cardId} name={name} spread={result}/>}/>
            <span className="sr-only">{name}</span>
          </div> : <button className="oracle-back" disabled={i!==revealed} aria-label={t.reveal+t.positions[i]}
            onKeyDown={e=>{if(e.repeat && (e.key==='Enter' || e.key===' ')) e.preventDefault();}}
            onClick={()=>reveal(i+1)}>
            <StudyCard back/>
          </button>}
        </li>;
      })}
    </ol>
    {daily.starFailed && <p role="alert" className="daily-notice">{d.starError}</p>}
    <p role="status" className="sr-only">{revealed ? cards[revealed-1].reading[locale].name : t.ready}</p>
    {!complete ? <div className="oracle-actions">
      <p>{t.tap}</p>
      <button className="text-control" onClick={()=>reveal(3)}>{t.all}</button>
    </div> : <div className="oracle-summary">
      <h2 tabIndex={-1} ref={summary}>{t.summary}</h2>
      <p className="emotion-label">{profiles[result.profile].label[locale]}</p>
      <p>{result.summary[locale]}</p>
    </div>}
    <div className="oracle-readings">
      {cards.slice(0,revealed).map(({reading},i)=>{
        const r=reading[locale];
        return <article key={i}>
          <p className="folio">{t.positions[i]}</p>
          <h2>{r.name}</h2>
          <p className="reading-keywords">{reading[locale==='en'?'zh-CN':'en'].name} · {r.keywords}</p>
          <p>{r.symbolism}</p><p>{r.interpretation}</p>
          <h3>{d.reflection}</h3><p>{r.reflection}</p>
          <h3>{d.action}</h3><p>{r.suggestion}</p>
        </article>;
      })}
    </div>
    {complete && <div className="reading-actions">
      {again}
      <Button onClick={()=>{oracle.setReturnTo(view);daily.go('archive');}}>{d.archive}</Button>
    </div>}
  </section>;
}

export function ThreefoldScene(props:Props) {
  return <div className="daily-scene oracle">
    {props.view==='threefold' ? <Pick {...props}/> : <Spread {...props}/>}
  </div>;
}
