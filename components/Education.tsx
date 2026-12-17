'use client';

import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/translations';
import CertDisclosure from '@/components/skills/CertDisclosure';

/** Right column of the Skills section: degree, project, certifications. */
export default function Education() {
  const { language } = useLanguage();
  const t = translations[language].education;

  return (
    <aside aria-labelledby="education-heading" className="lg:border-s lg:border-border lg:ps-10">
      <h3 id="education-heading" className="text-sm font-medium text-muted">
        {t.title}
      </h3>

      <p className="mt-4 text-xl font-semibold tracking-tight text-foreground text-balance">{t.degree}</p>
      <p className="mt-1 text-[15px] text-foreground">{t.university}</p>
      <p className="tabular mt-1 text-sm text-muted">{t.period}</p>

      <p className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="tabular font-mono text-2xl font-medium text-accent">{t.gpa}</span>
        <span className="text-sm text-muted">{t.rank}</span>
      </p>

      <div className="mt-8">
        <p className="text-[15px] font-medium text-foreground">{t.project.title}</p>
        <p className="mt-1 max-w-body text-sm leading-relaxed text-muted">{t.project.description}</p>
      </div>

      <div className="mt-8">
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
