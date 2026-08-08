import { useLayoutEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { brand } from '../config/site.config';
import { useMotion } from '../lib/MotionProvider';
import { useSmoothScroll } from '../lib/SmoothScrollProvider';
import { markIntroComplete } from '../lib/intro-signal';
import './Intro.css';

/** A short curtain on first load, then the opening scene takes over. */
export function Intro() {
  const ref = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);
  const { reducedMotion } = useMotion();
  const { stop, start } = useSmoothScroll();

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (reducedMotion) {
      markIntroComplete();
      setDone(true);
      return;
    }

    window.scrollTo(0, 0);
    stop();

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          start();
          setDone(true);
          ScrollTrigger.refresh();
          markIntroComplete();
        },
      });

      tl.fromTo(
        '.intro__word',
        { yPercent: 110, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.9, ease: 'power3.out' },
      )
        .fromTo(
          '.intro__rule',
          { scaleX: 0 },
          { scaleX: 1, duration: 1.1, ease: 'power2.inOut' },
          '-=0.5',
        )
        .to('.intro__word, .intro__meta', { opacity: 0, duration: 0.5, ease: 'power2.in' }, '+=0.25')
        .to(el, { yPercent: -100, duration: 1, ease: 'power4.inOut' }, '-=0.2');
    }, el);

    return () => {
      ctx.revert();
      start();
    };
  }, [reducedMotion, start, stop]);

  if (done) return null;

  return (
    <div className="intro" ref={ref} aria-hidden="true">
      <div className="intro__body">
        <span className="intro__mask">
          <span className="intro__word">{brand.name}</span>
        </span>
        <span className="intro__rule" />
        <span className="intro__meta">{brand.descriptor}</span>
      </div>
    </div>
  );
}
