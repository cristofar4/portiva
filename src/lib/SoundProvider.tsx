import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

type SoundApi = {
  /** Ambient sound stays off until the visitor asks for it. */
  soundOn: boolean;
  toggleSound: () => void;
};

const SoundContext = createContext<SoundApi>({ soundOn: false, toggleSound: () => {} });

export function SoundProvider({ children }: { children: ReactNode }) {
  const [soundOn, setSoundOn] = useState(false);
  const toggleSound = useCallback(() => setSoundOn((value) => !value), []);
  const value = useMemo(() => ({ soundOn, toggleSound }), [soundOn, toggleSound]);
  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSound(): SoundApi {
  return useContext(SoundContext);
}
