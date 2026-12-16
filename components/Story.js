'use client';

import { useState } from 'react';
import { voices } from '@/lib/content';
import Dialog from './Dialog';

const AWARDS = [['2024', "Travelers' Choice 2024"], ['2023', "Travelers' Choice Best of the Best 2023"], ['2020', "Travelers' Choice 2020"], ['2019', 'Certificate of Excellence 2019']];

export default function Story() {
  const [v, setV] = useState(0);
  const [film, setFilm] = useState(false);
  return (
    <section id="story" className="sec story">
      <div className="arch r-rise"><img src="/img/team.webp" alt="The Jaens Spa team greeting guests" loading="lazy" width="1700" height="1133" /></div>
      <div className="greet r-pop"><img src="/img/welcome.webp" alt="A welcome at the Jaens Spa reception" loading="lazy" width="800" height="533" /></div>
      <div className="story-txt">
        <h2 className="brush">Guests remember their names</h2>
        <p className="lead">Every treatment is guided by Balinese wellness and genuine hospitality.</p>
        <div className="names" role="group" aria-label="Read what guests say about">
          {voices.map((q, i) => <button key={q.who} type="button" className="chip" aria-pressed={i === v} onClick={() => setV(i)}>{q.who}</button>)}
        </div>
        <div className="quotes" aria-live="polite">
          {voices.map((q, i) => (
            <blockquote key={q.who} className={i === v ? 'on' : ''} aria-hidden={i !== v}>
              <p>“{q.quote}”</p><footer>{q.guest}</footer>
            </blockquote>
          ))}
        </div>
        <button type="button" className="btn dark" onClick={() => setFilm(true)}>Watch the signature massage</button>
        <div className="awards">
          {AWARDS.map(([y, t]) => <img key={y} src={`/img/award-${y}.webp`} alt={`TripAdvisor ${t}`} loading="lazy" width="240" height="226" />)}
        </div>
      </div>
      <Dialog open={film} onClose={() => setFilm(false)} label="Jaens signature massage film" className="film">
        <video src="/signature.mp4" controls autoPlay muted playsInline />
      </Dialog>
    </section>
  );
}
