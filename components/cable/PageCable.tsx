'use client';

import { useEffect, useRef } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { plan, type Piece } from './route';
import './page-cable.css';

const NS = 'http://www.w3.org/2000/svg';
/** The tip stays at this share of the window height while you scroll. */
const EYE = 0.68;

/** Scroll position that brings the tip to a page depth. At the very top the tip rests just below the window, then catches up. */
function scrollFor(depth: number) {
  const h = innerHeight;
  const far = h * 0.75;
  if (depth >= far + h * EYE) return depth - h * EYE;
  let lo = 0;
  let hi = far;
  for (let i = 0; i < 22; i++) {
    const s = (lo + hi) / 2;
    const t = s / far;
    if (s + h * (1.03 + (EYE - 1.03) * t * t * (3 - 2 * t)) < depth) lo = s;
    else hi = s;
  }
  return lo < 0.01 ? 0 : lo;
}

/** Woven cable built from stacked strokes: [class, width, sideways shift] as shares of its thickness. */
const LAYERS: [string, number, number][] = [
  ['pc-shade', 2.5, 0.6],
  ['pc-shade', 1.8, 0.55],
  ['pc-shade', 1.1, 0.5],
  ['pc-edge', 1, 0],
  ['pc-low', 0.84, -0.05],
  ['pc-body', 0.66, -0.12],
  ['pc-weave', 0.92, 0],
  ['pc-sheen', 0.48, -0.15],
  ['pc-shine', 0.26, -0.16],
];

const el = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>) => {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, String(attrs[k]));
  return e;
};

/** Keyframes tied to the page scroll: at which scroll position is each point uncovered? */
function track(p: Piece, top: number, max: number) {
  const L0 = p.pts[0].len;
  const L = p.pts[p.pts.length - 1].len - L0 || 1;
  const when = (at: number) => Math.min(1, Math.max(0, scrollFor(at + top) / max));
  let prev = 0;
  let turn = 0;
  const keys = p.pts.map((q, i) => {
    const a = p.pts[Math.max(0, i - 1)];
    const b = p.pts[Math.min(p.pts.length - 1, i + 1)];
    let deg = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
    if (i) deg += Math.round((turn - deg) / 360) * 360;
    turn = deg;
    prev = Math.max(prev, when(q.at));
    return { offset: prev, done: (q.len - L0) / L, x: q.x, y: q.y, deg };
  });
  // Pin both ends: without them the browser blends in the element's unanimated position.
  return [{ ...keys[0], offset: 0 }, ...keys, { ...keys[keys.length - 1], offset: 1 }];
}

