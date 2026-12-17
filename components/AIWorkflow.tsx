'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/translations';
import Section from '@/components/ui/Section';
import Reveal from '@/components/ui/Reveal';

/** Static 4-step row: a thin rule through the labels; vertical on mobile. */
export default function AIWorkflow() {
  const { language } = useLanguage();
  const w = translations[language].aiWorkflow;

  return (
    <Section id="workflow" labelledBy="workflow-title" className="border-t border-border">
      <div className="mb-12 max-w-2xl md:mb-16">
        <h2 id="workflow-title" className="text-3xl font-semibold text-foreground md:text-4xl">
          {w.title}
        </h2>
        <p className="mt-3 text-lg text-muted">{w.subtitle}</p>
      </div>

      <ol className="relative grid gap-10 md:grid-cols-4 md:gap-8">
        {/* connector: vertical on mobile, horizontal from md */}
        <span
          aria-hidden
          className="absolute inset-y-2 start-[5px] w-px bg-border md:inset-x-0 md:inset-y-auto md:start-0 md:top-[5px] md:h-px md:w-auto"
        />
        {w.steps.map((s, i) => (
          <Reveal as="li" key={s.key} stagger={i} className="relative ps-8 md:ps-0 md:pt-9">
            <span
              aria-hidden
              className="absolute start-0 top-1.5 h-[11px] w-[11px] rounded-full border border-accent bg-background md:top-0"
            />
            <h3 className="text-xl font-semibold text-foreground">{s.label}</h3>
            <p className="mt-2 max-w-xs leading-relaxed text-muted">{s.value}</p>
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}
