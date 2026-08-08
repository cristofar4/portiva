import { useLayoutEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { useMotion } from '../lib/MotionProvider';
import { useQuote } from '../lib/QuoteProvider';
import { useSmoothScroll } from '../lib/SmoothScrollProvider';
import { onIntroComplete } from '../lib/intro-signal';
import { documentLabels, heroCopy, heroScenes, journeySteps } from '../data/hero';
import { Button } from './ui/Button';
import { SceneVideo } from './ui/SceneVideo';
import { SoundToggle } from './ui/SoundToggle';
import { RevealText } from './ui/RevealText';
import './Hero.css';

/** Timeline units. Each scene owns one slot, transitions overlap the seam. */
const SLOT = 20;
const TOTAL = SLOT * heroScenes.length;

export function Hero() {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [activeScene, setActiveScene] = useState(0);
  const { reducedMotion } = useMotion();
  const { requestQuote } = useQuote();
  const { scrollToSection } = useSmoothScroll();

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion) return;

    let cleanup = () => {};

    const ctx = gsap.context(() => {
      const scenes = gsap.utils.toArray<HTMLElement>('.hero-scene');
      const wipes = [
        'inset(0% 0% 100% 0%)',
        'inset(0% 0% 0% 100%)',
        'inset(100% 0% 0% 0%)',
        'inset(0% 100% 0% 0%)',
      ];

      scenes.forEach((scene, index) => {
        gsap.set(scene, { autoAlpha: index === 0 ? 1 : 0, scale: 1.08 });
      });

      /* The opening frame is present from the first paint. Its words play in
         once the intro curtain has lifted, then scroll takes over. */
      gsap.set('[data-hero="copy-one"]', { autoAlpha: 1 });
      gsap.set('[data-hero="copy-one"] .reveal-word__inner', { yPercent: 118, opacity: 0 });
      gsap.set(['[data-hero="support"]', '[data-hero="actions"] > *'], { autoAlpha: 0, y: 24 });

      const opening = gsap
        .timeline({ paused: true })
        .to('[data-hero="copy-one"] .reveal-word__inner', {
          yPercent: 0,
          opacity: 1,
          duration: 1.1,
          stagger: 0.06,
          ease: 'power4.out',
        })
        .to(
          '[data-hero="support"]',
          { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power2.out' },
          '-=0.7',
        )
        .to(
          '[data-hero="actions"] > *',
          { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power2.out' },
          '-=0.6',
        );

      const stopWaiting = onIntroComplete(() => opening.play());

      gsap.set(
        [
          '[data-hero="labels"]',
          '[data-hero="caption-three"]',
          '[data-hero="caption-four"]',
          '[data-hero="rail"]',
          '[data-hero="closing"]',
          '.hero__flare',
          '.hero__closer',
        ],
        { autoAlpha: 0 },
      );
      gsap.set('.hero-label', { autoAlpha: 0, x: -26 });
      gsap.set('.hero-rail__step', { autoAlpha: 0.28 });
      gsap.set('.hero-rail__fill', { scaleX: 0 });

      const tl = gsap.timeline({
        // immediateRender is off so a fromTo placed later in the timeline does
        // not paint its start values on load.
        defaults: { ease: 'none', immediateRender: false },
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.9,
          onUpdate: (self) => {
            const index = Math.min(
              heroScenes.length - 1,
              Math.floor(self.progress * heroScenes.length + 0.06),
            );
            setActiveScene(index);
          },
        },
      });

      /* ---- film layer: slow camera push, masked scene changes ---- */
      scenes.forEach((scene, index) => {
        const start = index * SLOT;
        tl.to(scene, { scale: 1, duration: SLOT, ease: 'none' }, start);

        if (index > 0) {
          tl.fromTo(
            scene,
            { autoAlpha: 1, clipPath: wipes[(index - 1) % wipes.length] },
            { clipPath: 'inset(0% 0% 0% 0%)', duration: 5.5, ease: 'power2.inOut' },
            start - 3.5,
          );
          tl.to(scenes[index - 1], { autoAlpha: 0, duration: 3, ease: 'power1.in' }, start + 1);
          tl.fromTo(
            '.hero__flare',
            { autoAlpha: 0 },
            { autoAlpha: 0.5, duration: 1.6, yoyo: true, repeat: 1, ease: 'power2.inOut' },
            start - 3,
          );
        }
      });

      /* ---- scene one, the meeting: only the exit is scroll driven ---- */
      tl.to('[data-hero="copy-one"]', { autoAlpha: 0, y: -40, duration: 3.5 }, SLOT - 6.5);

      /* ---- scene two, documents checked and handed over ---- */
      tl.to('[data-hero="labels"]', { autoAlpha: 1, duration: 1.2 }, SLOT + 1);
      documentLabels.forEach((label, index) => {
        tl.to(
          `[data-label="${label.id}"]`,
          { autoAlpha: 1, x: 0, duration: 2.2, ease: 'power2.out' },
          SLOT + 2 + index * 3.4,
        );
      });
      tl.to('[data-hero="labels"]', { autoAlpha: 0, duration: 2.5 }, SLOT * 2 - 4);

      /* ---- scene three, the vehicle moves ---- */
      tl.fromTo(
        '[data-hero="caption-three"]',
        { autoAlpha: 0, y: 30 },
        { autoAlpha: 1, y: 0, duration: 3, ease: 'power2.out' },
        SLOT * 2 + 3,
      );
      tl.fromTo(
        '.hero-scene--departure .scene-video__film, .hero-scene--departure .scene-video__still',
        { xPercent: 2.5 },
        { xPercent: -2.5, duration: SLOT, ease: 'none' },
        SLOT * 2,
      );
      tl.to('[data-hero="caption-three"]', { autoAlpha: 0, duration: 2.5 }, SLOT * 3 - 5);

      /* ---- scene four, loading, with the journey rail filling ---- */
      tl.to('[data-hero="rail"]', { autoAlpha: 1, duration: 2 }, SLOT * 3 - 2);
      tl.fromTo(
        '[data-hero="caption-four"]',
        { autoAlpha: 0, y: 30 },
        { autoAlpha: 1, y: 0, duration: 3, ease: 'power2.out' },
        SLOT * 3 + 2,
      );
      journeySteps.forEach((_, index) => {
        const at = index < 4 ? SLOT * 3 + 1 + index * 3.6 : SLOT * 4 + (index - 4) * 5;
        tl.to(`[data-step="${index}"]`, { autoAlpha: 1, duration: 1.4 }, at);
        tl.to(
          '.hero-rail__fill',
          { scaleX: (index + 1) / journeySteps.length, duration: 1.8, ease: 'power1.inOut' },
          at,
        );
      });
      tl.to('[data-hero="caption-four"]', { autoAlpha: 0, duration: 2.5 }, SLOT * 4 - 4);

      /* ---- scene five, confirmation and the pull into the next section ---- */
      tl.to('[data-hero="closing"]', { autoAlpha: 1, duration: 1.5 }, SLOT * 4 + 5);
      tl.fromTo(
        '[data-hero="closing"] .reveal-word__inner',
        { yPercent: 120, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 4, stagger: 0.3, ease: 'power3.out' },
        SLOT * 4 + 5.5,
      );
      tl.fromTo(
        '[data-hero="closing-action"]',
        { autoAlpha: 0, y: 26 },
        { autoAlpha: 1, y: 0, duration: 3, ease: 'power2.out' },
        SLOT * 4 + 11,
      );

      /* the cargo pulls the page forward */
      tl.to(stageRef.current, { yPercent: -8, duration: 4, ease: 'power2.in' }, TOTAL - 4);
      tl.to('.hero__closer', { autoAlpha: 1, duration: 4 }, TOTAL - 4.5);

      /* scroll hint retires as soon as the story starts */
      gsap.to('.hero__hint', {
        autoAlpha: 0,
        scrollTrigger: { trigger: root, start: 'top top', end: '+=260', scrub: true },
      });
      cleanup = stopWaiting;
    }, rootRef);

    ScrollTrigger.refresh();
    return () => {
      cleanup();
      ctx.revert();
    };
  }, [reducedMotion]);

  if (reducedMotion) {
    return <HeroStatic />;
  }

  return (
    <section id="home" className="hero" ref={rootRef} aria-label="How a Portiva export runs">
      <div className="hero__stage" ref={stageRef}>
        <div className="hero__film">
          {heroScenes.map((scene, index) => (
            <div className={`hero-scene hero-scene--${scene.id}`} key={scene.id}>
              <SceneVideo
                media={scene.media}
                active={activeScene === index}
                eager={index === 0}
                objectPosition={index === 1 ? 'center 40%' : 'center'}
              />
            </div>
          ))}
          <div className="hero__grade" aria-hidden="true" />
          <div className="hero__flare" aria-hidden="true" />
          <div className="hero__closer" aria-hidden="true" />
        </div>

        <div className="hero__overlay shell">
          {/* scene one */}
          <div className="hero-copy" data-hero="copy-one">
            <RevealText
              as="h1"
              className="hero-copy__title"
              text={heroCopy.headline}
              manual
              highlight="confidently."
            />
            <p className="hero-copy__support" data-hero="support">
              {heroCopy.support}
            </p>
            <div className="hero-copy__actions" data-hero="actions">
              <Button size="lg" onClick={() => requestQuote()}>
                {heroCopy.primaryCta}
              </Button>
              <Button size="lg" variant="secondary" onClick={() => scrollToSection('process')}>
                {heroCopy.secondaryCta}
              </Button>
            </div>
          </div>

          {/* scene two */}
          <ul className="hero-labels" data-hero="labels">
            {documentLabels.map((label) => (
              <li className="hero-label" data-label={label.id} key={label.id}>
                <span className="hero-label__mark" aria-hidden="true" />
                <span className="hero-label__text">
                  <strong>{label.text}</strong>
                  <span>{label.note}</span>
                </span>
              </li>
            ))}
          </ul>

          {/* scene three */}
          <p className="hero-caption" data-hero="caption-three">
            {heroCopy.departureCaption}
          </p>

          {/* scene four */}
          <p className="hero-caption hero-caption--low" data-hero="caption-four">
            {heroCopy.loadingCaption}
          </p>

          {/* scene five */}
          <div className="hero-closing" data-hero="closing">
            <RevealText
              as="p"
              className="hero-closing__line"
              text={heroCopy.closingLine}
              manual
              highlight="confidence."
            />
            <div data-hero="closing-action">
              <Button size="lg" onClick={() => requestQuote()}>
                {heroCopy.closingCta}
              </Button>
            </div>
          </div>
        </div>

        {/* journey progress */}
        <div className="hero-rail" data-hero="rail">
          <div className="hero-rail__track" aria-hidden="true">
            <span className="hero-rail__fill" />
          </div>
          <ol className="hero-rail__steps">
            {journeySteps.map((step, index) => (
              <li className="hero-rail__step" data-step={index} key={step}>
                <span className="hero-rail__dot" aria-hidden="true" />
                {step}
              </li>
            ))}
          </ol>
        </div>

        <div className="hero__chrome">
          <p className="hero__marker">
            <span>{heroScenes[activeScene].chapter}</span>
            <span className="hero__marker-sep" aria-hidden="true" />
            <span>{heroScenes[activeScene].location}</span>
          </p>
          <SoundToggle />
        </div>

        <div className="hero__hint" aria-hidden="true">
          <span>Scroll</span>
          <i />
        </div>
      </div>
    </section>
  );
}

