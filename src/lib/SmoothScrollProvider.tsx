import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from 'react';
import type { ReactNode } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './gsap';
import { useMotion } from './MotionProvider';

type ScrollApi = {
  /** Scrolls to an element id, accounting for the fixed navigation bar. */
  scrollToSection: (id: string) => void;
  stop: () => void;
  start: () => void;
};

const ScrollContext = createContext<ScrollApi>({
  scrollToSection: () => {},
  stop: () => {},
  start: () => {},
});

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const { reducedMotion } = useMotion();

  useEffect(() => {
    if (reducedMotion) {
      // Native scrolling only. ScrollTrigger still refreshes on resize.
      const onScroll = () => ScrollTrigger.update();
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => window.removeEventListener('scroll', onScroll);
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.4,
      gestureOrientation: 'vertical',
      autoRaf: false,
    });
    lenisRef.current = lenis;

    // Keep ScrollTrigger in step with the smoothed scroll position.
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);

    return () => {
      window.removeEventListener('load', refresh);
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  const scrollToSection = useCallback(
    (id: string) => {
      const target = document.getElementById(id);
      if (!target) return;
      const navHeight =
        parseInt(
          getComputedStyle(document.documentElement).getPropertyValue('--nav-h') || '74',
          10,
        ) || 74;
      const offset = -(navHeight - 8);

      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { offset, duration: 1.35 });
      } else {
        const top = target.getBoundingClientRect().top + window.scrollY + offset;
        window.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' });
      }
      // Move keyboard focus so the jump is meaningful for assistive tech.
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    },
    [reducedMotion],
  );

  const stop = useCallback(() => {
    lenisRef.current?.stop();
    document.documentElement.style.overflow = 'hidden';
  }, []);

  const start = useCallback(() => {
    lenisRef.current?.start();
    document.documentElement.style.overflow = '';
  }, []);

  const value = useMemo<ScrollApi>(
    () => ({ scrollToSection, stop, start }),
    [scrollToSection, stop, start],
  );

  return <ScrollContext.Provider value={value}>{children}</ScrollContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSmoothScroll(): ScrollApi {
  return useContext(ScrollContext);
}
