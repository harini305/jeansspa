'use client';

import { goodToKnow, social } from '@/lib/content';
import { LINKS } from './Header';
import Dialog from './Dialog';
import { useSpa } from './Spa';

const ICONS = {
  Instagram: 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM17.2 6.8v.01',
  Facebook: 'M13.500 21v-8H16.500l.5-3.500H13.500V7.500c0-1.200.6-2 2-2H17.300V2.600C17 2.500 16 2.400 15 2.400 12 2.400 10 4 10 7v2.500H7V13h3v8',
  YouTube: 'M5.5 5.5h13a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-13a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3zM10 9v6l5-3z',
  TikTok: 'M14 3v12.200a3.800 3.800 0 1 1-3.800-3.800M14 3c.2 2.800 2.200 4.800 5 5',
};

export default function Footer() {
  const { info, setInfo } = useSpa();
  return (
    <footer className="ft">
      <a className="logo" href="#home"><img loading="lazy" src="/logo-white.svg" alt="Jaens Spa, home" width="286" height="100" /></a>
      <nav aria-label="Footer">
        {LINKS.map(([id, t]) => <a key={id} href={`#${id}`}>{t}</a>)}
        <button type="button" onClick={() => setInfo(true)}>Good to know</button>
      </nav>
      <div className="soc">
        {social.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noopener noreferrer" aria-label={`Jaens Spa on ${n}`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[n]} /></svg></a>)}
      </div>
      <p>© 2010 – 2026 Jaens Spa</p>
      <Dialog open={info} onClose={() => setInfo(false)} label="Good to know" className="good">
        <h2>Good to know</h2>
        <div className="qa">
          {goodToKnow.map(([q, a], i) => <details key={q} name="qa" open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </Dialog>
    </footer>
  );
}
