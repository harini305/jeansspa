import { Spa } from '@/components/Spa';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Story from '@/components/Story';
import Pressure from '@/components/Pressure';
import Treatments from '@/components/Treatments';
import Packages from '@/components/Packages';
import Outlets from '@/components/Outlets';
import Book from '@/components/Book';
import Footer from '@/components/Footer';
import { outlets, ORDER } from '@/lib/content';

const schema = {
  '@context': 'https://schema.org',
  '@graph': ORDER.map((o) => ({
    '@type': 'DaySpa',
    name: `Jaens Spa ${outlets[o].name}`,
    address: outlets[o].address,
    telephone: outlets[o].phone,
    email: outlets[o].email,
    openingHours: `Mo-Su ${outlets[o].open.join('-')}`,
    url: 'https://jaensspa.com/',
    image: `https://jaensspa.com/img/l-${o}-1.webp`,
  })),
};

export default function Page() {
  return (
    <Spa>
      <a className="skip" href="#story">Skip to content</a>
      <Header />
      <main>
        <Hero />
        <Story />
        <Pressure />
        <Treatments />
        <Packages />
        <Outlets />
        <Book />
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </Spa>
  );
}
