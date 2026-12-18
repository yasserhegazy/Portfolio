import { N } from './shapes';

/** Floats per point: x y z r | normal, run | tangent, slope | tone, glow, 0, 0 */
export const STRIDE = 16;

/** What a renderer needs to know about the scene. Distances are CSS pixels. */
export interface Scene {
  /** direction towards the light (y points down) */
  light: [number, number, number];
  /** how far a shadow moves sideways per pixel of depth */
  shear: [number, number];
  wall: number;
  soft: number;
  /** 0..1 strength of the shadow on the wall */
  shade: number;
  /** depth that counts as "far", for the fade into the background */
  depth: number;
}

export interface Palette {
  ramp: [number[], number[], number[]];
  metal: number[];
  bg: number[];
  ice: number[];
  lit: number;
}

export interface Renderer {
  size(W: number, H: number, small: boolean, dpr: number): void;
  theme(p: Palette): void;
  /** returns false while the previous frame is still being drawn */
  draw(pts: Float32Array, scene: Scene): boolean;
  destroy(): void;
}

/** Carries a frame along the cable without twisting it, and fills the point buffer. */
export function fill(out: Float32Array, X: Float32Array, Y: Float32Array, Z: Float32Array, R: Float32Array, T: Float32Array, G: Float32Array) {
  let nx = 0;
  let ny = 0;
  let nz = 1;
  let run = 0;
  for (let i = 0, o = 0; i < N; i++, o += STRIDE) {
    let a = i ? i - 1 : 0;
    let b = i < N - 1 ? i + 1 : i;
    if (R[i] > 0) {
      if (R[a] === 0 && R[b] > 0) a = i;
      else if (R[b] === 0 && R[a] > 0) b = i;
    }
    let tx = X[b] - X[a];
    let ty = Y[b] - Y[a];
    let tz = Z[b] - Z[a];
    const tl = Math.sqrt(tx * tx + ty * ty + tz * tz) || 1;
    tx /= tl;
    ty /= tl;
    tz /= tl;
    const k = nx * tx + ny * ty + nz * tz;
    nx -= k * tx;
    ny -= k * ty;
    nz -= k * tz;
    let nl = Math.sqrt(nx * nx + ny * ny + nz * nz);
    if (nl < 1e-3) {
      nx = -ty;
      ny = tx;
      nz = 0;
      nl = Math.sqrt(nx * nx + ny * ny) || 1;
    }
    nx /= nl;
    ny /= nl;
    nz /= nl;
    const r = R[i];
    run += tl / (b - a || 1) / Math.max(6, r * 2);
    out[o] = X[i];
    out[o + 1] = Y[i];
    out[o + 2] = Z[i];
    out[o + 3] = r;
    out[o + 4] = nx;
    out[o + 5] = ny;
    out[o + 6] = nz;
    out[o + 7] = run;
    out[o + 8] = tx;
    out[o + 9] = ty;
    out[o + 10] = tz;
    out[o + 11] = Math.max(-3, Math.min(3, (R[b] - R[a]) / tl));
    out[o + 12] = T[i];
    out[o + 13] = G[i];
  }
}
