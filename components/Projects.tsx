'use client';

import { useCallback, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/translations';
import Section from '@/components/ui/Section';
import Reveal from '@/components/ui/Reveal';
import WorkCard from '@/components/work/WorkCard';
import WorkModal from '@/components/work/WorkModal';
import MoreProjects from '@/components/work/MoreProjects';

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

  const wideItem = w.items.find((i) => i.wide);
  const rest = w.items.filter((i) => !i.wide);
  const active = w.items.find((i) => i.id === openId);

  return (
    <Section id="work" labelledBy="work-title">
      <div className="mb-10 max-w-2xl md:mb-14">
        <h2 id="work-title" className="text-3xl font-semibold text-foreground md:text-4xl">
          {w.title}
        </h2>
        <p className="mt-3 text-lg text-muted">{w.subtitle}</p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 md:gap-6">
        {wideItem && (
          <Reveal className="md:col-span-2">
            <WorkCard item={wideItem} viewLabel={w.viewProject} onOpen={(el) => open(wideItem.id, el)} />
          </Reveal>
        )}
        {rest.map((item, i) => (
          <Reveal key={item.id} stagger={i} className={i === 0 ? 'md:col-span-1' : ''}>
            <WorkCard item={item} viewLabel={w.viewProject} onOpen={(el) => open(item.id, el)} />
          </Reveal>
        ))}
      </div>

      <MoreProjects copy={w} />

      <AnimatePresence>
        {active && <WorkModal key={active.id} item={active} copy={w} onClose={close} />}
      </AnimatePresence>
    </Section>
  );
}
