import { useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import Image from 'next/image';

export function StudyCard({ back = false }: { back?: boolean }) {
  return <div className={`study-card ${back ? 'card-back' : ''}`}>
    <Image src={back ? '/assets/prototype/veil-card-01/back.webp' : '/assets/prototype/veil-card-02/face.webp'}
      alt="" width={back ? 384 : 510} height={back ? 642 : 850} unoptimized priority draggable={false} />
    {!back && <span className="card-caption">The Veil</span>}
  </div>;
}

export function Orb({ miniature = false, triple = false }: { miniature?: boolean; triple?: boolean }) {
  return <div className={`orb ${miniature ? 'orb-mini' : ''}`}>
    <div className="orb-film" />
    <div className="orb-optics-back" />
    <div className="card-position"><div className="float-layer float-card">
      {triple ? <div className="triple-cards"><StudyCard back /><StudyCard back /><StudyCard back /></div> : <StudyCard back={miniature} />}
    </div></div>
    <div className="orb-optics-front" />
    <div className="orb-reflection" />
    <div className="orb-glint" />
  </div>;
}

export function EntranceArt({ animate }: { animate: boolean }) {
  const pointer = useMotionValue(0);
  const flower = useSpring(pointer, { stiffness: 80, damping: 19 });
  const orb = useTransform(flower, x => -.45 * x);
  const pearl = useTransform(flower, x => .7 * x);
  useEffect(() => {
    if (!animate) {
      pointer.set(0);
      flower.jump(0);
    }
  }, [animate, flower, pointer]);
  return <div className="entrance-art" aria-hidden="true" data-testid="art-stage"
    onPointerMove={event => {
      if (!animate || event.pointerType !== 'mouse') return;
      const rect = event.currentTarget.getBoundingClientRect();
      pointer.set(12 * ((event.clientX - rect.left) / rect.width - .5));
    }}
    onPointerLeave={() => pointer.set(0)}>
    <div className="thread-position"><svg className="float-layer float-thread" viewBox="0 0 900 530" fill="none">
      <defs><linearGradient id="thread-light"><stop stopColor="#f9f7eb" /><stop offset=".3" stopColor="#c1cbd1" /><stop offset=".65" stopColor="#fff9ea" /><stop offset="1" stopColor="#9cacab" /></linearGradient></defs>
      <path d="M143 531C226 407 77 390 150 300S407 493 507 286S628 185 679 269S669 399 790 427" stroke="url(#thread-light)" strokeWidth="1.3" />
      <path d="M158 533C241 402 90 391 160 301S398 480 501 284S632 180 682 268" stroke="#fffdf4" strokeWidth=".6" opacity=".7" />
    </svg></div>
    <motion.div className="orb-position" style={{ x: orb }}><div className="float-layer float-orb"><Orb /></div></motion.div>
    <div className="flower-position"><motion.div className="parallax-flower" style={{ x: flower }}><div className="float-layer float-flower"><Image src="/assets/prototype/art-01/flower.webp" width={840} height={1157} alt="" priority unoptimized draggable={false} /></div></motion.div></div>
    <motion.div style={{ x: pearl }} className="pearl-position pearl-one"><div className="float-layer float-pearl"><span className="pearl" /></div></motion.div>
    <motion.div style={{ x: pearl }} className="pearl-position pearl-two"><div className="float-layer float-pearl-delayed"><span className="pearl" /></div></motion.div>
  </div>;
}
