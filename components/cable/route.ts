import { tailOf } from './tail';

/** One point of a cable: where it is, how long the cable is there, and the page depth that uncovers it. */
export interface Point {
  x: number;
  y: number;
  len: number;
  at: number;
}

export interface Piece {
  pts: Point[];
  width: number;
  /** short stretch drawn again on top, where a loop passes over itself */
  over?: boolean;
  /** metal end that travels with the tip */
  plug?: boolean;
}

/** A spot that switches something on when the cable gets there. */
export interface Contact {
  el: HTMLElement;
  y: number;
}

export interface Route {
  pieces: Piece[];
  contacts: Contact[];
}

type XY = [number, number];

const cubic = (a: XY, b: XY, c: XY, d: XY, n: number): XY[] =>
  Array.from({ length: n }, (_, i) => {
    const t = (i + 1) / n;
    const m = 1 - t;
    return [0, 1].map((k) => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]) as XY;
  });

/** Draws a cable with straight runs, round corners and loose loops. */
class Pen {
  pts: Point[] = [];
  overs: [number, number][] = [];
  private len = 0;

  constructor(x: number, y: number, at = y) {
    this.pts.push({ x, y, len: 0, at });
  }
  get end() {
    return this.pts[this.pts.length - 1];
  }
  add(p: XY[], at?: (t: number) => number) {
    const from = this.len;
    const start = this.pts.length;
    for (const [x, y] of p) {
      const e = this.end;
      this.len += Math.hypot(x - e.x, y - e.y);
      this.pts.push({ x, y, len: this.len, at: y });
    }
    const total = this.len - from || 1;
    for (let i = start; i < this.pts.length; i++) {
      const q = this.pts[i];
      q.at = Math.max(this.pts[i - 1].at, at ? at((q.len - from) / total) : q.y);
    }
    return this;
  }
  /** The page depth at which a straight run down the gutter x gets to height y. */
  atY(x: number, y: number) {
    for (let i = 1; i < this.pts.length; i++) {
      const a = this.pts[i - 1];
      const b = this.pts[i];
      if (Math.abs(a.x - x) < 0.5 && Math.abs(b.x - x) < 0.5 && y >= a.y && y <= b.y) return a.at + ((b.at - a.at) * (y - a.y)) / (b.y - a.y || 1);
    }
    return y;
  }
  down(y: number) {
    // small steps near the top, where the tip moves at a changing speed
    const p: XY[] = [];
    for (let q = this.end.y + 60; q < y - 30 && q < innerHeight * 2; q += 60) p.push([this.end.x, q]);
    return this.add([...p, [this.end.x, y]]);
  }
  /** Across the page at height y, then down again. The sideways part is spread over some scrolling. */
  cross(x: number, y: number, r: number, spread: number, loops: { t: number; r: number; up: boolean }[] = []) {
    const from = this.end.x;
    const dir = Math.sign(x - from) || 1;
    if (y - r > this.end.y) this.down(y - r);
    const e = this.end;
    const p: XY[] = cubic([e.x, e.y], [from, y - r * 0.45], [from + dir * r * 0.45, y], [from + dir * r, y], 9);
    const marks: [number, number, number][] = [];
    for (const l of loops) {
      const c = from + (x - from) * l.t;
      const s = l.up ? -1 : 1;
      const q = (a: number, b: number): XY => [c + dir * a * l.r, y + s * b * l.r];
      p.push(q(-2.5, 0));
      const i0 = p.length;
      p.push(
        ...cubic(q(-2.5, 0), q(-1, 0), q(1.12, -0.05), q(1.12, 1.02), 14),
        ...cubic(q(1.12, 1.02), q(1.12, 1.62), q(0.6, 2), q(0.02, 2), 10),
        ...cubic(q(0.02, 2), q(-0.6, 2), q(-1.12, 1.62), q(-1.12, 1.02), 10),
        ...cubic(q(-1.12, 1.02), q(-1.12, -0.05), q(1, 0), q(2.5, 0), 14),
      );
      marks.push([this.pts.length + i0, this.pts.length + p.length, l.r]);
    }
    p.push([x - dir * r, y], ...cubic([x - dir * r, y], [x - dir * r * 0.45, y], [x, y + r * 0.45], [x, y + r], 9));
    const a0 = this.end.at;
    this.add(p, (t) => a0 + t * (spread + 2 * r));
    for (const [a, b, lr] of marks) {
      const hit = this.crossing(a, b);
      if (hit) this.overs.push([hit - lr * 0.62, hit + lr * 0.62]);
    }
    return this;
  }
  /** Length at which the stretch a..b passes over itself. */
  private crossing(a: number, b: number): number | null {
    const P = this.pts;
    for (let i = a; i < b - 3; i++) {
      for (let j = b - 2; j > i + 2; j--) {
        const p = P[i];
        const q = P[i + 1];
        const r = P[j];
        const s = P[j + 1];
        if (!s) continue;
        const d = (q.x - p.x) * (s.y - r.y) - (q.y - p.y) * (s.x - r.x);
        if (Math.abs(d) < 1e-6) continue;
        const t = ((r.x - p.x) * (s.y - r.y) - (r.y - p.y) * (s.x - r.x)) / d;
        const u = ((r.x - p.x) * (q.y - p.y) - (r.y - p.y) * (q.x - p.x)) / d;
        if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return r.len + (s.len - r.len) * u;
      }
    }
    return null;
  }
  /** The stretch between two lengths, as its own line. */
  slice(a: number, b: number): Point[] {
    const at = (l: number): Point => {
      const k = Math.max(1, this.pts.findIndex((p) => p.len >= l));
      const p = this.pts[k - 1];
      const q = this.pts[k];
      const t = (l - p.len) / (q.len - p.len || 1);
      return { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, len: l, at: p.at + (q.at - p.at) * t };
    };
    return [at(a), ...this.pts.filter((p) => p.len > a && p.len < b), at(b)];
  }
}

