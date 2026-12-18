'use client';

import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/translations';
import Section from '@/components/ui/Section';
import Reveal from '@/components/ui/Reveal';
import Education from '@/components/Education';
import { Database, Zap, Route, ChartLine, GitBranch } from 'lucide-react';
import CapabilityTile, { type ToolSlot } from '@/components/skills/CapabilityTile';

/**
 * Maps each capability group's tools (by index, same order as translations)
 * to monochrome icon slugs. Tools without a slug render as plain text chips.
 */
const GROUP_VISUALS: Record<
  string,
  { slots: ToolSlot[]; variant: 'tinted' | 'plain'; large?: boolean; className: string }
> = {
  llm: {
    slots: [{ slugs: ['langgraph'] }, { slugs: [], label: 'RAG', icon: Database }, { slugs: [], icon: Zap }, { slugs: [], icon: Route }],
    variant: 'tinted',
    large: true,
    className: 'md:col-span-2 lg:col-span-4',
  },
  backend: {
    slots: [{ slugs: ['python', 'fastapi'] }, { slugs: ['laravel'] }, { slugs: ['postgresql'] }, { slugs: ['redis'] }],
    variant: 'plain',
    className: 'md:col-span-1 lg:col-span-2',
  },
  cloud: {
    slots: [{ slugs: [], wordmark: true }, { slugs: [], icon: ChartLine }, { slugs: ['docker'] }, { slugs: [], icon: GitBranch }],
    variant: 'plain',
    className: 'md:col-span-1 lg:col-span-2',
  },
  frontend: {
    slots: [{ slugs: ['nextdotjs'] }, { slugs: ['react'] }, { slugs: ['typescript'] }, { slugs: ['tailwindcss'] }],
    variant: 'plain',
    large: true,
    className: 'md:col-span-1 lg:col-span-4',
  },
};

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

      <div className="mt-10 grid gap-4 md:mt-14 md:grid-cols-2 lg:grid-cols-6 lg:gap-5">
        {t.groups.map((g, i) => {
          const v = GROUP_VISUALS[g.id] ?? { slots: [], variant: 'plain' as const, className: 'md:col-span-1 lg:col-span-2' };
          return (
            <Reveal key={g.id} stagger={i} className={`flex ${v.className} [&>*]:w-full`}>
              <CapabilityTile
                title={g.title}
                tools={g.tools}
                slots={v.slots}
                evidence={g.evidence}
                evidenceId={g.evidenceId}
                evidenceLabel={t.evidenceLabel}
                variant={v.variant}
                large={v.large}
              />
            </Reveal>
          );
        })}
        <Reveal delay={0.1} className="flex md:col-span-1 lg:col-span-2 lg:col-start-5 lg:row-span-3 lg:row-start-1 [&>*]:w-full">
          <Education />
        </Reveal>
      </div>
    </Section>
  );
}
