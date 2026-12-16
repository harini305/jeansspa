'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { prepareWeave, WEAVES } from '@/lib/weave';
import { calmMotion } from './Spa';
import LiveBackground from './LiveBackground';

const SLIDES = [
  { n: 'hero-center', pos: [0.5, 0.35] },
  { n: 'hero-bisma', pos: [0.6, 0.5] },
  { n: 'hero-shanti', pos: [0.7, 0.6] },
  { n: 'hero-couple', pos: [0.55, 0.5] },
];
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';

export default function Hero() {
  const wrap = useRef(null), top = useRef(null), canvas = useRef(null);

  useEffect(() => {
    const still = calmMotion();
    const el = wrap.current, img = top.current, cv = canvas.current;
    let dead = false, i = 0, turn = 0, wait = null, tw = null, seen = true;
    const zoom = still ? null : gsap.fromTo(el, { scale: 1 }, { scale: 1.03, duration: 9, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (zoom) seen ? zoom.play() : zoom.pause(); });
    io.observe(el);

    const load = async (s) => {
      const m = new Image();
      m.src = `/img/${s.n}${window.matchMedia('(max-aspect-ratio: 4/5)').matches ? '-m' : ''}.webp`;
      await m.decode();
      return m;
    };
    const settle = async (m, s) => {
      img.src = m.src;
      img.style.objectPosition = `${s.pos[0] * 100}% ${s.pos[1] * 100}%`;
      await img.decode().catch(() => {});
    };
    const next = async () => {
      if (dead) return;
      if (!seen || document.hidden) { wait = gsap.delayedCall(1, next); return; }
      const s = SLIDES[(i + 1) % SLIDES.length];
      let m;
      try { m = await load(s); } catch { wait = gsap.delayedCall(6, next); return; }
      if (dead) return;
      const done = () => { i = (i + 1) % SLIDES.length; wait = gsap.delayedCall(6.5, next); };
      if (still) {
        // Reduced motion: a short dip through the shade instead of the weave.
        tw = gsap.to(el, { opacity: 0.35, duration: 0.3, ease: 'none', onComplete: async () => {
          await settle(m, s);
          if (dead) return;
          img.style.opacity = 1;
          tw = gsap.to(el, { opacity: 1, duration: 0.3, ease: 'none', onComplete: done });
        } });
        return;
      }
      const weave = await prepareWeave(cv, m, s.pos, WEAVES[turn++ % WEAVES.length]).catch(() => null);
      if (dead) return;
      if (!weave) { await settle(m, s); img.style.opacity = 1; done(); return; }
      const { draw } = weave, o = { p: 0 };
      // Warm the graphics up while the canvas is still invisible, so the strands start smoothly.
      cv.style.opacity = 0.004;
      draw(0.5);
      for (let k = 0; k < 12; k++) { await new Promise((r) => requestAnimationFrame(r)); draw(0.04 * k); }
      if (dead) return;
      draw(0);
      cv.style.opacity = 1;
      tw = gsap.to(o, {
        p: 1, duration: 1.9, ease: 'none', onUpdate: () => draw(o.p),
        onComplete: async () => {
          await settle(m, s);          // the woven canvas stays until the real photo is ready under it
          weave.done();
          if (dead) return;
          img.style.opacity = 1;
          requestAnimationFrame(() => requestAnimationFrame(() => { cv.style.opacity = 0; cv.width = 1; cv.height = 1; }));
          done();
        },
      });
    };
    const begin = () => { wait = gsap.delayedCall(5.5, next); };
    document.readyState === 'complete' ? begin() : window.addEventListener('load', begin, { once: true });
    return () => {
      dead = true;
      window.removeEventListener('load', begin);
      wait?.kill(); tw?.kill(); zoom?.kill(); io.disconnect();
      cv.style.opacity = 0;
    };
  }, []);

  return (
    <section id="home" className="hero" aria-label="Jaens Spa">
      <div className="kb" ref={wrap}>
        <picture>
          <source media="(max-aspect-ratio: 4/5)" srcSet="/img/hero-center-m.webp" />
          <img src="/img/hero-center.webp" alt="Treatment room with woven lamps and a bath at Jaens Spa Center" fetchPriority="high" style={{ objectPosition: '50% 35%' }} />
        </picture>
        <img ref={top} className="top" src={BLANK} alt="" aria-hidden="true" />
        <canvas ref={canvas} className="weave" aria-hidden="true" />
      </div>
      <div className="shade" />
      <LiveBackground kind="lamplight" delay={700} />
      <div className="hero-copy" data-calm>
        <h1>The art of wellbeing</h1>
        <p>Balinese massage, spa packages, body, beauty and hair care at four spas in Ubud.</p>
        <div className="row">
          <a className="btn lamp" href="#book">Book a treatment</a>
          <a className="btn ghost" href="#pressure">Find your pressure</a>
        </div>
      </div>
    </section>
  );
}
