'use client';

import { HardDrive, TrendingDown, Users } from 'lucide-react';
import CountUp from '@/components/ui/CountUp';

interface ProofItem {
  value: string;
  label: string;
  source?: string;
}

const ICONS = [Users, TrendingDown, HardDrive];

/** Splits '~49%' / '1,000+' into prefix, number, suffix. */
function parse(value: string) {
  const m = value.match(/^(\D*?)([\d,]+(?:\.\d+)?)(.*)$/);
  if (!m) return null;
  const num = parseFloat(m[2].replace(/,/g, ''));
  const decimals = m[2].includes('.') ? m[2].split('.')[1].length : 0;
  return { prefix: m[1], to: num, decimals, suffix: m[3] };
}

/**
 * Hero proof band: three verified outcomes, each with where it happened.
 * The number leads; prefix/suffix are set smaller so the figure reads first.
 */
export default function ProofStrip({ items }: { items: readonly ProofItem[] }) {
  return (
    <ul className="proof-band relative grid grid-cols-1 overflow-hidden rounded-panel border border-border bg-surface sm:grid-cols-3">
      {items.map((item, i) => {
        const p = parse(item.value);
        const Icon = ICONS[i % ICONS.length];
        return (
          <li
            key={item.label}
            className="proof-cell group relative flex items-center gap-4 px-5 py-4 sm:flex-col sm:items-start sm:gap-5 sm:px-8 sm:py-8 [&:not(:first-child)]:border-t [&:not(:first-child)]:border-border sm:[&:not(:first-child)]:border-t-0 sm:[&:not(:first-child)]:border-s"
          >
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[color-mix(in_srgb,var(--accent)_30%,transparent)] bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] text-accent sm:size-11"
            >
              <Icon className="size-[18px]" strokeWidth={1.75} />
            </span>
            <div className="flex min-w-0 flex-col">
              <p className="order-1 flex w-fit self-start items-baseline font-sans font-semibold leading-none tracking-tight text-foreground tabular-nums" dir="ltr">
                {p ? (
                  <>
                    {p.prefix && <span className="me-0.5 text-2xl text-accent sm:text-4xl md:text-5xl">{p.prefix}</span>}
                    <CountUp to={p.to} decimals={p.decimals} className="font-sans text-3xl sm:text-5xl md:text-6xl" />
                    {p.suffix && <span className="ms-0.5 text-2xl text-accent sm:text-4xl md:text-5xl">{p.suffix}</span>}
                  </>
                ) : (
                  <span className="text-3xl sm:text-5xl md:text-6xl">{item.value}</span>
                )}
              </p>
              <p className="order-2 mt-2 text-sm font-medium text-foreground sm:mt-3 sm:text-[15px]">{item.label}</p>
              {item.source && <p className="order-3 mt-0.5 text-xs text-muted sm:text-[13px]">{item.source}</p>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
