'use client';

import React, { useEffect, useRef, useState } from 'react';

interface Item {
  quote: string;
  name: string;
  role: string;
  company: string;
}

interface Props {
  items: readonly Item[];
  dotLabel: (index: number, total: number) => string;
}

function initials(name: string) {
  const words = name.split(/\s+/).filter((w) => w && !w.includes('.'));
  return words
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

function Avatar({ name, large }: { name: string; large?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full border border-accent/30 bg-[color-mix(in_srgb,var(--accent)_14%,transparent)] font-mono font-medium text-accent ${
        large ? 'size-14 text-lg' : 'size-11 text-sm'
      }`}
    >
      {initials(name)}
    </span>
  );
}

export default function TestimonialCarousel({ items, dotLabel }: Props) {
  const scroller = useRef<HTMLUListElement>(null);
  const refs = useRef<(HTMLLIElement | null)[]>([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const root = scroller.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const idx = refs.current.indexOf(e.target as HTMLLIElement);
            if (idx >= 0) setActive(idx);
          }
        }
      },
      { root, threshold: 0.6 },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [items.length]);

  function go(i: number) {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    refs.current[i]?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', inline: 'start', block: 'nearest' });
  }

  return (
    <div>
      <ul
        ref={scroller}
        className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scroll-padding-inline:1.25rem] sm:-mx-8 sm:px-8 sm:[scroll-padding-inline:2rem] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:grid-cols-12 md:gap-5 md:overflow-visible md:px-0 md:pb-0"
      >
        {items.map((item, i) => {
          const featured = i === 0;
          return (
            <li
              key={item.name}
              ref={(el) => {
                refs.current[i] = el;
              }}
              className={`w-[88%] shrink-0 snap-start md:w-auto ${
                featured ? 'md:col-span-7 md:row-span-2' : 'md:col-span-5'
              }`}
            >
              <figure
                className={`relative flex h-full flex-col overflow-hidden rounded-panel border border-border bg-surface ${
                  featured ? 'justify-between p-6 md:p-10' : 'justify-between p-6'
                }`}
              >
                {featured && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -end-24 -top-24 size-72 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--accent)_16%,transparent),transparent)]"
                  />
                )}
                <span
                  aria-hidden="true"
                  dir="ltr"
                  className={`block select-none font-sans font-semibold leading-none text-accent ${
                    featured ? 'h-14 text-[7rem] md:h-20 md:text-[9rem]' : 'h-8 text-6xl'
                  }`}
                >
                  {'\u201C'}
                </span>
                <blockquote
                  className={`relative mt-2 flex-1 text-foreground ${
                    featured
                      ? 'text-2xl font-medium leading-snug tracking-tight text-pretty md:text-3xl md:leading-[1.25] 2xl:text-4xl 2xl:leading-[1.2]'
                      : 'text-base leading-relaxed text-pretty'
                  }`}
                >
                  <p>{item.quote}</p>
                </blockquote>
                <figcaption className={`relative flex items-center gap-3 border-t border-border ${featured ? 'pt-6 mt-8' : 'pt-5 mt-6'}`}>
                  <Avatar name={item.name} large={featured} />
                  <span className="min-w-0 text-sm">
                    <span className="block font-medium text-foreground">{item.name}</span>
                    <span className="block text-muted">
                      {item.role}, {item.company}
                    </span>
                  </span>
                </figcaption>
              </figure>
            </li>
          );
        })}
      </ul>

      <div className="mt-5 flex justify-center gap-1 md:hidden">
        {items.map((item, i) => (
          <button
            key={item.name}
            type="button"
            aria-label={dotLabel(i, items.length)}
            aria-current={active === i ? 'true' : undefined}
            onClick={() => go(i)}
            className="group flex size-11 items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span
              className={`block h-2 rounded-full transition-[width,background-color] duration-300 ease-out motion-reduce:transition-none ${
                active === i ? 'w-6 bg-accent' : 'w-2 bg-border group-hover:bg-muted'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
