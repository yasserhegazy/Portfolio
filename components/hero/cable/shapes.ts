/**
 * The shapes the cable can take: the tangle, the clean line it is pulled into,
 * and the numbers it writes. Every shape is the same N points, so any shape can
 * turn into any other. Everything is laid out left to right; right-to-left pages
 * are mirrored at the very end (digits are pre-mirrored so they still read).
 */
export const N = 1500;

export type CaseId = 'news' | 'aws' | 'clinics';
type P = number[];
type Fn = (u: number, z: number) => number;

export interface Layout {
  W: number;
  H: number;
  small: boolean;
  rtl: boolean;
  /** the headline's full stop: centre, baseline and size */
  dot: { x: number; y: number; base: number; size: number };
  /** free area for the picture */
  x: number;
  y: number;
  w: number;
  h: number;
  /** where the cable leaves the hero, and how thick it is there */
  tail: number;
  line: number;
}

interface Stroke {
  p: P[];
  w: number | ((u: number) => number);
  closed?: boolean;
  openB?: boolean;
  plug?: number;
  dense?: number;
  tone?: Fn;
  turn?: (u: number) => number;
}

interface View {
  cx: number;
  cy: number;
  /** how much the shape turns with the pointer */
  turn: number;
  /** points below this line never turn */
  only?: number;
  /** depth of the wall behind, and how soft the shadow on it is */
  wall: number;
  soft: number;
}

export interface Shape extends View {
  x: Float32Array;
  y: Float32Array;
  z: Float32Array;
  r: Float32Array;
  t: Float32Array;
  f: Float32Array;
}

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
  capY: number;
  step?: { hi: number; lo: number; m: number; k: number };
}

export const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => t * t * (3 - 2 * t);

const unit = (v: P) => {
  const l = Math.hypot(...v) || 1;
  return v.map((q) => q / l);
};
const dot3 = (a: P, b: P) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const dirOf = (p: P[], i: number) =>
  unit([0, 1, 2].map((k) => p[Math.min(p.length - 1, i + 4)][k] - p[Math.max(0, i - 4)][k]));

let pathEl: SVGPathElement | undefined;
function sample(d: string, n = 120): P[] {
  pathEl ??= document.createElementNS('http://www.w3.org/2000/svg', 'path');
  pathEl.setAttribute('d', d);
  const L = pathEl.getTotalLength();
  return Array.from({ length: n }, (_, i) => {
    const p = pathEl!.getPointAtLength((L * i) / (n - 1));
    return [p.x, p.y, 0];
  });
}

function round(p: P[], k: number, closed?: boolean): P[] {
  const n = p.length;
  return p.map((q, i) => {
    if (!closed && (i === 0 || i === n - 1)) return q;
    const r = closed ? k : Math.min(k, i, n - 1 - i);
    let x = 0;
    let y = 0;
    for (let j = -r; j <= r; j++) {
      const o = p[closed ? (((i + j) % (n - 1)) + (n - 1)) % (n - 1) : i + j];
      x += o[0];
      y += o[1];
    }
    return [x / (2 * r + 1), y / (2 * r + 1), q[2]];
  });
}

/* Digits as single strokes on a 100-unit tall grid: [width, ...[path, closed]] */
type Glyph = [number, ...[string, 1?][]];
const GLYPH: Record<string, Glyph> = {
  '0': [66, ['M33 0C9 0 0 22 0 50C0 78 9 100 33 100C57 100 66 78 66 50C66 22 57 0 33 0', 1]],
  '1': [30, ['M0 22L28 1L28 100']],
  '4': [68, ['M50 100L50 1L0 70L68 70']],
  '5': [60, ['M0 84C7 95 17 100 29 100C48 100 60 85 60 66C60 47 48 34 31 34C22 34 14 37 8 43L13 1L55 1']],
  '9': [60, ['M59 31C59 12 46 0 29.5 0C13 0 0 13 0 31C0 49 13 62 29.5 62C46 62 59 50 59 31', 1], ['M59 31C60 60 50 88 26 100']],
  '%': [
    88,
    ['M74 0L14 100'],
    ['M20 1C7 1 0 10 0 22C0 34 7 43 20 43C33 43 40 34 40 22C40 10 33 1 20 1', 1],
    ['M68 57C55 57 48 66 48 78C48 90 55 99 68 99C81 99 88 90 88 78C88 66 81 57 68 57', 1],
  ],
  '+': [50, ['M0 57L50 57'], ['M25 32L25 82']],
  ',': [12, ['M11 93C13 104 8 114 0 121']],
  '~': [52, ['M0 63C8 47 18 47 26 55C34 63 44 63 52 48']],
};
const GAP = 19;
const widthOf = (s: string) => [...s].reduce((a, c) => a + GLYPH[c][0] + GAP, -GAP);

