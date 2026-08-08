import { useEffect } from 'react';
import { ScrollTrigger } from './lib/gsap';
import { MotionProvider } from './lib/MotionProvider';
import { QuoteProvider } from './lib/QuoteProvider';
import { SmoothScrollProvider } from './lib/SmoothScrollProvider';
import { SoundProvider } from './lib/SoundProvider';
import { Contact } from './components/Contact';
import { Delivery } from './components/Delivery';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Intro } from './components/Intro';
import { Nav } from './components/Nav';
import { Process } from './components/Process';
import { QuoteSection } from './components/QuoteSection';
import { RoutesSection } from './components/RoutesSection';
import { Services } from './components/Services';
import { Testimonials } from './components/Testimonials';
import { TrustStrip } from './components/TrustStrip';
import { Vehicles } from './components/Vehicles';
import { WhyUs } from './components/WhyUs';

function Page() {
  /* Late loading media changes section heights, so measurements are refreshed
     once everything has settled. */
  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh();
    const timer = window.setTimeout(refresh, 400);
    window.addEventListener('load', refresh);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('load', refresh);
    };
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Intro />
      <Nav />
      <main id="main">
        <Hero />
        <TrustStrip />
        <Process />
        <Services />
        <Vehicles />
        <RoutesSection />
        <Delivery />
        <WhyUs />
        <Testimonials />
        <QuoteSection />
        <Contact />
      </main>
      <Footer />
      <div className="grain" aria-hidden="true" />
    </>
  );
}

export default function App() {
  return (
    <MotionProvider>
      <SmoothScrollProvider>
        <QuoteProvider>
          <SoundProvider>
            <Page />
          </SoundProvider>
        </QuoteProvider>
      </SmoothScrollProvider>
    </MotionProvider>
  );
}
