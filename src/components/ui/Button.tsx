import { useCallback, useRef } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { gsap } from '../../lib/gsap';
import { useMotion } from '../../lib/MotionProvider';
import './Button.css';

type Variant = 'primary' | 'secondary' | 'ghost' | 'quiet';
type Size = 'md' | 'lg' | 'sm';

type Props = {
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  /** Renders an anchor instead of a button. */
  href?: string;
  external?: boolean;
  /** Pointer following movement, desktop only, disabled for reduced motion. */
  magnetic?: boolean;
  className?: string;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'>;

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  href,
  external,
  magnetic = true,
  className = '',
  ...rest
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const { isDesktop, reducedMotion } = useMotion();
  const allowMagnet = magnetic && isDesktop && !reducedMotion;

  const onMove = useCallback(
    (event: React.PointerEvent) => {
      if (!allowMagnet || !ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const relX = event.clientX - (rect.left + rect.width / 2);
      const relY = event.clientY - (rect.top + rect.height / 2);
      gsap.to(ref.current, {
        x: relX * 0.22,
        y: relY * 0.3,
        duration: 0.5,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    },
    [allowMagnet],
  );

  const onLeave = useCallback(() => {
    if (!ref.current) return;
    gsap.to(ref.current, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.5)' });
  }, []);

  const classes = `btn btn--${variant} btn--${size} ${className}`.trim();
  const inner = (
    <>
      <span className="btn__label">{children}</span>
      <span className="btn__sheen" aria-hidden="true" />
    </>
  );

  if (href) {
    return (
      <a
        ref={ref as React.RefObject<HTMLAnchorElement>}
        className={classes}
        href={href}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        {...(external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
      >
        {inner}
      </a>
    );
  }

  return (
    <button
      ref={ref as React.RefObject<HTMLButtonElement>}
      className={classes}
      type="button"
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      {...rest}
    >
      {inner}
    </button>
  );
}
