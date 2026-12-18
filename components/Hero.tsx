'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Linkedin, Github, Mail, Download } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations } from '@/translations';
import Container from '@/components/ui/Container';
import Button from '@/components/ui/Button';
import type { Cable } from '@/components/hero/cable/engine';
import type { CaseId } from '@/components/hero/cable/shapes';
import '@/components/hero/cable/cable.css';

const LINKS = [
  { key: 'linkedin', href: 'https://www.linkedin.com/in/yasser-hegazy/', Icon: Linkedin },
  { key: 'github', href: 'https://github.com/yasserhegazy', Icon: Github },
  { key: 'email', href: 'mailto:yasseranahegazy@gmail.com', Icon: Mail },
] as const;

const SCREENS = [
  { id: 'news', src: { en: '/images/projects/wakib-live/feed-en.webp', ar: '/images/projects/wakib-live/feed-ar.webp' } },
  { id: 'clinics', src: { en: '/images/projects/clinics.webp', ar: '/images/projects/clinics.webp' } },
] as const;

function SocialLinks({ labels, className }: { labels: Record<(typeof LINKS)[number]['key'], string>; className: string }) {
  return (
    <div className={className}>
      {LINKS.map(({ key, href, Icon }) => (
        <a
          key={key}
          href={href}
          aria-label={labels[key]}
          {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          className="inline-flex size-11 items-center justify-center rounded-full text-muted transition-colors duration-200 ease-out hover:text-foreground"
        >
          <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
        </a>
      ))}
    </div>
  );
}

export default function Hero() {
  const { language } = useLanguage();
  const h = translations[language].hero;
  const heroRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const billRef = useRef<HTMLDivElement>(null);
  const capRef = useRef<HTMLDivElement>(null);
  const cable = useRef<Cable | null>(null);
  const [active, setActive] = useState<CaseId | null>(null);
  const [on, setOn] = useState<CaseId | null>(null);
  const [ready, setReady] = useState(false);
  const picked = h.cases.find((c) => c.id === active) ?? null;
  // keep the last words in place while the caption fades out
  const [last, setLast] = useState(h.cases[0]);
  const shown = picked ?? h.cases.find((c) => c.id === last.id) ?? last;

  useEffect(() => {
    let gone = false;
    const el = { hero: heroRef.current!, stage: stageRef.current!, text: textRef.current!, dot: dotRef.current! };
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    Promise.all([import('@/components/hero/cable/engine'), document.fonts.ready]).then(([{ mountCable }]) => {
      if (gone) return;
      cable.current = mountCable(el, {
        rtl: language === 'ar',
        still,
        onArrive: setOn,
        onBox(box, A) {
          const px = (n: number) => `${n.toFixed(1)}px`;
          for (const s of [screenRef.current!, billRef.current!]) {
            Object.assign(s.style, { left: px(box.x), top: px(box.y), width: px(box.w), height: px(box.h) });
          }
          if (box.step) {
            const { hi, lo, m, k } = box.step;
            const x = (n: number) => px(A.rtl ? box.w - n : n);
            billRef.current!.style.setProperty(
              '--fall',
              `polygon(${x(0)} ${px(lo)},${x(m - k * 0.6)} ${px(lo)},${x(m)} ${px((lo + hi) / 2)},${x(m + k * 0.6)} ${px(hi)},${x(box.w)} ${px(hi)},${x(box.w)} 100%,${x(0)} 100%)`,
            );
            billRef.current!.style.setProperty('--lo', px(lo));
            billRef.current!.style.setProperty('--hi', px(hi));
            billRef.current!.style.setProperty('--m', px(m + k));
          }
          const mid = A.small ? A.W / 2 : box.x + box.w / 2;
          Object.assign(capRef.current!.style, { left: px(mid), top: px(box.capY) });
        },
      });
      setReady(true);
    });
    return () => {
      gone = true;
      cable.current?.destroy();
      cable.current = null;
      setActive(null);
      setOn(null);
    };
  }, [language]);

  const pick = (id: CaseId | null) => {
    const next = id === active ? null : id;
    const c = h.cases.find((q) => q.id === next);
    setActive(next);
    setOn(null);
    if (c) setLast(c);
    cable.current?.show(next, c?.value);
    // Small screens: make sure the shape being rebuilt is actually in view.
    if (next && (stageRef.current?.getBoundingClientRect().top ?? 99) < 48) window.scrollTo({ top: 0 });
  };

  return (
    <section ref={heroRef} id="home" aria-labelledby="hero-name" className="hero relative isolate overflow-hidden">
      <div ref={stageRef} aria-hidden="true" className="hero-stage print:hidden" data-pick={active ?? undefined}>
        <div ref={billRef} className="hero-bill" data-in={active === 'aws'}>
          <i />
          <span className="hero-bill-from">{h.bill.from}</span>
          <span className="hero-bill-to">{h.bill.to}</span>
        </div>
        <div ref={screenRef} className="hero-screen" data-in={active === 'news' || active === 'clinics'} data-on={!!on && on === active}>
          {ready &&
            SCREENS.map(({ id, src }) => (
              <Image key={id} src={src[language]} alt="" fill sizes="(min-width: 1024px) 560px, 280px" data-show={shown.id === id} />
            ))}
        </div>
      </div>

      <Container className="hero-grid">
        <div ref={textRef} className="hero-text relative z-10 min-w-0">
          <h1 id="hero-name">
            <span className="block text-[clamp(3.25rem,16vw,6rem)] font-semibold leading-[0.92] tracking-[-0.05em] text-foreground lg:text-[clamp(5.5rem,min(9.4vw,15.5vh),7.75rem)] 2xl:text-[8.25rem] rtl:text-[clamp(2.75rem,12.5vw,4.75rem)] rtl:leading-[1.2] rtl:tracking-normal rtl:lg:text-[clamp(4.5rem,min(7.6vw,12.5vh),6.25rem)]">
              {h.headline.map((line, i) => (
                <span key={line} className="block whitespace-nowrap">
                  {i < h.headline.length - 1 ? (
                    `${line} `
                  ) : (
                    <>
                      {line.slice(0, -1)}
                      <span ref={dotRef} className="hero-stop">.</span>{' '}
                    </>
                  )}
                </span>
              ))}
            </span>
            <span className="hero-role mt-5 block text-[min(1.1875rem,4.8vw)] font-medium leading-snug tracking-tight text-foreground sm:text-xl lg:mt-7 lg:text-2xl">
              {h.name}
              {language === 'ar' ? '، ' : ', '}
              <span className="whitespace-nowrap">{h.role}</span>
            </span>
          </h1>
          <p className="mt-1 text-muted">{h.location}</p>

          <p className="mt-4 max-w-[31rem] text-base leading-relaxed text-foreground lg:text-lg">{h.impact}</p>

          <div className="hero-cta mt-6 flex items-center gap-3">
            <Button href="/cv/Yasser-Hegazy-CV.pdf" download size="lg">
              <Download className="h-4 w-4" aria-hidden="true" />
              {h.downloadCV}
            </Button>
            <Button href="#contact" variant="ghost" size="lg">
              {h.contact}
            </Button>
            <SocialLinks labels={h.links} className="ms-1 hidden sm:flex" />
          </div>

          <div className="hero-pick mt-6 lg:mt-10">
            <p id="hero-cases" className="text-sm text-muted">{h.casesTitle}</p>
            <ul aria-labelledby="hero-cases" className="mt-2 grid max-w-[31rem] grid-cols-3 gap-x-3 sm:gap-x-5">
              {h.cases.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    aria-pressed={c.id === active}
                    onClick={() => pick(c.id)}
                    className="hero-case group relative flex h-full w-full flex-col items-start gap-1 pb-1 pt-3 text-start"
                  >
                    <span className="text-[15px] font-medium leading-snug text-foreground">{c.problem}</span>
                    <span className="text-sm leading-snug text-muted">
                      <span dir="ltr" className="tabular font-semibold text-accent">{c.value}</span>{' '}
                      <span className="max-sm:sr-only">{c.short}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <SocialLinks labels={h.links} className="-ms-3 mt-3 flex sm:hidden" />
        </div>
      </Container>

      <div ref={capRef} aria-live="polite" className="hero-cap" data-in={!!picked}>
        <p>
          {picked && <span className="sr-only">{shown.value} </span>}
          {shown.result}
        </p>
        <p className="mt-0.5 flex items-center justify-center gap-5">
          <a href={shown.href} className="inline-flex min-h-11 items-center font-medium text-accent underline-offset-4 hover:underline">
            {h.seeCase}
          </a>
          <button type="button" onClick={() => pick(null)} className="min-h-11 text-muted transition-colors hover:text-foreground">
            {h.putBack}
          </button>
        </p>
      </div>
    </section>
  );
}
