'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

export type LiveShot = { src: string; caption: string };

type Props = {
  liveUrl: string;
  badge: string;
  openLabel: string;
  hint: string;
  shots: LiveShot[];
};

const CYCLE_MS = 4000;

/** wakib.ai cannot be iframed, so this is a screenshot preview that launches the live site. */
export default function WakibLivePreview({ liveUrl, badge, openLabel, hint, shots }: Props) {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = useCallback(
    (i: number) => setActive(((i % shots.length) + shots.length) % shots.length),
    [shots.length]
  );

  useEffect(() => {
    if (reduce || !inView || shots.length < 2) return;
    const id = setInterval(() => setActive((a) => (a + 1) % shots.length), CYCLE_MS);
    return () => clearInterval(id);
  }, [reduce, inView, shots.length]);

  const current = shots[active];

  return (
    <div ref={rootRef} data-cable="frame" className="overflow-hidden rounded-card border border-border bg-surface">
      <div className="flex items-center gap-3 border-b border-border px-4 py-2.5">
        <span dir="ltr" className="min-w-0 flex-1 truncate font-mono text-xs text-muted">
          www.wakib.ai
        </span>
        <span className="shrink-0 font-mono text-xs text-accent">{badge}</span>
      </div>

      <a
        href={liveUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={openLabel}
        className="group relative block h-[260px] overflow-hidden bg-background sm:h-[360px] lg:h-[420px]"
      >
        <AnimatePresence initial={false} mode="sync">
          <m.div
            key={current.src}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.5, ease: 'easeInOut' }}
            className="absolute inset-0"
          >
            <Image
              src={current.src}
              alt={current.caption}
              fill
              sizes="(max-width: 1024px) 100vw, 700px"
              className="object-cover object-top"
            />
          </m.div>
        </AnimatePresence>

        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 border-t border-border bg-surface px-4 py-3">
          <span dir="auto" className="truncate text-sm text-muted">
            {current.caption}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-foreground">
            {openLabel}
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100"
              aria-hidden="true"
            />
          </span>
        </div>
      </a>

      <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-1">
        <div className="flex items-center" role="tablist" aria-label={hint}>
          {shots.map((s, i) => (
            <button
              key={s.src}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={s.caption}
              onClick={() => go(i)}
              className="group/tab flex h-11 min-w-11 items-center justify-center px-2"
            >
              <span
                className={`block h-1.5 rounded-full transition-[width,background-color] duration-300 ease-out ${
                  i === active ? 'w-6 bg-accent' : 'w-1.5 bg-border group-hover/tab:bg-muted'
                }`}
              />
            </button>
          ))}
        </div>
        <p className="truncate text-end text-sm text-muted">{hint}</p>
      </div>
    </div>
  );
}
