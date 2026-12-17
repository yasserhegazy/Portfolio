'use client';

import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/translations';
import Section from '@/components/ui/Section';
import Reveal from '@/components/ui/Reveal';

export default function Testimonials() {
  const { language } = useLanguage();
  const t = translations[language].testimonials;

  return (
    <Section id="testimonials" labelledBy="testimonials-heading">
      <Reveal>
        <h2 id="testimonials-heading" className="text-3xl font-semibold tracking-tight text-foreground text-balance md:text-4xl">
          {t.title}
        </h2>
      </Reveal>

      <div className="mt-12 grid gap-12 md:grid-cols-3 md:gap-10">
        {t.items.map((item, i) => (
          <Reveal key={item.name} stagger={i}>
            <figure className="flex h-full flex-col">
              <blockquote className="text-[15px] leading-relaxed text-foreground">
                <p>
                  <span aria-hidden="true">{'\u201C'}</span>
                  {item.quote}
                  <span aria-hidden="true">{'\u201D'}</span>
                </p>
              </blockquote>
              <figcaption className="mt-5 text-sm">
                <span className="block font-medium text-foreground">{item.name}</span>
                <span className="block text-muted">{item.role}</span>
                <span className="block text-muted">{item.company}</span>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
