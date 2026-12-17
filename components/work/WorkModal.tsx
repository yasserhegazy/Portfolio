'use client';

import { useEffect, useId, useRef } from 'react';
import Image from 'next/image';
import { m, useReducedMotion } from 'framer-motion';
import { X, Github, Globe } from 'lucide-react';
import type { WorkItem, WorkCopy } from './types';

interface WorkModalProps {
  item: WorkItem;
  copy: WorkCopy;
  onClose: () => void;
}

const FOCUSABLE =
  'a[href],button:not([disabled]),textarea,input,select,[tabindex]:not([tabindex="-1"])';

const linkClass =
  'inline-flex items-center gap-2 rounded-card border border-border px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-accent hover:text-accent';

export default function WorkModal({ item, copy, onClose }: WorkModalProps) {
  const reduce = useReducedMotion();
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Scroll lock + initial focus
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  // Escape + focus trap
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab' || !panelRef.current) return;
      const nodes = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || !panelRef.current.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !panelRef.current.contains(active))) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const repos: { href: string; label: string }[] = [];
  if (item.github) {
    repos.push({ href: item.github.frontend, label: `${copy.viewGithub}: ${copy.frontendRepo}` });
    repos.push({ href: item.github.backend, label: `${copy.viewGithub}: ${copy.backendRepo}` });
  }
  const hasLinks = repos.length > 0 || Boolean(item.liveUrl);

  return (
    <m.div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduce ? 0 : 0.2 }}
      onClick={onClose}
    >
      <m.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-card border border-border bg-surface"
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }}
        animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
        transition={{ duration: reduce ? 0 : 0.25, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-border">
          <Image src={item.image} alt="" fill sizes="(min-width: 768px) 768px, 100vw" className="object-cover" />
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={copy.closeModal}
            className="absolute end-3 top-3 rounded-card border border-border bg-surface p-2 text-foreground transition-colors hover:border-accent hover:text-accent"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        <div className="p-6 md:p-8">
          <p className="font-mono text-[13px] leading-5 text-muted">{item.context}</p>
          <h2 id={titleId} className="mt-1 text-2xl font-semibold text-foreground md:text-3xl">
            {item.title}
          </h2>
          <p className="mt-3 leading-relaxed text-muted">{item.problem}</p>

          <h3 className="mt-8 font-mono text-[13px] uppercase tracking-wide text-muted">{copy.architecture}</h3>
          <ul className="mt-3 space-y-2.5">
            {item.architecture.map((line) => (
              <li key={line} className="flex gap-3 leading-relaxed text-foreground">
                <span aria-hidden className="mt-[0.7em] h-px w-3 shrink-0 bg-accent" />
                <span>{line}</span>
              </li>
            ))}
          </ul>

          <h3 className="mt-8 font-mono text-[13px] uppercase tracking-wide text-muted">{copy.techStack}</h3>
          <p className="mt-3 font-mono text-sm leading-relaxed text-muted" dir="ltr">
            {item.techStack.join(' · ')}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            {item.liveUrl ? (
              <a href={item.liveUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
                <Globe className="h-4 w-4" aria-hidden />
                {copy.viewLive}
              </a>
            ) : null}
            {repos.map((r) => (
              <a key={r.href} href={r.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                <Github className="h-4 w-4" aria-hidden />
                {r.label}
              </a>
            ))}
            {!hasLinks && <p className="text-sm text-muted">{copy.privateNote}</p>}
          </div>
        </div>
      </m.div>
    </m.div>
  );
}
