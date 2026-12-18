'use client';

import React, { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface Cert {
  title: string;
  issuer: string;
  date: string;
}

interface CertDisclosureProps {
  label: string;
  certs: readonly Cert[];
}

export default function CertDisclosure({ label, certs }: CertDisclosureProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-sm text-sm text-accent underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <span className="tabular">{label}</span>
        <ChevronDown
          aria-hidden="true"
          className={`size-4 transition-transform duration-200 ease-out ${open ? 'rotate-180' : ''}`}
        />
      </button>
      <ul id={panelId} hidden={!open} className="mt-4 space-y-3">
        {certs.map((c) => (
          <li key={c.title} className="text-sm leading-snug text-foreground">
            {c.title}
            <span className="mt-0.5 block text-[13px] text-muted">
              {c.issuer} · <span className="tabular">{c.date}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
