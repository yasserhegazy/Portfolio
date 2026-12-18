'use client';

import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/translations';
import CertDisclosure from '@/components/skills/CertDisclosure';

/** Education bento card: large GPA, rank, degree, graduation project, certifications. */
export default function Education() {
  const { language } = useLanguage();
  const t = translations[language].education;

  // "GPA 92.54" -> big number + small label (works for any language order)
  const num = t.gpa.match(/\d+(?:[.,]\d+)?/)?.[0] ?? t.gpa;
  const gpaLabel = t.gpa.replace(num, '').trim();

  return (
    <aside
      aria-labelledby="education-heading"
      className="relative isolate flex flex-col overflow-hidden rounded-panel border border-[color-mix(in_srgb,var(--accent)_35%,var(--border))] bg-surface p-5 md:p-7"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -end-24 -z-10 size-64 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--accent)_16%,transparent),transparent_70%)]"
      />

      <h3 id="education-heading" className="text-sm font-medium text-muted">
        {t.title}
      </h3>

      <div className="mt-5">
        <p dir="ltr" className="tabular font-mono text-6xl font-medium leading-none tracking-tight text-accent md:text-7xl">
          {num}
        </p>
        <p className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          {gpaLabel && <span className="text-muted">{gpaLabel}</span>}
          <span className="rounded-full border border-[color-mix(in_srgb,var(--accent)_40%,var(--border))] px-2.5 py-0.5 text-[13px] font-medium text-accent">
            {t.rank}
          </span>
        </p>
      </div>

      <div className="mt-7 border-t border-border pt-6">
        <p className="text-lg font-semibold tracking-tight text-foreground text-balance">{t.degree}</p>
        <p className="mt-1 text-[15px] text-foreground">{t.university}</p>
        <p className="tabular mt-1 text-sm text-muted">{t.period}</p>
      </div>

      <div className="mt-6 rounded-input border border-border bg-background/60 p-4">
        <p className="text-[15px] font-medium text-foreground">{t.project.title}</p>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">{t.project.description}</p>
      </div>

      <div className="mt-6">
        <h4 className="text-sm font-medium text-muted">{t.certsTitle}</h4>
        <ul className="mt-3 space-y-3">
          {t.certs.map((c) => (
            <li key={c.title} className="text-sm leading-snug text-foreground">
              {c.title}
              <span className="mt-0.5 block text-[13px] text-muted">
                {c.issuer} · <span className="tabular">{c.date}</span>
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-4">
          <CertDisclosure label={t.moreLabel} certs={t.moreCerts} />
        </div>
      </div>
    </aside>
  );
}
