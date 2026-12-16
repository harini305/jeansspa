'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { treatments, outlets, rp, img } from '@/lib/content';
import { calmMotion, signal, useSpa } from './Spa';
import LiveBackground from './LiveBackground';
import { useNear } from '@/lib/useNear';

const by = (id) => treatments.find((t) => t.id === id);
const LEVELS = [
  { k: 'Light', id: 'press-light', rest: 0.2, alt: 'An open palm resting on a guest’s back, with an oil burner' },
  { k: 'Medium', id: 'press-medium', rest: 0.54, alt: 'A therapist using both palms along a guest’s back' },
  { k: 'Firm', id: 'press-firm', rest: 1, alt: 'A therapist pressing with the forearm' },
];
const SPOTS = [
  { k: 'Just my back', id: 'press-back', alt: 'Two hands working on a guest’s back' },
  { k: 'Just my feet', id: 'press-feet', alt: 'A foot wash with flower petals' },
];
const CUT = [0.36, 0.72];           // where light becomes medium, and medium becomes firm
const HOLD = 2.6;                   // seconds from a touch to full pressure
const LEAVES = 24;
const levelOf = (p) => (p < CUT[0] ? 0 : p < CUT[1] ? 1 : 2);

export default function Pressure() {
  const { outlet, book } = useSpa();
  const [lv, setLv] = useState(0);
  const [spot, setSpot] = useState(null);
  const [down, setDown] = useState(false);
  const pad = useRef(null), ring = useRef(null), disc = useRef(null);
  const photos = useRef(null), near = useNear(photos);      // the other pressures load once the section is on screen
  const s = useRef({ p: LEVELS[0].rest, lv: 0, on: false, tw: null });

  // Everything the ticker touches lives in one stable controller, so a held press never re-subscribes.
  const ctl = useRef(null);
  if (!ctl.current) {
    const c = s.current;
    const paint = () => {
      const kids = ring.current?.children;
      if (!kids) return;
      for (let i = 0; i < LEAVES; i++) {
        const f = Math.max(0, Math.min(1, c.p * LEAVES - i));
        kids[i].firstChild.style.opacity = f;
        kids[i].firstChild.style.transform = `scale(${0.5 + f * 0.5})`;
      }
      disc.current.style.transform = `scale(${0.35 + c.p * 0.65})`;
    };
    const tell = (type) => {
      const r = pad.current.getBoundingClientRect();
      signal({ type, p: c.p, cx: r.left + r.width / 2, cy: r.top + r.height / 2 });
    };
    const level = (n) => {
      if (c.lv === n) return;
      c.lv = n;
      setLv(n);
      if (c.on) navigator.vibrate?.(12);
    };
    const tick = (_, ms) => {
      c.p = Math.min(1, c.p + Math.min(ms, 60) / 1000 / HOLD);
      paint(); level(levelOf(c.p)); tell('press');
    };
    const glide = (n) => {
      c.tw?.kill();
      c.tw = gsap.to(c, { p: LEVELS[n].rest, duration: calmMotion() ? 0 : 0.55, ease: 'power3.out', onUpdate: paint, onComplete: paint });
    };
    ctl.current = {
      paint,
      start() {
        if (c.on) return;
        c.tw?.kill();
        c.on = true; c.p = 0;
        setSpot(null); setDown(true); level(0); paint(); tell('press');
        gsap.ticker.add(tick);
      },
      stop() {
        if (!c.on) return;
        c.on = false;
        gsap.ticker.remove(tick);
        setDown(false); tell('release'); glide(c.lv);
      },
      choose(n) { setSpot(null); level(n); glide(n); },
      kill() { gsap.ticker.remove(tick); c.tw?.kill(); c.on = false; },
    };
  }
  const { start, stop, choose, paint } = ctl.current;

  useEffect(() => {
    paint();
    const el = pad.current;
    const no = (e) => e.preventDefault();     // no long-press menu on phones
    el.addEventListener('contextmenu', no);
    window.addEventListener('blur', stop);
    const { kill } = ctl.current;
    return () => { el.removeEventListener('contextmenu', no); window.removeEventListener('blur', stop); kill(); };
  }, [paint, stop]);

  const key = useCallback((e) => {
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) start(); return; }
    const n = { ArrowRight: lv + 1, ArrowUp: lv + 1, ArrowLeft: lv - 1, ArrowDown: lv - 1, Home: 0, End: 2 }[e.key];
    if (n == null) return;
    e.preventDefault();
    choose(Math.max(0, Math.min(2, n)));
  }, [lv, start, choose]);

  const item = by(spot ?? LEVELS[lv].id);
  const [min, price] = item.prices[outlet][0];

  return (
    <section id="pressure" className="sec pressure">
      <LiveBackground kind="oil" />
      <div ref={photos} className={`press-photo r-left${down ? ' down' : ''}`} data-solid>
        {[...LEVELS, ...SPOTS].filter((l) => near || l.id === LEVELS[0].id).map((l) => (
          <img key={l.id} src={img(l.id)} alt={l.id === item.id ? l.alt : ''} aria-hidden={l.id !== item.id} className={l.id === item.id ? 'on' : ''} loading="lazy" width="1500" height="1000" />
        ))}
      </div>
      <div className="press-side">
        <div className="press-head" data-calm>
          <h2 className="brush">How firm do you like it?</h2>
          <p className="lead">Press and hold. Let go when it feels right.</p>
        </div>
        <div className="press-mid">
          <div ref={pad} className={`pad${down ? ' down' : ''}`} role="slider" tabIndex={0} aria-label="Massage pressure. Hold space, or use the arrow keys" aria-orientation="horizontal"
            aria-valuemin={1} aria-valuemax={3} aria-valuenow={lv + 1} aria-valuetext={`${LEVELS[lv].k}, ${by(LEVELS[lv].id).name}`}
            onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); start(); }}
            onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}
            onKeyDown={key} onKeyUp={(e) => { if (e.key === ' ' || e.key === 'Enter') stop(); }} onBlur={stop}>
            <svg viewBox="-100 -100 200 200" aria-hidden="true">
              <g ref={ring}>
                {Array.from({ length: LEAVES }, (_, i) => (
                  <g key={i} transform={`rotate(${(i * 360) / LEAVES}) translate(0 -70) rotate(24)`}>
                    <path className="fill" d="M0 0C-9-7-9-17 0-26C9-17 9-7 0 0Z" />
                    <path className="line" d="M0 0C-9-7-9-17 0-26C9-17 9-7 0 0ZM0-3V-19" />
                  </g>
                ))}
              </g>
            </svg>
            <span className="disc"><i ref={disc} /></span>
            <b>{down ? LEVELS[lv].k : 'Hold'}</b>
          </div>
          <div className="press-out" data-calm aria-live="polite">
            <h3 key={item.id}>{item.name}</h3>
            <p className="fact">{min} min <span>{rp(price)}</span></p>
            <p className="where">at {outlets[outlet].name}</p>
            <button type="button" className="btn lamp" onClick={() => book(item.id)}>Book this massage</button>
          </div>
        </div>
        <div className="press-alt">
          {LEVELS.map((l, i) => <button key={l.k} type="button" className="chip" aria-pressed={!spot && lv === i} onClick={() => choose(i)}>{l.k}</button>)}
          {SPOTS.map((l) => <button key={l.k} type="button" className="chip" aria-pressed={spot === l.id} onClick={() => setSpot(l.id)}>{l.k}</button>)}
        </div>
      </div>
    </section>
  );
}
