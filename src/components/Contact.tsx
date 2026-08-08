import { useLayoutEffect, useRef } from 'react';
import { gsap } from '../lib/gsap';
import { contact } from '../config/site.config';
import { useMotion } from '../lib/MotionProvider';
import { useQuote } from '../lib/QuoteProvider';
import { Button } from './ui/Button';
import { RevealText } from './ui/RevealText';
import './Contact.css';

/** Builds the WhatsApp deep link with the visitor request already written. */
function whatsappHref(message: string): string {
  return `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function Contact() {
  const ref = useRef<HTMLElement>(null);
  const { reducedMotion } = useMotion();
  const { prefill, requestQuote } = useQuote();

  const vehicleLine = prefill.referenceVehicle
    ? `I am interested in the ${prefill.referenceVehicle} listed on your website.`
    : 'I would like help sourcing and exporting a vehicle.';
  const destinationLine = prefill.destinationCountry
    ? ` My destination is ${prefill.destinationCountry}.`
    : '';
  const message = `Hello Portiva. ${vehicleLine}${destinationLine} Please send me a quote.`;

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || reducedMotion) return;
    const ctx = gsap.context(() => {
      gsap.from('.contact__card', {
        autoAlpha: 0,
        y: 34,
        duration: 0.9,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.contact__grid', start: 'top 85%', once: true },
      });
    }, root);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section id="contact" className="contact section" ref={ref} aria-label="Contact">
      <div className="shell">
        <div className="contact__head">
          <div className="section-head">
            <span className="eyebrow">Contact</span>
            <RevealText
              as="h2"
              className="section-title"
              text="Speak to the team handling your shipment."
            />
            <p className="section-lede">{contact.responseTime}</p>
          </div>
          <Button size="lg" onClick={() => requestQuote()}>
            Request a quote
          </Button>
        </div>

        <div className="contact__grid">
          <div className="contact__card">
            <h3>Email</h3>
            <a href={`mailto:${contact.email}`}>{contact.email}</a>
            <p>For quotes, documents and sailing schedules.</p>
            <a className="contact__secondary" href={`mailto:${contact.supportEmail}`}>
              {contact.supportEmail}
            </a>
          </div>

          <div className="contact__card">
            <h3>Telephone</h3>
            <a href={`tel:${contact.phoneDial}`}>{contact.phoneDisplay}</a>
            <p>Available during office hours listed below.</p>
            <Button
              variant="ghost"
              size="sm"
              magnetic={false}
              href={whatsappHref(message)}
              external
              className="contact__whatsapp"
            >
              Message us on WhatsApp
            </Button>
          </div>

          <div className="contact__card">
            <h3>Office</h3>
            <p className="contact__office">{contact.officeName}</p>
            <address>
              {contact.addressLines.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </address>
            <p className="contact__note">Visits by appointment so a member of the team is free.</p>
          </div>

          <div className="contact__card">
            <h3>Opening hours</h3>
            <ul className="contact__hours">
              {contact.hours.map((entry) => (
                <li key={entry.days}>
                  <span>{entry.days}</span>
                  <span>{entry.time}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
