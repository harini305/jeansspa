'use client';

import { outlets, ORDER } from '@/lib/content';
import { useSpa } from './Spa';

export default function OutletPicker({ name }) {
  const { outlet, setOutlet } = useSpa();
  return (
    <div className="pick" role="radiogroup" aria-label="Outlet">
      {ORDER.map((o) => (
        <label key={o} className={o === outlet ? 'on' : ''}>
          <input type="radio" name={name} checked={o === outlet} onChange={() => setOutlet(o)} />
          {outlets[o].name}
        </label>
      ))}
    </div>
  );
}
