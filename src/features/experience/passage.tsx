import type { Profile } from '@/domain/emotion';
import { useIsPresent } from 'motion/react';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { dailyCopy } from '@/content/daily-copy';
import type { collection } from '@/domain/daily';
import type { Locale } from '@/domain/experience';

type Slots = ReturnType<typeof collection>;
type Props = {
  onGallery?:(id?:Profile)=>void;
  slots: Slots; locale: Locale; animate: boolean; start: number; closeUp: boolean;
  open: (index:number) => void; face: (slot:Slots[number]) => ReactNode;
};
const rows = 11;
const step = Math.PI / rows;
const radius = 17;
const side = (i:number) => i % 2 ? -1 : 1;
const row = (i:number) => Math.floor(i/2);
const wrap = (d:number) => d - rows * Math.round(d / rows);
const clamp = (n:number) => Math.max(0,Math.min(1,n));

type Camera = { position:number; focus:number; turn:number };

// Project a pair of concentric walls onto a CSS perspective plane.
// One world unit is 100 local pixels. Keep each card a real, focusable button.
function paint(room:HTMLDivElement, camera:Camera) {
  const {position,focus,turn} = camera;
  const width = room.clientWidth, height = room.clientHeight;
  const narrow = width <= 760;
  const gap = narrow ? 1.65 : 2.8;
  const walkLens = Math.min(width * (narrow ? .52 : .555), height * 1.04);
  const lens = walkLens + (Math.min(width*.66,height*(narrow ? .39 : .56))-walkLens)*focus;
  const eye = radius - turn * .97;
  const heading = (narrow ? -.12 : -.16) * (1-focus) + turn * Math.PI/2;
  const c = Math.cos(heading), s = Math.sin(heading);
  const lead = (narrow ? .177 : .276) * (1-focus);
  room.dataset.position = String(Math.round(position*1000));
  const tangent = Math.acos((radius-gap)/eye);
  const cards = room.querySelectorAll<HTMLButtonElement>('.portrait');
  let closest: HTMLButtonElement | null = null;
  let closestOffset = Infinity;
  for (const [i,card] of cards.entries()) {
    const distance = wrap(row(i)-position);
    const angle = distance*step + lead;
    const r = radius + side(i)*gap;
    const x = r*Math.cos(angle)-eye;
    const z = r*Math.sin(angle);
    const depth = z*c + x*s;
    const offset = x*c - z*s;
    const rotation = angle+heading-side(i)*Math.PI/2;
    const front = side(i)*(r-eye*Math.cos(angle));
    const horizon = tangent + Math.acos((radius-gap)/r);
    const visible = Math.abs(angle)<horizon && depth>.35 && front>0 && Math.abs(offset)<depth*width/(2*lens)+1.15;
    if (!visible && room.ownerDocument.activeElement===card) room.focus({preventScroll:true});
    card.hidden = !visible;
    if (!visible) continue;
    const screenOffset = Math.abs(offset/depth);
    if (screenOffset<closestOffset) {
      closest = card;
      closestOffset = screenOffset;
    }
    card.style.transform = 'translate(-50%,-50%) perspective('+lens+'px) translate3d('+
      (offset*100)+'px,0,'+(lens-depth*100)+'px) rotateY('+rotation+'rad)';
    card.style.zIndex = String(1000-Math.round(depth*20));
    card.style.opacity = String(clamp((25-depth)/12)*clamp((depth-.35)/1.25)*clamp((horizon-Math.abs(angle))/.09));
  }

  // Rays meet the inner wall first where it occludes the far end of the hall.
  const edge:string[] = [], trim:string[] = [];
  for(let i=0;i<=100;i++) {
    const dx=(i/100-.5)*width/lens;
    const a=1+dx*dx, b=eye*(s+dx*c);
    const delta=(r:number)=>b*b-a*(eye*eye-r*r);
    const near=delta(radius-gap);
    const depth=(b<0 && near>=0 ? -b-Math.sqrt(near) : -b+Math.sqrt(delta(radius+gap)))/a;
    const floorY = height*.46 + 2.48*lens/depth;
    edge.push(i+'% '+floorY+'px');
    trim.push(i+'% '+(floorY-.025*lens/depth)+'px');
  }
  room.style.setProperty('--trim','polygon('+trim.join(',')+','+edge.slice().reverse().join(',')+')');
  room.style.setProperty('--floor','polygon(0 100%,'+edge.join(',')+',100% 100%)');
  return closest;
}


