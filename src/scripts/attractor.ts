import { type Point, step } from '@/lib/lorenz';

/*
 * Lorenz attractor drawn as glowing trails. The path of every line is computed here, a few points per frame;
 * the GPU does the rest, so the main thread stays free. Points live in a ring buffer written twice, which keeps
 * the visible window in one piece and the whole picture in one draw call.
 */
const TRAIL = 720; // points per line
const PACE = 60; // points added per second
const DT = 0.005;
const MAX_SPEED = 110;

const vertex = `#version 300 es
// One piece of a line runs from a to b. Its neighbours give both ends the angle the next piece starts with.
layout(location=0) in vec4 before;
layout(location=1) in vec4 a;
layout(location=2) in vec4 b;
layout(location=3) in vec4 after;
uniform vec2 size, centre;
uniform vec2 turn; // yaw, pitch
uniform float unit, reach, head, ratio;
uniform int lines;
out float across, glow, side, halo;
vec3 project(vec3 p) {
  p.z -= 25.0;
  float c = cos(turn.x), s = sin(turn.x);
  p.xy = mat2(c, s, -s, c) * p.xy;
  c = cos(turn.y); s = sin(turn.y);
  p.yz = mat2(c, s, -s, c) * p.yz;
  float k = 120.0 / max(120.0 + p.y, 1.0);
  return vec3(centre + p.xz * unit * k, k);
}
void main() {
  float i = float(gl_InstanceID / lines);
  float end = float(gl_VertexID / 2);
  bool newest = i + 1.0 > head;
  vec4 q = newest ? mix(a, b, head - i) : b;
  vec3 from = project(a.xyz), to = project(q.xyz);
  vec2 dir = to.xy - from.xy;
  if (end == 0.0 && a.w > 0.0) dir = project(b.xyz).xy - project(before.xyz).xy;
  if (end == 1.0 && !newest && after.w > 0.0) dir = project(after.xyz).xy - from.xy;
  dir = dir / max(length(dir), 1e-4);
  across = (float(gl_VertexID % 2) * 2.0 - 1.0) * reach;
  vec2 at = mix(from.xy, to.xy, end) + vec2(-dir.y, dir.x) * across;
  float age = clamp((head - i - end) / (head + 1.0), 0.0, 1.0);
  float k = mix(from.z, to.z, end);
  glow = pow(1.0 - age, 1.6) * mix(a.w, q.w, end) * smoothstep(0.55, 1.2, k) * (1.0 + 1.5 * smoothstep(0.03, 0.0, age));
  halo = smoothstep(0.0, 0.008, age);
  side = smoothstep(-13.0, 13.0, mix(a.x, q.x, end));
  // A line that has just started somewhere else must not be joined to where it was
  bool hidden = b.w == 0.0 || from.z > 6.0 || to.z > 6.0;
  gl_Position = hidden ? vec4(2.0, 2.0, 2.0, 1.0) : vec4(at / size * 2.0 - 1.0, 0.0, 1.0);
  across /= ratio;
}`;

const fragment = `#version 300 es
precision highp float;
in float across, glow, side, halo;
uniform vec3 warm, cool;
uniform bool dark;
out vec4 colour;
void main() {
  float d = abs(across);
  float core = smoothstep(1.15, 0.25, d);
  vec3 tint = mix(warm, cool, side);
  if (dark) {
    float blur = (exp(-d * d / 8.0) * 0.16 + exp(-d * d / 70.0) * 0.055) * halo;
    colour = vec4(tint * (core * 0.55 + blur) * min(glow, 1.7), 0.0);
    colour.a = max(colour.r, max(colour.g, colour.b));
  } else {
    colour = vec4(tint, 1.0) * core * min(glow, 1.0) * 0.7;
  }
}`;

function program(gl: WebGL2RenderingContext) {
  const p = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(p, shader);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'link failed');
  return p;
}

/** A point on a wide shell around the attractor, so lines sweep in from beyond the screen. */
function origin(): Point {
  const angle = Math.random() * 2 * Math.PI;
  const height = Math.random() * 1.6 - 0.8;
  const r = 60 + Math.random() * 50;
  return [Math.cos(angle) * r, Math.sin(angle) * r, 25 + height * r];
}

const toRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export function start(root: HTMLElement) {
  const canvas = root.querySelector('canvas')!;
  const button = root.querySelector<HTMLButtonElement>('[data-pause]')!;
  const readout = [...root.querySelectorAll<HTMLElement>('[data-axis]')];
  const gl = canvas.getContext('webgl2', { antialias: false, powerPreference: 'low-power' });
  if (!gl) return root.classList.add('no-gl');

  const small = matchMedia('(max-width: 48rem)').matches;
  const lines = small ? 30 : 56;
  const heads = Array.from({ length: lines }, () => ({ at: origin(), age: 0, life: 900 + Math.random() * 1400 }));
  const row = new Float32Array(lines * 4);

  let u: Record<string, WebGLUniformLocation | null> = {};
  let written = 0;
  function setup() {
    const p = program(gl!);
    gl!.useProgram(p);
    u = Object.fromEntries(
      ['size', 'centre', 'turn', 'unit', 'reach', 'head', 'ratio', 'lines', 'warm', 'cool', 'dark'].map((n) => [n, gl!.getUniformLocation(p, n)]),
    );
    gl!.bindBuffer(gl!.ARRAY_BUFFER, gl!.createBuffer());
    gl!.bufferData(gl!.ARRAY_BUFFER, (2 * TRAIL + 1) * row.byteLength, gl!.DYNAMIC_DRAW);
    for (const i of [0, 1, 2, 3]) {
      gl!.enableVertexAttribArray(i);
      gl!.vertexAttribDivisor(i, 1);
    }
    gl!.enable(gl!.BLEND);
    gl!.uniform1i(u.lines, lines);
    colours();
  }
  let dark = true;
  function colours() {
    const style = getComputedStyle(root);
    dark = document.documentElement.classList.contains('dark');
    gl!.uniform3fv(u.warm, toRgb(style.getPropertyValue('--warm').trim()));
    gl!.uniform3fv(u.cool, toRgb(style.getPropertyValue('--cool').trim()));
    gl!.uniform1i(u.dark, Number(dark));
    gl!.blendFunc(gl!.ONE, dark ? gl!.ONE_MINUS_SRC_COLOR : gl!.ONE_MINUS_SRC_ALPHA);
  }

  function advance(steps: number) {
    for (; steps > 0; steps--) {
      heads.forEach((h, i) => {
        if (h.age++ > h.life) Object.assign(h, { at: origin(), age: 0 });
        else h.at = step(h.at, DT, MAX_SPEED);
        row.set(h.at, i * 4);
        row[i * 4 + 3] = Math.min(h.age / 90, 1);
      });
      const slot = written++ % TRAIL;
      gl!.bufferSubData(gl!.ARRAY_BUFFER, slot * row.byteLength, row);
      gl!.bufferSubData(gl!.ARRAY_BUFFER, (slot + TRAIL) * row.byteLength, row);
    }
  }

  let ratio = Math.min(devicePixelRatio, small ? 1.5 : 2);
  let clock = 0;
  let debt = 0;
  const pointer = { x: 0, y: 0, atX: 0, atY: 0 };
  function draw() {
    const w = (canvas.width = Math.round(canvas.clientWidth * ratio));
    const h = (canvas.height = Math.round(canvas.clientHeight * ratio));
    gl!.viewport(0, 0, w, h);
    gl!.uniform2f(u.size, w, h);
    // Right of the headline on wide screens, above it on phones
    if (w > h) gl!.uniform2f(u.centre, w * 0.64, h * 0.56);
    else gl!.uniform2f(u.centre, w * 0.5, h * 0.66);
    gl!.uniform1f(u.unit, w > h ? Math.min(h / 50, w / 62) : Math.min(w / 40, h / 62));
    gl!.uniform1f(u.reach, (dark ? 16 : 3) * ratio);
    gl!.uniform1f(u.ratio, ratio);
    gl!.uniform1f(u.head, TRAIL - 2 + Math.min(debt, 1));
    gl!.uniform2f(u.turn, -0.7 + Math.sin(clock * 0.12) * 0.5 + pointer.atX * 0.18, 0.12 + pointer.atY * 0.1);
    const first = ((written - 1) % TRAIL) + 1;
    for (const i of [0, 1, 2, 3]) gl!.vertexAttribPointer(i, 4, gl!.FLOAT, false, 0, (first - 1 + i) * row.byteLength);
    gl!.drawArraysInstanced(gl!.TRIANGLE_STRIP, 0, 4, (TRAIL - 1) * lines);
  }

  let frame = 0;
  let last = 0;
  let slow = 0;
  let shown = 0;
  function tick(now: number) {
    const gap = last ? (now - last) / 1000 : 0;
    const dt = Math.min(gap, 0.05);
    last = now;
    clock += dt;
    // Lines rush in on arrival, then settle to an even pace
    debt += dt * PACE * (1 + 6 * Math.exp(-clock / 0.9));
    const steps = Math.floor(debt);
    debt -= steps;
    advance(steps);
    pointer.atX += (pointer.x - pointer.atX) * Math.min(1, dt * 3);
    pointer.atY += (pointer.y - pointer.atY) * Math.min(1, dt * 3);
    draw();
    if (now - shown > 100) {
      shown = now;
      readout.forEach((el, i) => (el.textContent = heads[0].at[i].toFixed(2)));
    }
    // Fewer pixels on machines that cannot keep up
    slow = gap > 0.025 ? slow + Math.min(gap / 0.025, 10) : Math.max(0, slow - 1);
    if (slow > 40 && ratio > 0.5) {
      ratio *= 0.75;
      slow = 0;
    }
    frame = requestAnimationFrame(tick);
  }

  let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = true;
  function sync() {
    const run = playing && visible && !document.hidden;
    if (run && !frame) {
      last = 0;
      frame = requestAnimationFrame(tick);
    } else if (!run && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    button.setAttribute('aria-label', playing ? 'Pause the background' : 'Play the background');
    button.dataset.state = playing ? 'playing' : 'paused';
  }

  setup();
  advance(playing ? 700 : 1600);
  readout.forEach((el, i) => (el.textContent = heads[0].at[i].toFixed(2)));
  draw();
  canvas.dataset.ready = '';
  button.hidden = false;
  button.addEventListener('click', () => {
    playing = !playing;
    sync();
  });
  addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / innerWidth) * 2 - 1;
    pointer.y = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  new ResizeObserver(() => frame || draw()).observe(canvas);
  new MutationObserver(() => {
    colours();
    if (!frame) draw();
  }).observe(document.documentElement, { attributeFilter: ['class'] });
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    cancelAnimationFrame(frame);
    frame = 0;
    visible = false;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    setup();
    written = 0;
    visible = true;
    advance(playing ? 700 : 1600);
    draw();
    sync();
  });
  sync();
}
