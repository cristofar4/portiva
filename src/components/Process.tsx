import { useLayoutEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { processSteps } from '../data/process';
import { useMotion } from '../lib/MotionProvider';
import { RevealText } from './ui/RevealText';
import './Process.css';

export function Process() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const { reducedMotion } = useMotion();

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || reducedMotion) return;

    const ctx = gsap.context(() => {
      const steps = gsap.utils.toArray<HTMLElement>('.process__step');

      steps.forEach((step, index) => {
        ScrollTrigger.create({
          trigger: step,
          start: 'top 62%',
          end: 'bottom 42%',
          onToggle: (self) => {
            if (self.isActive) setActive(index);
          },
        });

        gsap.from(step.querySelectorAll('.process__detail li'), {
          autoAlpha: 0,
          x: -18,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power2.out',
          scrollTrigger: { trigger: step, start: 'top 74%', once: true },
        });
      });

      gsap.fromTo(
        '.process__progress-fill',
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          transformOrigin: 'top center',
          scrollTrigger: {
            trigger: '.process__steps',
            start: 'top 60%',
            end: 'bottom 70%',
            scrub: 0.6,
          },
        },
      );

      gsap.fromTo(
        '.process__visual-frame',
        { scale: 1.12 },
        {
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.process__steps',
            start: 'top 70%',
            end: 'bottom bottom',
            scrub: 1,
          },
        },
      );
    }, root);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section id="process" className="process section" ref={ref} aria-label="How it works">
      <div className="shell">
        <div className="section-head">
          <span className="eyebrow">How it works</span>
          <RevealText
            as="h2"
            className="section-title"
            text="Six stages, from your first message to the keys in your hand."
          />
          <p className="section-lede">
            Every export follows the same sequence. You always know which stage your vehicle is at,
            what has been completed, and what happens next.
          </p>
        </div>

        <div className="process__grid">
          <div className="process__visual" aria-hidden="true">
            <div className="process__visual-frame">
              {processSteps.map((step, index) => (
                <img
                  key={step.id}
                  src={step.image}
                  alt=""
                  className={`process__visual-img${index === active ? ' is-active' : ''}`}
                  loading="lazy"
                  decoding="async"
                  width={1200}
                  height={900}
                />
              ))}
              <span className="process__visual-grade" />
            </div>
            <p className="process__visual-meta">
              <span>{processSteps[active].index}</span>
              <span>{processSteps[active].duration}</span>
            </p>
          </div>

          <ol className="process__steps">
            <span className="process__progress" aria-hidden="true">
              <span className="process__progress-fill" />
            </span>

            {processSteps.map((step, index) => (
              <li
                className={`process__step${index === active ? ' is-active' : ''}`}
                key={step.id}
                aria-current={index === active ? 'step' : undefined}
              >
                <p className="process__index">
                  <span>{step.index}</span>
                  <em>{step.duration}</em>
                </p>
                <h3 className="process__title">{step.title}</h3>
                <img
                  className="process__step-img"
                  src={step.image}
                  alt={step.alt}
                  loading="lazy"
                  decoding="async"
                  width={1200}
                  height={900}
                />
                <p className="process__body">{step.body}</p>
                <ul className="process__detail">
                  {step.detail.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
