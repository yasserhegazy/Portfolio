'use client';

import React, { useEffect, useRef, useState } from 'react';
import './pipeline.css';

type Step = { key: string; label: string; desc: string };

/**
 * Pipeline as an ordered list. Mobile: horizontal scroll-snap strip of compact chips.
 * Desktop: 6 columns. Connector segments draw once when the list enters view
 * (IntersectionObserver + transform scaleX only).
 */
export default function PipelineSteps({ steps, title }: { steps: Step[]; title: string }) {
  const ref = useRef<HTMLOListElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setDrawn(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setDrawn(true);
          io.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="pipe-scroll -mx-5 scroll-px-5 sm:scroll-px-8 overflow-x-auto px-5 pb-3 sm:-mx-8 sm:px-8 md:mx-0 md:overflow-visible md:p-0">
      <ol
        ref={ref}
        aria-label={title}
        data-drawn={drawn}
        className="pipe-list flex w-max gap-3 md:grid md:w-full md:grid-cols-6 md:gap-4"
      >
        {steps.map((s, i) => {
          const last = i === steps.length - 1;
          return (
            <li
              key={s.key}
              style={{ '--i': i } as React.CSSProperties}
              className="pipe-li relative w-[10.5rem] shrink-0 md:w-auto"
            >
              <span
                aria-hidden="true"
                className="pipe-node tabular relative z-10 inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background font-mono text-xs text-accent"
              >
                {i + 1}
              </span>
              {!last && <span aria-hidden="true" className="pipe-seg" />}

              <div className="mt-3 rounded-card border border-border bg-surface/60 p-3 md:border-0 md:bg-transparent md:p-0">
                <p className="font-medium leading-snug text-foreground">{s.label}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-muted md:text-sm">{s.desc}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
