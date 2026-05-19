import { useRef } from 'react';
import Navbar from '../components/public/Navbar';
import Hero from '../components/public/Hero';
import Services from '../components/public/Services';
import About from '../components/public/About';
import Booking from '../components/public/Booking';
import Footer from '../components/public/Footer';
import { usePublicData } from '../hooks/usePublicData';

export default function PublicSite() {
  const bookingRef = useRef<HTMLDivElement | null>(null);
  const servicesRef = useRef<HTMLDivElement | null>(null);
  const aboutRef = useRef<HTMLDivElement | null>(null);

  const data = usePublicData();

  const scrollTo = (ref: React.RefObject<HTMLDivElement>) =>
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="min-h-screen bg-sand-50">
      <Navbar
        businessName={data.settings?.business_name ?? 'HomeCraft'}
        onBook={() => scrollTo(bookingRef)}
        onServices={() => scrollTo(servicesRef)}
        onAbout={() => scrollTo(aboutRef)}
      />
      <Hero
        businessName={data.settings?.business_name ?? 'HomeCraft'}
        onBook={() => scrollTo(bookingRef)}
        onServices={() => scrollTo(servicesRef)}
      />
      <div ref={servicesRef}>
        <Services services={data.services} loading={data.loading} onBook={() => scrollTo(bookingRef)} />
      </div>
      <div ref={aboutRef}>
        <About settings={data.settings} />
      </div>
      <div ref={bookingRef}>
        <Booking data={data} />
      </div>
      <Footer settings={data.settings} />
    </div>
  );
}