export function Seal({number,numeral}:{number:number;numeral:string}) {
  return <div className="seal" aria-hidden="true">
    <svg viewBox="0 0 200 328" fill="none" stroke="currentColor">
      <path d="M10 318V101a90 90 0 0 1 180 0v217Z M17 310V101a83 83 0 0 1 166 0v209Z"/>
      <circle cx="100" cy="151" r="67" strokeDasharray="1 5"/>
      <g transform={'rotate('+(number*17)+' 100 151)'}>
        <ellipse cx="100" cy="151" rx="42" ry="81"/>
        <ellipse cx="100" cy="151" rx="42" ry="81" transform="rotate(60 100 151)"/>
        <ellipse cx="100" cy="151" rx="42" ry="81" transform="rotate(120 100 151)"/>
      </g>
      <path fill="currentColor" d="M100 109Q103 149 131 151Q103 154 100 193Q97 154 69 151Q97 149 100 109M108 35a13 13 0 1 0 0 23a16 16 0 1 1 0-23"/>
      <path d="M36 271H64M136 271H164"/>
    </svg>
    <span>{numeral}</span>
  </div>;
}

export function Passage({slots,locale,animate,start,closeUp,open,face,onGallery}:Props) {
  const t = dailyCopy[locale];
  const room = useRef<HTMLDivElement>(null);
  const target = useRef(row(start));
  const camera = useRef<Camera>(closeUp
    ? {position:row(start),focus:1,turn:side(start)}
    : {position:row(start)-(animate ? .22 : 0),focus:0,turn:0});
  const [focus,setFocus] = useState<number|null>(closeUp ? start : null);
  const [revision,wake] = useState(0);
  const drag = useRef<{x:number;y:number;start:number;id:number}|null>(null);
  const moved = useRef(false);
  const closest = useRef<HTMLButtonElement|null>(null);
  const keyboardWalk = useRef(false);
  const focused = focus===null ? null : slots[focus];
  const latest = focused?.history[0];
  const chosenProfile=latest?.profile;
  const present=useIsPresent();
  useEffect(()=>{
    if (!present || !onGallery) return;
    if (!chosenProfile) { onGallery(); return; }
    const timer=window.setTimeout(()=>onGallery(chosenProfile),300);
    return ()=>window.clearTimeout(timer);
  },[chosenProfile,present,onGallery,focus]);
  // The album owns cleanup. Opening this same portrait in detail keeps its music.

  useLayoutEffect(()=>{
    const element = room.current!;
    const from = {...camera.current};
    const to = {position:target.current,focus:focus===null ? 0 : 1,turn:focus===null ? 0 : side(focus)};
    const start = performance.now();
    const duration = animate ? (from.focus!==to.focus ? 950 : drag.current ? 105 : 720) : 0;
    let frame=0;
    function update(now:number) {
      const p=duration ? clamp((now-start)/duration) : 1;
      const mix = (a:number,b:number,power:number) => b+(a-b)*(1-p)**power;
      camera.current = {position:mix(from.position,to.position,4),focus:mix(from.focus,to.focus,3),turn:mix(from.turn,to.turn,2)};
      closest.current=paint(element,camera.current);
      if(p<1) frame=requestAnimationFrame(update);
      else if (keyboardWalk.current) {
        keyboardWalk.current=false;
        if (element.ownerDocument.activeElement===element) closest.current?.focus({preventScroll:true});
      }
    }
    update(start);
    return ()=>cancelAnimationFrame(frame);
  },[animate,focus,revision]);

  // paint() must reveal the selected portrait before focus can return to it.
  useLayoutEffect(()=>{
    if(closeUp && present) room.current?.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus({preventScroll:true});
  },[closeUp,present]);

  useEffect(()=>{
    const element = room.current!;
    const cancel=()=>{drag.current=null;};
    window.addEventListener('blur',cancel);
    const resize = new ResizeObserver(()=>{closest.current=paint(element,camera.current);});
    resize.observe(element);
    return ()=>{resize.disconnect();window.removeEventListener('blur',cancel);};
  },[]);

  useEffect(()=>{
    const el=room.current!;
    function wheel(e:WheelEvent) {
      if (e.ctrlKey) return;
      e.preventDefault();
      keyboardWalk.current=false;
      if (focus!==null) {setFocus(null);return;}
      const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      target.current+=Math.sign(delta)*Math.min(1,Math.abs(delta)*(e.deltaMode ? .14 : .004));
      wake(n=>n+1);
    }
    el.addEventListener('wheel',wheel,{passive:false});
    return ()=>el.removeEventListener('wheel',wheel);
  },[focus]);

  function approach(i:number) {
    if (focus===i) {
      if (slots[i].history.length) open(i);
      else setFocus(null);
      return;
    }
    target.current=camera.current.position+wrap(row(i)-camera.current.position);
    setFocus(i);
  }
  function stepBack() {
    keyboardWalk.current=false;
    setFocus(null);
    room.current?.focus({preventScroll:true});
  }
  return <>
    <div ref={room} className="passage" role="region" aria-label={t.gallery} tabIndex={0}
      onPointerDown={e=>{
        if(!e.isPrimary || e.button!==0) return;
        keyboardWalk.current=false;
        moved.current=false;
        drag.current={x:e.clientX,y:e.clientY,start:target.current,id:e.pointerId};
      }}
      onPointerMove={e=>{
        const d=drag.current;
        if(!d || d.id!==e.pointerId) return;
        if(e.pointerType==='mouse' && !(e.buttons&1)){drag.current=null;return;}
        const dx=d.x-e.clientX, dy=d.y-e.clientY;
        if(Math.hypot(dx,dy)<7 && !moved.current) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        moved.current=true;
        setFocus(null);
        target.current=d.start+(Math.abs(dx)>Math.abs(dy)?dx:dy)/Math.min(310,e.currentTarget.clientWidth*.52);
        wake(n=>n+1);
      }}
      onPointerUp={()=>{drag.current=null;if(moved.current) wake(n=>n+1);}}
      onPointerCancel={()=>{drag.current=null;}}
      onLostPointerCapture={e=>{if(e.target===e.currentTarget) drag.current=null;}}
      onBlur={e=>{if (!e.currentTarget.contains(e.relatedTarget)) keyboardWalk.current=false;}}
      onKeyDown={e=>{
        if(e.key==='Escape') stepBack();
        if (e.target===e.currentTarget && (e.key==='Enter' || e.key===' ')) {
          e.preventDefault();
          keyboardWalk.current=false;
          if (!e.repeat) {
            if (focus===null) closest.current?.click();
            else approach(focus);
          }
          return;
        }
        if (!['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.key)) return;
        e.preventDefault();
        if(focus!==null) {stepBack();return;}
        if (e.target!==e.currentTarget) {
          keyboardWalk.current=true;
          e.currentTarget.focus({preventScroll:true});
        }
        target.current=Math.round(target.current)+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1);
        wake(n=>n+1);
      }}
      onClick={e=>{if(e.target===e.currentTarget && !moved.current) stepBack();}}>
      <div className="hall-floor"/><div className="hall-trim"/>
      <div className="hall-dust" aria-hidden="true">
        {Array.from({length:88},(_,i)=><i key={i} style={{left:(i*43.7%100)+'%',top:((i*i*3.37+2)%96)+'%',opacity:.2+(i%7)/12}}/>)}
      </div>
      {slots.map((slot,i)=>{
        const last=slot.history[0];
        return <button key={slot.card.id} className="portrait" data-unlocked={!!last}
          aria-label={last ? undefined : slot.card.numeral+' '+t.locked}
          aria-pressed={focus===i} tabIndex={focus===null || focus===i ? 0 : -1}
          onClick={e=>{if(!moved.current || e.detail===0) approach(i);}}>
          {last ? face(slot) : <Seal number={i} numeral={slot.card.numeral}/>}
          <small>{last ? <>
            <span className="sr-only">{slot.card.numeral} {last.reading[locale].name} </span>
            {last.date}
          </> : '✧'}</small>
        </button>;
      })}
    </div>
    <div className="hall-hint" aria-live="polite" onKeyDown={e=>{if(e.key==='Escape') stepBack();}}>
      {focus===null ? t.explore : <>
        <button className="text-control" onClick={stepBack}>{t.stepBack}</button>
        {latest ? <button className="veil-button" onClick={()=>open(focus)}>{t.open}</button> : <span>{t.waiting}</span>}
      </>}
    </div>
  </>;
}
