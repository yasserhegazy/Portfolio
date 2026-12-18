'use client';

import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/translations';
import Section from '@/components/ui/Section';
import Reveal from '@/components/ui/Reveal';
import TestimonialCarousel from '@/components/testimonials/TestimonialCarousel';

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

      <Reveal className="mt-10 md:mt-12" delay={0.1}>
        <TestimonialCarousel
          items={t.items}
          dotLabel={(i, total) => `${t.title} ${i + 1} / ${total}`}
        />
      </Reveal>
    </Section>
  );
}
