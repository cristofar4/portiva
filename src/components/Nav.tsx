import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from '../lib/gsap';
import { brand, navLinks } from '../config/site.config';
import { useMotion } from '../lib/MotionProvider';
import { useQuote } from '../lib/QuoteProvider';
import { useSmoothScroll } from '../lib/SmoothScrollProvider';
import { Button } from './ui/Button';
import './Nav.css';

export function Nav() {
  const [compact, setCompact] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('home');
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const { scrollToSection, stop, start } = useSmoothScroll();
  const { requestQuote } = useQuote();
  const { reducedMotion } = useMotion();

  /* compact dark glass bar once the visitor leaves the opening frame */
  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 72);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* highlights the section currently in view */
  useEffect(() => {
    const sections = navLinks
      .map((link) => document.getElementById(link.target))
      .filter((el): el is HTMLElement => Boolean(el));
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: [0, 0.2, 0.6] },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  /* menu open and close */
  useLayoutEffect(() => {
    const panel = menuRef.current;
    if (!panel) return;

    if (open) {
      stop();
      if (reducedMotion) {
        gsap.set(panel, { autoAlpha: 1 });
        gsap.set('.nav-menu__item, .nav-menu__aside', { autoAlpha: 1, y: 0 });
        return;
      }
      const tl = gsap.timeline();
      tl.set(panel, { autoAlpha: 1 })
        .fromTo(
          '.nav-menu__curtain',
          { scaleY: 0 },
          { scaleY: 1, duration: 0.62, ease: 'power4.inOut', transformOrigin: 'top center' },
        )
        .fromTo(
          '.nav-menu__item',
          { autoAlpha: 0, y: 34 },
          { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.055, ease: 'power3.out' },
          '-=0.24',
        )
        .fromTo(
          '.nav-menu__aside',
          { autoAlpha: 0, y: 20 },
          { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' },
          '-=0.3',
        );
      return () => {
        tl.kill();
      };
    }

    start();
    gsap.set(panel, { autoAlpha: 0 });
    return undefined;
  }, [open, reducedMotion, start, stop]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const go = (target: string) => {
    setOpen(false);
    // Let the menu close before the scroll begins so the motion reads clearly.
    window.setTimeout(() => scrollToSection(target), reducedMotion ? 0 : 180);
  };

  return (
    <header className={`nav${compact ? ' is-compact' : ''}${open ? ' is-open' : ''}`}>
      <div className="nav__inner shell">
        <a
          className="nav__brand"
          href="#home"
          onClick={(event) => {
            event.preventDefault();
            go('home');
          }}
        >
          <span className="nav__mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" width="26" height="26" focusable="false">
              <path
                d="M8 25V7h7.4c3.6 0 6.1 2.3 6.1 5.7 0 3.4-2.5 5.7-6.1 5.7H12V25z"
                fill="currentColor"
              />
              <rect x="12" y="10.6" width="4.4" height="4.5" rx="2.2" fill="var(--obsidian)" />
            </svg>
          </span>
          <span className="nav__name">
            <strong>{brand.name}</strong>
            <span>{brand.descriptor}</span>
          </span>
        </a>

        <nav className="nav__links" aria-label="Primary">
          <ul>
            {navLinks.map((link) => (
              <li key={link.target}>
                <a
                  href={`#${link.target}`}
                  className={active === link.target ? 'is-active' : undefined}
                  aria-current={active === link.target ? 'true' : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    go(link.target);
                  }}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="nav__actions">
          <Button size="sm" className="nav__cta" onClick={() => requestQuote()}>
            Get a Quote
          </Button>
          <button
            ref={toggleRef}
            type="button"
            className="nav__toggle"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
            <span className="nav__toggle-bars" aria-hidden="true">
              <i />
              <i />
            </span>
          </button>
        </div>
      </div>

      <div className="nav-menu" id="mobile-menu" ref={menuRef} aria-hidden={!open}>
        <div className="nav-menu__curtain" aria-hidden="true" />
        <div className="nav-menu__body shell">
          <ul className="nav-menu__list">
            {navLinks.map((link, index) => (
              <li className="nav-menu__item" key={link.target}>
                <button type="button" onClick={() => go(link.target)} tabIndex={open ? 0 : -1}>
                  <span className="nav-menu__index">{String(index + 1).padStart(2, '0')}</span>
                  {link.label}
                </button>
              </li>
            ))}
          </ul>

          <div className="nav-menu__aside">
            <Button
              size="lg"
              magnetic={false}
              tabIndex={open ? 0 : -1}
              onClick={() => {
                setOpen(false);
                window.setTimeout(() => requestQuote(), 180);
              }}
            >
              Get a Quote
            </Button>
            <p>{brand.tagline}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
