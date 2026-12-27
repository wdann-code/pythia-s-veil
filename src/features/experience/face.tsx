import { describeArt } from '@/content/artwork';
import type { Locale } from '@/domain/experience';
import Image from 'next/image';
import { useState, type ReactNode } from 'react';
import type { Card } from '@/domain/daily';

type FaceProps = {locale:Locale; card:Card; name:string; retry?:string; thumbnail?:boolean; star?:ReactNode};

export function Face({locale, card, name, retry, star, thumbnail = false}: FaceProps) {
  const width = thumbnail ? 240 : 720;
  const src = `/assets/prototype/arcana/${card.id}-${width}.webp`;
  const [failedSource, setFailedSource] = useState<string>();
  const failed = failedSource === src;
  return <><div className="daily-face" aria-hidden={thumbnail || undefined}>
    {!failed && <Image key={src} src={src} alt={thumbnail ? '' : describeArt(card.id,locale)} width={width} height={width*5/3}
      unoptimized draggable={false} onError={()=>setFailedSource(src)} />}
    {failed && <em className="art-fallback">{locale === 'en' ? 'Artwork unavailable' : '插画暂时无法加载'}</em>}
    <strong><span>{card.numeral}</span>{name}</strong>
    {!thumbnail && star}
  </div>
  {failed && retry && <button className="text-control" onClick={()=>setFailedSource(undefined)}>{retry}</button>}
  </>;
}
