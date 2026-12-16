// Pressure · "Warm oil": lit amber beads that merge like oil on skin. Pointer = beads roll away;
// tap = a new drop; pressing the pad draws them together into one warm pool behind it.
import { getGL, program, buffer, loseContext } from './gl';

const fs = (N, B) => `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 res;
uniform vec3 f[${N}];    // front beads: x, y, radius (height units)
uniform vec3 b[${B}];    // far beads, out of focus
uniform vec2 key;        // light direction, follows the lean
uniform float heat;      // 0..1 while pressing
uniform vec4 c0;
uniform vec4 c1;
float box(vec2 p, vec4 r) {
  vec2 c = (r.xy + r.zw) * 0.5, h = (r.zw - r.xy) * 0.5;
  return length(max(abs(p - c) - h, 0.0));
}
void main() {
  vec2 p = gl_FragCoord.xy / res.y;
  vec2 uv = gl_FragCoord.xy / res;
  float s = 0.0; vec2 g = vec2(0.0);
  for (int i = 0; i < ${N}; i++) {
    vec2 d = p - f[i].xy;
    float r2 = f[i].z * f[i].z;
    float q = 1.0 / (dot(d, d) + 0.00001);
    float w = r2 * q;
    s += w * w;
    g += -4.0 * w * w * q * d;
  }
  float far = 0.0;
  for (int i = 0; i < ${B}; i++) {
    vec2 d = p - b[i].xy;
    float w = b[i].z * b[i].z / (dot(d, d) + 0.00001);
    far += w * w;
  }
  float body = smoothstep(0.96, 1.05, s);
  float h = sqrt(clamp(1.0 - 1.0 / max(s, 1.0), 0.0, 1.0));       // dome height
  vec2 gn = g / (length(g) + 0.0001);
  vec3 n = normalize(vec3(-gn * (1.0 - h) * 1.5, h + 0.12));
  vec3 l = normalize(vec3(key, 0.75));
  float dif = max(dot(n, l), 0.0);
  float spec = pow(max(dot(reflect(-l, n), vec3(0.0, 0.0, 1.0)), 0.0), 38.0);
  float caus = pow(max(dot(n, normalize(vec3(-key, 0.55))), 0.0), 3.0);  // light gathers on the far side
  vec3 deep = mix(vec3(0.44, 0.19, 0.07), vec3(0.58, 0.24, 0.06), heat);
  vec3 gold = mix(vec3(0.93, 0.58, 0.26), vec3(1.0, 0.68, 0.28), heat);
  vec3 col = mix(deep, gold, 0.12 + 0.75 * caus + 0.22 * dif) + vec3(1.0, 0.9, 0.72) * spec * 0.85;
  float a = body * (0.62 + 0.25 * (1.0 - h));
  float fa = smoothstep(0.25, 1.5, far) * 0.22;
  float glow = smoothstep(0.05, 1.0, s) * (0.07 + 0.16 * heat) * (1.0 - body);
  float calm = min(box(vec2(uv.x, 1.0 - uv.y), c0), box(vec2(uv.x, 1.0 - uv.y), c1));
  float k = 0.16 + 0.84 * smoothstep(0.0, 0.07, calm);
  vec3 rgb = col * a + vec3(0.74, 0.40, 0.16) * (fa * (1.0 - a) + glow);
  float al = clamp(a + fa * (1.0 - a) + glow * 0.4, 0.0, 1.0);
  gl_FragColor = vec4(rgb, al) * k;
}`;
const VS = `attribute vec2 v; void main() { gl_Position = vec4(v, 0.0, 1.0); }`;

