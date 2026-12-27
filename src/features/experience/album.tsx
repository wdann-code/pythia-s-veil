import { CardStar } from './card-star';
import { motion, useIsPresent } from 'motion/react';
import { useEffect, useLayoutEffect, useRef, type PointerEvent, type ReactNode } from 'react';
import { archiveView, swipeStep } from '@/domain/archive';
import type { collection } from '@/domain/daily';
import type { Profile } from '@/domain/emotion';
import type { Locale } from '@/domain/experience';
import { dailyCopy } from '@/content/daily-copy';
import type { Daily } from './use-daily';
import { Face } from './face';
import { Seal } from './passage';

type Slots=ReturnType<typeof collection>;
type Album=ReturnType<typeof useAlbum>;

export function useAlbum(daily:Daily,slots:Slots,start:number,locale:Locale,animate:boolean,
  onGallery:(id?:Profile)=>void){
  const present=useIsPresent();
  const overviewScroll=useRef(0);
  const layer=daily.archive?.layer;
  const index=daily.archive?.index ?? start;
  const slot=slots[index];
  const profile=daily.record?.profile;
  const active=present && !!layer && layer!=='hall';
  useEffect(()=>{
    if(!active) return;
    if(!profile){onGallery();return;}
    const timer=window.setTimeout(()=>onGallery(profile),300);
    return ()=>window.clearTimeout(timer);
  },[active,profile,onGallery,index]);
  useEffect(()=>()=>onGallery(),[onGallery]);

  const detail=daily.archive?.detail || !!daily.record;
  function select(i:number){
    if(i!==index && slots[i]) daily.go(archiveView(layer ?? 'solo',i),true);
  }
  function open(i:number){
    if(layer==='overview') overviewScroll.current=window.scrollY;
    daily.go(archiveView(layer==='overview' ? 'detail' : 'solo',i));
  }
  useEffect(()=>{
    if(!present || !detail) return;
    function keys(e:KeyboardEvent){
      if(e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const target=e.target;
      if(!(target instanceof HTMLElement) || target.closest('input,textarea,select,[contenteditable],#sound') ||
        document.querySelector('#sound:popover-open')) return;
      if(e.key==='Escape'){
        e.preventDefault();
        if(!e.repeat) daily.collapse();
        return;
      }
      if(!target.closest('.album-stage, .album-nav, .reading h1') || !window.getSelection()?.isCollapsed) return;
      const dest:Record<string,number>={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:slots.length-1};
      if(Object.hasOwn(dest,e.key)){e.preventDefault();select(dest[e.key]);}
    }
    window.addEventListener('keydown',keys);
    return ()=>window.removeEventListener('keydown',keys);
  });
  return {index,slots,slot,select,open,daily,locale,animate,t:dailyCopy[locale],present,overviewScroll};
}

function name(slot:Slots[number],locale:Locale){
  return slot.history[0]?.reading[locale].name ?? slot.card[locale].name;
}

function Frame({slot,locale,animate,retry,thumbnail,star}:{slot:Slots[number];locale:Locale;animate:boolean;retry?:string;thumbnail?:boolean;star?:ReactNode}){
  const {card,history}=slot;
  return <motion.div key={card.id} className="album-frame" layoutId={animate ? card.id : undefined}
    transition={{layout:{duration:.48,ease:[.22,1,.36,1]}}}>
    {history.length ? <Face locale={locale} card={card} name={name(slot,locale)} thumbnail={thumbnail} retry={retry} star={star}/> :
      <Seal number={card.number} numeral={card.numeral}/>}
  </motion.div>;
}

export function AlbumGrid({slots,index,t,open,locale,animate,present,overviewScroll}:Album){
  const grid=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    if(!present) return;
    const current=grid.current!.children[index] as HTMLElement;
    current.focus({preventScroll:true});
    // The browser may restore the old entry's scroll after popstate. Restore
    // the grid first, then reveal the newly selected slot if it moved.
    const reveal=()=>{
      if(document.activeElement!==current) return;
      window.scrollTo({top:overviewScroll.current,behavior:'instant'});
      current.scrollIntoView({block:'nearest',behavior:'instant'});
    };
    reveal();
    const frame=requestAnimationFrame(reveal);
    return ()=>cancelAnimationFrame(frame);
  },[index,present,overviewScroll]);
  return <div className="archive-grid" ref={grid} onKeyDown={e=>{
    if(e.altKey || e.metaKey || e.ctrlKey) return;
    const grid=e.currentTarget;
    const current=Array.from(grid.children).indexOf(e.target as Element);
    const cols=getComputedStyle(grid).gridTemplateColumns.split(' ').length;
    const dest:Record<string,number>={ArrowLeft:current-1,ArrowRight:current+1,ArrowUp:current-cols,
      ArrowDown:current+cols,Home:0,End:slots.length-1};
    if(!Object.hasOwn(dest,e.key)) return;
    e.preventDefault();
    const next=grid.children[dest[e.key]] as HTMLButtonElement|undefined;
    if(!next) return;
    (grid.children[current] as HTMLButtonElement).tabIndex=-1;
    next.tabIndex=0;
    next.focus();
  }}>
    {slots.map((slot,i)=>{
      const saved=slot.history[0];
      return <button key={slot.card.id} tabIndex={index===i?0:-1} data-unlocked={!!saved}
        onClick={()=>open(i)}>
        <Frame slot={slot} locale={locale} animate={animate} thumbnail/>
        <small>
          <span className="sr-only">{slot.card.numeral} {saved && name(slot,locale)} </span>
          {saved ? saved.date : name(slot,locale)}
          <span className="sr-only"> · {saved ? t.collectedCard : t.locked}</span>
        </small>
      </button>;
    })}
  </div>;
}

