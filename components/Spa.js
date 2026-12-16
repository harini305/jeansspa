'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { allItems, isAt, placesOf } from '@/lib/content';

// One choice of outlet drives prices, hours, photos and the WhatsApp number on the whole page.
const Ctx = createContext(null);
export const useSpa = () => useContext(Ctx);

export const signal = (detail) => window.dispatchEvent(new CustomEvent('jaens:signal', { detail }));
export const calmMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function Spa({ children }) {
  const [outlet, setO] = useState('center');
  const [choice, setChoice] = useState('');
  const [info, setInfo] = useState(false);

  const setOutlet = useCallback((o) => {
    setO(o);
    signal({ type: 'outlet', outlet: o });
  }, []);

  // Keep the choice only if the chosen outlet offers it.
  const item = allItems.find((i) => i.id === choice);
  const valid = item && isAt(item, outlet) ? choice : '';

  const book = useCallback((id) => {
    if (id) {
      const it = allItems.find((i) => i.id === id);
      setO((o) => (isAt(it, o) ? o : placesOf(it)[0]));
      setChoice(id);
    }
    document.querySelectorAll('dialog[open]').forEach((d) => d.close());
    requestAnimationFrame(() => document.getElementById('book').scrollIntoView());
  }, []);

  useEffect(() => {
    window.__jaens = true;
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -22% 0px' });
    document.querySelectorAll('.sec').forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  const value = useMemo(() => ({ outlet, setOutlet, choice: valid, setChoice, book, info, setInfo }), [outlet, setOutlet, valid, book, info]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
