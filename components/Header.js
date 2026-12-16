'use client';

import { useEffect, useState } from 'react';

export const LINKS = [['story', 'Story'], ['pressure', 'Pressure'], ['treatments', 'Treatments'], ['packages', 'Packages'], ['outlets', 'Outlets']];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [st, setSt] = useState({ solid: false, hide: false, at: '' });

  useEffect(() => {
    let raf = 0;
    const run = () => {
      raf = 0;
      const vh = window.innerHeight;
      const top = (id) => document.getElementById(id).getBoundingClientRect().top;
      const at = [...LINKS].reverse().find(([id]) => top(id) < vh * 0.45)?.[0] ?? '';
      const next = { solid: top('story') < vh - 8, hide: top('book') < vh * 0.4, at };
      setSt((p) => (p.solid === next.solid && p.hide === next.hide && p.at === next.at ? p : next));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(run); };
    run();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', on); window.removeEventListener('resize', on); };
  }, []);

  useEffect(() => {
    if (!open) return;
    const k = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open]);

  const gone = st.hide && !open;
  return (
    <header className={`hd${st.solid || open ? ' solid' : ''}${gone ? ' hide' : ''}${open ? ' open' : ''}`} inert={gone ? true : undefined}>
      <a className="logo" href="#home" onClick={() => setOpen(false)}><img src="/logo-gold.svg" alt="Jaens Spa, home" width="500" height="200" /></a>
      <nav id="menu" aria-label="Main">
        {LINKS.map(([id, t]) => (
          <a key={id} href={`#${id}`} aria-current={st.at === id && !st.hide ? 'true' : undefined} onClick={() => setOpen(false)}>{t}</a>
        ))}
      </nav>
      <a className="btn lamp" href="#book" onClick={() => setOpen(false)}>Book</a>
      <button type="button" className="burger" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={open ? 'M5 5l14 14M19 5L5 19' : 'M3 8h18M3 16h18'} /></svg>
      </button>
    </header>
  );
}
