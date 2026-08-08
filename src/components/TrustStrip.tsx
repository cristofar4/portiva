import { useLayoutEffect, useRef } from 'react';
import { gsap } from '../lib/gsap';
import { certifications, stats } from '../config/site.config';
import { useMotion } from '../lib/MotionProvider';
import { Counter } from './ui/Counter';
import './TrustStrip.css';

export function TrustStrip() {
  const ref = useRef<HTMLElement>(null);
  const { reducedMotion } = useMotion();

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from('.trust__stat', {
        y: 42,
        autoAlpha: 0,
        duration: 1,
        stagger: 0.09,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.trust__stats', start: 'top 85%', once: true },
      });
      gsap.from('.trust__note', {
        y: 26,
        autoAlpha: 0,
        duration: 0.9,
        stagger: 0.07,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.trust__notes', start: 'top 88%', once: true },
      });
    }, root);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section className="trust section--tight" ref={ref} aria-label="Company record">
      <div className="shell">
        <ul className="trust__stats">
          {stats.map((stat) => (
            <li className="trust__stat" key={stat.label}>
              <span className="trust__value">
                <Counter
                  value={stat.value}
                  suffix={stat.suffix}
                  decimals={'decimals' in stat ? stat.decimals : 0}
                />
              </span>
              <span className="trust__label">{stat.label}</span>
              <span className="trust__meta">{stat.note}</span>
            </li>
          ))}
        </ul>

        <ul className="trust__notes">
          {certifications.map((item) => (
            <li className="trust__note" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