function number(str: string, x0: number, y0: number, H: number, w: number, mirror: boolean): Stroke[] {
  const s = H / 100;
  const total = widthOf(str) * s;
  const out: Stroke[] = [];
  let x = 0;
  for (const ch of str) {
    const [gw, ...strokes] = GLYPH[ch];
    strokes.forEach(([d, closed], j) => {
      const q = round(sample(d), closed ? 2 : 10, !!closed);
      const p = closed ? q.concat(q.slice(1, 9)) : q;
      const rise = ch === '4' ? w * 1.5 : 0;
      out.push({
        w,
        closed: !!closed,
        p: p.map(([a, b], i) => {
          const px = (a + x) * s;
          return [x0 + (mirror ? total - px : px), y0 + b * s, (ch === '+' && j ? w * 1.2 : 0) + (rise * i) / p.length];
        }),
      });
    });
    x += gw + GAP;
  }
  return out;
}

/** Cubic with matched tangents, so joins never show a corner. */
function link(a: P, ta: P, b: P, tb: P, k = 0.4, n = 90): P[] {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * k;
  return Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    const m = 1 - t;
    return [0, 1, 2].map(
      (j) => m * m * m * a[j] + 3 * m * m * t * (a[j] + ta[j] * L) + 3 * m * t * t * (b[j] - tb[j] * L) + t * t * t * b[j],
    );
  });
}

/** The point of the tangle that is easiest to reach (or leave) without a sharp bend. */
function meet(p: P[], a: number, b: number, q: P, R: number, out: boolean): number {
  let m = 1e12;
  let k = a;
  for (let i = a; i < b; i += 2) {
    const d = [0, 1, 2].map((j) => (out ? q[j] - p[i][j] : p[i][j] - q[j]));
    const c = Math.hypot(...d) + R * 1.5 * (1 - dot3(unit(d), dirOf(p, i)));
    if (c < m) {
      m = c;
      k = i;
    }
  }
  return k;
}

