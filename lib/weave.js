// Hero transition "Rattan weave": the next photo arrives as flat strands that pass over and under
// each other until the weave closes into the full picture.
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp = (v) => Math.max(0, Math.min(1, v));

// Crop and scale off the main thread, so the change never drops frames.
async function cover(img, W, H, [px, py]) {
  const s = Math.max(W / img.naturalWidth, H / img.naturalHeight);
  const w = W / s, h = H / s;
  const x = (img.naturalWidth - w) * px, y = (img.naturalHeight - h) * py;
  const blob = await (await fetch(img.src)).blob();
  return createImageBitmap(blob, Math.round(x), Math.round(y), Math.round(w), Math.round(h), { resizeWidth: W, resizeHeight: H, resizeQuality: 'medium' });
}

// cfg: rows, cols, h: 1 | -1 | 0 (side the horizontal strands enter; 0 alternates), v: same, lead: 'h' | 'v'
export async function prepareWeave(canvas, img, pos, cfg) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const W = (canvas.width = Math.round(canvas.clientWidth * dpr));
  const H = (canvas.height = Math.round(canvas.clientHeight * dpr));
  const src = await cover(img, W, H, pos);
  const { rows, cols, lead } = cfg;
  const rh = H / rows, cw = W / cols;
  const side = (mode, i) => (mode === 0 ? (i % 2 ? 1 : -1) : mode);
  // Each strand has its own start; the leading set goes first.
  const span = 0.5;
  const at = (i, n, leads) => (leads ? 0 : 0.2) + (i / Math.max(1, n - 1)) * 0.3;

  const draw = (p) => {
    ctx.clearRect(0, 0, W, H);
    const close = ease(clamp((p - 0.7) / 0.3));      // strands widen until no gap is left
    const fat = 0.8 + 0.2 * close;
    const shade = 1 - close;
    const hs = [], vs = [];
    for (let r = 0; r < rows; r++) {
      const k = ease(clamp((p - at(r, rows, lead === 'h')) / span));
      const d = side(cfg.h, r);
      hs.push({ off: Math.round(d * (1 - k) * W * 1.02), a: Math.round(r * rh + (rh * (1 - fat)) / 2), b: Math.round((r + 1) * rh - (rh * (1 - fat)) / 2) });
    }
    for (let c = 0; c < cols; c++) {
      const k = ease(clamp((p - at(c, cols, lead === 'v')) / span));
      const d = side(cfg.v, c);
      vs.push({ off: Math.round(d * (1 - k) * H * 1.02), a: Math.round(c * cw + (cw * (1 - fat)) / 2), b: Math.round((c + 1) * cw - (cw * (1 - fat)) / 2) });
    }
    const dark = (x0, y0, x1, y1, rx, ry, rw, rhh, a) => {
      const g = ctx.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, `rgba(30,14,8,${a})`);
      g.addColorStop(1, 'rgba(30,14,8,0)');
      ctx.fillStyle = g;
      ctx.fillRect(rx, ry, rw, rhh);
    };
    // Horizontal strands underneath.
    for (const s of hs) {
      const h = s.b - s.a;
      ctx.drawImage(src, 0, s.a, W, h, s.off, s.a, W, h);
      if (shade > 0.01) dark(0, s.b, 0, s.b - h * 0.35, s.off, s.a, W, h, 0.34 * shade);
    }
    // Vertical strands over them, with a small shadow falling to each side.
    const sh = cw * 0.16;
    for (const s of vs) {
      const w = s.b - s.a;
      if (shade > 0.01) {
        dark(s.a, 0, s.a - sh, 0, s.a - sh, s.off, sh, H, 0.5 * shade);
        dark(s.b, 0, s.b + sh, 0, s.b, s.off, sh, H, 0.5 * shade);
      }
      ctx.drawImage(src, s.a, 0, w, H, s.a, s.off, w, H);
      if (shade > 0.01) dark(s.b, 0, s.b - w * 0.35, 0, s.a, s.off, w, H, 0.3 * shade);
    }
    // At every other crossing the horizontal strand comes back on top: that is the weave.
    const sv = rh * 0.16;
    for (let r = 0; r < rows; r++) {
      const s = hs[r], h = s.b - s.a;
      for (let c = 0; c < cols; c++) {
        if ((r + c) % 2) continue;
        const x0 = Math.max(Math.round(c * cw), s.off), x1 = Math.min(Math.round((c + 1) * cw), s.off + W);
        if (x1 <= x0) continue;
        if (shade > 0.01) {
          const v = vs[c];
          const y0 = Math.max(v.off, s.a - sv), y1 = Math.min(v.off + H, s.b + sv);
          if (y1 > y0) {
            dark(0, s.a, 0, s.a - sv, v.a, s.a - sv, v.b - v.a, sv, 0.5 * shade);
            dark(0, s.b, 0, s.b + sv, v.a, s.b, v.b - v.a, sv, 0.5 * shade);
          }
        }
        ctx.drawImage(src, x0 - s.off, s.a, x1 - x0, h, x0, s.a, x1 - x0, h);
        if (shade > 0.01) dark(0, s.b, 0, s.b - h * 0.35, x0, s.a, x1 - x0, h, 0.34 * shade);
      }
    }
  };
  return { draw, done: () => src.close() };
}

// Every change is woven differently.
export const WEAVES = [
  { rows: 7, cols: 11, h: -1, v: -1, lead: 'h' },
  { rows: 5, cols: 15, h: 0, v: 1, lead: 'v' },
  { rows: 9, cols: 9, h: 1, v: 0, lead: 'h' },
  { rows: 6, cols: 8, h: 0, v: 0, lead: 'v' },
];
