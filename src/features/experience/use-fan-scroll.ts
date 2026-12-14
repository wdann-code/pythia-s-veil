import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type PointerEvent, type KeyboardEvent } from 'react';

export const wrap = (n:number,count:number) => ((n % count) + count) % count;
// Keep the cursor continuous across the seam. Only card indices wrap.
export const relative = (index:number, position:number,count:number) =>
  wrap(index - position + (count-1)/2,count) - (count-1)/2;

const stride = (width:number) => Math.min(64,width*.086);

export function useFanScroll(animate:boolean, disabled:boolean, choose:(index:number)=>void, order:number[]) {
  const count=order.length;
  const previous=useRef(order);
  const fan = useRef<HTMLDivElement>(null);
  const [center,setCenter] = useState(Math.floor((count-1)/2));
  const position = useRef(center);
  const target = useRef(center);
  const frame = useRef(0);
  const wheelTimer = useRef(0);
  const drag = useRef<{x:number; y:number; start:number; pointer:number} | null>(null);
  const suppressClick = useRef(false);

  function slide(to:number, instant = !animate) {
    window.clearTimeout(wheelTimer.current);
    target.current = to;
    if (instant) {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      position.current = to;
      setCenter(to);
      return;
    }
    if (frame.current) return;
    let last = performance.now();
    function tick(now:number) {
      const dt = Math.min(.05,Math.max(0,now-last)/1000);
      last = now;
      const delta = target.current-position.current;
      const rate = drag.current ? 18 : 5.2;
      const done = Math.abs(delta)<.005;
      position.current = done ? target.current : position.current+delta*(1-Math.exp(-rate*dt));
      setCenter(position.current);
      frame.current = done ? 0 : requestAnimationFrame(tick);
    }
    frame.current = requestAnimationFrame(tick);
  }

  // Removing the centre advances one card. A returned card takes the centre,
  // even across the circular seam or when a wheel animation was in flight.
  const align = useEffectEvent(()=>{
    const old=previous.current;
    previous.current=order;
    if (old===order) return;
    const index=wrap(Math.round(target.current),old.length);
    const returned=order.findIndex(id=>!old.includes(id));
    drag.current=null;
    const next=returned>=0 ? returned : wrap(index,count);
    slide(next,true);
    if (!disabled) fan.current?.querySelectorAll('button')[next]?.focus({preventScroll:true});
  });
  useLayoutEffect(()=>{ align(); },[order]);

  const onWheel = useEffectEvent((e:WheelEvent)=>{
    if (disabled || drag.current || e.ctrlKey || e.metaKey) return;
    const area = fan.current!;
    const horizontal = Math.abs(e.deltaX)>Math.abs(e.deltaY);
    // Leave vertical page scrolling available on short screens.
    if (!horizontal && document.documentElement.scrollHeight>window.innerHeight+1) return;
    e.preventDefault();
    const unit = e.deltaMode===1 ? 16 : e.deltaMode===2 ? area.clientWidth : 1;
    const change = (horizontal ? e.deltaX : e.deltaY)*unit*.5/stride(area.clientWidth);
    slide(target.current+change);
    wheelTimer.current = window.setTimeout(()=>slide(Math.round(target.current)),160);
  });

  const settle = useEffectEvent(()=>{
    drag.current = null;
    slide(Math.round(target.current),true);
  });
  useEffect(()=>{
    if (disabled || !animate) settle();
    const area = fan.current!;
    const wheel = (e:WheelEvent)=>onWheel(e);
    area.addEventListener('wheel',wheel,{passive:false});
    return ()=>{
      area.removeEventListener('wheel',wheel);
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      window.clearTimeout(wheelTimer.current);
    };
  },[animate,disabled]);

  function endDrag(pointer:number) {
    if (drag.current?.pointer!==pointer) return;
    drag.current = null;
    slide(Math.round(target.current));
  }

  function activate(index:number, keyboard=false) {
    if (disabled) return;
    const distance = relative(index,position.current,count);
    if (keyboard && index===wrap(target.current,count)) {
      slide(target.current,true);
    } else if (Math.abs(distance)>.12 || Math.abs(target.current-position.current)>.12) {
      slide(Math.round(position.current+distance));
      return;
    } else {
      slide(Math.round(position.current),true);
    }
    choose(order[index]);
  }

  function onKeyDown(e:KeyboardEvent<HTMLButtonElement>, index:number) {
    if (e.key!=='ArrowLeft' && e.key!=='ArrowRight') return;
    e.preventDefault();
    const next=wrap(index+(e.key==='ArrowLeft' ? -1 : 1),count);
    slide(Math.round(position.current+relative(next,position.current,count)));
    fan.current!.querySelectorAll('button')[next].focus({preventScroll:true});
  }

  function onTap(e:PointerEvent<HTMLButtonElement>, index:number) {
    // A touch browser may suppress its compatibility click after a swipe.
    const d=drag.current;
    if (e.pointerType!=='touch' || d?.pointer!==e.pointerId || suppressClick.current) return;
    suppressClick.current=true;
    if (Math.hypot(e.clientX-d.x,e.clientY-d.y)<7) activate(index);
  }

  const gestures = {
    ref:fan,
    onPointerDown(e:PointerEvent<HTMLDivElement>) {
      if (!e.isPrimary || disabled || e.button!==0) return;
      // A press during fast travel stops the fan without spending today's draw.
      suppressClick.current = Math.abs(target.current-position.current)>.12;
      slide(position.current,true);
      drag.current = {x:e.clientX, y:e.clientY, start:position.current, pointer:e.pointerId};
    },
    onPointerMove(e:PointerEvent<HTMLDivElement>) {
      const d = drag.current;
      if (!d || d.pointer!==e.pointerId || disabled) return;
      const dx = d.x-e.clientX;
      if (!suppressClick.current && Math.hypot(dx,d.y-e.clientY)<7) return;
      suppressClick.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      slide(d.start+dx/stride(e.currentTarget.clientWidth));
    },
    onPointerUp:(e:PointerEvent)=>endDrag(e.pointerId),
    onPointerCancel(e:PointerEvent) {
      suppressClick.current = true;
      endDrag(e.pointerId);
    },
    onLostPointerCapture(e:PointerEvent) {
      if (e.target===e.currentTarget) endDrag(e.pointerId);
    },
  };

  function onClick(index:number, keyboard:boolean) {
    if (!suppressClick.current || keyboard) activate(index,keyboard);
  }
  function tilt(e:PointerEvent<HTMLButtonElement>) {
    const card = e.currentTarget;
    if (e.pointerType!=='mouse' || !animate || drag.current || frame.current || card.tabIndex!==0) return;
    const box = card.getBoundingClientRect();
    card.style.setProperty('--yaw', ((e.clientX-box.left)/box.width-.5)*16+'deg');
    card.style.setProperty('--pitch', (.5-(e.clientY-box.top)/box.height)*10+'deg');
  }

  return {center, gestures, onKeyDown, onTap, onClick, tilt};
}
