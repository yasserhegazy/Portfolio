'use client';

import CountUp from '@/components/ui/CountUp';

interface ProofItem {
  value: string;
  label: string;
}

/** Splits '~49%' / '1,000+' into prefix, number, suffix. */
function parse(value: string) {
  const m = value.match(/^(\D*?)([\d,]+(?:\.\d+)?)(.*)$/);
  if (!m) return null;
  const num = parseFloat(m[2].replace(/,/g, ''));
  const decimals = m[2].includes('.') ? m[2].split('.')[1].length : 0;
  return { prefix: m[1], to: num, decimals, suffix: m[3] };
}

export default function ProofStrip({ items }: { items: readonly ProofItem[] }) {
  return (
    <dl className="grid grid-cols-3 divide-x divide-border overflow-hidden rounded-card border border-border bg-surface rtl:divide-x-reverse">
      {items.map((item) => {
        const p = parse(item.value);
        return (
          <div key={item.label} className="flex flex-col gap-1 px-3 py-4 sm:px-8 sm:py-7">
            <dt className="order-2 text-xs leading-snug text-muted sm:text-[13px]">{item.label}</dt>
            <dd className="order-1 font-mono text-2xl font-medium sm:text-5xl leading-none text-accent tabular">
              {p ? (
                <CountUp to={p.to} prefix={p.prefix} suffix={p.suffix} decimals={p.decimals} />
              ) : (
                item.value
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
