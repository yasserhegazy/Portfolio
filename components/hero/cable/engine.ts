import { N, clamp, figure, lerp, smooth, straight, tangle, type Box, type CaseId, type Layout, type Shape } from './shapes';
import { STRIDE, fill, type Palette, type Renderer, type Scene } from './points';
import { createGL } from './gl';
import { tailOf } from '@/components/cable/tail';

export interface CableElements {
  hero: HTMLElement;
  stage: HTMLElement;
  /** the text column */
  text: HTMLElement;
  /** the headline's full stop */
  dot: HTMLElement;
}

export interface CableOptions {
  rtl: boolean;
  still: boolean;
  onBox(box: Box, layout: Layout): void;
  /** the light has reached the end of the cable */
  onArrive(id: CaseId): void;
}

export interface Cable {
  show(id: CaseId | null, value?: string): void;
  relayout(): void;
  destroy(): void;
}

const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

const DARK: Palette = { ramp: [hex('#173a9c'), hex('#3b7cf2'), hex('#9ccbff')], metal: hex('#d5deec'), bg: hex('#0a0e17'), ice: hex('#e8f3ff'), lit: 0 };
const LIGHT: Palette = { ramp: [hex('#1a3fb4'), hex('#2f6df0'), hex('#8fbdfb')], metal: hex('#8b9bb3'), bg: hex('#f8fafc'), ice: hex('#ffffff'), lit: 1 };

