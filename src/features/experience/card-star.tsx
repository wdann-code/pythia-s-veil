import { dailyCopy } from '@/content/daily-copy';
import type { Locale } from '@/domain/experience';
import type { Threefold } from '@/domain/threefold';
import type { Daily } from './use-daily';

type Props = {daily:Daily; locale:Locale; id:string; name:string; spread?:Threefold};

export function CardStar({daily, locale, id, name, spread}:Props) {
  const active = daily.starred(id);
  const t = dailyCopy[locale];
  const label = (active ? t.unstar : t.star) + ' · ' + name;
  return <button type="button" className="card-star" title={label} aria-label={label}
    aria-pressed={active} onClick={()=>daily.toggleStar(id,spread)}>
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M10.86 3.22 Q12 .86 13.14 3.22 L15.25 7.6 Q15.49 8.1 16.05 8.18
        L20.85 8.85 Q23.44 9.21 21.55 11.04 L18.06 14.41 Q17.66 14.8 17.76 15.35
        L18.6 20.13 Q19.05 22.71 16.74 21.48 L12.46 19.2 Q12 18.95 11.54 19.2
        L7.26 21.48 Q4.95 22.71 5.4 20.13 L6.24 15.35 Q6.34 14.8 5.94 14.41
        L2.45 11.04 Q.56 9.21 3.15 8.85 L7.95 8.18 Q8.51 8.1 8.75 7.6 Z"/>
    </svg>
  </button>;
}
