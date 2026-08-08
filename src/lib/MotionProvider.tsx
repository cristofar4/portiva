import { createContext, useContext, useMemo } from 'react';
import type { ReactNode } from 'react';
import { useMediaQuery } from './useMediaQuery';

type MotionState = {
  /** True when the visitor asked the system for reduced motion. */
  reducedMotion: boolean;
  /** Desktop sized viewport with a fine pointer, used to gate magnetic buttons. */
  isDesktop: boolean;
  isMobile: boolean;
  /** Convenience flag: run cinematic pinning only when it is welcome. */
  cinematic: boolean;
};

const MotionContext = createContext<MotionState>({
  reducedMotion: false,
  isDesktop: true,
  isMobile: false,
  cinematic: true,
});

export function MotionProvider({ children }: { children: ReactNode }) {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const isDesktop = useMediaQuery('(min-width: 1024px) and (pointer: fine)', true);
  const isMobile = useMediaQuery('(max-width: 760px)');

  const value = useMemo<MotionState>(
    () => ({ reducedMotion, isDesktop, isMobile, cinematic: !reducedMotion }),
    [reducedMotion, isDesktop, isMobile],
  );

  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useMotion(): MotionState {
  return useContext(MotionContext);
}
