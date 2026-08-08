import { useLayoutEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { services } from '../data/services';
import { useMotion } from '../lib/MotionProvider';
import { useQuote } from '../lib/QuoteProvider';
import { Button } from './ui/Button';
import { RevealText } from './ui/RevealText';
import './Services.css';

export function Services() {
  const ref = useRef<HTMLElement>(null);
  const { reducedMotion } = useMotion();
  const { requestQuote } = useQuote();

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || reducedMotion) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.batch('.service', {
        start: 'top 88%',
        once: true,
        onEnter: (batch) =>
          gsap.fromTo(
            batch,
            { y: 46, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.95, stagger: 0.08, ease: 'power3.out' },
          ),
      });
    }, root);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section id="services" className="services section" ref={ref} aria-label="Services">
      <div className="shell">
        <div className="services__head">
          <div className="section-head">
            <span className="eyebrow">Services</span>
            <RevealText
              as="h2"
              className="section-title"
              text="Everything an export needs, under one file number."
            />
          </div>
          <p className="section-lede">
            You can use the full service from sourcing to delivery, or bring us in at the stage you
            need. Each service is quoted separately so you can see exactly what you are paying for.
          </p>
        </div>

        <ul className="services__grid">
          {services.map((service) => (
            <li className="service" key={service.id}>
              <div className="service__media">
                <img
                  src={service.image}
                  alt={service.alt}
                  loading="lazy"
                  decoding="async"
                  width={1000}
                  height={667}
                />
              </div>
              <div className="service__body">
                <h3 className="service__title">{service.title}</h3>
                <p className="service__text">{service.body}</p>
                <ul className="service__points">
                  {service.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>

        <div className="services__foot">
          <p>
            Not certain which services you need? Send the vehicle and the destination, and we will
            set out the options in writing.
          </p>
          <Button variant="ghost" onClick={() => requestQuote()}>
            Request an export quote
          </Button>
        </div>
      </div>
    </section>
  );
}
