'use client';

import { useEffect, useMemo, useState } from 'react';
import { treatments, packages, offers, allItems, outlets, ORDER, CATS, OFFERS_END, isAt } from '@/lib/content';
import { useSpa } from './Spa';
import Swap from './Swap';

const baliDay = (ms) => new Date(ms + 8 * 3600e3).toISOString().slice(0, 10);
const slots = ([a, b]) => {
  const m = (t) => +t.slice(0, 2) * 60 + +t.slice(3);
  const out = [];
  for (let t = m(a); t <= m(b) - 60; t += 30) out.push(`${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`);
  return out;
};
const PHOTOS = Object.fromEntries(ORDER.map((k) => [k, { src: `l-${k}-${k === 'bisma' ? 3 : 2}`, alt: `Jaens Spa ${outlets[k].name}` }]));

export default function Book() {
  const { outlet, setOutlet, choice, setChoice, setInfo } = useSpa();
  const o = outlets[outlet];
  const [f, setF] = useState({ name: '', date: '', time: '', guests: '1', note: '' });
  const [day, setDay] = useState({ min: '', live: true });
  const [sent, setSent] = useState(false);
  const set = (k) => (e) => { setSent(false); setF((p) => ({ ...p, [k]: e.target.value })); };

  useEffect(() => { setDay({ min: baliDay(Date.now()), live: Date.now() < OFFERS_END }); }, []);

  const item = allItems.find((i) => i.id === choice);
  // Packages for two start with two guests.
  useEffect(() => { if (item?.for === 'couple') setF((p) => (p.guests === '1' ? { ...p, guests: '2' } : p)); }, [item]);
  const times = useMemo(() => slots(o.open), [o]);
  const time = times.includes(f.time) ? f.time : '';

  const groups = [
    ...CATS.map((c) => [c, treatments.filter((t) => t.cat === c && isAt(t, outlet))]),
    ['Packages', packages.filter((p) => isAt(p, outlet))],
    ...(day.live ? [['December offers', offers.filter((p) => isAt(p, outlet))]] : []),
  ].filter((g) => g[1].length);

  const send = (e) => {
    e.preventDefault();
    const when = new Date(`${f.date}T00:00:00Z`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
    const facts = [`Name: ${f.name.trim()}`, `Treatment: ${item.name}`, `Date: ${when}`, `Time: ${time}`, `Guests: ${f.guests}`];
    if (f.note.trim()) facts.push(`Note: ${f.note.trim()}`);
    const msg = `Hello Jaens Spa ${o.name}, I would like to request a booking.\n\n${facts.join('\n')}\n\nPlease let me know if this is available. Thank you.`;
    window.open(`https://wa.me/${o.wa}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    setSent(true);
  };

  return (
    <section id="book" className="sec book">
      <div className="book-card r-up">
        <Swap items={PHOTOS} on={outlet} />
        <div className="book-info">
          <b>Jaens Spa {o.name}</b>
          <p>{o.hours}<br /><a href={`tel:${o.phone.replace(/[^+\d]/g, '')}`}>{o.phone}</a><br /><a href={`mailto:${o.email}`}>{o.email}</a></p>
        </div>
      </div>
      <div className="book-main">
        <h2 className="brush">Save your time</h2>
        <p className="lead">Tell us when, and we will confirm on WhatsApp.</p>
        <form onSubmit={send}>
          <label>Name<input required name="name" autoComplete="name" value={f.name} onChange={set('name')} /></label>
          <label>Outlet<select name="outlet" value={outlet} onChange={(e) => { setSent(false); setOutlet(e.target.value); }}>{ORDER.map((k) => <option key={k} value={k}>{outlets[k].name}</option>)}</select></label>
          <label className="w2">Treatment
            <select required name="treatment" value={choice} onChange={(e) => { setSent(false); setChoice(e.target.value); }}>
              <option value="" disabled>Choose a treatment</option>
              {groups.map(([g, list]) => <optgroup key={g} label={g}>{list.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</optgroup>)}
            </select>
          </label>
          <div className="three w2">
            <label>Date<input required type="date" name="date" min={day.min} max={item?.tag ? baliDay(OFFERS_END - 1) : undefined} value={f.date} onChange={set('date')} /></label>
            <label>Time<select required name="time" value={time} onChange={set('time')}><option value="" disabled>Choose</option>{times.map((t) => <option key={t}>{t}</option>)}</select></label>
            <label>Guests<select name="guests" value={f.guests} onChange={set('guests')}>{[1, 2, 3, 4, 5, 6].map((n) => <option key={n}>{n}</option>)}</select></label>
          </div>
          <label className="w2 note">Note<textarea name="note" rows="2" maxLength="400" placeholder="Allergies, injuries or areas to avoid" value={f.note} onChange={set('note')} /></label>
          <div className="send w2">
            <button type="submit" className="btn dark">Send on WhatsApp</button>
            <p aria-live="polite">{sent ? 'WhatsApp has opened with your message. Press send there to finish.' : 'Cancel at least 12 hours before to avoid the full charge.'} <button type="button" className="link" onClick={() => setInfo(true)}>Good to know</button></p>
          </div>
        </form>
      </div>
    </section>
  );
}
