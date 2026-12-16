// Home · "Rattan lamplight": an unseen woven lamp hangs in the room and throws its pattern on the
// wall and floor. Pointer = the lamp swings towards it; tap = a push that sets it swaying.
import { getGL, program, buffer, loseContext } from './gl';

const VS = `attribute vec2 v; void main() { gl_Position = vec4(v, 0.0, 1.0); }`;
const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 res;
uniform vec3 lamp;     // lamp position in the room
uniform float spin;
uniform float glow;
uniform vec4 c0;       // text areas, kept calm
float box(vec2 p, vec4 r) {
  vec2 c = (r.xy + r.zw) * 0.5, h = (r.zw - r.xy) * 0.5;
  vec2 d = abs(p - c) - h;
  return length(max(d, 0.0));
}
void main() {
  vec2 uv = gl_FragCoord.xy / res;
  float asp = res.x / res.y;
  vec3 ray = normalize(vec3((uv.x - 0.5) * asp * 1.25, (uv.y - 0.46) * 1.25, 1.0));
  // The ray meets the back wall or the floor, whichever is nearer.
  float tw = 2.1 / ray.z;
  float tf = ray.y < -0.001 ? -0.82 / ray.y : 1e5;
  float t = min(tw, tf);
  vec3 P = ray * t;
  vec3 N = tf < tw ? vec3(0.0, 1.0, 0.0) : vec3(0.0, 0.0, -1.0);
  vec3 L = P - lamp;
  float d = length(L);
  vec3 q = L / d;
  // Project through the woven shade: two crossing sets of strands around the lamp.
  float a = atan(q.x, q.z) + spin;
  float b = asin(clamp(q.y, -1.0, 1.0));
  float n = 9.0;
  float s1 = abs(sin((a * 0.95 + b) * n));
  float s2 = abs(sin((a * 0.95 - b) * n));
  float soft = 0.16 + 0.1 * d;                    // further light is softer
  float holes = smoothstep(0.5 - soft, 0.5 + soft, s1) * smoothstep(0.5 - soft, 0.5 + soft, s2);
  float rings = 0.72 + 0.28 * smoothstep(0.2, 0.6, abs(sin(b * 22.0)));
  float lit = holes * rings * (0.35 + 0.65 * max(dot(N, -q), 0.0)) * 2.0 / (0.6 + d * d);
  float halo = 0.10 / (0.5 + d * d);
  float edge = smoothstep(0.0, 0.16, uv.y) * smoothstep(1.02, 0.8, uv.y);
  float calm = smoothstep(0.0, 0.2, box(vec2(uv.x, 1.0 - uv.y), c0));
  float v = (lit * 0.4 + halo) * glow * edge * (0.14 + 0.86 * calm);
  vec3 col = mix(vec3(1.0, 0.66, 0.36), vec3(1.0, 0.83, 0.58), clamp(lit, 0.0, 1.0));
  gl_FragColor = vec4(col * v, 0.0);              // alpha 0: light is added to the photo
}`;

export function create(canvas, { mobile }) {
  const gl = getGL(canvas);
  if (!gl) throw new Error('no webgl');
  const { p, u } = program(gl, VS, FS);
  const quad = buffer(gl, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
  const lv = gl.getAttribLocation(p, 'v');
  const c0 = [0, 0, 0, 0];
  let ax = 0.25, ay = 0, vx = 0, vy = 0, last = 0, spin = 0, fade = 0, vs = 0;
  gl.useProgram(p);
  return {
    maxDpr: mobile ? 0.75 : 1,      // soft light does not need more pixels
    resize(w, h, dpr) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    calm(r) { if (r[0]) r[0].forEach((v, i) => { c0[i] = v; }); },
    frame(t, inp) {
      const dt = Math.min(0.04, last ? t - last : 0.016);
      last = t;
      fade = Math.min(1, fade + dt * 0.7);
      // A pendulum on a cord: pulled to the lean, with its own weight.
      const tx = inp.lx * 0.95 + Math.sin(t * 0.5) * 0.1, ty = inp.ly * 0.35;
      vx += ((tx - ax) * 7 - vx * 1.5) * dt;
      vy += ((ty - ay) * 7 - vy * 1.7) * dt;
      ax += vx * dt; ay += vy * dt;
      vs += (0.05 + vx * 0.25 - vs) * dt * 2;
      spin += vs * dt;
      gl.uniform2f(u.res, canvas.width, canvas.height);
      gl.uniform3f(u.lamp, 0.45 + ax, 0.62 - ay * 0.4 + ax * ax * 0.12, 1.15 - ay * 0.5);
      gl.uniform1f(u.spin, spin);
      gl.uniform1f(u.glow, fade * (1 + Math.sin(t * 1.3) * 0.03));
      gl.uniform4fv(u.c0, c0);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      gl.enableVertexAttribArray(lv);
      gl.vertexAttribPointer(lv, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    tap(x, y) { vx += (x < 0.5 ? -1 : 1) * 2.6; vy += (y - 0.5) * 2; vs += x < 0.5 ? -1.2 : 1.2; },
    destroy() { gl.deleteBuffer(quad); gl.deleteProgram(p); loseContext(gl); },
  };
}
