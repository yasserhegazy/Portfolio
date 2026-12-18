'use client';

import Image from 'next/image';
import { Linkedin, Github, Mail, Download } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/translations';
import Container from '@/components/ui/Container';
import Button from '@/components/ui/Button';
import Reveal from '@/components/ui/Reveal';
import ProofStrip from '@/components/hero/ProofStrip';

const LINKEDIN = 'https://www.linkedin.com/in/yasser-hegazy/';
const GITHUB = 'https://github.com/yasserhegazy';
const EMAIL = 'mailto:yasseranahegazy@gmail.com';

const iconLink =
  'inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted transition-colors duration-200 ease-out hover:border-muted hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

export default function Hero() {
  const { language } = useLanguage();
  const h = translations[language].hero;

  return (
    <section id="home" aria-labelledby="hero-name" className="pt-10 pb-14 md:pt-20 md:pb-20">
      <Container>
        <div className="grid grid-cols-12 items-center gap-y-6 md:gap-x-10">
          <Reveal immediate className="relative col-span-5 aspect-[4/5] w-28 overflow-hidden rounded-card border border-border bg-surface sm:w-36 md:order-2 md:col-span-5 md:w-full">
            <Image
              src="/images/profile.jpg"
              alt={h.portraitAlt}
              fill
              priority
              sizes="(min-width: 1120px) 440px, (min-width: 768px) 40vw, 144px"
              className="object-cover"
            />
          </Reveal>

          <div className="col-span-12 min-w-0 md:order-1 md:col-span-7">
            <Reveal immediate stagger={0}>
              <h1
                id="hero-name"
                className="text-[clamp(2.75rem,6vw,4.5rem)] font-semibold leading-[1.02] tracking-tight text-foreground"
              >
                {h.name}
              </h1>
            </Reveal>
            <Reveal immediate stagger={1}>
              <p className="mt-3 text-xl text-muted">
                <span className="text-foreground">{h.role}</span>
                <span className="mx-2" aria-hidden="true">·</span>
                <span className="text-base">{h.location}</span>
              </p>
            </Reveal>
            <Reveal immediate stagger={2}>
              <p className="mt-5 max-w-body text-lg leading-relaxed text-foreground md:text-xl">{h.impact}</p>
            </Reveal>
            <Reveal immediate stagger={3} className="mt-7 flex flex-wrap items-center gap-3">
              <Button href="/cv/Yasser-Hegazy-CV.pdf" download size="lg">
                <Download className="h-4 w-4" aria-hidden="true" />
                {h.downloadCV}
              </Button>
              <Button href="#contact" variant="ghost" size="lg">
                {h.contact}
              </Button>
              <span className="mx-1 hidden h-6 w-px bg-border sm:block" aria-hidden="true" />
              <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className={iconLink} aria-label={h.links.linkedin}>
                <Linkedin className="h-[18px] w-[18px]" />
              </a>
              <a href={GITHUB} target="_blank" rel="noopener noreferrer" className={iconLink} aria-label={h.links.github}>
                <Github className="h-[18px] w-[18px]" />
              </a>
              <a href={EMAIL} className={iconLink} aria-label={h.links.email}>
                <Mail className="h-[18px] w-[18px]" />
              </a>
            </Reveal>
          </div>
        </div>

        <Reveal immediate delay={0.4} className="mt-12 md:mt-16">
          <ProofStrip items={h.proof} />
        </Reveal>
      </Container>
    </section>
  );
}
