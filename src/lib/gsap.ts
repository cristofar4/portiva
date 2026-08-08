import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/* One shared configuration for the whole site. `force3D` keeps transforms on
   the compositor, and normalizeScroll is deliberately left off because Lenis
   already owns the scroll loop. */
gsap.defaults({ ease: 'power3.out', duration: 0.9 });
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger };
