'use client';

// Keyboard: arrow keys, Home and End move between tabs.
export default function Tabs({ items, value, onChange, label, id }) {
  const key = (e) => {
    const i = items.findIndex((t) => t[0] === value);
    const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: items.length - 1 }[e.key];
    if (n == null) return;
    e.preventDefault();
    const t = items[(n + items.length) % items.length];
    onChange(t[0]);
    document.getElementById(`${id}-${t[0]}`)?.focus();
  };
  return (
    <div className="tabs" role="tablist" aria-label={label} onKeyDown={key}>
      {items.map(([v, text]) => (
        <button key={v} id={`${id}-${v}`} type="button" role="tab" aria-selected={v === value} aria-controls={`${id}-panel`}
          tabIndex={v === value ? 0 : -1} onClick={() => onChange(v)}>{text}</button>
      ))}
    </div>
  );
}
