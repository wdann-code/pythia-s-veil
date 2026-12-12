import Image from 'next/image';
import { ritualChinese, ritualEnglish } from './ritual-lettering';
import { useId, useState, useLayoutEffect, useRef } from 'react';

// Follow the lettering in the original 2172 × 724 artwork, including pen lifts.
// Times are cumulative milliseconds. The mask exposes actual thread, not a drawn font.
const strokes: [number, string][] = [
  [540, 'M185 225 C112 342 -45 255 122 125 C250 20 505 10 460 202 Q425 331 208 301'],
  [900, 'M362 91 C225 147 221 507 80 497 Q-10 483 52 413'],
  [1160, 'M417 315 Q298 575 504 318'],
  [1470, 'M501 318 C450 430 410 675 275 676 C137 652 383 492 535 399'],
  [1720, 'M520 413 Q590 329 652 205 Q458 557 624 407'],
  [1820, 'M535 292 L697 292'],
  [2150, 'M611 415 C722 310 890 120 816 129 Q749 125 633 452'],
  [2380, 'M638 441 Q818 201 752 400 Q716 514 852 360'],
  [2540, 'M883 308 Q762 549 920 387'],
  [2590, 'M891 228 L919 254'],
  [2810, 'M1049 332 C1003 238 856 452 942 449 Q981 454 1061 311'],
  [2980, 'M1061 311 Q955 548 1107 385'],
  [3050, 'M1140 207 Q1146 254 1101 290'],
  [3340, 'M1125 385 L1217 301 Q1172 328 1211 394 C1253 495 1090 490 1145 408 M1183 459 L1290 379'],
  [3770, 'M1407 247 C1341 361 1222 211 1378 123 C1659 -18 1446 367 1441 467 Q1440 542 1503 466'],
  [4060, 'M1472 498 C1641 306 1813 31 1668 75'],
  [4350, 'M1618 413 C1788 373 1741 252 1664 344 C1566 496 1710 490 1799 381'],
  [4520, 'M1818 314 Q1712 559 1899 373'],
  [4570, 'M1822 231 L1850 259'],
  [5020, 'M1853 418 C1967 301 2079 92 1993 131 C1930 157 1788 524 1941 462 Q2110 338 2150 428'],
];

const glints = [
  [114, 135, 110], [330, 55, 221], [432, 254, 410], [205, 356, 719], [93, 487, 842],
  [387, 392, 1030], [330, 644, 1320], [573, 348, 1560], [640, 288, 1760],
  [817, 133, 1980], [763, 330, 2270], [901, 241, 2580], [953, 346, 2670],
  [1135, 225, 3030], [1204, 419, 3240], [1308, 224, 3430], [1472, 100, 3540],
  [1447, 452, 3730], [1660, 236, 3890], [1717, 328, 4160], [1785, 433, 4470],
  [1842, 254, 4560], [2006, 137, 4710], [1910, 467, 4890], [2127, 391, 4990],
];

const brand = {
  src: '/assets/prototype/wordmark-01/wordmark.webp',
  width: 2172, height: 724, brush: 102, strokes, glints,
};

export function EmbroideredTitle({ animate, locale, children }: {
  animate: boolean; locale?: 'en' | 'zh-CN'; children: string;
}) {
  const art = !locale ? brand : locale === 'en' ? ritualEnglish : ritualChinese;
  const { src, width, height, brush, strokes, glints } = art;
  const maskId = useId();
  const thread = useRef<HTMLSpanElement>(null);
  const [failed, setFailed] = useState('');
  const [loaded, setLoaded] = useState('');
  const [initialArt] = useState(art);
  const [phase, setPhase] = useState<'opening' | 'reveal' | 'skip'>(animate ? 'opening' : 'skip');
  if ((!animate || art !== initialArt || failed === src) && phase !== 'skip') setPhase('skip');
  const opening = phase === 'opening';
  const stitching = opening && loaded === src;
  const leadIn = 600;

  // The last glint can finish before slow page artwork. Keep the title centered
  // until both are ready, but never trap the visitor on a stalled request.
  const stitched = useRef(false);
  function finishStitching() {
    stitched.current = true;
    if (locale || document.readyState === 'complete') setPhase('reveal');
  }
  useLayoutEffect(() => {
    if (!opening) return;
    const reveal = () => { if (stitched.current) setPhase('reveal'); };
    window.addEventListener('load', reveal);
    const timeout = window.setTimeout(() => setPhase('skip'), 10000);
    return () => {
      window.removeEventListener('load', reveal);
      window.clearTimeout(timeout);
    };
  }, [opening]);

  useLayoutEffect(() => {
    const node = thread.current;
    if (!node || !opening) return;
    // Offset geometry ignores the scene's own entrance transform.
    function center(element: HTMLElement) {
      let top = 0;
      for (let parent: HTMLElement | null = element; parent; parent = parent.offsetParent as HTMLElement | null) {
        top += parent.offsetTop;
      }
      const scale = Math.min(1.68, window.innerWidth * .92 / element.offsetWidth,
        window.innerHeight * .48 / element.offsetHeight);
      element.style.setProperty('--raise', `${window.scrollY + (window.innerHeight - element.offsetHeight) / 2 - top}px`);
      element.style.setProperty('--magnify', String(scale));
    }
    const resize = () => center(node);
    resize();
    const finish = () => setPhase('skip');
    const initialScroll = window.scrollY;
    const handleScroll = () => { if (window.scrollY !== initialScroll) finish(); };
    const scene = node.closest('.scene');
    scene?.addEventListener('pointerdown', finish);
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('keydown', finish);
    return () => {
      scene?.removeEventListener('pointerdown', finish);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('keydown', finish);
    };
  }, [opening, stitching]);

  return <span ref={thread} className="title-thread" data-intro={phase}>
    <span className={failed === src ? undefined : 'sr-only'}>{children}</span>
    {failed !== src && <Image className="embroidery" key={src} src={src}
      alt="" width={width} height={height} unoptimized priority draggable={false}
      style={loaded !== src && opening ? { opacity: 0 } : stitching ? { maskImage: `url("#${maskId}")` } : undefined}
      onLoad={() => setLoaded(src)} onError={() => setFailed(src)} />}
    {stitching && <svg aria-hidden="true" className="needlework" viewBox={`0 0 ${width} ${height}`}>
      <defs>
        <mask id={maskId} maskContentUnits="objectBoundingBox">
          <rect width="1" height="1" fill="white" opacity=".09" />
          <g transform={`scale(${1 / width} ${1 / height})`} fill="none" stroke="white" strokeWidth={brush} strokeLinecap="butt">
            {strokes.map(([end, d], i) => {
              const start = strokes[i - 1]?.[0] ?? 0;
              return <path key={end} d={d} pathLength="1" strokeDasharray="1"
                style={{ animation: `sew ${end - start}ms linear ${leadIn + start}ms both` }} />;
            })}
          </g>
        </mask>
      </defs>
      {glints.map(([x, y, delay], i) => <g key={delay} transform={`translate(${x} ${y}) scale(${.64 + (i % 4) * .16})`}>
        <g className="thread-light" style={{ animationDelay: `${leadIn + delay - 100}ms` }}
          onAnimationEnd={i === glints.length - 1 ? finishStitching : undefined}>
          <polygon points="0,-42 6,-6 32,0 6,6 0,42 -6,6 -32,0 -6,-6" />
          <circle cx="28" cy="-25" r="6" /><circle cx="-29" cy="17" r="4" />
        </g>
      </g>)}
    </svg>}
  </span>;
}
