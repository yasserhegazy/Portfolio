'use client';

import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/translations';
import Button from '@/components/ui/Button';

/** Mobile-only floating Download CV pill. Shows after the hero, hides over contact and footer. */
export default function FloatingActions() {
  const { language } = useLanguage();
  const t = translations[language].floating;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById('home');
    const state = { pastHero: !hero, overEnd: false };
    const update = () => setVisible(state.pastHero && !state.overEnd);
    const observers: IntersectionObserver[] = [];
    if (hero) {
      const o = new IntersectionObserver(
        ([e]) => {
          state.pastHero = !e.isIntersecting && e.boundingClientRect.top < 0;
          update();
        },
        { threshold: 0 }
      );
      o.observe(hero);
      observers.push(o);
    }
    const inView = new Set<Element>();
    const end = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? inView.add(e.target) : inView.delete(e.target)));
        state.overEnd = inView.size > 0;
        update();
      },
      { threshold: 0 }
    );
    ['contact'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) end.observe(el);
    });
    const footer = document.querySelector('footer');
    if (footer) end.observe(footer);
    observers.push(end);
    update();
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  return (
    <div
      aria-hidden={!visible}
      inert={!visible}
      className={`print:hidden fixed bottom-4 end-4 z-40 pb-[env(safe-area-inset-bottom)] transition-[transform,opacity] duration-300 ease-out md:hidden ${
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
      }`}
    >
      <Button href="/cv/Yasser-Hegazy-CV.pdf" download size="md" className="shadow-lg shadow-black/20">
        <Download className="h-4 w-4" aria-hidden="true" />
        {t.downloadCV}
      </Button>
    </div>
  );
}