export function create(canvas, { mobile }) {
  const gl = getGL(canvas);
  if (!gl) throw new Error('no webgl');
  const N = mobile ? 10 : 16, B = mobile ? 4 : 7;
  const { p, u } = program(gl, VS, fs(N, B));
  const quad = buffer(gl, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
  const lv = gl.getAttribLocation(p, 'v');
  const F = new Float32Array(N * 3), K = new Float32Array(B * 3);
  const c0 = [9, 9, 9, 9], c1 = [9, 9, 9, 9];
  const rnd = (a, b) => a + Math.random() * (b - a);
  let asp = 1.6, last = 0, heat = 0, press = null, drop = 0, seeded = false;
  let beads = [], far = [];
  const seed = () => {
    const lo = asp > 1.1 ? asp * 0.42 : 0;
    beads = Array.from({ length: N }, () => {
      const r = Math.pow(Math.random(), 1.6) * 0.062 + 0.022;
      return { x: rnd(lo, asp), y: rnd(0.05, 0.95), vx: 0, vy: 0, r, R: r, ph: rnd(0, 6.28), sp: rnd(0.5, 1) };
    });
    far = Array.from({ length: B }, () => ({ x: rnd(lo, asp), y: rnd(0, 1), r: rnd(0.07, 0.13), ph: rnd(0, 6.28) }));
  };
  gl.useProgram(p);
  return {
    maxDpr: mobile ? 0.85 : 1,
    resize(w, h, dpr) {
      asp = w / h;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (!seeded) { seed(); seeded = true; }
    },
    calm(r) { [c0, c1].forEach((c, k) => r[k]?.forEach((v, i) => { c[i] = v; })); },
    signal(d) {
      if (d.type === 'press') press = { x: d.x, y: 1 - d.y, p: d.p };
      if (d.type === 'release' && press) {
        // Let go: the pool opens and rolls outwards.
        for (const o of beads) {
          const dx = o.x - press.x * asp, dy = o.y - press.y, m = Math.hypot(dx, dy) || 0.01;
          const k = 0.35 + press.p * 0.5;
          o.vx += (dx / m) * k * rnd(0.5, 1.2) + rnd(-0.1, 0.1);
          o.vy += (dy / m) * k * rnd(0.5, 1.2) + rnd(-0.1, 0.1);
        }
        press = null;
      }
    },
    frame(t, inp) {
      const dt = Math.min(0.04, last ? t - last : 0.016);
      last = t;
      heat += ((press ? 0.25 + press.p * 0.75 : 0) - heat) * dt * (press ? 4 : 1.1);
      const mx = inp.x * asp, my = 1 - inp.y, lo = asp > 1.1 ? asp * 0.4 : 0;
      beads.forEach((o, i) => {
        o.vx += Math.sin(t * 0.35 * o.sp + o.ph) * 0.022 * dt;
        o.vy += (Math.cos(t * 0.28 * o.sp + o.ph * 1.7) * 0.022 - 0.002) * dt;
        if (press) {
          // Gather into a ring just outside the pad, so the pool shows around it.
          const a = (i / N) * 6.283 + t * 0.35, rad = 0.2 - press.p * 0.03;
          const tx = press.x * asp + Math.cos(a) * rad, ty = press.y + Math.sin(a) * rad;
          const k = 7 + press.p * 12;
          o.vx += ((tx - o.x) * k - o.vx * 5) * dt;
          o.vy += ((ty - o.y) * k - o.vy * 5) * dt;
        } else if (inp.on) {
          const dx = o.x - mx, dy = o.y - my, d = Math.hypot(dx, dy);
          if (d < 0.26 && d > 0.001) {
            const k = (1 - d / 0.26) ** 2 * 1.5;
            o.vx += (dx / d) * k * dt; o.vy += (dy / d) * k * dt;
          }
        }
        const drag = Math.exp(-dt * 0.9);
        o.vx *= drag; o.vy *= drag;
        o.x += o.vx * dt; o.y += o.vy * dt;
        if (o.x < lo) { o.x = lo; o.vx = Math.abs(o.vx) * 0.5; }
        if (o.x > asp) { o.x = asp; o.vx = -Math.abs(o.vx) * 0.5; }
        if (o.y < 0.02) { o.y = 0.02; o.vy = Math.abs(o.vy) * 0.5; }
        if (o.y > 0.98) { o.y = 0.98; o.vy = -Math.abs(o.vy) * 0.5; }
        const R = o.R * (press ? 1.1 + press.p * 0.5 : 1);
        o.r += (R - o.r) * dt * 4;
        F[i * 3] = o.x + inp.lx * 0.012; F[i * 3 + 1] = o.y - inp.ly * 0.01; F[i * 3 + 2] = Math.max(0.001, o.r);
      });
      far.forEach((o, i) => {
        K[i * 3] = o.x + Math.sin(t * 0.07 + o.ph) * 0.12 - inp.lx * 0.05;
        K[i * 3 + 1] = o.y + Math.cos(t * 0.06 + o.ph) * 0.08 + inp.ly * 0.04;
        K[i * 3 + 2] = o.r;
      });
      gl.uniform2f(u.res, canvas.width, canvas.height);
      gl.uniform3fv(u.f, F);
      gl.uniform3fv(u.b, K);
      gl.uniform2f(u.key, -0.45 + inp.lx * 0.5, 0.6 - inp.ly * 0.4);
      gl.uniform1f(u.heat, heat);
      gl.uniform4fv(u.c0, c0);
      gl.uniform4fv(u.c1, c1);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      gl.enableVertexAttribArray(lv);
      gl.vertexAttribPointer(lv, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    tap(x, y) {
      // A drop falls in and nudges its neighbours.
      const o = beads[drop++ % N], px = x * asp, py = 1 - y;
      for (const q of beads) {
        const dx = q.x - px, dy = q.y - py, d = Math.hypot(dx, dy) || 0.01;
        if (q !== o && d < 0.35) { q.vx += (dx / d) * (0.35 - d) * 0.9; q.vy += (dy / d) * (0.35 - d) * 0.9; }
      }
      o.x = px; o.y = py; o.vx = 0; o.vy = 0; o.r = 0.004; o.R = rnd(0.045, 0.075);
    },
    destroy() { gl.deleteBuffer(quad); gl.deleteProgram(p); loseContext(gl); },
  };
}
