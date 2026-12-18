'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CopyEmailProps {
  email: string;
  copyLabel: string;
  copiedLabel: string;
}

export default function CopyEmail({ email, copyLabel, copiedLabel }: CopyEmailProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable: the mailto link remains usable.
    }
  }

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-3">
      <a
        href={`mailto:${email}`}
        dir="ltr"
        className="whitespace-nowrap rounded-sm text-[clamp(0.95rem,4.8vw,1.25rem)] font-semibold tracking-tight text-foreground underline-offset-8 transition-colors duration-200 ease-out hover:text-accent hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:text-2xl xl:text-[1.75rem]"
      >
        {email}
      </a>
      <button
        type="button"
        onClick={copy}
        className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-background px-4 text-sm text-foreground transition-[border-color,transform] duration-200 ease-out hover:border-muted active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {copied ? <Check aria-hidden="true" className="size-4" /> : <Copy aria-hidden="true" className="size-4" />}
        {copyLabel}
      </button>
      <span role="status" aria-live="polite" className="text-sm text-accent">
        {copied ? copiedLabel : ''}
      </span>
    </div>
  );
}
