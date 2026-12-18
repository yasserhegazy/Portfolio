'use client';

import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/translations';
import Section from '@/components/ui/Section';
import Reveal from '@/components/ui/Reveal';
import Education from '@/components/Education';

export default function Skills() {
  const { language } = useLanguage();
  const t = translations[language].skills;

  return (
    <Section id="skills" labelledBy="skills-heading">
      <Reveal>
        <h2 id="skills-heading" className="text-3xl font-semibold tracking-tight text-foreground text-balance md:text-4xl">
          {t.title}
        </h2>
      </Reveal>

      <div className="mt-14 grid gap-14 lg:grid-cols-12 lg:gap-0">
        <div className="grid gap-x-12 gap-y-12 sm:grid-cols-2 lg:col-span-8 lg:pe-12">
          {t.groups.map((g, i) => (
            <Reveal key={g.id} stagger={i}>
              <h3 className="text-xl font-semibold tracking-tight text-foreground text-balance md:text-2xl">
                {g.title}
              </h3>
              <p className="mt-4 max-w-body font-mono text-[14px] leading-7 text-foreground">
                {g.tools.map((tool, j) => (
                  <React.Fragment key={tool}>
                    {j > 0 && (
                      <>
                        {' '}
                        <span aria-hidden="true" className="px-1 text-muted">
                          /
                        </span>{' '}
                      </>
                    )}
                    <span className="whitespace-nowrap">{tool}</span>
                  </React.Fragment>
                ))}
              </p>
              <a
                href={`#${g.evidenceId}`}
                className="group mt-4 inline-flex items-center gap-1 rounded-sm text-sm text-muted transition-colors duration-200 ease-out hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span className="sr-only">{t.evidenceLabel}: </span>
                <span className="tabular">{g.evidence}</span>
                <ArrowUpRight aria-hidden="true" className="size-3.5 rtl:-scale-x-100" />
              </a>
            </Reveal>
          ))}
        </div>

        <div className="lg:col-span-4">
          <Reveal delay={0.1}>
            <Education />
          </Reveal>
        </div>
      </div>
    </Section>
  );
}
