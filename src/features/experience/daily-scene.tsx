import { CardStar } from './card-star';
import { LayoutGroup, useIsPresent } from 'motion/react';
import { AlbumGrid, DetailArt, useAlbum } from './album';
import { archiveView } from '@/domain/archive';
import { profiles, type Profile } from '@/domain/emotion';
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Face } from './face';
import { Button } from '@/components/button';
import { Passage } from './passage';
import { WindFan } from './wind-fan';
import { exportUnreadable } from '@/adapters/daily';
import { copy } from '@/content/copy';
import { dailyCopy } from '@/content/daily-copy';
import { collection, deck, themes, themeIds, type Day } from '@/domain/daily';
import type { Locale, View } from '@/domain/experience';
import type { Daily } from './use-daily';

type Gallery = {onGallery:(id?:Profile)=>void};
type Props = {daily: Daily; locale: Locale};
export function Heading({children}: {children: ReactNode}) {
  const ref = useRef<HTMLHeadingElement>(null);
  const present = useIsPresent();
  useLayoutEffect(() => { if (present) ref.current?.focus({preventScroll:true}); }, [present]);
  return <h1 tabIndex={-1} ref={ref}>{children}</h1>;
}

function Notice({daily,locale}: Props) {
  const t = dailyCopy[locale];
  return daily.issue && <p role="status" className="daily-notice">{t[daily.issue]}</p>;
}

export function Intentions({daily,locale}: Props) {
  return <fieldset className="intentions">
    <legend>{dailyCopy[locale].intent}</legend>
    {themeIds.map(id => <label key={id}>
      <input type="radio" name="intention" checked={id===daily.theme} onChange={()=>daily.setTheme(id)} />
      <span>{themes[id][locale]}</span>
    </label>)}
  </fieldset>;
}

export function DailyAction({daily,locale,selected}: Props & {selected:boolean}) {
  const t = dailyCopy[locale];
  const blocked = daily.library.unavailable || daily.library.invalid.includes(daily.today);
  return <div className="selection-action">
    {selected && !daily.current && !blocked && <Intentions daily={daily} locale={locale}/>}
    <Notice daily={daily} locale={locale} />
    {blocked ? <Button onClick={daily.refresh}>{t.retryRead}</Button> :
      <Button disabled={!daily.today || (!selected && !daily.current)} onClick={daily.begin}>
        {daily.current ? t.today : copy[locale].begin}
      </Button>}
    <p>{t.hint}</p>
  </div>;
}

function Reading({daily,locale,record,art}: Props & {record:Day;art?:ReactNode}) {
  const detail=!!art;
  const t = dailyCopy[locale];
  const card = deck.find(c=>c.id===record.cardId)!;
  const reading = record.reading[locale];
  const other = record.reading[locale==='en'?'zh-CN':'en'];
  const collected = daily.starred(card.id);
  const history = daily.album.records.filter(r=>r.cardId===record.cardId);
  return <section className="reading">
    <div className="reading-layout">
      {art ?? <div className={daily.turned ? 'aura turned' : 'aura'}><Face locale={locale} card={card} name={reading.name} retry={t.artRetry}
        star={<CardStar daily={daily} locale={locale} id={card.id} name={reading.name}/>}/></div>}
      <article>
        <p className="folio">{record.date}　✦　{themes[record.theme][locale]}</p>
        <Heading key={record.date}>{reading.name}</Heading>
        <p className="emotion-label">{profiles[record.profile].label[locale]}</p>
        <p className="reading-keywords">{other.name}　·　{reading.keywords}</p>
        <p>{reading.symbolism}</p>
        <p>{reading.interpretation}</p>
        <h2>{t.reflection}</h2><p>{reading.reflection}</p>
        <h2>{t.action}</h2><p>{reading.suggestion}</p>
        <p className="reading-state" role="status">{t.draft} · {daily.unsaved ? t.unsaved :
          daily.library.unavailable ? t.unavailable : collected ? t.saved : t.recorded}</p>
        {daily.starFailed && <p role="alert" className="daily-notice">{t.starError}</p>}
        {daily.library.unavailable && <Button onClick={daily.refresh}>{t.retryRead}</Button>}
        <Notice daily={daily} locale={locale} />
        {daily.unsaved && <Button disabled={daily.busy} onClick={()=>daily.commit(record)}>{t.retry}</Button>}
      </article>
    </div>
    {detail && <section className="history">
      <h2>{t.history}</h2>
      {history.map(day=><button className="text-control" key={day.fromSpread ? 'spread' : day.date} aria-current={day===record ? 'date' : undefined}
        onClick={()=>daily.go(archiveView(daily.archive?.layer ?? 'solo',card.number,day.fromSpread ? undefined : day.date),true)}>{day.date} · {day.fromSpread && t.spread+' · '}{themes[day.theme][locale]} · {day.contentVersion}</button>)}
    </section>}
    <div className="reading-actions">
      {!detail && collected && !daily.unsaved && !daily.library.unavailable && <Button onClick={()=>daily.go(`archive/${record.date}`)}>{t.see}</Button>}
      {!detail && (!collected || daily.unsaved) && <Button onClick={()=>daily.go('archive')}>{t.archive}</Button>}
      {detail && <Button onClick={()=>daily.go('selection')}>{t.back}</Button>}
    </div>
  </section>;
}

