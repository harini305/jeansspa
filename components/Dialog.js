'use client';

import { useEffect, useRef } from 'react';

export default function Dialog({ open, onClose, label, className = '', children }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className={`dlg ${className}`} aria-label={label} onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) ref.current.close(); }}>
      {open && (
        <div className="dlg-in">
          <button type="button" className="x" aria-label="Close" onClick={() => ref.current.close()}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
          </button>
          {children}
        </div>
      )}
    </dialog>
  );
}
