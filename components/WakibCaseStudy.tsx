'use client';

import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/translations';
import Section from '@/components/ui/Section';
import Reveal from '@/components/ui/Reveal';
import Button from '@/components/ui/Button';
import WakibLivePreview from '@/components/ui/WakibLivePreview';
import PipelineSteps from '@/components/wakib/PipelineSteps';

const LIVE_SHOTS = [
  '/images/projects/wakib-live/feed-en.webp',
  '/images/projects/wakib-live/feed-ar.webp',
  '/images/projects/wakib-live/article-en.webp',
] as const;

export default function WakibCaseStudy() {
  const { language } = useLanguage();
  const w = translations[language].wakib;

  const shots = LIVE_SHOTS.map((src, i) => ({ src, caption: w.preview.shots[i] ?? '' }));

  return (
    <Section id="wakib" labelledBy="wakib-title">
      <Reveal>
        <h2 id="wakib-title" className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
          {w.title}
        </h2>
        <p className="mt-3 max-w-body text-muted">{w.subtitle}</p>
        <p className="mt-1 text-sm text-muted">{w.context}</p>
      </Reveal>

      <div data-cable="grid" className="mt-12 grid grid-cols-1 gap-10 [&>*]:min-w-0 lg:grid-cols-12 lg:gap-14">
        <Reveal className="lg:col-span-7" stagger={1}>
          <WakibLivePreview
            liveUrl={w.liveUrl}
            badge={w.preview.badge}
            openLabel={w.preview.open}
            hint={w.preview.hint}
            shots={shots}
          />
        </Reveal>

        <div className="space-y-8 lg:col-span-5">
          <Reveal stagger={2}>
            <h3 className="text-sm font-medium text-muted">{w.labels.problem}</h3>
            <p className="mt-2 leading-relaxed text-foreground">{w.problem}</p>
          </Reveal>

          <Reveal stagger={3}>
            <h3 className="text-sm font-medium text-muted">{w.labels.built}</h3>
            <ul className="mt-2 space-y-3">
              {w.built.map((b) => (
                <li key={b} className="leading-relaxed text-foreground">
                  {b}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal stagger={4}>
            <h3 className="text-sm font-medium text-muted">{w.labels.results}</h3>
            <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-border pt-5">
              {w.results.map((r) => (
                <div key={r.label}>
                  <dt className="sr-only">{r.label}</dt>
                  <dd>
                    <span dir="ltr" className="tabular block font-mono text-4xl font-semibold leading-none tracking-tight text-accent md:text-5xl">
                      {r.value}
                    </span>
                    <span dir="auto" className="mt-2 block text-sm text-muted">{r.label}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal stagger={5} className="flex flex-wrap items-center gap-3 pt-2">
            <Button href={w.liveUrl} target="_blank" rel="noopener noreferrer">
              {w.liveLabel}
              <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
            </Button>
            <Button href="#work" variant="ghost">
              {w.detailsLabel}
            </Button>
          </Reveal>
        </div>
      </div>

      <Reveal className="mt-16 md:mt-20">
        <h3 className="mb-8 text-xl font-semibold text-foreground">{w.pipelineTitle}</h3>
        <PipelineSteps steps={w.pipeline} title={w.pipelineTitle} />
      </Reveal>
    </Section>
  );
}
