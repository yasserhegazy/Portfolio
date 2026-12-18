'use client';

import { useEffect, useRef, useState } from 'react';
import { Menu, X, Moon, Sun, Download } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTheme } from '@/contexts/ThemeContext';
import { translations } from '@/translations';
import Container from '@/components/ui/Container';
import Button from '@/components/ui/Button';

const SECTION_IDS = ['experience', 'work', 'skills', 'contact'] as const;
const CV_HREF = '/cv/Yasser-Hegazy-CV.pdf';
const MENU_ID = 'mobile-menu';

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

export default function Navbar() {
  const { language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const t = translations[language];
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>('');
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  const links = [
    { id: 'experience', label: t.nav.experience },
    { id: 'work', label: t.nav.work },
    { id: 'skills', label: t.nav.skills },
    { id: 'contact', label: t.nav.contact },
  ];

  // Active section highlight
  useEffect(() => {
    const visible = new Map<string, boolean>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => visible.set(e.target.id, e.isIntersecting));
        const current = SECTION_IDS.find((id) => visible.get(id));
        setActive(current ?? '');
      },
      { rootMargin: '-40% 0px -55% 0px', threshold: 0 }
    );
    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  // Mobile sheet: Escape closes, focus moves in, then back to the button
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    sheetRef.current?.querySelector<HTMLElement>('a, button')?.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  // Close the sheet if the viewport grows to desktop
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const iconBtn = `inline-flex size-11 items-center justify-center rounded-full text-muted transition-colors duration-200 ease-out hover:text-foreground ${focusRing}`;
  const langBtn = `inline-flex h-11 items-center rounded-full px-3 text-sm text-muted transition-colors duration-200 ease-out hover:text-foreground ${focusRing}`;

  return (
    <header className="print:hidden sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-4">
        <a
          href="#home"
          className={`rounded-sm text-[15px] font-semibold tracking-tight text-foreground whitespace-nowrap ${focusRing}`}
        >
          {t.nav.name}
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {links.map((l) => {
            const isActive = active === l.id;
            return (
              <a
                key={l.id}
                href={`#${l.id}`}
                aria-current={isActive ? 'true' : undefined}
                className={`inline-flex min-h-11 flex-col justify-center rounded-full px-3 py-1.5 text-sm transition-colors duration-200 ease-out ${focusRing} ${
                  isActive ? 'bg-surface text-foreground' : 'text-muted hover:text-foreground'
                }`}
              >
                {l.label}
                <span
                  aria-hidden="true"
                  className={`mx-auto mt-0.5 block h-px bg-accent transition-[width] duration-200 ease-out ${
                    isActive ? 'w-full' : 'w-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
            className={langBtn}
            lang={language === 'en' ? 'ar' : 'en'}
          >
            {t.nav.language}
          </button>
          <button type="button" onClick={toggleTheme} className={iconBtn} aria-label={t.nav.theme}>
            {theme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>
          <Button href={CV_HREF} download size="md" className="ms-2 hidden md:inline-flex">
            <Download className="h-4 w-4" aria-hidden="true" />
            {t.nav.downloadCV}
          </Button>
          <button
            ref={menuBtnRef}
            type="button"
            onClick={() => setOpen((v) => !v)}
            className={`${iconBtn} md:hidden`}
            aria-expanded={open}
            aria-controls={MENU_ID}
            aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </Container>

      <div
        id={MENU_ID}
        ref={sheetRef}
        hidden={!open}
        className="border-t border-border bg-background md:hidden"
      >
        <Container as="div" className="flex flex-col py-3">
          {links.map((l) => (
            <a
              key={l.id}
              href={`#${l.id}`}
              onClick={() => setOpen(false)}
              aria-current={active === l.id ? 'true' : undefined}
              className={`flex min-h-11 items-center rounded-input py-3 text-base ${focusRing} ${
                active === l.id ? 'text-accent' : 'text-foreground'
              }`}
            >
              {l.label}
            </a>
          ))}
          <Button href={CV_HREF} download size="md" className="mt-3 w-full">
            <Download className="h-4 w-4" aria-hidden="true" />
            {t.nav.downloadCV}
          </Button>
        </Container>
      </div>
    </header>
  );
}
