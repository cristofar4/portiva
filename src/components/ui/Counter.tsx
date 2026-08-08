import { useLayoutEffect, useRef } from 'react';
import { gsap } from '../../lib/gsap';
import { useMotion } from '../../lib/MotionProvider';

type Props = {
  value: number;
  decimals?: number;
  suffix?: string;
  className?: string;
};

/** Counts up once, only when the number is genuinely on screen. */
export function Counter({ value, decimals = 0, suffix = '', className = '' }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const { reducedMotion } = useMotion();

  const format = (input: number) =>
    input.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (reducedMotion) {
      el.textContent = format(value) + suffix;
      return;
    }

    const ctx = gsap.context(() => {
      const counter = { current: 0 };
      gsap.to(counter, {
        current: value,
        duration: 2.1,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        onUpdate: () => {
          el.textContent = format(counter.current) + suffix;
        },
      });
    }, el);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, decimals, suffix, reducedMotion]);

  return (
    <span ref={ref} className={className}>
      {reducedMotion ? format(value) + suffix : `0${suffix}`}
    </span>
  );
}
