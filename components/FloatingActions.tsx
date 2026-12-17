'use client';

import { Download } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/translations';
import Button from '@/components/ui/Button';

/** Mobile-only sticky Download CV bar. */
export default function FloatingActions() {
  const { language } = useLanguage();
  const t = translations[language].floating;

  return (
    <div className="print:hidden fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/90 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md md:hidden">
      <Button href="/cv/Yasser-Hegazy-CV.pdf" download size="md" className="w-full">
        <Download className="h-4 w-4" aria-hidden="true" />
        {t.downloadCV}
      </Button>
    </div>
  );
}
