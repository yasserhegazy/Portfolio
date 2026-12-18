'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/translations';
import Section from '@/components/ui/Section';
import Reveal from '@/components/ui/Reveal';
import CompanyMark from '@/components/experience/CompanyMark';
import '@/components/experience/experience.css';

const EASE = [0.16, 1, 0.3, 1] as const;

export default function Experience() {
  const { language } = useLanguage();
  const t = translations[language].experience;
  const reduce = useReducedMotion();
  const [open, setOpen] = useState<string | null>(null);

  // Desktop: first row open by default. Mobile stays collapsed.
  useEffect(() => {
    if (window.matchMedia('(min-width: 768px)').matches) setOpen(t.jobs[0]?.id ?? null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
                data-open={isOpen}
                className="exp-row group relative grid cursor-pointer gap-4 rounded-card px-3 py-5 transition-colors duration-200 ease-out hover:bg-surface active:bg-surface/70 md:-mx-3 md:grid-cols-12 md:gap-10 md:py-6"
              >
                <div className="md:col-span-5 lg:col-span-4">
                  <div className="flex items-center gap-3">
                    <CompanyMark id={job.logo} name={job.company} />
                    <span className="min-w-0 text-lg font-semibold text-foreground md:text-balance">{job.company}</span>
                  </div>
                  <p className="mt-2 text-sm text-muted md:ms-[52px] md:mt-1">{job.dates}</p>
                  <p className="mt-0.5 hidden text-sm text-muted md:ms-[52px] md:block">
                    {job.type} · {job.mode}
                  </p>
                </div>

                <div className="md:col-span-7 lg:col-span-8">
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
                      className="flex w-full items-start justify-between min-h-11 gap-4 rounded-input py-2 text-start text-lg font-semibold text-foreground"
                    >
                      <span dir="auto">{job.title}</span>
                      <span className="sr-only">{isOpen ? t.collapse : t.expand}</span>
                      <ChevronDown
                        aria-hidden="true"
                        className={`mt-0.5 h-5 w-5 shrink-0 text-muted transition-transform duration-300 ease-out group-hover:text-foreground ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  </h3>
                  <p className="mt-2 text-lg leading-snug text-foreground md:text-xl">
                    <span dir="ltr" className="tabular relative inline-block font-mono text-2xl font-semibold text-accent md:text-3xl">
                      {job.outcome.metric}
                      <m.span
                        aria-hidden="true"
                        initial={reduce ? false : { scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true, amount: 1 }}
                        transition={{ duration: 0.8, ease: EASE, delay: 0.3 }}
                        className="absolute inset-x-0 -bottom-0.5 h-[2px] origin-left rounded-full bg-accent"
                      />
                    </span>{' '}
                    <bdi>{job.outcome.text}</bdi>
                  </p>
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
                    <div className="px-3 pb-6 md:col-span-7 md:col-start-6 lg:col-span-8 lg:col-start-5">
                    <p className="mb-4 text-sm text-muted md:hidden">
                      {job.type} · {job.mode}
                    </p>
                    <ul className="space-y-2">
                      {job.bullets.map((b) => (
                        <li key={b} className="max-w-body text-[15px] leading-relaxed text-foreground">
                          <bdi>{b}</bdi>
                        </li>
                      ))}
                    </ul>
                    <ul className="mt-3 space-y-3 border-t border-border pt-3">
                      {job.details.map((d) => (
                        <li key={d} className="max-w-body text-[15px] leading-relaxed text-muted">
                          <bdi>{d}</bdi>
                        </li>
                      ))}
                    </ul>
                    <p dir="auto" className="mt-4 text-sm text-muted">{job.stack}</p>
                    </div>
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
