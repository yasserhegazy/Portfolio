import React from 'react';
import './experience.css';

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
    return <img src={src} alt="" width={40} height={40} className="h-10 w-10 shrink-0 rounded-[10px] object-contain" />;
  }
  return (
    <span
      data-cable="job"
      aria-hidden="true"
      dir="ltr"
      className="co-mark inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] font-mono text-[13px] font-semibold leading-none tracking-wide transition-colors duration-300"
    >
      {initials(name)}
    </span>
  );
}
