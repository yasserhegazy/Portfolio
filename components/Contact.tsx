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
  'inline-flex items-center gap-2 rounded-sm text-[15px] text-foreground underline-offset-4 transition-colors duration-200 ease-out hover:text-accent hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

export default function Contact() {
  const { language } = useLanguage();
  const t = translations[language].contact;

  return (
    <Section id="contact" labelledBy="contact-heading">
      <div className="grid gap-14 lg:grid-cols-12 lg:gap-0">
        <Reveal className="lg:col-span-6 lg:pe-12">
          <p className="text-sm text-muted">{t.title}</p>
          <h2 id="contact-heading" className="mt-3 text-3xl font-semibold leading-[1.1] tracking-tight text-foreground text-balance md:text-5xl">
            {t.sentence} <span className="text-accent">{t.sentenceAccent}</span>
          </h2>
          <p className="mt-6 max-w-body text-lg leading-relaxed text-muted">{t.lead}</p>

          <div className="mt-10">
            <CopyEmail email={t.email} copyLabel={t.copy} copiedLabel={t.copied} />
          </div>

          <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-3">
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
        </Reveal>

        <Reveal className="lg:col-span-6" delay={0.1}>
          <ContactForm labels={t.form} errors={t.errors} success={t.success} />
        </Reveal>
      </div>
    </Section>
  );
}
