import { N } from './shapes';
import { STRIDE, type Palette, type Scene } from './points';

type Box = [number, number, number, number];
/** A finished piece of the picture. */
export type Piece = { box: Box; data: Uint32Array } | null;

const join = (a: Box | null, b: Box | null): Box | null =>
  a && b ? [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])] : a || b;

type Canvas2D = HTMLCanvasElement | OffscreenCanvas;
const PI = Math.PI;

// Powers and waves are looked up instead of worked out for every pixel.
const Q = 1024;
const table = (f: (x: number) => number) => Float32Array.from({ length: Q + 2 }, (_, i) => f(i / Q));
const YARN = table((x) => 0.6 + 0.4 * Math.pow(Math.max(0, Math.sin(x * PI)), 0.6));
const ROUND = table((x) => 0.72 + 0.28 * Math.sin(x * PI));
const TILT = table((x) => Math.cos(x * PI) * 0.62 * Math.SQRT1_2);
const SHINE = table((x) => Math.pow(x, 22) * 0.34);
const METAL = table((x) => Math.pow(x, 60) * 0.9);
const BROAD = table((x) => Math.pow(x, 7) * 0.16);
const RIM = table((x) => Math.pow(x, 2.6));

/** Angle as a share of a full turn, good to a thousandth. */
const turnOf = (y: number, x: number) => {
  const ax = x < 0 ? -x : x;
  const ay = y < 0 ? -y : y;
  const a = ax > ay ? ay / ax : ax / (ay || 1e-9);
  const q = a * a;
  let t = ((-0.0464964749 * q + 0.15931422) * q - 0.327622764) * q * a + a;
  if (ay > ax) t = PI / 2 - t;
  if (x < 0) t = PI - t;
  return (y < 0 ? -t : t) / (2 * PI);
};

/**
 * The same cable, drawn pixel by pixel on the processor for browsers that have 3D
 * graphics switched off. First find which strand each pixel belongs to, then light
 * only the pixels that are really visible.
 *
 * Several cores can share a frame: each draws its own band of rows, and the one that owns
 * the canvases puts them together.
 */