// Capture only horizontal gestures. Native vertical reading and pinch zoom
// remain available, and dragging never activates the card underneath.
function useSwipe({select,index,animate,slots}:Album){
  const drag=useRef<{id:number;x:number;y:number;start:number;horizontal:boolean}|null>(null);
  const suppress=useRef(false);
  const ref=useRef<HTMLDivElement>(null);
  function clear(){
    const node=ref.current;
    const active=drag.current;
    drag.current=null;
    if(!node) return;
    if(active && node.hasPointerCapture(active.id)) node.releasePointerCapture(active.id);
    node.style.removeProperty('--swipe');
    delete node.dataset.dragging;
  }
  useLayoutEffect(()=>{
    window.addEventListener('blur',clear);
    window.addEventListener('resize',clear);
    return ()=>{clear();window.removeEventListener('blur',clear);window.removeEventListener('resize',clear);};
  },[index,animate]);
  return {ref,
    onDragStart:(e:React.DragEvent)=>e.preventDefault(),
    onPointerDown(e:PointerEvent){
      if(!e.isPrimary){clear();suppress.current=true;return;}
      if(e.button!==0 || (e.target as Element).closest('button')) return;
      suppress.current=false;
      drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,start:e.timeStamp,horizontal:false};
    },
    onPointerMove(e:PointerEvent){
      const d=drag.current;
      if(!d || d.id!==e.pointerId) return;
      const dx=e.clientX-d.x,dy=e.clientY-d.y;
      if(!d.horizontal){
        if(Math.max(Math.abs(dx),Math.abs(dy))<=8) return;
        suppress.current=true;
        if(Math.abs(dx)<=Math.abs(dy)*1.2){clear();return;}
        d.horizontal=true;
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      if(!animate) return;
      const max=(index===0 && dx>0)||(index===slots.length-1 && dx<0) ? 12 : 88;
      const node=ref.current!;
      node.dataset.dragging='true';
      node.style.setProperty('--swipe',max*Math.tanh(dx/max)+'px');
    },
    onPointerUp(e:PointerEvent){
      const d=drag.current;
      if(!d || d.id!==e.pointerId) return;
      const width=e.currentTarget.querySelector('.album-frame')!.clientWidth;
      clear();
      const dx=e.clientX-d.x,dy=e.clientY-d.y;
      if(d.horizontal) select(index+swipeStep(dx,dy,e.timeStamp-d.start,width));
    },
    onPointerCancel:clear,onLostPointerCapture:(e:PointerEvent)=>{if(e.target===e.currentTarget)clear();},
    onClickCapture(e:React.MouseEvent){
      if(e.detail && suppress.current){e.preventDefault();e.stopPropagation();suppress.current=false;}
    }};
}

function Steps({index,select,t,slots}:Album){
  return <div className="album-nav">
    <button disabled={!index} aria-label={t.previous} onClick={()=>select(index-1)}>←</button>
    <span>{String(index+1).padStart(2,'0')}　✧　{slots.length}</span>
    <button disabled={index===slots.length-1} aria-label={t.next} onClick={()=>select(index+1)}>→</button>
  </div>;
}
export function DetailArt(album:Album){
  const {slot,locale,animate,t}=album;
  const swipe=useSwipe(album);
  return <div className="album-art aura">
    <div className="album-stage" {...swipe} tabIndex={0} role="group" aria-label={name(slot,locale)}>
      <Frame slot={slot} locale={locale} animate={animate} retry={t.artRetry}
        star={<CardStar daily={album.daily} locale={locale} id={slot.card.id} name={name(slot,locale)}/>}/>
    </div>
    <Steps {...album}/>
  </div>;
}
