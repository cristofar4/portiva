import { useLayoutEffect, useRef } from 'react';
import type { ElementType, ReactNode } from 'react';
import { gsap, ScrollTrigger } from '../../lib/gsap';
import { useMotion } from '../../lib/MotionProvider';
import './RevealText.css';

type Props = {
  text: string;
  as?: ElementType;
  className?: string;
  /** Delay before the reveal starts, in seconds. */
  delay?: number;
  /** When true the parent timeline animates the words instead of ScrollTrigger. */
  manual?: boolean;
  /** Words rendered in the accent colour, matched case insensitively. */
  highlight?: string;
  children?: ReactNode;
};

/**
 * Word by word mask reveal. Each word sits inside its own clipping box so the
 * effect works on any line length without a line splitting plugin.
 */
export function RevealText({
  text,
  as: Tag = 'p',
  className = '',
  delay = 0,
  manual = false,
  highlight,
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const { reducedMotion } = useMotion();

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || manual) return;

    const words = el.querySelectorAll<HTMLElement>('.reveal-word__inner');
    if (reducedMotion) {
      gsap.set(words, { yPercent: 0, opacity: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { yPercent: 118, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1,
          delay,
          ease: 'power4.out',
          stagger: 0.045,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        },
      );
    }, el);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [delay, manual, reducedMotion, text]);

  const highlightSet = highlight
    ? new Set(highlight.toLowerCase().split(/\s+/).filter(Boolean))
    : null;

  return (
    <Tag ref={ref} className={`reveal ${className}`.trim()} data-reveal="">
      {text.split(' ').map((word, index) => {
        const bare = word.replace(/[.,]/g, '').toLowerCase();
        const accent = highlightSet?.has(bare);
        return (
          <span className="reveal-word" key={`${word}-${index}`}>
            <span className={`reveal-word__inner${accent ? ' is-accent' : ''}`}>{word}</span>
          </span>
        );
      })}
    </Tag>
  );
}

/** Used by parent timelines that drive a reveal themselves. */
export function revealWords(scope: Element | null): HTMLElement[] {
  if (!scope) return [];
  return Array.from(scope.querySelectorAll<HTMLElement>('.reveal-word__inner'));
}
