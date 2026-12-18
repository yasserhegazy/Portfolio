'use client';

import { ArrowUp } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/translations';
import Container from '@/components/ui/Container';

const link =
  'rounded-sm text-muted transition-colors duration-200 ease-out hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

export default function Footer() {
  const { language } = useLanguage();
  const t = translations[language];
  const f = t.footer;
  // Falls back until footer.top is added to the translation files.
  const backToTop = (f as { top?: string }).top ?? (language === 'ar' ? 'العودة للأعلى' : 'Back to top');

  return (
    <footer className="border-t border-border pb-24 pt-14 md:pb-10 md:pt-20">
      <Container>
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <p className="text-4xl font-semibold leading-[1.05] tracking-tight text-foreground text-balance sm:text-5xl md:text-6xl">
            {t.hero.name}
            <span className="mt-2 block text-xl font-normal tracking-normal text-accent sm:text-2xl">{t.hero.role}</span>
          </p>
          <a
            href="#home"
            className="inline-flex h-11 w-fit items-center gap-2 rounded-full border border-border px-5 text-sm text-foreground transition-[border-color,transform] duration-200 ease-out hover:border-accent active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <ArrowUp aria-hidden="true" className="size-4" />
            {backToTop}
          </a>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-border pt-6 text-sm text-muted">
          <p>{f.copyright}</p>
          <nav aria-label="Social" className="flex items-center gap-5">
            <a href="https://www.linkedin.com/in/yasser-hegazy/" target="_blank" rel="noopener noreferrer" className={link}>
              {f.linkedin}
            </a>
            <a href="https://github.com/yasserhegazy" target="_blank" rel="noopener noreferrer" className={link}>
              {f.github}
            </a>
            <a href="mailto:yasseranahegazy@gmail.com" className={link}>
              {f.email}
            </a>
          </nav>
        </div>
      </Container>
    </footer>
  );
}