/** Strokes to exactly N points, with radius, tone and how much each point may turn. */
function compose(strokes: Stroke[], A: Layout, view: View): Shape {
  const S: Shape = {
    x: new Float32Array(N),
    y: new Float32Array(N),
    z: new Float32Array(N),
    r: new Float32Array(N),
    t: new Float32Array(N),
    f: new Float32Array(N),
    ...view,
  };
  const arc = strokes.map((s) => {
    let l = 0;
    return s.p.map((b, i) => (i ? (l += Math.hypot(b[0] - s.p[i - 1][0], b[1] - s.p[i - 1][1], b[2] - s.p[i - 1][2])) : 0));
  });
  const len = arc.map((a) => a[a.length - 1]);
  const weight = strokes.map((s, i) => len[i] * (s.dense || 1));
  const sum = weight.reduce((a, b) => a + b, 0);
  const use = N - 2 * (strokes.length - 1);
  const half = Math.PI / 2;
  const CP = 5;
  let i = 0;

  strokes.forEach((s, k) => {
    const last = k === strokes.length - 1;
    const c = last ? N - i : Math.max(13, Math.round((weight[k] / sum) * use));
    const width = (u: number) => (typeof s.w === 'function' ? s.w(u) : s.w) / 2;
    const w0 = width(0);
    const w1 = width(1);
    const capA = !s.closed;
    const capB = !s.closed && !s.openB && !s.plug;
    const at = arc[k];
    const L = len[k];
    let j = 0;
    for (let q = 0; q < c; q++) {
      let d: number;
      if (capA && q < CP) d = w0 * (1 - Math.cos((q / CP) * half));
      else if (capB && c - 1 - q < CP) d = L - w1 * (1 - Math.cos(((c - 1 - q) / CP) * half));
      else {
        const a = capA ? CP : 0;
        const b = capB ? c - 1 - CP : c - 1;
        d = lerp(capA ? w0 : 0, capB ? L - w1 : L, (q - a) / Math.max(1, b - a));
      }
      while (j < at.length - 2 && at[j + 1] < d) j++;
      const t = (d - at[j]) / (at[j + 1] - at[j] || 1);
      const a = s.p[j];
      const b = s.p[j + 1];
      const rest = L - d;
      const u = d / L;
      let r = width(u);
      let tone = s.tone ? s.tone(u, lerp(a[2], b[2], t)) : 0.62;
      if (s.closed) {
        // a closed loop overlaps itself a little and slims down inside the overlap
        const o = (at[s.p.length - 1] - at[s.p.length - 9]) / 2;
        r *= clamp(0.25 + (0.75 * Math.min(d, rest)) / o, 0.25, 1);
      }
      if (s.plug) {
        if (rest < 7) {
          r *= 0.62;
          tone = 2;
        } else if (rest < s.plug) {
          r *= 1.5;
          tone = 2;
        }
        if (rest < 0.5) r = 0;
      }
      if (capA) r *= Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, d / r)) ** 2));
      if (capB) r *= Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, rest / r)) ** 2));
      S.x[i] = lerp(a[0], b[0], t);
      S.y[i] = lerp(a[1], b[1], t);
      S.z[i] = lerp(a[2], b[2], t);
      S.r[i] = r;
      S.t[i] = tone;
      S.f[i] = s.turn ? s.turn(u) : 1;
      i++;
    }
    if (!last) {
      // two invisible points carry the cable to the next stroke
      for (const p of [s.p[s.p.length - 1], strokes[k + 1].p[0]]) {
        S.x[i] = p[0];
        S.y[i] = p[1];
        S.z[i] = p[2];
        S.t[i] = 0.62;
        S.f[i] = 1;
        i++;
      }
    }
  });
  if (!strokes[strokes.length - 1].openB) S.r[N - 1] = 0;
  if (A.rtl) for (let q = 0; q < N; q++) S.x[q] = A.W - S.x[q];
  return A.rtl ? { ...S, cx: A.W - S.cx } : S;
}

const thick = (A: Layout) => A.dot.size * 0.96;

/** A loose, uneven bundle: big loops first, then tighter ones that cross them. */
const knot = (R: number, cx: number, cy: number, turns: number, tilt0: number, tiltF: number, prec: number, rad: number) => (u: number): P => {
  const a = u * turns * Math.PI * 2;
  const tilt = 0.8 + tilt0 * Math.sin(u * tiltF + 0.5);
  const f = u * prec + 0.8 * Math.sin(u * 6.1);
  const q = 0.76 + rad * Math.sin(u * 23 + 1) + 0.1 * Math.sin(u * 41);
  const x = Math.cos(a);
  const y = Math.sin(a) * Math.cos(tilt);
  const z = Math.sin(a) * Math.sin(tilt);
  return [cx + (x * Math.cos(f) - y * Math.sin(f)) * R * q * 1.05, cy + (x * Math.sin(f) + y * Math.cos(f)) * R * q * 0.94, z * R * q];
};