function Archive({daily,locale,animate,onGallery}:Props & Gallery & {animate:boolean}) {
  const t = dailyCopy[locale];
  const [exportFailed, setExportFailed] = useState(false);
  const slots = collection(daily.album.records);
  const total = slots.filter(s=>s.history.length).length;
  const grid=daily.archive?.layer==='overview';
  const newest=daily.album.records.find(d=>!d.fromSpread && d.date===daily.lastViewed) ?? daily.album.records[0];
  const start=Math.max(0,slots.findIndex(s=>s.card.id===newest?.cardId));
  const album=useAlbum(daily,slots,start,locale,animate,onGallery);
  const {slot}=album;
  if (daily.archive?.detail || daily.record) {
    const art=<DetailArt {...album}/>;
    if(daily.record) return <Reading daily={daily} locale={locale} record={daily.record} art={art}/>;
    return <section className="reading"><div className="reading-layout">
      {art}
      <article>
        <p className="folio">{slot.card.numeral}　✦　{t.locked}</p>
        <Heading key={slot.card.id}>{slot.card[locale].name}</Heading>
        <p>{daily.library.unavailable ? t.unavailable : t.waiting}</p>
        {daily.library.unavailable && <Button onClick={daily.refresh}>{t.retryRead}</Button>}
      </article>
    </div></section>;
  }
  return <section className={grid ? 'archive' : 'archive hall'}>
    <div className="hall-heading">
      <Heading>{t.archive}</Heading>
      <p>{total} / 22 {t.collected}</p>
    </div>
    <div className="archive-switch">
      <button aria-pressed={!grid} onClick={()=>{if(grid) daily.go('archive',true);}}>{t.gallery}</button>
      <button aria-pressed={grid} onClick={()=>{if(!grid) daily.go(archiveView('overview',0),true);}}>{t.overview}</button>
    </div>
    <div className="archive-status">
    {daily.album.damaged && <p role="alert">{t.starDamaged}</p>}
    {daily.library.unavailable ? <><p role="alert">{t.unavailable}</p><Button onClick={daily.refresh}>{t.retryRead}</Button></>
      : daily.library.invalid.length ? <>
          <p role="alert">{t.invalid}</p>
          <Button onClick={()=>setExportFailed(!exportUnreadable())}>{t.exportRaw}</Button>
          {exportFailed && <p role="alert">{t.exportError}</p>}
        </>
      : total===0 && <p>{t.empty}</p>}
    </div>
    {!grid ? <Passage key={daily.archive?.layer==='hall' ? album.index : 'walk'}
      onGallery={onGallery} slots={slots} locale={locale} animate={animate} start={album.index}
      closeUp={daily.archive?.layer==='hall'} open={album.open}
      face={({card,history})=><Face locale={locale} card={card} name={history[0].reading[locale].name} thumbnail/>}/>
      : <AlbumGrid {...album}/>}
  </section>;
}

export function DailyScene({daily,locale,view,animate,cue,onGallery}: Props & Gallery & {view:View;animate:boolean;cue:(id:string)=>void}) {
  const props = {daily,locale};
  const datedLink = view.startsWith('reading/') || (view.startsWith('archive/') && !daily.archive);
  if (datedLink && !daily.record && daily.library.unavailable) {
    const t = dailyCopy[locale];
    return <div className="daily-scene">
      <Heading>{t.unavailable}</Heading>
      <Button onClick={daily.refresh}>{t.retryRead}</Button>
    </div>;
  }
  return <div className="daily-scene">
    {view.startsWith('archive') ? <LayoutGroup id="archive"><Archive onGallery={onGallery} {...props} animate={animate}/></LayoutGroup> :
      (view==='draw' || daily.covered) && daily.draft ?
        <WindFan daily={daily} locale={locale} animate={animate} cue={cue}>
          <Heading>{dailyCopy[locale].draw}</Heading>
          <Notice {...props}/>
        </WindFan> :
      !daily.record ? <Heading>{dailyCopy[locale].missing}</Heading> :
      <Reading {...props} record={daily.record} />}
  </div>;
}