export function createSoftCore(main?: Canvas2D, wall?: Canvas2D) {
  const g = main?.getContext('2d') as CanvasRenderingContext2D | undefined;
  const gw = wall?.getContext('2d') as CanvasRenderingContext2D | undefined;
  let d = 1;
  let W = 0;
  let H = 0;
  let img: ImageData | undefined;
  let px: Uint32Array;
  let zb: Float32Array;
  let seg: Uint16Array;
  let hb: Float32Array;
  // light map at half size, wall shadow at a quarter
  let mw = 0;
  let mh = 0;
  let map: Float32Array;
  let ww = 0;
  let wh = 0;
  let wimg: ImageData;
  let wa: Float32Array;
  let wb: Float32Array;
  let pal: Palette;
  /** Where this core has looked for strands, what its picture shows, and what it showed before. */
  let searched: Box | null = null;
  let shown: Box | null = null;
  let before: Box | null = null;
  let mine: Box | null = null;

  /** The rows this core draws: bands with equal amounts of cable in them. */
  const band = (p: Float32Array, part: number, parts: number): [number, number] => {
    if (parts === 1) return [0, H - 1];
    const load = new Float64Array(H);
    let sum = 0;
    for (let i = 0; i < N - 1; i++) {
      const o = i * STRIDE;
      const y = (p[o + 1] * d) | 0;
      if (p[o + 3] < 0.25 || y < 0 || y >= H) continue;
      const a = p[o + 3] * Math.hypot(p[o + STRIDE] - p[o], p[o + STRIDE + 1] - p[o + 1]);
      load[y] += a;
      sum += a;
    }
    // the first core also paints the wall, so it gets less cable
    const edge = (k: number) => (k <= 0 ? 0 : k >= parts ? 1 : (k - 0.3) / (parts - 0.3));
    const lo = edge(part) * sum;
    const hi = edge(part + 1) * sum;
    let from = part ? H : 0;
    let to = H - 1;
    for (let y = 0, at = 0; y < H; y++) {
      at += load[y];
      if (part && from === H && at >= lo) from = y + 1;
      if (part < parts - 1 && at >= hi) {
        to = y;
        break;
      }
    }
    return [from, to];
  };

  const raster = (p: Float32Array, scale: number, kx: number, ky: number, w: number, h: number, depth: Float32Array, ids: Uint16Array | null, top = 0, end = h - 1) => {
    let X0 = w;
    let Y0 = h;
    let X1 = -1;
    let Y1 = -1;
    for (let i = 0; i < N - 1; ) {
      const o = i * STRIDE;
      let j = i + 1;
      const r0 = p[o + 3] * scale;
      // long, gentle stretches need only every other point
      if (j < N - 1 && r0 > 2 && p[(j + 1) * STRIDE + 3] > 0 && p[j * STRIDE + 3] > 0 && Math.abs(p[(j + 1) * STRIDE] - p[o]) + Math.abs(p[(j + 1) * STRIDE + 1] - p[o + 1]) < 15) j++;
      const q = j * STRIDE;
      const r1 = p[q + 3] * scale;
      const from = i;
      i = j;
      if (r0 < 0.25 || r1 < 0.25) continue;
      const z0 = p[o + 2] * scale;
      const uz = p[q + 2] * scale - z0;
      const x0 = p[o] * scale - z0 * kx;
      const y0 = p[o + 1] * scale - z0 * ky;
      const ux = p[q] * scale - (z0 + uz) * kx - x0;
      const uy = p[q + 1] * scale - (z0 + uz) * ky - y0;
      const qq = 1 / (ux * ux + uy * uy || 1e-6);
      const m = Math.max(r0, r1) + 0.6;
      const xa = Math.max(0, Math.floor(Math.min(x0, x0 + ux) - m));
      const xb = Math.min(w - 1, Math.ceil(Math.max(x0, x0 + ux) + m));
      const ya = Math.max(top, Math.floor(Math.min(y0, y0 + uy) - m));
      const yb = Math.min(end, Math.ceil(Math.max(y0, y0 + uy) + m));
      if (xa > xb || ya > yb) continue;
      if (xa < X0) X0 = xa;
      if (xb > X1) X1 = xb;
      if (ya < Y0) Y0 = ya;
      if (yb > Y1) Y1 = yb;
      const dr = r1 - r0;
      for (let y = ya; y <= yb; y++) {
        const vy = y + 0.5 - y0;
        for (let x = xa, k = y * w + xa; x <= xb; x++, k++) {
          const vx = x + 0.5 - x0;
          let t = (vx * ux + vy * uy) * qq;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const dx = vx - t * ux;
          const dy = vy - t * uy;
          const D = dx * dx + dy * dy;
          const r = r0 + dr * t;
          const e = r + 0.5;
          if (D >= e * e) continue;
          const zz = z0 + t * uz + Math.sqrt(Math.max(0, r * r - D));
          if (zz <= depth[k]) continue;
          depth[k] = zz;
          if (ids) {
            ids[k] = from + 1;
            hb[k] = t * (j - from);
          }
        }
      }
    }
    return X1 < 0 ? null : ([X0, Y0, X1, Y1] as Box);
  };

  const blur = (a: Float32Array, b: Float32Array, w: number, h: number, r: number) => {
    const n = 1 / (2 * r + 1);
    for (let y = 0; y < h; y++) {
      let s = 0;
      const o = y * w;
      for (let x = -r; x <= r; x++) s += x >= 0 && x < w ? a[o + x] : 0;
      for (let x = 0; x < w; x++) {
        b[o + x] = s * n;
        s += (x + r + 1 < w ? a[o + x + r + 1] : 0) - (x - r >= 0 ? a[o + x - r] : 0);
      }
    }
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let y = -r; y <= r; y++) s += y >= 0 && y < h ? b[y * w + x] : 0;
      for (let y = 0; y < h; y++) {
        a[y * w + x] = s * n;
        s += (y + r + 1 < h ? b[(y + r + 1) * w + x] : 0) - (y - r >= 0 ? b[(y - r) * w + x] : 0);
      }
    }
  };

  return {
    size(cw: number, ch: number, small: boolean, dpr: number) {
      d = Math.min(dpr, small ? 2 : 1.25, Math.sqrt(2.2e6 / (cw * ch)));
      W = Math.round(cw * d);
      H = Math.round(ch * d);
      if (main && g) {
        main.width = W;
        main.height = H;
        img = g.createImageData(W, H);
      }
      px = img ? new Uint32Array(img.data.buffer) : new Uint32Array(W * H);
      zb = new Float32Array(W * H);
      hb = new Float32Array(W * H);
      seg = new Uint16Array(W * H);
      mw = Math.ceil(W / 2);
      mh = Math.ceil(H / 2);
      map = new Float32Array(mw * mh);
      if (wall && gw) {
        ww = wall.width = Math.ceil(cw / 4);
        wh = wall.height = Math.ceil(ch / 4);
        wimg = gw.createImageData(ww, wh);
        wa = new Float32Array(ww * wh);
        wb = new Float32Array(ww * wh);
      }
      searched = shown = before = mine = null;
      zb.fill(-1e6);
    },
    theme(p: Palette) {
      pal = p;
    },
    /** Draws this core's band. */
    draw(p: Float32Array, s: Scene, part = 0, parts = 1) {
      const [kx, ky] = s.shear;
      const [from, to] = band(p, part, parts);

      // light map: everything for the wall, otherwise only what can shade this band
      let top = 0;
      let end = mh - 1;
      if (!gw) {
        let far = 0;
        for (let i = 0; i < N; i++) far = Math.max(far, Math.abs(p[i * STRIDE + 2]) + p[i * STRIDE + 3]);
        const reach = (far * Math.abs(ky) * d) / 2 + 8;
        top = Math.max(0, Math.floor(from / 2 - reach));
        end = Math.min(end, Math.ceil(to / 2 + reach));
      }
      map.fill(-1e6, top * mw, (end + 1) * mw);
      raster(p, d / 2, kx, ky, mw, mh, map, null, top, end);

      // wall shadow
      if (gw) {
        const ms = (4 * d) / 2;
        const offX = (s.wall * kx * d) / 2;
        const offY = (s.wall * ky * d) / 2;
        for (let y = 0, k = 0; y < wh; y++) {
          const my = Math.round((y + 0.5) * ms - offY);
          for (let x = 0; x < ww; x++, k++) {
            const mx = Math.round((x + 0.5) * ms - offX);
            wa[k] = mx >= 0 && mx < mw && my >= 0 && my < mh && map[my * mw + mx] > -1e5 ? 1 : 0;
          }
        }
        const br = Math.max(1, Math.round(s.soft / 7));
        blur(wa, wb, ww, wh, br);
        blur(wa, wb, ww, wh, br);
        const tint = pal.lit ? [26, 43, 92] : [2, 4, 8];
        const wd = wimg.data;
        for (let k = 0, o = 0; k < wa.length; k++, o += 4) {
          // the shadow dies out at the bottom edge, where the page takes over
          const low = (wh - ((k / ww) | 0)) * 4;
          const fade = low > 130 ? 1 : low / 130;
          wd[o] = tint[0];
          wd[o + 1] = tint[1];
          wd[o + 2] = tint[2];
          wd[o + 3] = Math.min(1, wa[k] * 1.25) * s.shade * fade * 255;
        }
        gw.putImageData(wimg, 0, 0);
      }

      // which strand does each pixel show?
      if (searched)
        for (let y = searched[1]; y <= searched[3]; y++) {
          seg.fill(0, y * W + searched[0], y * W + searched[2] + 1);
          zb.fill(-1e6, y * W + searched[0], y * W + searched[2] + 1);
        }
      if (shown) for (let y = shown[1]; y <= shown[3]; y++) px.fill(0, y * W + shown[0], y * W + shown[2] + 1);
      // two rows more on each side, to see what lies next to an edge
      searched = raster(p, d, 0, 0, W, H, zb, seg, Math.max(0, from - 2), Math.min(H - 1, to + 2));
      before = shown;
      mine = searched && [searched[0], Math.max(searched[1], from), searched[2], Math.min(searched[3], to)];
      if (mine && mine[1] > mine[3]) mine = null;
      shown = mine;

      if (mine) {
        const [c0, c1, c2] = pal.ramp;
        const { metal, bg, ice, lit } = pal;
        const [c00, c01, c02] = c0;
        const [c10, c11, c12] = c1;
        const [c20, c21, c22] = c2;
        const [i0, i1c, i2c] = ice;
        const [bg0, bg1, bg2] = bg;
        const [lx, ly, lz] = s.light;
        const hl = Math.hypot(lx, ly, lz + 1);
        const hx = lx / hl;
        const hy = ly / hl;
        const hz = (lz + 1) / hl;
        const rl = Math.hypot(0.72, 0.5, 0.12);
        const rx = 0.72 / rl;
        const ry = 0.5 / rl;
        const rz = 0.12 / rl;
        const amb0 = lit ? 0.5 : 0.2;
        const ambY = lit ? 0.14 : 0.1;
        const key = lit ? 0.86 : 1.22;
        const spK = lit ? 0.55 : 1;
        const rimK = lit ? 0.1 : 0.42;
        const fogK = lit ? 0.42 : 0.34;
        const [rim0, rim1, rim2] = [0, 1, 2].map((i) => c1[i] + (c2[i] - c1[i]) * 0.55);
        const [tr0, tr1, tr2] = [0, 1, 2].map((i) => c2[i] + (ice[i] - c2[i]) * 0.55);
        for (let y = mine[1]; y <= mine[3]; y++) {
          for (let x = mine[0], k = y * W + x; x <= mine[2]; x++, k++) {
            const id = seg[k];
            if (!id) continue;
            const hh = hb[k];
            const o = (id - 1 + (hh >= 1 ? 1 : 0)) * STRIDE;
            const f = hh >= 1 ? hh - 1 : hh;
            const q = o + STRIDE;
            const ax = (p[o] + (p[q] - p[o]) * f) * d;
            const ay = (p[o + 1] + (p[q + 1] - p[o + 1]) * f) * d;
            const r = (p[o + 3] + (p[q + 3] - p[o + 3]) * f) * d || 1;
            let nx = (x + 0.5 - ax) / r;
            let ny = (y + 0.5 - ay) / r;
            const l2 = nx * nx + ny * ny;
            let cover = 1;
            let nz = 0;
            if (l2 >= 1) {
              const l = Math.sqrt(l2);
              cover = r + 0.5 - l * r;
              nx /= l;
              ny /= l;
            } else {
              nz = Math.sqrt(1 - l2);
              const rim = r + 0.5 - Math.sqrt(l2) * r;
              if (rim < 1) cover = rim;
            }
            if (cover < 1) {
              // edge over another strand: keep it solid, the dark edge separates them
              const ox = Math.round(x + nx * 1.6);
              const oy = Math.round(y + ny * 1.6);
              if (ox >= 0 && ox < W && oy >= 0 && oy < H && seg[oy * W + ox]) cover = 1;
              else if (cover < 0) cover = 0;
            }
            const z = zb[k];
            const tone = p[o + 12];
            const m = tone > 1.35 ? 1 : 0;

            // soft lookup in the light map
            const sx = ((x + nx * 2.5 * d - z * kx) / 2) | 0;
            const sy = ((y + ny * 2.5 * d - z * ky) / 2) | 0;
            const sz = z / 2 + 2.2 * d;
            let sh = 0;
            if (sx > 1 && sy > 1 && sx < mw - 2 && sy < mh - 2) {
              const c = sy * mw + sx;
              sh =
                (map[c] > sz ? 2 : 0) + (map[c - 1] > sz ? 1 : 0) + (map[c + 1] > sz ? 1 : 0) + (map[c - mw] > sz ? 1 : 0) + (map[c + mw] > sz ? 1 : 0) +
                (map[c - 2 - mw] > sz ? 0.5 : 0) + (map[c + 2 + mw] > sz ? 0.5 : 0) + (map[c + 2 - mw] > sz ? 0.5 : 0) + (map[c - 2 + mw] > sz ? 0.5 : 0);
              sh /= 8;
            }
            const light = 1 - sh;

            // woven sleeve
            let bx = nx;
            let by = ny;
            let bz = nz;
            let groove = 1;
            let tracer = 0;
            const cell = (r * 2) / 4.05;
            if (!m && cell > 2) {
              // On a strand that leans towards or away from us, the surface we see belongs to a
              // point further along the cable than the nearest one on screen. Step to it.
              let at = id - 1 + hh;
              let c = o;
              let e = q;
              let w = f;
              let flat = 1;
              let miss = 0;
              const n0 = nx;
              const n1 = ny;
              const n2 = nz;
              for (let step = 0; ; step++) {
                const tx = p[c + 8] + (p[e + 8] - p[c + 8]) * w;
                const ty = p[c + 9] + (p[e + 9] - p[c + 9]) * w;
                const tz = p[c + 10] + (p[e + 10] - p[c + 10]) * w;
                flat = tx * tx + ty * ty;
                const gap = nx * tx + ny * ty + nz * tz;
                miss = gap < 0 ? -gap : gap;
                if (step === 3 || flat < 0.03 || (gap < 0.06 && gap > -0.06)) break;
                const move = gap / (flat < 0.15 ? 0.15 : flat) / 2 / (p[e + 7] - p[c + 7] || 1);
                at += move > 9 ? 9 : move < -9 ? -9 : move;
                at = at < 0 ? 0 : at > N - 2 ? N - 2 : at;
                const i = at | 0;
                w = at - i;
                c = i * STRIDE;
                e = c + STRIDE;
                const rr = (p[c + 3] + (p[e + 3] - p[c + 3]) * w) * d;
                if (rr < 0.5) break;
                const ex = (x + 0.5 - (p[c] + (p[e] - p[c]) * w) * d) / rr;
                const ey = (y + 0.5 - (p[c + 1] + (p[e + 1] - p[c + 1]) * w) * d) / rr;
                const ll = ex * ex + ey * ey;
                const inv = ll > 1 ? 1 / Math.sqrt(ll) : 1;
                nx = ex * inv;
                ny = ey * inv;
                nz = ll > 1 ? 0 : Math.sqrt(1 - ll);
              }
              // where a loop turns straight towards us there is no such point: leave it smooth
              const lost = flat < 0.08 || miss > 0.3;
              if (lost) {
                nx = n0;
                ny = n1;
                nz = n2;
              }
              bx = nx;
              by = ny;
              bz = nz;
              const Nx = p[c + 4] + (p[e + 4] - p[c + 4]) * w;
              const Ny = p[c + 5] + (p[e + 5] - p[c + 5]) * w;
              const Nz = p[c + 6] + (p[e + 6] - p[c + 6]) * w;
              const Tx = p[c + 8] + (p[e + 8] - p[c + 8]) * w;
              const Ty = p[c + 9] + (p[e + 9] - p[c + 9]) * w;
              const Tz = p[c + 10] + (p[e + 10] - p[c + 10]) * w;
              const amp = (cell > 4 ? 1 : (cell - 2) / 2) * (nz > 0.3 ? 1 : nz / 0.3) * (lost ? 0 : flat > 0.2 ? 1 : (flat - 0.08) / 0.12);
              const Bx = Ty * Nz - Tz * Ny;
              const By = Tz * Nx - Tx * Nz;
              const Bz = Tx * Ny - Ty * Nx;
              const v = turnOf(nx * Bx + ny * By + nz * Bz, nx * Nx + ny * Ny + nz * Nz) * 9;
              const u = (p[c + 7] + (p[e + 7] - p[c + 7]) * w) * 2.865;
              const w1 = u + v;
              const w2 = u - v;
              const i1 = Math.floor(w1);
              const i2 = Math.floor(w2);
              const first = ((i1 + i2) & 1) === 0;
              const across = first ? w1 - i1 : w2 - i2;
              const along = first ? w2 - i2 : w1 - i1;
              // direction around the tube
              const Wx = ny * Tz - nz * Ty;
              const Wy = nz * Tx - nx * Tz;
              const Wz = nx * Ty - ny * Tx;
              const sg = first ? 1 : -1;
              const a = TILT[(across * Q) | 0] * amp;
              bx -= (Tx + sg * Wx) * a;
              by -= (Ty + sg * Wy) * a;
              bz -= (Tz + sg * Wz) * a;
              const bl = 1 / Math.sqrt(bx * bx + by * by + bz * bz);
              bx *= bl;
              by *= bl;
              bz *= bl;
              groove = 1 - amp + amp * (0.6 + (YARN[(across * Q) | 0] - 0.6) * ROUND[(along * Q) | 0]);
              if (first && ((i1 % 9) + 9) % 9 === 0) tracer = 0.6 * amp;
            }
            const t = tone < 0 ? 0 : tone > 1 ? 1 : tone;
            let R: number;
            let G: number;
            let Bl: number;
            if (t < 0.5) {
              const e = t * 2;
              R = c00 + (c10 - c00) * e;
              G = c01 + (c11 - c01) * e;
              Bl = c02 + (c12 - c02) * e;
            } else {
              const e = t * 2 - 1;
              R = c10 + (c20 - c10) * e;
              G = c11 + (c21 - c11) * e;
              Bl = c12 + (c22 - c12) * e;
            }
            if (tracer) {
              R += (tr0 - R) * tracer;
              G += (tr1 - G) * tracer;
              Bl += (tr2 - Bl) * tracer;
            }
            if (m) {
              R = metal[0];
              G = metal[1];
              Bl = metal[2];
            }
            let dif = (bx * lx + by * ly + bz * lz + 0.28) / 1.28;
            dif = dif < 0 ? 0 : dif * (dif * 0.55 + 0.45);
            let form = nz / 0.62;
            form = form > 1 ? 1 : form;
            form = 0.5 + 0.5 * form * form * (3 - 2 * form);
            const nh = bx * hx + by * hy + bz * hz;
            const sp = nh > 0.6 ? (m ? METAL : SHINE)[nh >= 1 ? Q : (nh * Q) | 0] : 0;
            const nb = nx * hx + ny * hy + nz * hz;
            const broad = nb > 0.3 ? BROAD[nb >= 1 ? Q : (nb * Q) | 0] : 0;
            const rr = nx * rx + ny * ry + nz * rz;
            const rim = rr > 0 ? RIM[rr >= 1 ? Q : (rr * Q) | 0] * rimK * groove : 0;
            const I = groove * form * (amb0 + ambY * (1 - ny * 0.6) + dif * key * (0.12 + 0.88 * light));
            const S = (sp + broad) * light * spK * groove;
            R = R * I + i0 * S + rim0 * rim;
            G = G * I + i1c * S + rim1 * rim;
            Bl = Bl * I + i2c * S + rim2 * rim;
            const glow = p[o + 13];
            if (glow > 0.004) {
              const gk = (glow > 1 ? 1 : glow) * (0.55 + 0.45 * nz);
              R += (ice[0] * 1.04 - R) * gk;
              G += (ice[1] * 1.04 - G) * gk;
              Bl += (ice[2] * 1.04 - Bl) * gk;
            }
            if (z < 0 && !m) {
              const fog = Math.min(1, -z / d / s.depth) * fogK;
              R += (bg0 - R) * fog;
              G += (bg1 - G) * fog;
              Bl += (bg2 - Bl) * fog;
            }
            px[k] = (((cover * 255) << 24) | ((Bl >= 1 ? 255 : Bl * 255) << 16) | ((G >= 1 ? 255 : G * 255) << 8) | (R >= 1 ? 255 : R * 255)) >>> 0;
          }
        }
      }
    },
    /** This core's band, packed to send to the owner of the canvases. */
    take(): Piece {
      if (!mine) return null;
      const [x0, y0, x1, y1] = mine;
      const w = x1 - x0 + 1;
      const data = new Uint32Array(w * (y1 - y0 + 1));
      for (let y = y0; y <= y1; y++) data.set(px.subarray(y * W + x0, y * W + x0 + w), (y - y0) * w);
      return { box: mine, data };
    },
    /** Another core's band. */
    put(piece: Piece) {
      if (!piece) return;
      const [x0, y0, x1, y1] = piece.box;
      const w = x1 - x0 + 1;
      for (let y = y0; y <= y1; y++) px.set(piece.data.subarray((y - y0) * w, (y - y0 + 1) * w), y * W + x0);
      shown = join(shown, piece.box);
    },
    present() {
      const u = join(shown, before);
      if (u && g && img) g.putImageData(img, 0, 0, u[0], u[1], u[2] - u[0] + 1, u[3] - u[1] + 1);
    },
  };
}
