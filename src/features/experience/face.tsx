import Image from 'next/image';
import { useState } from 'react';
import type { Card } from '@/domain/daily';

export function Face({card, name, retry}: {card:Card; name:string; retry?:string}) {
  const [failed, setFailed] = useState(false);
  return <><div className="daily-face" aria-hidden="true">
    {!failed && <Image src="/assets/prototype/veil-card-02/face.webp" alt="" width={510} height={850}
      unoptimized onError={()=>setFailed(true)} />}
    <span>{card.numeral}</span>
    <strong>{name}</strong>
  </div>
  {failed && retry && <button className="text-control" onClick={()=>setFailed(false)}>{retry}</button>}
  </>;
}
