// Outlets · "Emblem garden": the leaves, buds and dashes of the logo, growing at three depths.
// Pointer = stems bend away; tap = the nearest bud opens; a new outlet sends up new growth.
const INK = ['#8d5a41', '#a9785a', '#C69E79'];   // far, middle, near
const out = (t) => 1 - Math.pow(1 - t, 3);

export function create(canvas, { mobile }) {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no canvas');
  let W = 1, H = 1, last = 0, list = [], mask = null, rects = [], built = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);

  const plant = (i, n, layer, t) => ({
    layer,
    u: (i + rnd(0.15, 0.85)) / n,
    h: rnd(0.34, 0.66) * (0.8 + layer * 0.16),
    lean: rnd(-0.12, 0.12),
    leaves: Math.round(rnd(7, 11)),
    ph: rnd(0, 6.28),
    turn: rnd(0.25, 0.6) * (Math.random() < 0.5 ? -1 : 1),
    born: t + rnd(0, 0.7) + (2 - layer) * 0.15,
    bend: 0, vb: 0, open: 0, openT: Math.random() < 0.3 ? 0.75 : 0.12,
    kind: i % 3,
  });
  const grow = (t) => {
    const counts = mobile ? [5, 4, 3] : [14, 11, 8];
    list = counts.flatMap((n, layer) => Array.from({ length: n }, (_, i) => plant(i, n, layer, t)));
  };
  const leaf = (s, turn) => {
    ctx.save();
    ctx.scale(1, turn);               // turning on its own stalk, down to edge-on
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(s * 0.45, -s * 0.42, s, 0);
    ctx.quadraticCurveTo(s * 0.45, s * 0.42, 0, 0);
    ctx.moveTo(s * 0.14, 0);
    ctx.lineTo(s * 0.74, 0);
    ctx.restore();
    ctx.stroke();
  };
  const makeMask = () => {
    mask = document.createElement('canvas');
    mask.width = Math.max(1, Math.round(W / 4)); mask.height = Math.max(1, Math.round(H / 4));
    const g = mask.getContext('2d');
    g.shadowColor = '#000'; g.shadowBlur = 14; g.fillStyle = '#000';
    for (const [x0, y0, x1, y1] of rects) g.fillRect(x0 * mask.width, y0 * mask.height, (x1 - x0) * mask.width, (y1 - y0) * mask.height);
  };
  return {
    maxDpr: mobile ? 1.25 : 1.5,
    resize(w, h, dpr) {
      W = w; H = h;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    },
    calm(r) { rects = r; makeMask(); },
    signal(d) { if (d.type === 'outlet' && built) grow(last); },
    frame(t, inp) {
      const dt = Math.min(0.04, last ? t - last : 0.016);
      last = t;
      if (!built) { built = 1; grow(t); }
      ctx.clearRect(0, 0, W, H);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const mx = inp.x * W, my = inp.y * H;
      for (const p of list) {
        const g = out(Math.max(0, Math.min(1, (t - p.born) / 1.9)));
        if (g <= 0) continue;
        const near = p.layer / 2;
        const x = p.u * W * 1.06 - W * 0.03 - inp.lx * (8 + 34 * near);
        const y0 = H + 6 - inp.ly * (2 + 10 * near);
        const len = Math.min(p.h * H, 620) * g;
        // The stem is a spring: the pointer pushes it aside and it swings back.
        let push = 0;
        if (inp.on) {
          const dx = x + p.bend * len - mx, dy = y0 - len * 0.6 - my;
          const k = Math.exp(-(dx * dx) / 20000 - (dy * dy) / 90000);
          push = (dx < 0 ? -1 : 1) * k * (0.42 + inp.speed * 0.4) * (0.5 + near * 0.6);
        }
        const rest = p.lean + Math.sin(t * 0.6 + p.ph) * 0.03 + push;
        p.vb += ((rest - p.bend) * 26 - p.vb * 4.2) * dt;
        p.bend += p.vb * dt;
        p.open += (p.openT - p.open) * dt * 2.4;
        const tx = x + p.bend * len, ty = y0 - len;
        const qx = x + p.bend * len * 0.15, qy = y0 - len * 0.55;
        p.tx = tx; p.ty = ty;
        ctx.strokeStyle = INK[p.layer];
        ctx.globalAlpha = 0.5 + 0.4 * near;
        ctx.lineWidth = 0.9 + 0.8 * near;
        ctx.beginPath();
        ctx.moveTo(x, y0);
        ctx.quadraticCurveTo(qx, qy, tx, ty);
        ctx.stroke();
        const s = (19 + 17 * near) * (0.6 + 0.4 * g);
        for (let i = 0; i < p.leaves; i++) {
          const k = 0.22 + (i / p.leaves) * 0.7;
          const lg = out(Math.max(0, Math.min(1, g * 1.7 - k * 0.9)));
          if (lg <= 0) continue;
          const a = 1 - k;
          const lx = a * a * x + 2 * a * k * qx + k * k * tx;
          const ly = a * a * y0 + 2 * a * k * qy + k * k * ty;
          const sideways = i % 2 ? 1 : -1;
          ctx.save();
          ctx.translate(lx, ly);
          ctx.rotate(sideways > 0 ? -0.62 + p.bend * 0.9 : Math.PI + 0.62 + p.bend * 0.9);
          if (p.kind === 2) {          // the dashes of the emblem
            ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(4 + s * 0.6 * lg, 0); ctx.stroke();
          } else leaf(s * lg * (1.15 - k * 0.45), Math.cos(t * p.turn + p.ph + i * 0.9));
          ctx.restore();
        }
        // Bud: five petals that fold open.
        const bs = s * 0.85 * Math.max(0, g * 2 - 1);
        if (bs > 0.5) {
          ctx.save();
          ctx.translate(tx, ty);
          ctx.rotate(p.bend * 1.1);
          for (let i = -2; i <= 2; i++) {
            ctx.save();
            ctx.rotate(-Math.PI / 2 + i * (0.1 + p.open * 0.56));
            leaf(bs * (1.1 - Math.abs(i) * 0.08), 0.5 + p.open * 0.5);
            ctx.restore();
          }
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
      if (mask && rects.length) {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.globalAlpha = 0.8;
        ctx.drawImage(mask, 0, 0, W, H);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
      }
    },
    tap(x, y) {
      const px = x * W, py = y * H;
      const near = list.filter((p) => p.tx != null).sort((a, b) => Math.hypot(a.tx - px, a.ty - py) - Math.hypot(b.tx - px, b.ty - py)).slice(0, 3);
      near.forEach((p, i) => { p.openT = i ? 0.7 : 1; p.vb += (p.tx < px ? -1 : 1) * 1.4; });
    },
    destroy() { list = []; mask = null; },
  };
}
