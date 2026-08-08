import { useLayoutEffect, useRef } from 'react';
import { gsap } from '../lib/gsap';
import { brand, contact, legalLinks, navLinks, social } from '../config/site.config';
import { services } from '../data/services';
import { useMotion } from '../lib/MotionProvider';
import { useSmoothScroll } from '../lib/SmoothScrollProvider';
import './Footer.css';

const LIGHT_COUNT = 14;

export function Footer() {
  const ref = useRef<HTMLElement>(null);
  const { reducedMotion } = useMotion();
  const { scrollToSection } = useSmoothScroll();
  const year = new Date().getFullYear();

  /* A slow band of harbour lights drifting behind the footer. */
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.footer__light').forEach((light, index) => {
        gsap.fromTo(
          light,
          { x: -30 },
          {
            // Measured at runtime so the drift crosses the full footer width.
            x: () => root.clientWidth + 30,
            duration: 26 + (index % 5) * 7,
            delay: index * 1.6,
            repeat: -1,
            ease: 'none',
          },
        );
      });
    }, root);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <footer className="footer" ref={ref}>
      <div className="footer__harbour" aria-hidden="true">
        <span className="footer__waterline" />
        {Array.from({ length: LIGHT_COUNT }, (_, index) => (
          <span
            className="footer__light"
            key={index}
            style={{
              top: `${18 + ((index * 37) % 60)}%`,
              opacity: 0.25 + ((index * 13) % 60) / 100,
              scale: `${0.6 + ((index * 7) % 10) / 10}`,
            }}
          />
        ))}
      </div>

      <div className="footer__inner shell">
        <div className="footer__brand">
          <p className="footer__wordmark">{brand.name}</p>
          <p className="footer__statement">
            {brand.legalName} sources, inspects, documents and ships vehicles for customers across
            four continents. Every shipment is handled by a named coordinator from the first message
            to the final handover.
          </p>
          <ul className="footer__social">
            {social.map((item) => (
              <li key={item.label}>
                <a href={item.href} target="_blank" rel="noreferrer noopener">
                  {item.label}
                  <span>{item.handle}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <nav className="footer__nav" aria-label="Footer">
          <div>
            <h3>Explore</h3>
            <ul>
              {navLinks.map((link) => (
                <li key={link.target}>
                  <a
                    href={`#${link.target}`}
                    onClick={(event) => {
                      event.preventDefault();
                      scrollToSection(link.target);
                    }}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3>Services</h3>
            <ul>
              {services.map((service) => (
                <li key={service.id}>
                  <a
                    href="#services"
                    onClick={(event) => {
                      event.preventDefault();
                      scrollToSection('services');
                    }}
                  >
                    {service.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3>Contact</h3>
            <ul>
              <li>
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </li>
              <li>
                <a href={`tel:${contact.phoneDial}`}>{contact.phoneDisplay}</a>
              </li>
              <li className="footer__address">
                {contact.addressLines.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </li>
            </ul>
          </div>
        </nav>
      </div>

      <div className="footer__base shell">
        <p>
          Copyright {brand.foundedYear} to {year} {brand.legalName}. All rights reserved.
        </p>
        <ul className="footer__legal">
          {legalLinks.map((link) => (
            <li key={link.href}>
              <a href={link.href}>{link.label}</a>
            </li>
          ))}
        </ul>
        <p className="footer__tagline">{brand.tagline}</p>
      </div>
    </footer>
  );
}
