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
  'inline-flex size-11 items-center justify-center rounded-full border border-border text-muted transition-colors duration-200 ease-out hover:border-muted hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

export default function Hero() {
  const { language } = useLanguage();
  const h = translations[language].hero;

  return (
    <section id="home" aria-labelledby="hero-name" className="pt-6 pb-14 md:pt-20 md:pb-20 [@media(max-height:800px)]:pt-3 md:[@media(max-height:800px)]:pt-6 md:[@media(max-height:800px)]:pb-10 [@media(min-height:1100px)]:flex [@media(min-height:1100px)]:min-h-[70dvh] [@media(min-height:1100px)]:items-center">
      <Container className="w-full">
        <div className="grid grid-cols-12 items-center gap-y-0 md:gap-x-10 md:gap-y-6">
          <div className="relative col-span-12 md:order-2 md:col-span-5">
            <div aria-hidden="true" className="hero-light pointer-events-none absolute -inset-8 md:-inset-14" />
            <Reveal immediate className="portrait-frame relative isolate mx-auto aspect-[4/5] max-h-[46svh] w-full overflow-hidden rounded-card border border-border bg-surface md:max-h-none">
              <Image
                src="/images/profile.jpg"
                alt={h.portraitAlt}
                fill
                priority
                sizes="(min-width: 1120px) 440px, (min-width: 768px) 40vw, 100vw"
                className="object-cover object-top saturate-[0.9] contrast-[1.03]"
              />
              <span aria-hidden="true" className="portrait-tint absolute inset-0" />
              <span aria-hidden="true" className="portrait-fade absolute inset-0" />
            </Reveal>
          </div>

          <div className="relative z-10 col-span-12 -mt-14 min-w-0 min-[390px]:-mt-16 md:order-1 md:col-span-7 md:mt-0">
            <Reveal immediate stagger={0}>
              <h1
                id="hero-name"
                className="text-[clamp(2.5rem,9vw,3.75rem)] font-semibold leading-[0.98] tracking-[-0.035em] text-foreground min-[390px]:text-[clamp(3rem,9vw,3.75rem)] md:text-[clamp(3.75rem,7.2vw,6rem)] 2xl:text-[6.5rem] rtl:leading-[1.15] rtl:tracking-normal"
              >
                {h.name}
              </h1>
            </Reveal>
            <Reveal immediate stagger={1}>
              <p className="mt-4 text-xl text-muted rtl:mt-5 rtl:leading-relaxed">
                <span className="text-foreground">{h.role}</span>
                <span className="mx-2 hidden sm:inline" aria-hidden="true">·</span>
                <span className="mt-1 block text-base sm:mt-0 sm:inline">
                  {h.location.split(/(?<=[,،]) /).map((part, i, a) => (
                    <span key={i}>
                      <span className="whitespace-nowrap">{part}</span>
                      {i < a.length - 1 ? ' ' : ''}
                    </span>
                  ))}
                </span>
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

        <Reveal immediate delay={0.4} className="mt-12 md:mt-20">
          <ProofStrip items={h.proof} />
        </Reveal>
      </Container>
    </section>
  );
}
