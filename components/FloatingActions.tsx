'use client';

import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/translations';
import Button from '@/components/ui/Button';

/** Mobile-only sticky Download CV bar. Appears once the hero has scrolled out of view. */
export default function FloatingActions() {
  const { language } = useLanguage();
  const t = translations[language].floating;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById('home');
    if (!hero) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { threshold: 0 }
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      aria-hidden={!visible}
      inert={!visible}
      className={`print:hidden fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/90 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md transition-[transform,opacity] duration-300 ease-out md:hidden ${
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-full opacity-0'
      }`}
    >
      <Button href="/cv/Yasser-Hegazy-CV.pdf" download size="md" className="w-full">
        <Download className="h-4 w-4" aria-hidden="true" />
        {t.downloadCV}
      </Button>
    </div>
  );
}
