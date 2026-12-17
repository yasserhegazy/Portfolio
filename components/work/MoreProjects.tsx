'use client';

import { useId, useState } from 'react';
import { ChevronDown, ArrowUpRight } from 'lucide-react';
import type { WorkCopy } from './types';

export default function MoreProjects({ copy }: { copy: WorkCopy }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className="mt-10 border-t border-border">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-4 py-5 text-start text-foreground transition-colors hover:text-accent"
      >
        <span className="font-medium">{open ? copy.moreHide : copy.moreShow}</span>
        <ChevronDown
          aria-hidden
          className={`h-5 w-5 text-muted transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      <div
        id={panelId}
        role="region"
        aria-label={copy.moreTitle}
        hidden={!open}
        className="pb-2"
      >
        <ul className="divide-y divide-border">
          {copy.more.map((p) => (
            <li key={p.id} className="grid gap-2 py-5 md:grid-cols-[14rem_1fr_auto] md:items-baseline md:gap-8">
              <div>
                <h3 className="font-semibold text-foreground">{p.title}</h3>
                <p className="font-mono text-[13px] leading-5 text-muted">{p.context}</p>
              </div>
              <div>
                <p className="text-[15px] leading-relaxed text-muted">{p.problem}</p>
                <p className="mt-1.5 font-mono text-[13px] leading-5 text-muted">{p.stack}</p>
              </div>
              {p.liveUrl ? (
                <a
                  href={p.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${copy.viewLive}: ${p.title}`}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-accent"
                >
                  {copy.viewLive}
                  <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
