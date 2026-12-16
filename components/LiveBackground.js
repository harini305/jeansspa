'use client';

import { useEffect, useRef, useState } from 'react';

// Interactive backgrounds. Each effect module loads only when its section comes near the screen,
// renders only while visible (and the tab is shown), never under reduced motion, and removes itself
// if WebGL / Canvas is unavailable, leaving the section's plain colour.
const LOADERS = {
  lamplight: () => import('@/lib/bg/lamplight'),
  oil: () => import('@/lib/bg/oil'),
  garden: () => import('@/lib/bg/garden'),
};

// Taps on real controls belong to the controls, not the background.
const CONTROLS = 'a, button, input, select, textarea, label, dialog, [role="slider"], [data-solid]';

export default function LiveBackground({ kind, delay = 0 }) {
  const ref = useRef(null);
  const [off, setOff] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setOff(true); return; }
    const host = canvas.closest('section');
    const mobile = window.matchMedia('(max-width: 699px), (pointer: coarse)').matches;
    let fx = null;
    let raf = 0;
    let visible = false;
    let dead = false;
    let quality = 1;
    const t0 = performance.now();
    // Pointer state in 0..1 of the canvas box. lx/ly is the smoothed lean used for parallax.
    const inp = { x: 0.5, y: 0.5, on: 0, speed: 0, vx: 0, vy: 0, lx: 0, ly: 0 };
    const target = { x: 0.5, y: 0.5, on: 0, px: 0, py: 0, pt: 0, speed: 0 };
    const slow = { n: 0, sum: 0 };

    const size = () => {
      if (!fx) return;
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, fx.maxDpr ?? 1.5) * quality;
      fx.resize(Math.max(1, r.width), Math.max(1, r.height), dpr);
      // Areas holding text: effects fade behind them so the copy stays readable.
      fx.calm?.([...host.querySelectorAll('[data-calm]')].slice(0, 3).map((el) => {
        const q = el.getBoundingClientRect();
        return [(q.left - r.left) / r.width, (q.top - r.top) / r.height, (q.right - r.left) / r.width, (q.bottom - r.top) / r.height];
      }));
    };

    let lastT = 0;
    const loop = (now) => {
      raf = 0;
      if (!fx || !visible || document.hidden) return;
      const t = (now - t0) / 1000;
      const dt = lastT ? Math.min(0.1, t - lastT) : 0.016;
      lastT = t;
      const k = 1 - Math.exp(-dt * 9);
      inp.x += (target.x - inp.x) * k;
      inp.y += (target.y - inp.y) * k;
      inp.on += (target.on - inp.on) * (1 - Math.exp(-dt * 5));
      target.speed *= Math.exp(-dt * 3);
      inp.speed += (Math.min(1, target.speed) - inp.speed) * k;
      // The lean follows the pointer; without one it breathes slowly so depth still reads on touch screens.
      const lxT = target.on ? (target.x - 0.5) * 2 : Math.sin(t * 0.21) * 0.35;
      const lyT = target.on ? (target.y - 0.5) * 2 : Math.cos(t * 0.17) * 0.25;
      inp.lx += (lxT - inp.lx) * (1 - Math.exp(-dt * 2.2));
      inp.ly += (lyT - inp.ly) * (1 - Math.exp(-dt * 2.2));
      fx.frame(t, inp);
      // Adaptive quality: if frames run long for a second, render at a lower resolution.
      if (quality === 1) {
        slow.n++; slow.sum += dt;
        if (slow.n === 90) {
          if (slow.sum / slow.n > 0.026) { quality = 0.66; size(); }
          slow.n = 0; slow.sum = 0;
        }
      }
      raf = requestAnimationFrame(loop);
    };
    const kick = () => { if (!raf && fx && visible && !document.hidden) { lastT = 0; raf = requestAnimationFrame(loop); } };

    const rel = (e) => {
      const r = canvas.getBoundingClientRect();
      return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, r];
    };
    const onMove = (e) => {
      const [x, y, r] = rel(e);
      const now = performance.now();
      const dts = Math.max(8, now - target.pt) / 1000;
      const vx = (e.clientX - target.px) / dts, vy = (e.clientY - target.py) / dts;
      if (target.pt && now - target.pt < 120) {
        inp.vx = vx; inp.vy = vy;
        target.speed = Math.min(1.5, target.speed + Math.hypot(vx, vy) / Math.max(r.width, 600) * 0.12);
      }
      target.px = e.clientX; target.py = e.clientY; target.pt = now;
      target.x = x; target.y = y; target.on = 1;
    };
    const onLeave = () => { target.on = 0; inp.vx = 0; inp.vy = 0; };
    const onDown = (e) => {
      onMove(e);
      if (e.target.closest?.(CONTROLS)) return;
      const [x, y] = rel(e);
      fx?.tap?.(x, y);
    };
    const onUp = (e) => { if (e.pointerType !== 'mouse') onLeave(); };
    // The page talks to its backgrounds: press / release from the pad, outlet from any picker.
    const onNote = (e) => {
      if (!fx?.signal) return;
      const r = canvas.getBoundingClientRect();
      const d = e.detail;
      fx.signal({ ...d, x: (d.cx - r.left) / r.width, y: (d.cy - r.top) / r.height });
    };

    const start = async () => {
      try {
        const mod = await LOADERS[kind]();
        if (dead) return;
        fx = mod.create(canvas, { mobile });
      } catch {
        setOff(true);
        return;
      }
      size();
      if (!visible) fx.frame(0, inp);       // the first picture is ready before it scrolls in
      kick();
    };

    // Load when near, but draw only while some of it is really on screen.
    let started = false;
    const seen = new IntersectionObserver(([en]) => { visible = en.isIntersecting; kick(); });
    seen.observe(host);
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting && !started) {
        started = true;
        const go = () => (window.requestIdleCallback ? requestIdleCallback(start, { timeout: 800 }) : setTimeout(start, 60));
        // The hero waits for the page to finish loading so the effect never competes with the first paint.
        if (delay) {
          const later = () => setTimeout(go, delay);
          document.readyState === 'complete' ? later() : window.addEventListener('load', later, { once: true });
        } else go();
      }
    }, { rootMargin: '200px 0px' });
    io.observe(host);
    const ro = new ResizeObserver(size);
    ro.observe(canvas);
    const onVis = () => kick();
    document.addEventListener('visibilitychange', onVis);
    host.addEventListener('pointermove', onMove, { passive: true });
    host.addEventListener('pointerdown', onDown, { passive: true });
    host.addEventListener('pointerup', onUp, { passive: true });
    host.addEventListener('pointerleave', onLeave, { passive: true });
    host.addEventListener('pointercancel', onLeave, { passive: true });
    window.addEventListener('jaens:signal', onNote);
    const onLost = (e) => { e.preventDefault(); setOff(true); };
    canvas.addEventListener('webglcontextlost', onLost);

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      seen.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerdown', onDown);
      host.removeEventListener('pointerup', onUp);
      host.removeEventListener('pointerleave', onLeave);
      host.removeEventListener('pointercancel', onLeave);
      window.removeEventListener('jaens:signal', onNote);
      canvas.removeEventListener('webglcontextlost', onLost);
      fx?.destroy();
    };
  }, [kind, delay]);

  if (off) return null;
  return <canvas ref={ref} className={`bg-live bg-${kind}`} aria-hidden="true" />;
}
