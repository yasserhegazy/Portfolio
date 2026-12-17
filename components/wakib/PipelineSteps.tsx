import React from 'react';

type Step = { key: string; label: string; desc: string };

/** Static pipeline as an ordered list. Connectors carry `pipeline-path` for a later draw-on-scroll polish. */
export default function PipelineSteps({ steps, title }: { steps: Step[]; title: string }) {
  return (
    <ol aria-label={title} className="grid gap-0 md:grid-cols-6 md:gap-4">
      {steps.map((s, i) => {
        const last = i === steps.length - 1;
        return (
          <li key={s.key} className="relative flex gap-4 pb-8 last:pb-0 md:block md:pb-0">
            <span
              aria-hidden="true"
              className="tabular relative z-10 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-background font-mono text-xs text-accent"
            >
              {i + 1}
            </span>

            {!last && (
              <>
                {/* mobile: vertical connector */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 2 100"
                  preserveAspectRatio="none"
                  className="absolute start-[13px] top-9 h-[calc(100%-2.25rem)] w-[2px] text-border md:hidden"
                >
                  <path className="pipeline-path" d="M1 0V100" stroke="currentColor" strokeWidth="1.5" fill="none" vectorEffect="non-scaling-stroke" />
                </svg>
                {/* desktop: horizontal connector to the next node */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 100 2"
                  preserveAspectRatio="none"
                  className="absolute top-[13px] start-9 hidden h-[2px] w-[calc(100%-2.25rem+1rem)] text-border md:block"
                >
                  <path className="pipeline-path" d="M0 1H100" stroke="currentColor" strokeWidth="1.5" fill="none" vectorEffect="non-scaling-stroke" />
                </svg>
              </>
            )}

            <div className="md:mt-4">
              <p className="font-medium text-foreground">{s.label}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">{s.desc}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
