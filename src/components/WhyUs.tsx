import { useLayoutEffect, useRef } from 'react';
import { gsap } from '../lib/gsap';
import { advantages } from '../data/advantages';
import { useMotion } from '../lib/MotionProvider';
import { RevealText } from './ui/RevealText';
import './WhyUs.css';

export function WhyUs() {
  const ref = useRef<HTMLElement>(null);
  const { reducedMotion } = useMotion();

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from('.why__row', {
        y: 34,
        autoAlpha: 0,
        duration: 0.85,
        stagger: 0.07,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.why__table', start: 'top 82%', once: true },
      });
      gsap.fromTo(
        '.why__rule',
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 1.4,
          ease: 'power3.inOut',
          transformOrigin: 'left center',
          scrollTrigger: { trigger: '.why__table', start: 'top 82%', once: true },
        },
      );
    }, root);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section id="why-us" className="why section" ref={ref} aria-label="Why customers choose us">
      <div className="shell">
        <div className="section-head">
          <span className="eyebrow">Why customers choose us</span>
          <RevealText
            as="h2"
            className="section-title"
            text="The difference is in what we put in writing."
          />
          <p className="section-lede">
            Buying a vehicle from another continent depends on documents, inspections and payment
            instructions being right. This is how we work, and what it protects you from.
          </p>
        </div>

        <div className="why__table">
          <div className="why__head" aria-hidden="true">
            <span>What we do</span>
            <span>Often the case elsewhere</span>
            <span>With Portiva</span>
          </div>
          <span className="why__rule" aria-hidden="true" />

          <ul>
            {advantages.map((item) => (
              <li className="why__row" key={item.id}>
                <div className="why__main">
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </div>
                <p className="why__standard">
                  <span className="why__col-label">Often the case elsewhere</span>
                  {item.standard}
                </p>
                <p className="why__portiva">
                  <span className="why__col-label">With Portiva</span>
                  <span className="why__check" aria-hidden="true">
                    <svg viewBox="0 0 16 16" width="13" height="13" focusable="false">
                      <path
                        d="M2 8.4l4 4L14 4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="square"
                      />
                    </svg>
                  </span>
                  {item.portiva}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
