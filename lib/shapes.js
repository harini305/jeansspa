// Each outlet's own shape, sampled by angle from the centre so any one can melt into another.
const N = 144;
const LAMP = [[0, 0.13], [0.125, 0.235], [0.25, 0.345], [0.375, 0.43], [0.5, 0.48], [0.625, 0.5], [0.75, 0.485], [0.875, 0.43], [1, 0.335]];
const along = (pts, y) => {
  for (let i = 1; i < pts.length; i++) {
    if (y <= pts[i][0]) {
      const [a, va] = pts[i - 1], [b, vb] = pts[i];
      // Catmull-Rom, so the shade curves instead of showing facets.
      const p = pts[i - 2]?.[1] ?? va - (vb - va) * 0.6, n = pts[i + 1]?.[1] ?? vb + (vb - va) * 1.4, t = (y - a) / (b - a);
      return 0.5 * (2 * va + (vb - p) * t + (2 * p - 5 * va + 4 * vb - n) * t * t + (3 * va - p - 3 * vb + n) * t * t * t);
    }
  }
  return 0;
};
// Points are in box units, x and y from -0.5 to 0.5; k = width / height.
const INSIDE = {
  center: (x, y) => y > -0.5 && y < 0.5 && Math.abs(x) < along(LAMP, y + 0.5),
  triloka: (x, y, k) => Math.hypot(x, y / k) < Math.min(0.5, 0.5 / k),
  shanti: (x, y, k) => {
    const w = 0.44, top = -0.5 + w * k;                 // a half circle on straight walls
    if (y > 0.5 || Math.abs(x) > w) return false;
    return y > top || Math.hypot(x, (y - top) / k) < w;
  },
  bisma: (x, y, k) => {
    const a = Math.atan2(y / k, x);
    return Math.hypot(x, y * 0.94) < 0.445 + 0.032 * Math.sin(a * 5 + 0.6) + 0.02 * Math.sin(a * 3 - 1.1);
  },
};

// Real corners, so even sampling never shaves them off.
const CORNERS = {
  center: [[0.335, 0.5], [-0.335, 0.5], [-0.13, -0.5], [0.13, -0.5]],
  shanti: [[0.44, 0.5], [-0.44, 0.5]],
};

export function shape(kind, k) {
  const pts = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    let lo = 0, hi = 0.8;
    for (let j = 0; j < 18; j++) { const m = (lo + hi) / 2; if (INSIDE[kind](c * m, s * m, k)) lo = m; else hi = m; }
    pts.push(50 + c * lo * 100, 50 + s * lo * 100);
  }
  for (const [x, y] of CORNERS[kind] ?? []) {
    const i = (Math.round((Math.atan2(y, x) / (Math.PI * 2)) * N) + N) % N;
    pts[i * 2] = 50 + x * 100; pts[i * 2 + 1] = 50 + y * 100;
  }
  return pts;
}
export const clip = (p) => {
  let s = 'polygon(';
  for (let i = 0; i < p.length; i += 2) s += `${i ? ',' : ''}${p[i].toFixed(2)}% ${p[i + 1].toFixed(2)}%`;
  return `${s})`;
};