/** Position inside the page wrapper, ignoring entrance animations that shift things a little. */
function place(el: HTMLElement, root: HTMLElement) {
  let x = 0;
  let y = 0;
  let e: HTMLElement | null = el;
  while (e && e !== root) {
    x += e.offsetLeft;
    y += e.offsetTop;
    e = e.offsetParent as HTMLElement | null;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

/**
 * Hero, past every job, into WAKIB, out again, down past the work and skills, into
 * Contact. Two loose loops on the first crossing, one on the next, then none: the
 * mess gets tidier the further you read. Worked out left to right, mirrored for Arabic.
 */
export function plan(root: HTMLElement, rtl: boolean): Route | null {
  const W = root.offsetWidth;
  const q = (s: string) => root.querySelector<HTMLElement>(s);
  const box = (el: HTMLElement) => {
    const b = place(el, root);
    return rtl ? { ...b, x: W - b.x - b.w } : b;
  };
  const els = ['#home', '#experience', '#wakib', '#workflow', '#testimonials', '#contact', '[data-cable="frame"]', '[data-cable="panel"]'].map(q);
  if (els.some((e) => !e)) return null;
  const [home, exp, , flow, says, contact, frameEl, panelEl] = els as HTMLElement[];
  const b = { home: box(home), exp: box(exp), flow: box(flow), says: box(says), contact: box(contact), frame: box(frameEl), panel: box(panelEl) };

  const { x: R, line } = tailOf(W);
  const L = W - R;
  const wide = W >= 1024;
  const spread = innerHeight * 0.24;
  const r = wide ? 30 : 14;
  const contacts: Contact[] = [];
  const pieces: Piece[] = [];

  const one = new Pen(R, b.home.y + b.home.h - 2);
  one.cross(L, b.exp.y + (wide ? 70 : 43), wide ? 34 : 18, spread, [
    { t: wide ? 0.3 : 0.3, r: wide ? 31 : 15, up: true },
    { t: wide ? 0.47 : 0.62, r: wide ? 20 : 11, up: true },
  ]);
  if (b.frame.x - L >= 40) {
    const y = b.frame.y + b.frame.h * 0.46;
    const c = 22;
    one.down(y - c).add(cubic([L, y - c], [L, y - c * 0.45], [L + c * 0.45, y], [L + c, y], 9)).add([[b.frame.x + 5, y]], (t) => y + t * 70);
    contacts.push({ el: frameEl, y: one.end.at });
  } else {
    const y = b.frame.y - 27;
    const x = b.frame.x + 44;
    one.cross(x, y, 11, 60);
    one.add([[x, b.frame.y + 4]], (t) => one.end.at + t * 10);
    contacts.push({ el: frameEl, y: one.end.at });
  }
  const branches: Piece[] = [];
  for (const el of root.querySelectorAll<HTMLElement>('[data-cable="job"]')) {
    const m = box(el);
    const y = m.y + m.h / 2;
    const gap = m.x - L;
    const d = Math.min(26, gap * 0.8);
    // a branch waits for the main cable to reach it
    const from = one.atY(L, y - d);
    const pen = new Pen(L, y - d, from);
    pen.add(cubic([L, y - d], [L, y - d * 0.3], [L + gap * 0.25, y], [m.x + 3, y], 14), (t) => from + t * 46);
    branches.push({ pts: pen.pts, width: line * 0.6 });
    contacts.push({ el, y: from + 46 });
  }
  pieces.push(...branches, { pts: one.pts, width: line, plug: true });
  for (const [s, e] of one.overs) pieces.push({ pts: one.slice(s, e), width: line, over: true });

  // out of the other side of WAKIB
  const grid = frameEl.closest<HTMLElement>('[data-cable="grid"]')!;
  const g = box(grid);
  const beside = box(grid.lastElementChild as HTMLElement);
  const below = box(grid.nextElementSibling as HTMLElement);
  const stacked = beside.y >= b.frame.y + b.frame.h;
  const run = stacked ? (b.frame.y + b.frame.h + beside.y) / 2 : (g.y + g.h + below.y) / 2;
  const two = new Pen(b.frame.x + b.frame.w - (wide ? 64 : 48), b.frame.y + b.frame.h - 6);
  two.cross(R, run, stacked ? 13 : 24, spread * 0.6);
  two.cross(L, b.flow.y, r, spread, [{ t: 0.4, r: wide ? 36 : 18, up: false }]);
  two.cross(R, b.says.y, r, spread);
  const px = b.panel.x + b.panel.w * (wide ? 0.76 : 0.5);
  two.cross(px, (b.contact.y + b.panel.y) / 2 - (wide ? 30 : 16), r, spread * 0.8);
  two.add([[px, b.panel.y + 5]], (t) => two.end.at + t * 30);
  contacts.push({ el: panelEl, y: two.end.at });
  pieces.push({ pts: two.pts, width: line, plug: true });
  for (const [s, e] of two.overs) pieces.push({ pts: two.slice(s, e), width: line, over: true });

  if (rtl) {
    // every piece owns its points, except the overlaps, which share some
    const done = new Set<Point>();
    for (const k of pieces.flatMap((p) => p.pts)) {
      if (done.has(k)) continue;
      done.add(k);
      k.x = W - k.x;
    }
  }
  return { pieces, contacts };
}
