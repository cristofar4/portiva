import { useLayoutEffect, useRef } from 'react';
import { gsap } from '../lib/gsap';
import { testimonials } from '../data/testimonials';
import { useMotion } from '../lib/MotionProvider';
import { RevealText } from './ui/RevealText';
import './Testimonials.css';

export function Testimonials() {
  const ref = useRef<HTMLElement>(null);
  const { reducedMotion } = useMotion();

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || reducedMotion) return;

    const ctx = gsap.context(() => {
      /* A gentle horizontal drift tied to scroll position. Nothing moves on
         its own, so the visitor keeps control of the pace. */
      const track = root.querySelector<HTMLElement>('.testimonials__track');
      if (track) {
        const overflow = () => Math.max(0, track.scrollWidth - track.clientWidth);
        if (overflow() > 12) {
          gsap.to(track, {
            x: () => -overflow(),
            ease: 'none',
            scrollTrigger: {
              trigger: root,
              start: 'top 70%',
              end: 'bottom top',
              scrub: 1,
              invalidateOnRefresh: true,
            },
          });
        }
      }

      gsap.from('.testimonial', {
        autoAlpha: 0,
        y: 30,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.testimonials__track', start: 'top 88%', once: true },
      });
    }, root);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section className="testimonials section" ref={ref} aria-label="Customer statements">
      <div className="shell">
        <div className="testimonials__head">
          <div className="section-head">
            <span className="eyebrow">Customer statements</span>
            <RevealText
              as="h2"
              className="section-title"
              text="What customers say once the keys are handed over."
            />
          </div>
          <p className="testimonials__flag">
            Sample testimonials. These are written examples and will be replaced with signed
            customer statements before launch.
          </p>
        </div>
      </div>

      <div className="testimonials__viewport">
        <ul className="testimonials__track">
          {testimonials.map((item) => (
            <li className="testimonial" key={item.id}>
              <p className="testimonial__quote">{item.quote}</p>
              <div className="testimonial__meta">
                <p className="testimonial__name">
                  {item.name}
                  <span>{item.country}</span>
                </p>
                <dl>
                  <div>
                    <dt>Vehicle</dt>
                    <dd>{item.vehicle}</dd>
                  </div>
                  <div>
                    <dt>Delivered to</dt>
                    <dd>{item.deliveredTo}</dd>
                  </div>
                  <div>
                    <dt>Shipped</dt>
                    <dd>{item.shipped}</dd>
                  </div>
                </dl>
              </div>
              <span className="testimonial__sample">Sample</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
