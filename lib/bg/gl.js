// Minimal raw-WebGL helpers shared by the live backgrounds (no library).

export function getGL(canvas) {
  const opts = { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power', preserveDrawingBuffer: false };
  return canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts);
}

function shader(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(s);
    gl.deleteShader(s);
    throw new Error(log);
  }
  return s;
}

export function program(gl, vs, fs) {
  const p = gl.createProgram();
  const v = shader(gl, gl.VERTEX_SHADER, vs);
  const f = shader(gl, gl.FRAGMENT_SHADER, fs);
  gl.attachShader(p, v);
  gl.attachShader(p, f);
  gl.linkProgram(p);
  gl.deleteShader(v);
  gl.deleteShader(f);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const uniforms = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) {
    const info = gl.getActiveUniform(p, i);
    const name = info.name.replace(/\[0\]$/, '');
    uniforms[name] = gl.getUniformLocation(p, info.name);
  }
  return { p, u: uniforms };
}

export function buffer(gl, data) {
  const b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  return b;
}

// Frees the GPU context right away instead of waiting for GC.
export function loseContext(gl) {
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
}

// A small ring buffer of timed impulses (taps, notes) passed to a shader as vec4s.
export function impulses(max) {
  const data = new Float32Array(max * 4).fill(-100); // x, y, startTime, param
  let i = 0;
  return {
    data,
    push(x, y, t, param = 1) {
      data.set([x, y, t, param], i * 4);
      i = (i + 1) % max;
    },
  };
}