/** The cable that leaves the hero and runs down the page to Contact. Decorative; drawn after load. */
export default function PageCable() {
  const { language } = useLanguage();
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = box.current!;
    const root = host.parentElement!;
    const svg = host.querySelector('svg')!;
    const art = svg.querySelector('g')!;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const Timeline = (window as unknown as { ScrollTimeline?: new (o: { source: Element }) => AnimationTimeline }).ScrollTimeline;
    const live = !still && !!Timeline;
    let anims: Animation[] = [];
    let io: IntersectionObserver | undefined;
    let raf = 0;
    let key = '';

    const build = () => {
      raf = 0;
      const route = plan(root, language === 'ar');
      if (!route) return;
      const page = document.documentElement;
      const max = page.scrollHeight - innerHeight;
      const top = root.getBoundingClientRect().top + window.scrollY;
      const now = `${innerHeight}|${route.pieces.map((p) => p.pts.map((q) => `${q.x | 0},${q.y | 0}`).join(' ')).join('|')}`;
      if (now === key) return;
      key = now;
      anims.forEach((a) => a.cancel());
      anims = [];
      io?.disconnect();
      host.querySelectorAll('i').forEach((i) => i.remove());
      const timeline = live ? new Timeline({ source: page }) : null;
      const out: SVGElement[] = [];
      const main = route.pieces.find((p) => p.plug)!;
      const drop = svg.querySelector('#pc-drop')!;
      drop.setAttribute('y1', String(main.pts[0].y));
      drop.setAttribute('y2', String(main.pts[0].y + 70));

      for (const p of route.pieces) {
        const g = el('g', { class: p.over ? 'pc-over' : 'pc' });
        const d = `M${p.pts.map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join('L')}`;
        const keys = timeline ? track(p, top, max) : [];
        for (const [name, w, shift] of LAYERS) {
          const s = shift * p.width;
          const path = el('path', { class: name, d, pathLength: 1, 'stroke-width': (w * p.width).toFixed(2), transform: `translate(${s.toFixed(2)} ${(s * (name === 'pc-shade' ? 1.5 : 1)).toFixed(2)})` });
          if (p === main && name === 'pc-shade') path.style.stroke = 'url(#pc-drop)';
          g.append(path);
          if (timeline) {
            path.style.strokeDasharray = '1 1.01';
            anims.push(path.animate(keys.map((k) => ({ offset: k.offset, strokeDashoffset: 1 - k.done })), { timeline, fill: 'both' }));
          }
        }
        if (p.plug) {
          const k = p.width / 10;
          const plug = el('g', { class: 'pc-plug' });
          plug.append(
            el('rect', { x: -10 * k, y: -4.2 * k, width: 11 * k, height: 8.4 * k, rx: 1.4 * k, fill: 'url(#pc-metal)' }),
            el('rect', { x: -27 * k, y: -8 * k, width: 18 * k, height: 16 * k, rx: 3.4 * k, fill: 'url(#pc-collar)' }),
            el('rect', { x: -33 * k, y: -6 * k, width: 8 * k, height: 12 * k, rx: 2.4 * k, fill: 'url(#pc-collar)' }),
          );
          g.append(plug);
          const at = (q: { x: number; y: number; deg: number }) => `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) rotate(${q.deg.toFixed(1)}deg)`;
          if (timeline) {
            // the metal end appears once there is enough cable out for it to sit on
            const out = (34 * k) / p.pts[p.pts.length - 1].len;
            anims.push(plug.animate(keys.map((q) => ({ offset: q.offset, transform: at(q), opacity: q.done > out ? 1 : 0 })), { timeline, fill: 'both' }));
          }
          else {
            const z = p.pts[p.pts.length - 1];
            const y = p.pts[p.pts.length - 2];
            plug.style.transform = at({ ...z, deg: (Math.atan2(z.y - y.y, z.x - y.x) * 180) / Math.PI });
          }
        }
        out.push(g);
      }
      art.replaceChildren(...out);

      // switch things on as the cable reaches them, and off again on the way back up
      root.classList.toggle('cable-live', live);
      if (live) {
        const lit = new Map<Element, HTMLElement>();
        io = new IntersectionObserver(
          (es) => es.forEach((e) => lit.get(e.target)!.toggleAttribute('data-lit', e.isIntersecting)),
          // everything above the tip counts as reached, so jumping by link or Home key works too
          { rootMargin: `999999px 0px -${Math.round((1 - EYE) * 100)}% 0px` },
        );
        for (const c of route.contacts) {
          const i = document.createElement('i');
          i.style.top = `${c.y}px`;
          host.append(i);
          lit.set(i, c.el);
          io.observe(i);
        }
      } else route.contacts.forEach((c) => c.el.setAttribute('data-lit', ''));
    };
    const queue = () => (raf ||= requestAnimationFrame(build));
    const ro = new ResizeObserver(queue);
    ro.observe(root);
    window.addEventListener('resize', queue);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io?.disconnect();
      window.removeEventListener('resize', queue);
      anims.forEach((a) => a.cancel());
      art.replaceChildren();
      host.querySelectorAll('i').forEach((i) => i.remove());
      root.classList.remove('cable-live', 'cable-out');
      root.querySelectorAll('[data-lit]').forEach((e) => e.removeAttribute('data-lit'));
    };
  }, [language]);

  return (
    <div ref={box} aria-hidden="true" className="page-cable print:hidden">
      <svg>
        <defs>
          <pattern id="pc-weave" width="5" height="5" patternUnits="userSpaceOnUse">
            <path d="M-1 1L1 -1M0 5L5 0M4 6L6 4M-1 4L1 6M0 0L5 5M4 -1L6 1" strokeWidth="0.9" />
          </pattern>
          {/* the shadow fades in where the hero's own shadow has faded out */}
          <linearGradient id="pc-drop" gradientUnits="userSpaceOnUse" x1="0" x2="0">
            <stop offset="0" className="pc-d" stopOpacity="0" />
            <stop offset="1" className="pc-d" />
          </linearGradient>
          <linearGradient id="pc-metal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="pc-m1" />
            <stop offset="0.35" className="pc-m2" />
            <stop offset="1" className="pc-m3" />
          </linearGradient>
          <linearGradient id="pc-collar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="pc-c1" />
            <stop offset="0.35" className="pc-c2" />
            <stop offset="1" className="pc-c3" />
          </linearGradient>
        </defs>
        <g />
      </svg>
    </div>
  );
}
