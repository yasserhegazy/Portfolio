'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/translations';
import Container from '@/components/ui/Container';

const link =
  'rounded-sm text-muted transition-colors duration-200 ease-out hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

export default function Footer() {
  const { language } = useLanguage();
  const f = translations[language].footer;

  return (
    <footer className="border-t border-border py-6 pb-24 md:pb-6">
      <Container className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm text-muted">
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
      </Container>
    </footer>
  );
}
