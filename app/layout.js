import localFont from 'next/font/local';
import './globals.css';

const script = localFont({ src: './fonts/seaweed.woff2', weight: '400', variable: '--script', display: 'swap', preload: true, adjustFontFallback: false });
const sans = localFont({ src: './fonts/commissioner.woff2', weight: '400 700', variable: '--sans', display: 'swap', preload: true });

export const metadata = {
  metadataBase: new URL('https://jaensspa.vercel.app'),
  title: { default: 'Jaens Spa Ubud | Balinese massage, facials and hair care', template: '%s | Jaens Spa Ubud' },
  description: 'Balinese massage, spa packages, body, beauty and hair care at four spas in Ubud: Center, Triloka, Shanti and Bisma. Compare prices by outlet and book on WhatsApp.',
  alternates: { canonical: 'https://jaensspa.com/' },
  openGraph: { title: 'Jaens Spa Ubud', description: 'Balinese massage, spa packages, body, beauty and hair care at four spas in Ubud.', type: 'website', siteName: 'Jaens Spa' },
};
export const viewport = { themeColor: '#2B1813', width: 'device-width', initialScale: 1 };

// Reveals are hidden only when scripting works; if the page never starts, everything shows after 2 seconds.
const boot = `(function(d){d.classList.add('js');setTimeout(function(){if(!window.__jaens)d.classList.remove('js')},2000);
if('scrollRestoration' in history)history.scrollRestoration='manual';
var n=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];
if(n&&n.type==='reload'){if(location.hash)history.replaceState(null,'',location.pathname);window.scrollTo(0,0)}})(document.documentElement)`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${script.variable} ${sans.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        {children}
      </body>
    </html>
  );
}
