import React from 'react';

/**
 * Optional real logos. Existence of a file cannot be checked on the client,
 * so drop SVG/PNG files into public/images/logos/ and set the path here,
 * e.g. iug: '/images/logos/iug.svg'. Null falls back to a monogram.
 */
const LOGOS: Record<string, string | null> = {
  iug: null,
  doglibre: null,
  alif: null,
  approved: null,
  taqat: null,
};

function initials(name: string): string {
  const words = name.split(/\s+/).filter(Boolean);
  const letters = words.length === 1 ? words[0].slice(0, 2) : words.slice(0, 2).map((w) => w[0]).join('');
  return letters.toUpperCase();
}

export default function CompanyMark({ id, name }: { id: string; name: string }) {
  const src = LOGOS[id] ?? null;
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" width={24} height={24} className="h-6 w-6 shrink-0 rounded-[6px] object-contain" />;
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] border border-border font-mono text-[10px] font-medium leading-none text-muted"
    >
      {initials(name)}
    </span>
  );
}