function measure(el: CableElements, rtl: boolean): Layout {
  const B = el.hero.getBoundingClientRect();
  const W = el.hero.clientWidth;
  const H = el.hero.clientHeight;
  const small = W < 1024;
  const range = document.createRange();
  range.selectNodeContents(el.dot);
  const r = range.getBoundingClientRect();
  const style = getComputedStyle(el.dot);
  const g = document.createElement('canvas').getContext('2d')!;
  g.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const m = g.measureText('.');
  const size = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  const probe = document.createElement('i');
  probe.style.cssText = 'display:inline-block;width:0;height:0';
  el.dot.append(probe);
  const base = probe.getBoundingClientRect().bottom - B.top;
  probe.remove();
  const px = r.left - B.left + (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2;
  const dot = { x: rtl ? W - px : px, y: base - m.actualBoundingBoxAscent + size / 2, base, size };
  const T = el.text.getBoundingClientRect();
  const start = rtl ? B.right - T.right : T.left - B.left;
  const tail = tailOf(W);
  if (small) return { W, H, small, rtl, dot, x: 20, y: 10, w: W - 40, h: T.top - B.top - 4, tail: tail.x, line: tail.line };
  const x = Math.max(dot.x + dot.size * 1.6, start + 512) + 26;
  return { W, H, small, rtl, dot, x, y: 20, w: tail.x - x - 8, h: H - 40, tail: tail.x, line: tail.line };
}

export function mountCable(el: CableElements, opt: CableOptions): Cable {
  const { hero, stage } = el;
  const still = opt.still;
  let ren: Renderer;
  let A = measure(el, opt.rtl);
  let pick: CaseId | null = null;
  let value = '';
  let to: Shape;
  let from: Shape;
  let clean: Shape;
  let raf = 0;
  let last = 0;
  let seen = true;
  let dead = false;
  let t0 = 0;
  let dur = 0;
  let grow0 = 0;
  let growing = !still;
  let pulse0 = -1;
  let arrived = true;
  const ptr = { x: 0, y: 0 };
  const rot = { x: 0, y: 0 };
  let pull = 0;
  let pullTo = 0;
  const off = { x: 0, y: 0, vx: 0, vy: 0 };
  let hold = { i: 0, x: 0, y: 0, down: false };

  const X = new Float32Array(N);
  const Y = new Float32Array(N);
  const Z = new Float32Array(N);
  const R = new Float32Array(N);
  const T = new Float32Array(N);
  const G = new Float32Array(N);
  const pts = new Float32Array(N * STRIDE);
  const E = new Float32Array(N);
  const P = new Float64Array(N + 1);

  /** Irons out kinks where the pulled part meets the tangled part. */
  const iron = (V: Float32Array) => {
    for (let i = 0; i < N; i++) P[i + 1] = P[i] + V[i];
    for (let i = 0; i < N; i++) {
      const k = Math.min(34, i, N - 1 - i);
      if (E[i] > 0 && k) V[i] += ((P[i + k + 1] - P[i - k]) / (2 * k + 1) - V[i]) * E[i];
    }
  };

  /** The intro has reached the bottom edge: the line down the page may show. */
  const out = () => hero.parentElement?.classList.add('cable-out');

  const wake = () => {
    if (!raf && seen && !dead) raf = requestAnimationFrame(tick);
    stage.dataset.busy = raf ? '1' : '0';
  };

  /** How far scrolling has pulled the tangle out. */
  const readPull = () => {
    const top = -hero.getBoundingClientRect().top;
    return still ? 0 : clamp((top - 12) / (A.small ? A.h * 0.9 : A.H * 0.7));
  };

  const a = [0, 0, 0];
  const b = [0, 0, 0];
  const turn = (S: Shape, i: number, spin: number, o: number[]) => {
    const x = S.x[i] - S.cx;
    const y = S.y[i] - S.cy;
    const z = S.z[i];
    if (S.only && S.y[i] > S.only) {
      o[0] = S.x[i];
      o[1] = S.y[i];
      o[2] = z;
      return;
    }
    const f = S.f[i] * S.turn;
    const ax = rot.x * f + (S.turn === 1 ? spin * S.f[i] : 0);
    const ay = rot.y * f;
    const sx = Math.sin(ax);
    const cx = Math.cos(ax);
    const sy = Math.sin(ay);
    const cy = Math.cos(ay);
    const z1 = z * cx - x * sx;
    o[0] = S.cx + x * cx + z * sx;
    o[1] = S.cy + y * cy + z1 * sy;
    o[2] = z1 * cy - y * sy;
  };

  function tick(now: number) {
    raf = 0;
    const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
    last = now;
    let live = false;
    const p = dur ? clamp((now - t0) / dur) : 1;
    const g = growing ? clamp((now - grow0) / 2200) : 1;
    if (g >= 1 && growing) {
      growing = false;
      out();
    }
    if (p < 1 || g < 1) live = true;

    const ease = 1 - Math.pow(0.0006, dt);
    for (const k of ['x', 'y'] as const) {
      rot[k] += (ptr[k] - rot[k]) * ease * 0.7;
      if (Math.abs(ptr[k] - rot[k]) > 0.002) live = true;
    }
    pullTo = pick ? 0 : readPull();
    pull += (pullTo - pull) * Math.min(1, ease * 1.6);
    if (Math.abs(pullTo - pull) > 0.0008) live = true;
    else pull = pullTo;
    if (!hold.down) {
      off.vx += (-210 * off.x - 17 * off.vx) * dt;
      off.vy += (-210 * off.y - 17 * off.vy) * dt;
      off.x += off.vx * dt;
      off.y += off.vy * dt;
      if (Math.abs(off.x) + Math.abs(off.y) + (Math.abs(off.vx) + Math.abs(off.vy)) * 0.05 > 0.3) live = true;
      else off.x = off.y = off.vx = off.vy = 0;
    }

    // a pulse of light runs to the end of the cable, then the screen switches on
    let head = -1;
    if (pulse0 >= 0) {
      const q = (now - pulse0) / 900;
      if (q < 1.12) {
        live = true;
        head = q * N;
      } else pulse0 = -1;
      if (q >= 0.97 && !arrived) {
        arrived = true;
        if (pick) opt.onArrive(pick);
      }
    }

    const tangled = to.turn === 1;
    const unwound = 1 - inOut(g);
    const spin = unwound * 1.25 + (tangled ? pull * 2.6 : 0);
    const shown = g < 1 ? 1 - Math.pow(1 - g, 2) : 1;
    const F = A.small ? 900 : 1250;
    const pulling = tangled && pull > 0;

    for (let i = 0; i < N; i++) {
      const u = i / N;
      turn(to, i, spin, b);
      let x = b[0];
      let y = b[1];
      let z = b[2];
      let r = to.r[i];
      let t = to.t[i];
      if (pulling) {
        // the far end is pulled first, the loops nearest the headline go last
        const e = inOut(clamp(pull * 1.55 - (1 - u) * 0.55));
        x = lerp(x, clean.x[i], e);
        y = lerp(y, clean.y[i], e);
        z = lerp(z, clean.z[i], e);
        r = lerp(r, clean.r[i], smooth(e));
        t = lerp(t, clean.t[i], e);
        E[i] = Math.min(1, 5 * e * (1 - e));
      }
      if (p < 1) {
        const l = inOut(clamp((p - u * 0.34) / 0.66));
        const s = Math.sin(l * Math.PI);
        turn(from, i, 0, a);
        x = lerp(a[0], x, l) + s * 46 * Math.sin(i * 0.017 + 1);
        y = lerp(a[1], y, l) + s * 46 * Math.cos(i * 0.021);
        z = lerp(a[2], z, l) + s * 130 * Math.sin(i * 0.013);
        // thread that only joins two strokes is gone before the cable spreads out
        r = to.r[i] === 0 ? from.r[i] * (1 - smooth(clamp(l * 2.6))) : from.r[i] === 0 ? r * smooth(clamp(l * 2.6 - 1.6)) : lerp(from.r[i], r, smooth(l));
        if (r < 1.4) r = 0;
        t = lerp(from.t[i], t, l);
      }
      let glow = 0;
      if (shown < 1) {
        const left = (shown * 1.01 - u) * N * 5;
        r *= left <= 0 ? 0 : Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, left / (r * 1.2 || 1))) ** 2));
        if (left > 0) glow = Math.exp(-left / 190) * 0.85;
      }
      if (off.x || off.y) {
        const e = Math.exp(-(((i - hold.i) / 26) ** 2));
        x += off.x * e;
        y += off.y * e;
        z += Math.hypot(off.x, off.y) * 0.5 * e;
      }
      if (head >= 0) {
        const k = head - i;
        glow = Math.max(glow, k > 0 ? Math.exp(-k / 46) : Math.exp(k / 9));
      }
      X[i] = x;
      Y[i] = y;
      Z[i] = z;
      R[i] = r;
      T[i] = t;
      G[i] = glow;
    }
    if (pulling) {
      iron(X);
      iron(Y);
      iron(Z);
    }
    const tailX = A.rtl ? A.W - A.tail : A.tail;
    for (let i = 0; i < N; i++) {
      // perspective: near loops are larger and thicker than far ones
      const s = F / (F - Math.min(Z[i], F * 0.6));
      X[i] = to.cx + (X[i] - to.cx) * s;
      Y[i] = to.cy + (Y[i] - to.cy) * s;
      R[i] *= s;
      // the end always leaves the hero exactly where the line down the page begins
      if (pulling && i > N * 0.7) X[i] = lerp(X[i], tailX, smooth(clamp((Y[i] - A.H + 150) / 120)));
    }
    fill(pts, X, Y, Z, R, T, G);

    const e = inOut(p);
    const w0 = p < 1 ? lerp(from.wall, to.wall, e) : to.wall;
    const s0 = p < 1 ? lerp(from.soft, to.soft, e) : to.soft;
    const q = tangled ? smooth(pull) : 0;
    const lx = -0.42 + rot.x * 0.45;
    const ly = -0.64 + rot.y * 0.4;
    const ll = Math.hypot(lx, ly, 0.66);
    const scene: Scene = {
      light: [lx / ll, ly / ll, 0.66 / ll],
      shear: [lx * 0.6, ly * 0.56],
      wall: lerp(w0, clean.wall, q),
      soft: lerp(s0, clean.soft, q),
      shade: isLight() ? 0.2 : 0.66,
      depth: Math.min(A.w, A.h) * 0.62,
    };
    if (!ren.draw(pts, scene)) live = true;
    if (live) wake();
    else stage.dataset.busy = '0';
  }

  const isLight = () => document.documentElement.classList.contains('light');
  const theme = () => {
    ren.theme(isLight() ? LIGHT : DARK);
    wake();
  };

  const target = () => {
    if (!pick) return tangle(A);
    const f = figure(A, pick, value);
    opt.onBox(f.box, A);
    return f.shape;
  };

  ren = createGL(stage) ?? (undefined as unknown as Renderer);
  const boot = (r: Renderer) => {
    if (dead) return r.destroy();
    ren = r;
    ren.size(A.W, A.H, A.small, devicePixelRatio || 1);
    clean = straight(A);
    to = from = target();
    hero.classList.add('cable-on');
    pull = readPull();
    if (pull > 0.4) growing = false;
    if (!growing) out();
    grow0 = last = performance.now() + 120;
    theme();
  };
  let started = false;
  if (ren) {
    started = true;
    boot(ren);
  } else {
    void import('./soft').then(({ createSoft }) => {
      if (dead) return;
      started = true;
      boot(createSoft(stage, () => wakeIfBusy()));
    });
  }
  const wakeIfBusy = () => {
    if (stage.dataset.busy === '1') wake();
  };

  /* pointer: the tangle leans, the light follows, and a strand can be pulled */
  const near = (e: PointerEvent) => {
    const B = hero.getBoundingClientRect();
    const x = e.clientX - B.left;
    const y = e.clientY - B.top;
    let m = 1e9;
    let k = 0;
    for (let i = 0; i < N; i++) {
      if (R[i] <= 2) continue;
      const d = (X[i] - x) ** 2 + (Y[i] - y) ** 2 - Z[i] * 0.5;
      if (d < m) {
        m = d;
        k = i;
      }
    }
    return { i: k, d: Math.hypot(X[k] - x, Y[k] - y), x, y };
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || !started) return;
    if (hold.down) {
      off.x = e.clientX - hold.x;
      off.y = e.clientY - hold.y;
      return wake();
    }
    const q = near(e);
    hero.classList.toggle('cable-grab', q.d < 44 && !(e.target as Element).closest('a,button,h1,p'));
    if (still) return;
    const mid = A.rtl ? 1 - 0.62 : 0.62;
    ptr.x = (q.x / A.W - mid) * 0.95;
    ptr.y = -(q.y / A.H - 0.5) * 0.6;
    wake();
  };
  const onDown = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || !hero.classList.contains('cable-grab') || (e.target as Element).closest('a,button')) return;
    const q = near(e);
    if (q.d > 90) return;
    hold = { i: q.i, x: e.clientX, y: e.clientY, down: true };
    off.vx = off.vy = 0;
    hero.setPointerCapture(e.pointerId);
    hero.classList.add('cable-pull');
  };
  const onMouseDown = (e: MouseEvent) => {
    if (hold.down) e.preventDefault();
  };
  const onUp = () => {
    if (!hold.down) return;
    hold.down = false;
    hero.classList.remove('cable-pull');
    if (still) off.x = off.y = 0;
    last = performance.now();
    wake();
  };
  hero.addEventListener('pointermove', onMove);
  hero.addEventListener('pointerdown', onDown);
  hero.addEventListener('mousedown', onMouseDown);
  hero.addEventListener('pointerup', onUp);
  hero.addEventListener('pointercancel', onUp);

  // Scrolling wakes the loop through the observer, so there is no scroll listener.
  const io = new IntersectionObserver(
    ([e]) => {
      seen = e.isIntersecting;
      if (!started) return;
      if (seen) wake();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
        stage.dataset.busy = '0';
      }
    },
    { threshold: Array.from({ length: 101 }, (_, i) => i / 100) },
  );
  io.observe(hero);

  const mo = new MutationObserver(() => started && theme());
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  const relayout = () => {
    if (!started) return;
    const prev = A;
    A = measure(el, opt.rtl);
    if (prev.W !== A.W || prev.H !== A.H) ren.size(A.W, A.H, A.small, devicePixelRatio || 1);
    clean = straight(A);
    to = from = target();
    dur = 0;
    ren.theme(isLight() ? LIGHT : DARK);
    wake();
  };
  let timer = 0;
  let size = `${hero.clientWidth}x${hero.clientHeight}`;
  const ro = new ResizeObserver(() => {
    const now = `${hero.clientWidth}x${hero.clientHeight}`;
    if (now === size) return;
    size = now;
    clearTimeout(timer);
    timer = window.setTimeout(relayout, 90);
  });
  ro.observe(hero);

  return {
    show(id, v = '') {
      if (id === pick) return;
      pick = id;
      value = v;
      if (!started) return;
      growing = false;
      out();
      const next = target();
      from = to;
      // leave from where the cable is now, even if scrolling has pulled it part of the way
      if (pull > 0.02 && from.turn === 1) {
        const k = { ...from, x: from.x.slice(), y: from.y.slice(), z: from.z.slice(), r: from.r.slice() };
        for (let i = 0; i < N; i++) {
          const e = inOut(clamp(pull * 1.55 - (1 - i / N) * 0.55));
          k.x[i] = lerp(k.x[i], clean.x[i], e);
          k.y[i] = lerp(k.y[i], clean.y[i], e);
          k.z[i] = lerp(k.z[i], clean.z[i], e);
          k.r[i] = lerp(k.r[i], clean.r[i], e);
        }
        from = k;
      }
      to = next;
      pull = id ? 0 : pull;
      dur = still ? 0 : 1500;
      t0 = last = performance.now();
      arrived = !id;
      pulse0 = -1;
      if (id) {
        if (still) {
          arrived = true;
          opt.onArrive(id);
        } else pulse0 = t0 + 760;
      }
      wake();
    },
    relayout,
    destroy() {
      dead = true;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      io.disconnect();
      mo.disconnect();
      ro.disconnect();
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerdown', onDown);
      hero.removeEventListener('mousedown', onMouseDown);
      hero.removeEventListener('pointerup', onUp);
      hero.removeEventListener('pointercancel', onUp);
      hero.classList.remove('cable-on', 'cable-grab', 'cable-pull');
      if (started) ren.destroy();
    },
  };
}
