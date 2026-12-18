'use client';

import Image from 'next/image';
import { ArrowUp, Github, Linkedin, Mail } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/translations';
import Container from '@/components/ui/Container';

const LINKEDIN = 'https://www.linkedin.com/in/yasser-hegazy/';
const GITHUB = 'https://github.com/yasserhegazy';
const EMAIL = 'mailto:yasseranahegazy@gmail.com';

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';
const textLink = `rounded-sm text-muted transition-colors duration-200 ease-out hover:text-foreground ${focusRing}`;
const iconLink = `inline-flex size-11 items-center justify-center rounded-full border border-border text-muted transition-[color,border-color,transform] duration-200 ease-out hover:border-accent hover:text-foreground active:scale-[0.96] ${focusRing}`;
const colTitle = 'text-sm font-medium text-foreground';

export default function Footer() {
  const { language } = useLanguage();
  const t = translations[language];
  const f = t.footer;

  const explore = [
    { href: '#experience', label: t.nav.experience },
    { href: '#work', label: t.nav.work },
    { href: '#skills', label: t.nav.skills },
    { href: '#contact', label: t.nav.contact },
  ];

  return (
    <footer className="relative overflow-hidden border-t border-border pb-28 pt-16 md:pb-10 md:pt-20">
      {/* Static accent light along the top edge, same language as the hero proof band. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[15%] top-0 h-px bg-gradient-to-r from-transparent via-[color-mix(in_srgb,var(--accent)_60%,transparent)] to-transparent"
      />
      <Container>
        <div className="grid items-start gap-12 md:grid-cols-[1.4fr_1fr_1fr] md:gap-8 lg:grid-cols-12">
          {/* About */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-5">
              <Image
                src="/images/yasser.webp"
                alt={f.photoAlt}
                width={128}
                height={128}
                className="size-24 shrink-0 rounded-2xl border border-border object-cover sm:size-32"
              />
              <div className="min-w-0">
                <p className="text-3xl font-semibold leading-[1.05] tracking-tight text-foreground sm:text-4xl">{t.hero.name}</p>
                <p className="mt-2 text-lg text-accent">{t.hero.role}</p>
              </div>
            </div>
            <p className="mt-5 max-w-body leading-relaxed text-muted">{f.bio}</p>
            <p className="mt-6 inline-flex items-center gap-2.5 rounded-full border border-border bg-surface px-4 py-2 text-sm text-foreground">
              {/* Real state: availability. */}
              <span aria-hidden="true" className="relative flex size-2">
                <span className="absolute inline-flex size-full rounded-full bg-emerald-400 opacity-60 motion-safe:animate-ping" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
              </span>
              {f.status}
            </p>
          </div>

          {/* Explore */}
          <nav aria-label={f.exploreTitle} className="lg:col-span-2 lg:col-start-7">
            <p className={colTitle}>{f.exploreTitle}</p>
            <ul className="mt-4 space-y-3 text-[15px]">
              {explore.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className={textLink}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Now */}
          <div className="lg:col-span-4">
            <p className={colTitle}>{f.nowTitle}</p>
            <dl className="mt-4 space-y-4">
              {f.now.map((n) => (
                <div key={n.label}>
                  <dt className="text-xs text-muted">{n.label}</dt>
                  <dd dir="auto" className="mt-0.5 rtl:text-right text-[15px] text-foreground">{n.detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="mt-14 flex flex-col-reverse gap-6 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted">{f.copyright}</p>
          <div className="flex items-center gap-3">
            <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" aria-label={f.linkedin} className={iconLink}>
              <Linkedin aria-hidden="true" className="size-[18px]" />
            </a>
            <a href={GITHUB} target="_blank" rel="noopener noreferrer" aria-label={f.github} className={iconLink}>
              <Github aria-hidden="true" className="size-[18px]" />
            </a>
            <a href={EMAIL} aria-label={f.email} className={iconLink}>
              <Mail aria-hidden="true" className="size-[18px]" />
            </a>
            <a
              href="#home"
              className={`ms-2 inline-flex h-11 items-center gap-2 rounded-full border border-border px-4 text-sm text-foreground transition-[border-color,transform] duration-200 ease-out hover:border-accent active:scale-[0.98] ${focusRing}`}
            >
              <ArrowUp aria-hidden="true" className="size-4" />
              {f.top}
            </a>
          </div>
        </div>
      </Container>
    </footer>
  );
}