/**
 * Reduced motion version. The same story, told as static frames with normal
 * video controls and nothing pinned to the viewport.
 */
function HeroStatic() {
  const { requestQuote } = useQuote();
  const { scrollToSection } = useSmoothScroll();

  return (
    <section id="home" className="hero hero--static" aria-label="How a Portiva export runs">
      <div className="hero-static__intro shell">
        <h1 className="hero-copy__title">{heroCopy.headline}</h1>
        <p className="hero-copy__support">{heroCopy.support}</p>
        <div className="hero-copy__actions">
          <Button size="lg" magnetic={false} onClick={() => requestQuote()}>
            {heroCopy.primaryCta}
          </Button>
          <Button
            size="lg"
            variant="ghost"
            magnetic={false}
            onClick={() => scrollToSection('process')}
          >
            {heroCopy.secondaryCta}
          </Button>
        </div>
      </div>

      <div className="hero-static__frames shell">
        {heroScenes.map((scene, index) => (
          <figure className="hero-static__frame" key={scene.id}>
            <div className="hero-static__media">
              <SceneVideo media={scene.media} active={false} eager={index === 0} controls />
            </div>
            <figcaption>
              <span className="rule-label">{scene.chapter}</span>
              <p className="hero-static__where">{scene.location}</p>
              <p>{scene.media.alt}</p>
            </figcaption>
          </figure>
        ))}
      </div>

      <div className="hero-static__close shell">
        <ol className="hero-static__steps">
          {journeySteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <p className="hero-closing__line">{heroCopy.closingLine}</p>
        <Button size="lg" magnetic={false} onClick={() => requestQuote()}>
          {heroCopy.closingCta}
        </Button>
      </div>
    </section>
  );
}
