'use client';

import { useState } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/translations';
import Section from '@/components/ui/Section';
import Reveal from '@/components/ui/Reveal';
import CompanyMark from '@/components/experience/CompanyMark';

const EASE = [0.16, 1, 0.3, 1] as const;

export default function Experience() {
  const { language } = useLanguage();
  const t = translations[language].experience;
  const reduce = useReducedMotion();
  const [open, setOpen] = useState<string | null>(null);

  return (
    <Section id="experience" labelledBy="experience-title">
      <Reveal>
        <h2 id="experience-title" className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
          {t.title}
        </h2>
        <p className="mt-3 max-w-body text-muted">{t.subtitle}</p>
      </Reveal>

      <ol className="mt-12 md:mt-16">
        {t.jobs.map((job, i) => {
          const isOpen = open === job.id;
          const panelId = `exp-${job.id}-panel`;
          const btnId = `exp-${job.id}-btn`;
          return (
            <Reveal as="li" key={job.id} stagger={i} className={i > 0 ? 'mt-2 border-t border-border pt-2' : ''}>
              <div
                onClick={() => {
                  if (typeof window !== 'undefined' && window.getSelection()?.toString()) return;
                  setOpen(isOpen ? null : job.id);
                }}
                className="group grid cursor-pointer gap-4 rounded-card px-3 py-6 transition-colors duration-200 ease-out hover:bg-surface active:bg-surface/70 md:-mx-3 md:grid-cols-12 md:gap-10"
              >
                <div className="md:col-span-4">
                  <div className="flex items-center gap-3">
                    <CompanyMark id={job.logo} name={job.company} />
                    <span className="font-medium text-foreground">{job.company}</span>
                  </div>
                  <p className="mt-2 text-sm text-muted">{job.dates}</p>
                  <p className="mt-0.5 text-sm text-muted">
                    {job.type} · {job.mode}
                  </p>
                </div>

                <div className="md:col-span-8">
                  <h3>
                    <button
                      type="button"
                      id={btnId}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpen(isOpen ? null : job.id);
                      }}
                      className="flex w-full items-start justify-between gap-4 rounded-input text-start text-lg font-semibold text-foreground"
                    >
                      <span>{job.title}</span>
                      <span className="sr-only">{isOpen ? t.collapse : t.expand}</span>
                      <ChevronDown
                        aria-hidden="true"
                        className={`mt-1 h-5 w-5 shrink-0 text-muted transition-transform duration-300 ease-out group-hover:text-foreground ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  </h3>
                  <p className="mt-2 text-xl leading-snug text-foreground">
                    <span dir="ltr" className="tabular me-2 inline-block font-mono font-medium text-accent">
                      {job.outcome.metric}
                    </span>
                    {job.outcome.text}
                  </p>
                  <ul className="mt-4 space-y-2">
                    {job.bullets.map((b) => (
                      <li key={b} className="max-w-body text-[15px] leading-relaxed text-muted">
                        {b}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 text-sm text-muted">{job.stack}</p>
                </div>
              </div>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <m.div
                    id={panelId}
                    role="region"
                    aria-labelledby={btnId}
                    key="panel"
                    initial={reduce ? false : { height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { height: 0, opacity: 0 }}
                    transition={reduce ? { duration: 0 } : { duration: 0.35, ease: EASE }}
                    className="overflow-hidden md:grid md:grid-cols-12 md:gap-10"
                  >
                    <ul className="space-y-3 px-3 pb-6 md:col-span-8 md:col-start-5">
                      {job.details.map((d) => (
                        <li key={d} className="max-w-body text-[15px] leading-relaxed text-muted">
                          {d}
                        </li>
                      ))}
                    </ul>
                  </m.div>
                )}
              </AnimatePresence>
            </Reveal>
          );
        })}
      </ol>
    </Section>
  );
}
