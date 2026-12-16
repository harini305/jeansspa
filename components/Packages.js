'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { packages, offers, outlets, ORDER, OFFERS_END, placesOf, isAt, rp, img } from '@/lib/content';
import { calmMotion, useSpa } from './Spa';
import Tabs from './Tabs';

const places = (it) => (placesOf(it).length === ORDER.length ? 'All four spas' : placesOf(it).map((o) => outlets[o].name).join(', '));
const useIso = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const DEEP = 1600;      // perspective distance, same as .screen in the CSS

// A folding screen. Every panel hangs between two hinges, so moving the hinges folds the whole screen
// and neighbours never come apart. One panel lies flat with its details swung open beside it.
function Screen({ list, tab }) {
  const { outlet, book } = useSpa();
  const [open, setOpen] = useState(0);
  const root = useRef(null);
  const st = useRef({ x: [], z: [], d: [], tw: null, seen: false });
  const n = list.length;

  const measure = useCallback(() => {
    const el = root.current, tall = !matchMedia('(min-width: 900px)').matches;
    const infos = [...el.querySelectorAll('.info')];
    let size, slat, photo, info, each;
    if (tall) {
      slat = 62; each = infos.map((e) => e.firstChild.offsetHeight);       // shorter lists get a taller photo
      const wide = Math.max(...each) + Math.round(el.clientWidth * 0.62);
      info = Math.min(...each); photo = wide - info;
      size = slat * (n - 1) + wide;
      el.style.height = `${size}px`;
    } else {
      el.style.height = '';
      size = el.clientWidth;
      const wide = Math.min(840, Math.max(size * 0.5, 520));
      info = wide * (size > 1300 ? 0.5 : 0.57); photo = wide - info; slat = (size - wide) / (n - 1); each = infos.map(() => info);
    }
    const leaf = Math.max(photo, slat * 1.5);
    el.style.setProperty('--slat', `${slat}px`);
    el.style.setProperty('--leaf', `${leaf}px`);
    el.style.setProperty('--info', `${info}px`);
    el.classList.toggle('thin', !tall && slat < 62);
    infos.forEach((e) => { e.classList.remove('dense'); if (!tall && e.firstChild.scrollHeight > e.clientHeight) e.classList.add('dense'); });
    return { tall, size, slat, wide: photo + info, each, leaf };
  }, [n]);

  const target = useCallback((m, k) => {
    const x = [], z = [], d = [], deep = Math.min(100, m.slat * 0.6);
    for (let j = 0; j <= n; j++) {
      x.push(j <= k ? j * m.slat : (j - 1) * m.slat + m.wide);
      z.push((j <= k ? k - j : j - k - 1) % 2 ? -deep : 0);
      if (j < n) d.push(j === k ? m.each[j] : 0);
    }
    return { x, z, d };
  }, [n]);

  const paint = useCallback((m) => {
    const { x, z, d } = st.current, mid = m.size / 2;
    const real = (v, depth) => mid + (v - mid) * (1 - depth / DEEP);     // cancels perspective, so edges land on the page margins
    const move = (v, depth) => (m.tall ? `translate3d(0,${v}px,${depth}px)` : `translate3d(${v}px,0,${depth}px)`);
    [...root.current.children].forEach((li, i) => {
      const [leaf, info] = li.children, [pic, shade, cap] = leaf.children;
      const z1 = z[i + 1], a = real(x[i], z[i]), b = real(x[i + 1] - d[i], z1);
      const w = Math.min(m.leaf, Math.hypot(b - a, z1 - z[i])), ang = Math.atan2(z1 - z[i], b - a), cut = m.leaf - w;
      leaf.style.transform = `${move(a, z[i])} ${m.tall ? `rotateX(${ang}rad)` : `rotateY(${-ang}rad)`}`;
      leaf.style.clipPath = m.tall ? `inset(0 0 ${cut}px 0)` : `inset(0 ${cut}px 0 0)`;
      pic.style.transform = m.tall ? `translateY(${-cut / 2}px)` : `translateX(${-cut / 2}px)`;
      const long = m.each[i], o = Math.min(1, d[i] / long);
      shade.style.opacity = Math.max(0, Math.min(0.55, 0.06 - ang * 0.4)) * (1 - o);
      cap.style.opacity = Math.max(0, 1 - o * 2.5);
      info.style.visibility = o > 0.01 ? 'visible' : 'hidden';
      // Swing the details until their far edge, seen in perspective, just meets the next panel.
      let lo = 0, hi = Math.PI / 2;
      if (o < 0.999 && o > 0.01) for (let k = 0; k < 14; k++) {
        const t = (lo + hi) / 2, far = DEEP - z1 + long * Math.sin(t);
        if (mid + ((b - mid + long * Math.cos(t)) * DEEP) / far > x[i + 1]) lo = t; else hi = t;
      }
      const swing = lo;
      info.style.transform = `${move(b, z1)} ${m.tall ? `rotateX(${-swing}rad)` : `rotateY(${swing}rad)`}`;
    });
  }, []);

  const go = useCallback((k, secs, fresh) => {
    const s = st.current, m = (fresh || !s.m) ? measure() : s.m, to = target(m, k);
    s.tw?.kill();
    s.goal = to; s.m = m;
    if (!secs || calmMotion() || s.x.length !== n + 1) { Object.assign(s, { x: to.x, z: to.z, d: to.d }); paint(m); return; }
    const from = { x: s.x, z: s.z, d: s.d }, c = { t: 0 };
    const mix = (p, q) => p.map((v, i) => v + (q[i] - v) * c.t);
    s.tw = gsap.to(c, { t: 1, duration: secs, ease: 'power3.out', onUpdate: () => { s.x = mix(from.x, to.x); s.z = mix(from.z, to.z); s.d = mix(from.d, to.d); paint(m); } });
  }, [measure, target, paint, n]);

  // Folded shut, ready to unfold.
  const shut = useCallback(() => {
    const s = st.current, m = measure();
    s.tw?.kill(); s.m = m;
    s.x = Array.from({ length: n + 1 }, (_, j) => j * m.slat * 0.3);
    s.z = s.x.map((_, j) => (j % 2 ? -100 : 0));
    s.d = Array(n).fill(0);
    paint(m);
  }, [measure, paint, n]);

  const openRef = useRef(0);
  useIso(() => {
    const el = root.current, s = st.current;
    el.classList.add('ready');
    if (calmMotion()) { go(0, 0, true); s.seen = true; } else shut();
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (!s.seen) { s.seen = true; go(openRef.current, 1.2); }
    }, { threshold: 0.2 });
    io.observe(el);
    let w = el.clientWidth, h = el.clientHeight;
    const fit = () => { if (s.seen) go(openRef.current, 0, true); else shut(); };
    const ro = new ResizeObserver(() => {
      if (el.clientWidth === w && el.clientHeight === h) return;
      w = el.clientWidth; h = el.clientHeight; fit();
    });
    ro.observe(el);
    document.fonts?.ready.then(() => { if (root.current && !s.tw?.isActive()) fit(); });
    return () => { io.disconnect(); ro.disconnect(); s.tw?.kill(); s.seen = false; };
  }, [go, shut]);

  const choose = useCallback((k) => {
    if (k === openRef.current) return;
    openRef.current = k; setOpen(k);
    if (st.current.seen) go(k, 0.8);
    const { m, goal } = st.current;
    if (!m.tall) return;
    // On phones the panels above fold up, so follow the opened one.
    const bar = document.querySelector('.hd').offsetHeight + 12, y = root.current.getBoundingClientRect().top + goal.x[k];
    if (y < bar || y > innerHeight * 0.4) window.scrollBy({ top: y - bar, behavior: calmMotion() ? 'instant' : 'smooth' });
  }, [go]);

  // The cursor opens whatever it rests on. Read from the hinges, so moving panels can't set each other off.
  const wait = useRef(0);
  useEffect(() => () => clearTimeout(wait.current), []);
  const hover = (e) => {
    const s = st.current;
    if (e.pointerType === 'touch' || !s.goal || s.m.tall) return;
    const x = e.clientX - root.current.getBoundingClientRect().left;
    let k = 0;
    while (k < n - 1 && x >= s.goal.x[k + 1]) k++;
    clearTimeout(wait.current);
    if (k !== openRef.current) wait.current = setTimeout(() => choose(k), 60);
  };
  const key = (e) => {
    const k = { ArrowRight: open + 1, ArrowDown: open + 1, ArrowLeft: open - 1, ArrowUp: open - 1, Home: 0, End: n - 1 }[e.key];
    if (k == null) return;
    e.preventDefault();
    root.current.children[(k + n) % n].firstChild.focus();
  };

  return (
    <div id="pk-panel" role="tabpanel" aria-labelledby={`pk-${tab}`} className="screen-box">
    <ul ref={root} className="screen" onPointerMove={hover} onPointerLeave={() => clearTimeout(wait.current)} onKeyDown={key}>
      {list.map((it, i) => {
        const at = isAt(it, outlet) ? outlet : placesOf(it)[0], price = it.tag ?? rp(it.prices[at][0][1]);
        return (
          <li key={it.id}>
            <button type="button" className="leaf" aria-expanded={i === open} aria-label={`${it.name}, ${price}. Show details`}
              onClick={() => choose(i)} onFocus={(e) => { if (e.target.matches(':focus-visible')) choose(i); }}>
              <img src={img(it.img)} alt="" loading="lazy" width="760" height="1040" draggable="false" />
              <span className="shade" />
              <span className="cap"><b>{it.name}</b><span>{price}{at !== outlet && ` at ${outlets[at].name}`}</span></span>
            </button>
            <div className="info" inert={i === open ? undefined : true}><div className="info-in">
              <h3>{it.name}</h3>
              <ul>{(it.includes ?? it.lines).map((x) => <li key={x}>{x.replace(/^(\d+)' /, '$1 min ')}</li>)}</ul>
              <div className="info-end">
                <p>{it.minutes ? `${it.minutes} minutes. ` : ''}{places(it)}</p>
                <p className="amt">{price}{at !== outlet && <small> at {outlets[at].name}</small>}</p>
                {it.for === 'unclear' && <p>Ask us if this is for one or two</p>}
                <button type="button" className="btn lamp sm" onClick={() => book(it.id)} aria-label={`Book ${it.name}`}>Book</button>
              </div>
            </div></div>
          </li>
        );
      })}
    </ul>
    </div>
  );
}

export default function Packages() {
  const { outlet } = useSpa();
  const [tab, setTab] = useState('one');
  const [live, setLive] = useState(true);
  useEffect(() => { setLive(Date.now() < OFFERS_END); }, []);

  const all = tab === 'offers' ? offers : packages.filter((p) => (tab === 'one' ? p.for === 'solo' : p.for !== 'solo'));
  const list = [...all].sort((a, b) => isAt(b, outlet) - isAt(a, outlet));   // the chosen spa's packages come first
  const tabs = [['one', 'For one'], ['two', 'For two']];
  if (live) tabs.push(['offers', 'December offers']);

  return (
    <section id="packages" className="sec packs">
      <div className="packs-top">
        <h2 className="brush">Stay a little longer</h2>
        <Tabs id="pk" label="Packages" items={tabs} value={tab} onChange={setTab} />
      </div>
      <Screen key={`${tab}:${list.map((p) => p.id).join()}`} list={list} tab={tab} />
    </section>
  );
}
