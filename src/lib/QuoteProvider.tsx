import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { QuotePayload } from '../shared/quote';
import { useSmoothScroll } from './SmoothScrollProvider';

export type QuotePrefill = Partial<QuotePayload>;

type QuoteApi = {
  /** Values pushed in from a vehicle card or a route selection. */
  prefill: QuotePrefill;
  /** Changes whenever a new prefill arrives, so the form can react to repeats. */
  token: number;
  /** Scrolls to the estimator, optionally filling fields in first. */
  requestQuote: (values?: QuotePrefill) => void;
};

const QuoteContext = createContext<QuoteApi>({
  prefill: {},
  token: 0,
  requestQuote: () => {},
});

export function QuoteProvider({ children }: { children: ReactNode }) {
  const [prefill, setPrefill] = useState<QuotePrefill>({});
  const [token, setToken] = useState(0);
  const counter = useRef(0);
  const { scrollToSection } = useSmoothScroll();

  const requestQuote = useCallback(
    (values?: QuotePrefill) => {
      if (values) {
        counter.current += 1;
        setPrefill(values);
        setToken(counter.current);
      }
      scrollToSection('quote');
    },
    [scrollToSection],
  );

  const value = useMemo<QuoteApi>(
    () => ({ prefill, token, requestQuote }),
    [prefill, token, requestQuote],
  );

  return <QuoteContext.Provider value={value}>{children}</QuoteContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useQuote(): QuoteApi {
  return useContext(QuoteContext);
}
