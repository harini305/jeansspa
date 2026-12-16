'use client';

import { useEffect, useState } from 'react';
import { img } from '@/lib/content';

// Crossfades between photos, but only requests one when it is first chosen.
// items: { key: { src, alt, pos } }, on: the chosen key
export default function Swap({ items, on }) {
  const [have, setHave] = useState([on]);
  const [show, setShow] = useState(on);
  useEffect(() => {
    if (on === show) return;
    let live = true, raf = 0;
    const pic = new Image();
    const go = () => {
      if (!live) return;
      setHave((h) => (h.includes(on) ? h : [...h, on]));
      raf = requestAnimationFrame(() => { raf = requestAnimationFrame(() => setShow(on)); });   // mounted first, then faded in
    };
    pic.src = img(items[on].src);
    pic.decode().then(go, go);
    return () => { live = false; cancelAnimationFrame(raf); };
  }, [on, show, items]);
  return have.map((k) => (
    <img key={k} src={img(items[k].src)} alt={k === show ? items[k].alt : ''} aria-hidden={k !== show} className={k === show ? 'on' : ''} style={{ objectPosition: items[k].pos }} loading="lazy" />
  ));
}
