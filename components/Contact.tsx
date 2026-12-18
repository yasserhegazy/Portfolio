'use client';

import React from 'react';
import { Download, Github, Linkedin } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/translations';
import Section from '@/components/ui/Section';
import Reveal from '@/components/ui/Reveal';
import CopyEmail from '@/components/contact/CopyEmail';
import ContactForm from '@/components/contact/ContactForm';

const LINKEDIN_URL = 'https://www.linkedin.com/in/yasser-hegazy/';
const GITHUB_URL = 'https://github.com/yasserhegazy';
const CV_URL = '/cv/Yasser-Hegazy-CV.pdf';

const linkClass =
  'inline-flex h-10 items-center gap-2 rounded-full border border-border bg-background px-4 text-sm text-foreground transition-[border-color,color,transform] duration-200 ease-out hover:border-accent hover:text-accent active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

export default function Contact() {
  const { language } = useLanguage();
  const t = translations[language].contact;

  return (
    <Section id="contact" labelledBy="contact-heading">
      <Reveal>
        <div className="relative isolate overflow-hidden rounded-[28px] border border-border bg-surface p-6 sm:p-10 lg:p-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -start-32 -top-32 -z-10 size-[28rem] rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--accent)_20%,transparent),transparent)]"
          />
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="min-w-0 lg:col-span-6">
              <p className="text-sm text-muted">{t.title}</p>
              <h2 id="contact-heading" className="mt-3 text-3xl font-semibold leading-[1.1] tracking-tight text-foreground text-balance md:text-5xl">
                {t.sentence} <span className="text-accent">{t.sentenceAccent}</span>
              </h2>
              <p className="mt-6 max-w-body text-base leading-relaxed text-muted md:text-lg">{t.lead}</p>

              <div className="mt-8 border-t border-border pt-8">
                <CopyEmail email={t.email} copyLabel={t.copy} copiedLabel={t.copied} />
              </div>

              <ul className="mt-8 flex flex-wrap gap-3">
                <li>
                  <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    <Linkedin aria-hidden="true" className="size-4" />
                    {t.links.linkedin}
                  </a>
                </li>
                <li>
                  <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    <Github aria-hidden="true" className="size-4" />
                    {t.links.github}
                  </a>
                </li>
                <li>
                  <a href={CV_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    <Download aria-hidden="true" className="size-4" />
                    {t.links.cv}
                  </a>
                </li>
              </ul>
            </div>

            <div className="min-w-0 lg:col-span-6">
              <ContactForm labels={t.form} errors={t.errors} success={t.success} />
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