/** Pushes strands apart wherever they would cut through each other, so they really pass over and under. */
function untouch(p: P[], gap: number, rounds = 46) {
  const n = p.length;
  const mid = [0, 1, 2].map((c) => p.reduce((a, q) => a + q[c], 0) / n);
  const spread = () => Math.sqrt(p.reduce((a, q) => a + (q[0] - mid[0]) ** 2 + (q[1] - mid[1]) ** 2 + (q[2] - mid[2]) ** 2, 0) / n);
  const size = spread();
  for (let k = 0; k < rounds; k++) {
    let hit = 0;
    for (let i = 0; i < n; i++) {
      const a = p[i];
      for (let j = i + 12; j < n; j++) {
        const b = p[j];
        const dz = b[2] - a[2];
        if (dz > gap || dz < -gap) continue;
        const dx = b[0] - a[0];
        if (dx > gap || dx < -gap) continue;
        const dy = b[1] - a[1];
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 >= gap * gap) continue;
        const d = Math.sqrt(d2) || 1;
        const f = ((gap - d) / d) * 0.32;
        // mostly along the line of sight, so the drawing stays the same
        a[0] -= dx * f * 0.5;
        b[0] += dx * f * 0.5;
        a[1] -= dy * f * 0.5;
        b[1] += dy * f * 0.5;
        const z = (dz || (i % 2 ? 1 : -1)) * f + (dz < 0 ? -1 : 1) * (gap - d) * 0.22;
        a[2] -= z;
        b[2] += z;
        hit++;
      }
    }
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 1; i < n - 1; i++) for (let c = 0; c < 3; c++) p[i][c] = p[i][c] * 0.5 + (p[i - 1][c] + p[i + 1][c]) * 0.25;
    }
    // smoothing shrinks the bundle a little each round; keep its size
    const g = size / spread();
    for (const q of p) for (let c = 0; c < 3; c++) q[c] = mid[c] + (q[c] - mid[c]) * g;
    if (!hit) break;
  }
  return p;
}

