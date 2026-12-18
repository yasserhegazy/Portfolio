'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/translations';
import Section from '@/components/ui/Section';
import Reveal from '@/components/ui/Reveal';
import WorkCard from '@/components/work/WorkCard';
import WorkModal from '@/components/work/WorkModal';
import MoreProjects from '@/components/work/MoreProjects';
import '@/components/work/work.css';

export default function Projects() {
  const { language } = useLanguage();
  const t = translations[language];
  const w = t.work;
  const [openId, setOpenId] = useState<string | null>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);

  const open = useCallback((id: string, el: HTMLButtonElement) => {
    openerRef.current = el;
    setOpenId(id);
  }, []);

  const close = useCallback(() => {
    setOpenId(null);
    // return focus to the opener once the dialog is gone
    requestAnimationFrame(() => openerRef.current?.focus());
  }, []);

  // wide item first, then the rest (keeps the desktop bento order)
  const items = [...w.items.filter((i) => i.wide), ...w.items.filter((i) => !i.wide)];
  const trackRef = useRef<HTMLUListElement | null>(null);
  const [current, setCurrent] = useState(0);

  // track the snapped card with IntersectionObserver (no scroll listeners)
  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof IntersectionObserver === 'undefined') return;
    const slides = Array.from(track.children) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setCurrent(slides.indexOf(e.target as HTMLElement));
        }
      },
      { root: track, threshold: 0.6 },
    );
    slides.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [items.length]);

  const goTo = (i: number) => {
    const el = trackRef.current?.children[i] as HTMLElement | undefined;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', inline: 'start', block: 'nearest' });
  };
  const active = w.items.find((i) => i.id === openId);

  return (
    <Section id="work" labelledBy="work-title">
      <div className="mb-10 max-w-2xl md:mb-14">
        <h2 id="work-title" className="text-3xl font-semibold text-foreground md:text-4xl">
          {w.title}
        </h2>
        <p className="mt-3 text-lg text-muted">{w.subtitle}</p>
      </div>

      <Reveal>
        <ul ref={trackRef} className="work-track">
          {items.map((item, i) => (
            <li
              key={item.id}
              className={`work-slide ${item.wide ? 'work-slide--wide' : ''} ${i === items.length - 1 && !item.wide ? 'work-slide--last' : ''}`}
            >
              <WorkCard split={i === items.length - 1 && !item.wide} item={item} viewLabel={w.viewProject} onOpen={(el) => open(item.id, el)} />
            </li>
          ))}
        </ul>

        <div className="mt-1 flex items-center justify-center md:hidden">
          {items.map((item, i) => (
            <button
              key={item.id}
              type="button"
              className="work-dot"
              aria-label={item.title}
              aria-current={i === current}
              onClick={() => goTo(i)}
            >
              <span />
            </button>
          ))}
        </div>
      </Reveal>

      <MoreProjects copy={w} />

      <AnimatePresence>
        {active && <WorkModal key={active.id} item={active} copy={w} onClose={close} />}
      </AnimatePresence>
    </Section>
  );
}
