'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { outlets, ORDER, img } from '@/lib/content';
import { shape, clip } from '@/lib/shapes';
import { calmMotion, useSpa } from './Spa';
import Dialog from './Dialog';
import LiveBackground from './LiveBackground';
import Swap from './Swap';

const PHOTOS = Object.fromEntries(ORDER.map((k) => {
  const n = outlets[k].main ?? 1;
  return [k, { src: `l-${k}-${n}`, alt: outlets[k].alts[n - 1], pos: outlets[k].pos[n - 1] }];
}));

export default function Outlets() {
  const { outlet, setOutlet, book } = useSpa();
  const o = outlets[outlet];
  const box = useRef(null);
  const pts = useRef(null);
  const [map, setMap] = useState(false);
  const [big, setBig] = useState(null);

  // The photo melts from lamp to window to niche to cloud.
  useEffect(() => {
    const el = box.current;
    const target = () => shape(outlet, el.clientWidth / el.clientHeight);
    const set = (p) => { pts.current = p; el.style.clipPath = clip(p); };
    let tw = null;
    if (!pts.current || calmMotion()) set(target());
    else {
      const from = pts.current.slice(), to = target(), st = { t: 0 };
      tw = gsap.to(st, { t: 1, duration: 0.9, ease: 'power3.inOut', onUpdate: () => set(from.map((v, i) => v + (to[i] - v) * st.t)) });
    }
    let w = el.clientWidth, h = el.clientHeight;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth === w && el.clientHeight === h) return;
      w = el.clientWidth; h = el.clientHeight;
      tw?.kill(); set(target());
    });
    ro.observe(el);
    return () => { tw?.kill(); ro.disconnect(); };
  }, [outlet]);

  const step = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) setBig(((big - 1 + d + 3) % 3) + 1); };

  return (
    <section id="outlets" className="sec outs">
      <LiveBackground kind="garden" />
      <div className="outs-names" data-calm>
        <h2 className="brush">Four spas, one Ubud</h2>
        <div role="group" aria-label="Choose an outlet">
          {ORDER.map((k) => <button key={k} type="button" aria-pressed={k === outlet} onClick={() => setOutlet(k)}>{outlets[k].name}</button>)}
        </div>
      </div>
      <div className="outs-photo r-grow" data-solid>
        <div ref={box} className="morph">
          <Swap items={PHOTOS} on={outlet} />
        </div>
      </div>
      <div className="outs-facts" data-calm>
        <div className="facts" aria-live="polite">
          <p className="line">{o.line}</p>
          <p>{o.address}</p>
          <p>{o.hours}<br /><a href={`tel:${o.phone.replace(/[^+\d]/g, '')}`}>{o.phone}</a></p>
        </div>
        <div className="row">
          <button type="button" className="btn lamp" onClick={() => book(null)}>Book {o.name}</button>
          <button type="button" className="btn ghost" onClick={() => setMap(true)}>See map</button>
        </div>
        <div className="thumbs">
          {[1, 2, 3].map((n) => (
            <button key={n} type="button" aria-label={`Open photo: ${o.alts[n - 1]}`} onClick={() => setBig(n)}>
              <img src={img(`l-${outlet}-${n}`)} alt="" loading="lazy" style={{ objectPosition: o.pos[n - 1] }} />
            </button>
          ))}
        </div>
      </div>
      <Dialog open={map} onClose={() => setMap(false)} label={`Map of Jaens Spa ${o.name}`} className="map">
        <iframe title={`Map of Jaens Spa ${o.name}`} src={`https://maps.google.com/maps?q=${encodeURIComponent(o.map)}&t=m&z=14&output=embed`} />
        <p>{o.address}</p>
      </Dialog>
      <Dialog open={!!big} onClose={() => setBig(null)} label={`Photos of Jaens Spa ${o.name}`} className="light">
        {big && (
          <div onKeyDown={step}>
            <img className="lg" src={img(`l-${outlet}-${big}`)} alt={o.alts[big - 1]} />
            <div className="thumbs">
              {[1, 2, 3].map((n) => <button key={n} type="button" aria-pressed={n === big} aria-label={o.alts[n - 1]} onClick={() => setBig(n)}><img src={img(`l-${outlet}-${n}`)} alt="" /></button>)}
            </div>
          </div>
        )}
      </Dialog>
    </section>
  );
}
