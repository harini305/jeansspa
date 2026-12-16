'use client';

import { useEffect, useRef, useState } from 'react';
import { treatments, outlets, CATS, rp, img, isAt } from '@/lib/content';
import { useSpa } from './Spa';
import Dialog from './Dialog';
import OutletPicker from './OutletPicker';
import Tabs from './Tabs';

const Price = ({ list }) => <span className="price">{list.map(([m, p]) => <span key={m}><small>{m} min</small>{rp(p)}</span>)}</span>;

export default function Treatments() {
  const { outlet, book } = useSpa();
  const [cat, setCat] = useState('Signature');
  const [pick, setPick] = useState(null);
  const [peek, setPeek] = useState(null);
  const [all, setAll] = useState(false);

  const here = treatments.filter((t) => isAt(t, outlet));
  const rows = here.filter((t) => t.cat === cat).slice(0, 6);
  const sel = rows.find((t) => t.id === pick) ?? rows[0];
  const few = rows.length < 4;                // short lists carry a photo in each row
  const over = rows.find((t) => t.id === peek);
  const shown = over ?? sel;

  // The big photo: a lone treatment swaps between two views, longer lists show the treatment under the cursor.
  const photo = (t) => (rows.length === 1 && t.id === 'synchronicity' && !over ? 'p-7' : t.img);
  const at = rows.indexOf(shown), src = photo(shown);
  const [view, setView] = useState({ src, was: null, at, up: false });
  // Change only once the next photo is ready, so the old one never lingers beside a new name.
  useEffect(() => {
    if (view.src === src) return;
    let live = true;
    const pic = new Image(), go = () => live && setView((v) => ({ src, was: v.src, at, up: at < v.at }));
    pic.src = img(src);
    pic.decode().then(go, go);
    return () => { live = false; };
  }, [src, view.src, at]);
  const layers = [...new Set([...rows.map((t) => t.img), src, view.src, view.was].filter(Boolean))];

  // A short pause before changing, so sweeping across the list doesn't flicker.
  const wait = useRef(0);
  const hover = (id) => { clearTimeout(wait.current); wait.current = setTimeout(() => setPeek(id), 70); };
  useEffect(() => () => clearTimeout(wait.current), []);
  const next = rows[(rows.indexOf(sel) + 1) % rows.length];

  return (
    <section id="treatments" className="sec treat">
      <div className="treat-main">
        <div className="treat-top">
          <h2 className="brush">Choose your treatment</h2>
          <OutletPicker name="o-treat" />
        </div>
        <Tabs id="cat" label="Treatment type" items={CATS.map((c) => [c, c])} value={cat} onChange={(c) => { setCat(c); setPick(null); setPeek(null); }} />
        <div id="cat-panel" role="tabpanel" aria-labelledby={`cat-${cat}`} className={`rows n${rows.length}`} onPointerLeave={() => hover(null)}>
          {rows.map((t, i) => (
            <div key={t.id} className={`trow${t === sel ? ' on' : ''}${t === over ? ' over' : ''}`} style={{ '--i': i }} onPointerEnter={(e) => { if (e.pointerType !== 'touch') hover(t.id); }}>
              {few && <img className="th" src={img(rows.length === 1 && over && t.id === 'synchronicity' ? 'p-7' : t.img)} alt="" aria-hidden="true" loading="lazy" onClick={() => setPick(t.id)} />}
              <div className="trow-c">
              <button type="button" className="trow-b" aria-expanded={t === sel} onClick={() => setPick(t.id)}>
                <span className="nm">{t.name}</span><Price list={t.prices[outlet]} />
              </button>
              {t === sel && (
                <div className="trow-d">
                  <img src={img(t.img)} alt="" aria-hidden="true" loading="lazy" />
                  <p>{t.desc}</p>
                  <button type="button" className="btn dark sm" onClick={() => book(t.id)} aria-label={`Book ${t.name}`}>Book</button>
                </div>
              )}
              </div>
            </div>
          ))}
        </div>
        <div className="treat-end">
          <p>17.5% tax and service is added.</p>
          <button type="button" className="link" onClick={() => setAll(true)}>See all prices</button>
        </div>
      </div>
      <div className={`treat-photo r-down${view.up ? ' up' : ''}`} aria-hidden="true"
        onPointerEnter={(e) => { if (e.pointerType !== 'touch') hover(next.id); }} onPointerLeave={() => hover(null)}
        onClick={() => { clearTimeout(wait.current); setPick(next.id); setPeek(rows.length === 1 && !over ? next.id : null); }}>
        {layers.map((l) => <img key={l} src={img(l)} alt="" className={l === view.src ? 'on' : l === view.was ? 'was' : ''} loading="lazy" />)}
      </div>
      <Dialog open={all} onClose={() => setAll(false)} label={`All prices at ${outlets[outlet].name}`} className="menu">
        <div className="menu-top"><h2>All prices</h2><OutletPicker name="o-all" /></div>
        <div className="menu-cols">
          {CATS.map((c) => (
            <div key={c} className="menu-cat">
              <h3>{c}</h3>
              {here.filter((t) => t.cat === c).map((t) => (
                <button key={t.id} type="button" onClick={() => book(t.id)}>
                  <span className="nm">{t.name}</span><Price list={t.prices[outlet]} /><span className="ds">{t.desc}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
        <p className="fine">17.5% tax and service is added. Choose a treatment to book it.</p>
      </Dialog>
    </section>
  );
}
