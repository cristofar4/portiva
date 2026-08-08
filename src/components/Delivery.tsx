import { useLayoutEffect, useRef } from 'react';
import { gsap } from '../lib/gsap';
import { media } from '../data/media';
import { useMotion } from '../lib/MotionProvider';
import { useQuote } from '../lib/QuoteProvider';
import { Button } from './ui/Button';
import { SceneVideo } from './ui/SceneVideo';
import { SoundToggle } from './ui/SoundToggle';
import './Delivery.css';

const beats = [
  { id: 'arrival', label: 'Arrival confirmed', note: 'The carrier reaches the agreed address.' },
  {
    id: 'documents',
    label: 'Documents verified',
    note: 'Delivery note, clearance file and keys checked together.',
  },
  { id: 'keys', label: 'Keys transferred', note: 'Handover signed by both parties.' },
  { id: 'complete', label: 'Delivery completed', note: 'The vehicle is yours, on your terms.' },
];

const copy = {
  headline: 'Fast delivery, careful handling, clear communication.',
  support:
    'From departure to final handover, you receive clear updates and dependable support.',
  closing: 'The last hundred metres matter as much as the ocean crossing.',
};

export function Delivery() {
  const ref = useRef<HTMLElement>(null);
  const { reducedMotion } = useMotion();
  const { requestQuote } = useQuote();

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.set('.delivery__beat', { autoAlpha: 0, y: 26 });
      gsap.set('.delivery__closing', { autoAlpha: 0, y: 24 });

      const tl = gsap.timeline({
        defaults: { ease: 'none', immediateRender: false },
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.8,
        },
      });

      tl.fromTo(
        '.delivery__intro .reveal-word__inner',
        { yPercent: 120, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 5, stagger: 0.3, ease: 'power3.out' },
        1,
      );
      tl.fromTo(
        '.delivery__support',
        { autoAlpha: 0, y: 22 },
        { autoAlpha: 1, y: 0, duration: 3, ease: 'power2.out' },
        5,
      );
      tl.to('.delivery__intro-block', { autoAlpha: 0, duration: 3 }, 16);

      beats.forEach((beat, index) => {
        const at = 18 + index * 12;
        tl.to(
          `[data-beat="${beat.id}"]`,
          { autoAlpha: 1, y: 0, duration: 3, ease: 'power2.out' },
          at,
        );
        tl.to(
          '.delivery__meter-fill',
          { scaleX: (index + 1) / beats.length, duration: 3, ease: 'power1.inOut' },
          at,
        );
        if (index < beats.length - 1) {
          tl.to(`[data-beat="${beat.id}"]`, { autoAlpha: 0.35, duration: 2 }, at + 9);
        }
      });

      /* slow push into the closing frame */
      tl.fromTo(
        '.delivery__film .scene-video__film, .delivery__film .scene-video__still',
        { scale: 1.14 },
        { scale: 1, duration: 70, ease: 'none' },
        0,
      );
      tl.to('.delivery__closing', { autoAlpha: 1, y: 0, duration: 4 }, 68);
    }, root);

    return () => ctx.revert();
  }, [reducedMotion]);

  if (reducedMotion) {
    return (
      <section id="delivery" className="delivery delivery--static section" aria-label="Delivery">
        <div className="shell">
          <div className="section-head">
            <span className="eyebrow">Final delivery</span>
            <h2 className="section-title">{copy.headline}</h2>
            <p className="section-lede">{copy.support}</p>
          </div>
          <div className="delivery__static-media">
            <SceneVideo media={media.customerDelivery} active={false} controls />
          </div>
          <ol className="delivery__static-beats">
            {beats.map((beat) => (
              <li key={beat.id}>
                <strong>{beat.label}</strong>
                <span>{beat.note}</span>
              </li>
            ))}
          </ol>
          <p className="delivery__closing-line">{copy.closing}</p>
          <Button magnetic={false} onClick={() => requestQuote()}>
            Request an export quote
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section id="delivery" className="delivery" ref={ref} aria-label="Final delivery">
      <div className="delivery__stage">
        <div className="delivery__film">
          <SceneVideo media={media.customerDelivery} active objectPosition="center 45%" />
          <div className="delivery__grade" aria-hidden="true" />
        </div>

        <div className="delivery__overlay shell">
          <div className="delivery__intro-block">
            <span className="eyebrow">Final delivery</span>
            <RevealHeadline text={copy.headline} />
            <p className="delivery__support">{copy.support}</p>
          </div>

          <ol className="delivery__beats">
            {beats.map((beat) => (
              <li className="delivery__beat" data-beat={beat.id} key={beat.id}>
                <span className="delivery__beat-tick" aria-hidden="true" />
                <span>
                  <strong>{beat.label}</strong>
                  <em>{beat.note}</em>
                </span>
              </li>
            ))}
          </ol>

          <div className="delivery__closing">
            <p className="delivery__closing-line">{copy.closing}</p>
            <Button onClick={() => requestQuote()}>Request an export quote</Button>
          </div>
        </div>

        <div className="delivery__meter" aria-hidden="true">
          <span className="delivery__meter-fill" />
        </div>

        <div className="delivery__chrome">
          <SoundToggle />
        </div>
      </div>
    </section>
  );
}

/** Local headline wrapper so the scrubbed timeline can find the words. */
function RevealHeadline({ text }: { text: string }) {
  return (
    <h2 className="delivery__intro">
      {text.split(' ').map((word, index) => (
        <span className="reveal-word" key={`${word}-${index}`}>
          <span className="reveal-word__inner">{word}</span>
        </span>
      ))}
    </h2>
  );
}
