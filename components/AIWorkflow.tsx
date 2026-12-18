'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/translations';
import Section from '@/components/ui/Section';
import Reveal from '@/components/ui/Reveal';
import '@/components/work/workflow.css';

/** Four steps as a 2x2 bento (asymmetric on desktop, compact on mobile). */
export default function AIWorkflow() {
  const { language } = useLanguage();
  const w = translations[language].aiWorkflow;

  return (
    <Section id="workflow" labelledBy="workflow-title" className="border-t border-border">
      <div className="mb-10 max-w-2xl md:mb-14">
        <h2 id="workflow-title" className="text-3xl font-semibold text-foreground md:text-4xl">
          {w.title}
        </h2>
      </div>

      <ol className="flow-grid grid grid-cols-2 auto-rows-fr gap-3 md:gap-5">
        {w.steps.map((s, i) => (
          <Reveal as="li" key={s.key} stagger={i} className={`flow-cell ${i === 2 ? 'flow-cell--accent' : ''}`}>
            <span aria-hidden className="flow-num font-mono" dir="ltr">
              {String(i + 1).padStart(2, '0')}
            </span>
            <div className="flow-body">
              <h3 className="text-base font-semibold text-foreground md:text-2xl">{s.label}</h3>
              <p className="mt-1.5 text-[13px] leading-snug text-muted md:mt-2 md:max-w-sm md:text-base md:leading-relaxed">
                {s.value}
              </p>
            </div>
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}
