'use client';

import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import type { WorkItem } from './types';
import './work.css';

interface WorkCardProps {
  item: WorkItem;
  viewLabel: string;
  onOpen: (el: HTMLButtonElement) => void;
  /** card spans the full row at md only: lay it out as a horizontal split */
  split?: boolean;
}

/**
 * Whole card is one button. Pointer position is written straight to CSS vars
 * (--mx/--my) on the element, so no React state changes per move.
 */
export default function WorkCard({ item, viewLabel, onOpen, split }: WorkCardProps) {
  const wide = item.wide;
  const onMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  return (
    <button
      type="button"
      onClick={(e) => onOpen(e.currentTarget)}
      onPointerMove={onMove}
      style={{ '--mx': '50%', '--my': '50%' } as React.CSSProperties}
      className={`work-card group flex h-full w-full overflow-hidden rounded-card border border-border bg-surface text-start ${
        wide ? 'flex-col md:flex-row' : split ? 'flex-col md:max-lg:flex-row' : 'flex-col'
      }`}
    >
      <div
        className={`relative overflow-hidden border-border ${
          wide
            ? 'aspect-[16/10] w-full border-b md:aspect-auto md:min-h-[320px] md:w-3/5 md:border-b-0 md:border-e'
            : split
              ? 'aspect-[16/9] w-full border-b md:max-lg:aspect-auto md:max-lg:min-h-[240px] md:max-lg:w-1/2 md:max-lg:border-b-0 md:max-lg:border-e'
              : 'aspect-[16/9] w-full border-b'
        }`}
      >
        <Image
          src={item.image}
          alt={item.title}
          fill
          sizes={wide ? '(min-width: 1024px) 640px, (min-width: 768px) 60vw, 100vw' : '(min-width: 768px) 50vw, 100vw'}
          className={`work-card__img object-cover ${'imagePosition' in item && item.imagePosition === 'left' ? 'object-left' : ''}`}
        />
      </div>

      <div className={`flex flex-1 flex-col p-5 sm:p-6 ${wide ? 'md:w-2/5 md:p-8' : split ? 'md:max-lg:w-1/2 md:max-lg:p-8' : ''}`}>
        <p className="font-mono text-[13px] leading-5 text-muted">{item.context}</p>
        <h3 className={`mt-1 font-semibold text-foreground ${wide ? 'text-2xl md:text-3xl' : 'text-xl'}`}>
          {item.title}
        </h3>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">{item.problem}</p>

        <div className="mt-auto pt-5">
        <div className="flex items-baseline gap-3 border-t border-border pt-4">
          <span className={`font-mono tabular font-medium text-accent ${wide ? 'text-4xl' : 'text-3xl'}`} dir="ltr">
            {item.metric.value}
          </span>
          <span className="text-sm leading-snug text-muted">{item.metric.label}</span>
        </div>

        <ul className="mt-4 flex flex-wrap gap-x-2 gap-y-1.5" dir="ltr" aria-label="Stack">
          {item.stack.split(' · ').map((s) => (
            <li key={s} className="rounded-md border border-border px-2 py-0.5 font-mono text-[12px] leading-5 text-muted">
              {s}
            </li>
          ))}
        </ul>

        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-accent">
          {viewLabel}
          <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" aria-hidden />
        </span>
        </div>
      </div>
    </button>
  );
}