/** Smooth curve through points, `per` steps between each pair. */
function spline(p: P[], per: number): P[] {
  const o: P[] = [];
  for (let k = 0; k < p.length - 1; k++) {
    const a = p[k - 1] ?? p[k];
    const b = p[k];
    const c = p[k + 1];
    const d = p[k + 2] ?? c;
    for (let i = 0; i < per; i++) {
      const t = i / per;
      o.push([0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
    }
  }
  o.push(p[p.length - 1]);
  return o;
}

/** Shade of blue the cable has when it leaves the hero; the line down the page starts with the same one. */
const TAIL = 0.46;

/** Turns, start angle, tilt speed and wobble: picked by eye from many tangles. */
const KNOT = [8.6, 2.1, 14, 7, 0.2];

export function tangle(A: Layout): Shape {
  const R = Math.min(A.w * 0.53, A.h * 0.52);
  const cx = A.x + A.w * 0.5;
  const cy = A.y + A.h * 0.48;
  const [turns, t0, tf, pr, rq] = KNOT;
  const k = knot(R, cx, cy, turns, t0, tf, pr, rq);
  const w = thick(A);
  const fat = w * (A.small ? 1.2 : 1.4);
  const C = 376;
  const p = spline(untouch(Array.from({ length: C }, (_, j) => k(j / (C - 1))), fat * 1.12), 4);
  const M = p.length;
  const d = A.dot;
  const a0 = A.small ? [d.x, d.y + d.size / 2, 0] : [d.x - d.size / 2, d.y, 0];
  const ta = A.small ? [0, -1, 0] : [1, 0, 0];
  const b0 = [A.tail, A.small ? A.y + A.h * 1.12 : A.H - 24, 0];
  const i0 = meet(p, 4, (M * 0.17) | 0, a0, R, false);
  const i1 = meet(p, (M * 0.83) | 0, M - 5, b0, R, true);
  const head = link(a0, ta, p[i0], dirOf(p, i0), 0.5).slice(0, -1);
  const tail = link(p[i1], dirOf(p, i1), b0, [0, 1, 0], 0.45).slice(1);
  tail.push([A.tail, A.H + 40, 0]);
  return compose(
    [
      {
        p: head.concat(p.slice(i0, i1 + 1), tail),
        w: (u) => lerp(lerp(w, fat, smooth(clamp(u / 0.14))), A.line, smooth(clamp((u - 0.78) / 0.22))),
        // blue grades: the shade drifts along the length and deepens away from the light
        tone: (u, z) => lerp(clamp(0.5 + 0.26 * Math.sin(u * 15 + 0.6) + (z / R) * 0.24, 0.06, 0.98), u < 0.5 ? 0.62 : TAIL, Math.max(clamp(1 - u / 0.04), clamp((u - 0.86) / 0.1))),
        turn: (u) => smooth(clamp(u / 0.07)) * smooth(clamp((1 - u) / 0.09)),
        openB: true,
      },
    ],
    A,
    { cx, cy, turn: 1, wall: -R * 0.86, soft: A.small ? 10 : 17 },
  );
}

/** What is left once scrolling has pulled the tangle straight. */
export function straight(A: Layout): Shape {
  const d = A.dot;
  const a0 = A.small ? [d.x, d.y + d.size / 2, 0] : [d.x - d.size / 2, d.y, 0];
  const p = A.small
    ? link(a0, [0, -1, 0], [A.tail, A.y + A.h * 0.98, 0], [0, 1, 0], 1.1, 200)
    : link(a0, [1, 0, 0], [A.tail, A.H * 0.86, 0], [0, 1, 0], 0.62, 200);
  p.push([A.tail, A.H + 40, 0]);
  const w = thick(A);
  return compose([{ p, w: (u) => lerp(w, A.line, smooth(clamp(u / 0.6))), tone: (u) => lerp(0.62, TAIL, smooth(clamp(u / 0.7))), turn: () => 0, openB: true }], A, {
    cx: A.x + A.w * 0.5,
    cy: A.y + A.h * 0.48,
    turn: 0,
    wall: -26,
    soft: 7,
  });
}

/** The cable writes the number, then carries on into the work (or down the bill). */
export function figure(A: Layout, id: CaseId, value: string): { shape: Shape; box: Box } {
  const uw = widthOf(value) / 100;
  const d = A.dot;
  const w = thick(A);
  const H = A.small ? Math.min((A.w * 0.86) / uw, A.h * 0.25) : Math.min((A.w * 0.94) / uw, 176);
  const nw = Math.max(A.small ? 9 : w, H * 0.125);
  const x = A.small ? A.x + (A.w - uw * H) / 2 : A.x + Math.max(14, (A.w - uw * H) * 0.3);
  const base = A.small ? A.y + H + 4 : d.base;
  const y = base - H;
  const strokes = number(value, x, y, H, nw, A.rtl);
  const stop: Stroke = { w: d.size * 0.98, p: [[d.x - d.size * 0.49, d.y, 0], [d.x + d.size * 0.49, d.y, 0]], turn: () => 0 };

  const sy = base + (A.small ? 26 : 64);
  const room = A.small ? A.y + A.h * 0.79 - 22 - sy : Math.min(A.H - sy - 112, 350);
  const sw = Math.min(room * 1.6, A.w * (A.small ? 0.74 : 0.82));
  const sh = sw / 1.6;
  const sx = A.small ? A.x + 8 : A.x + Math.max(0, (A.w - sw) * 0.06);
  const box: Box = { x: sx, y: sy, w: sw, h: sh, capY: sy + sh + (A.small ? 10 : 18) };
  const T = A.tail;
  let cable: Stroke;
  if (id === 'aws') {
    const lo = sy + sh * 0.1;
    const hi = sy + sh * (1 - 0.9 * 0.51);
    const m = sx + sw * 0.46;
    const k = sw * 0.075;
    cable = {
      w: A.line,
      p: round(sample(`M${sx} ${lo}L${m - k} ${lo}C${m} ${lo} ${m} ${hi} ${m + k} ${hi}L${T - 34} ${hi}Q${T} ${hi} ${T} ${hi + 34}V${A.H + 40}`, 300), 2),
      turn: () => 0,
      tone: () => TAIL,
      dense: 1.1,
      openB: true,
    };
    box.step = { hi: hi - sy, lo: lo - sy, m: m - sx, k };
  } else {
    const ex = sx + sw;
    const ey = sy + sh * 0.62;
    const g = Math.min(56, Math.max(30, T - ex) * 0.6);
    cable = {
      w: A.line,
      plug: A.small ? 20 : 34,
      dense: 1.5,
      turn: () => 0,
      tone: () => TAIL,
      p: sample(`M${T} ${A.H + 40}V${ey + g}Q${T} ${ey} ${T - g} ${ey}H${ex - 7}`, 220),
    };
  }
  const shape = compose([stop, ...strokes, cable], A, {
    cx: x + (uw * H) / 2,
    cy: y + H / 2,
    turn: 0.35,
    only: y + H * 1.3,
    wall: -nw * 1.5,
    soft: A.small ? 4 : 7,
  });
  if (A.rtl) box.x = A.W - box.x - box.w;
  return { shape, box };
}
