'use client';

import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';

interface ContactFormProps {
  labels: { name: string; email: string; message: string; send: string; sending: string };
  errors: { name: string; email: string; message: string; send: string; network: string };
  success: string;
}

type Field = 'name' | 'email' | 'message';
type FieldErrors = Partial<Record<Field, string>>;
type Status = 'idle' | 'loading' | 'success' | 'error';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputBase =
  'mt-2 block w-full rounded-[10px] border bg-background px-4 py-3 text-base text-foreground placeholder:text-muted transition-colors duration-200 ease-out hover:border-muted focus-visible:border-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

export default function ContactForm({ labels, errors, success }: ContactFormProps) {
  const [values, setValues] = useState({ name: '', email: '', message: '', company: '' });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>('idle');
  const [statusText, setStatusText] = useState('');

  function validate(): FieldErrors {
    const name = values.name.trim();
    const email = values.email.trim();
    const message = values.message.trim();
    const next: FieldErrors = {};
    if (name.length < 1 || name.length > 100) next.name = errors.name;
    if (!EMAIL_REGEX.test(email)) next.email = errors.email;
    if (message.length < 10 || message.length > 5000) next.message = errors.message;
    return next;
  }

  function onChange(field: keyof typeof values) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setValues((v) => ({ ...v, [field]: e.target.value }));
      if (field !== 'company' && fieldErrors[field]) {
        setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    };
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === 'loading') return;

    const found = validate();
    setFieldErrors(found);
    if (Object.keys(found).length > 0) {
      setStatus('idle');
      setStatusText('');
      const first = (['name', 'email', 'message'] as const).find((f) => found[f]);
      if (first) document.getElementById(`contact-${first}`)?.focus();
      return;
    }

    setStatus('loading');
    setStatusText('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          message: values.message.trim(),
          company: values.company,
        }),
      });
      const data: { success?: boolean; error?: string } = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setStatus('success');
        setStatusText(success);
        setValues({ name: '', email: '', message: '', company: '' });
      } else {
        setStatus('error');
        setStatusText(data.error || errors.send);
      }
    } catch {
      setStatus('error');
      setStatusText(errors.network);
    }
  }

  const loading = status === 'loading';

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      {/* Honeypot: hidden from sight and assistive tech */}
      <div aria-hidden="true" className="absolute -start-[9999px] size-px overflow-hidden">
        <label htmlFor="contact-company">Company</label>
        <input
          id="contact-company"
          name="company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.company}
          onChange={onChange('company')}
        />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="text-sm font-medium text-foreground">
            {labels.name}
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            maxLength={100}
            value={values.name}
            onChange={onChange('name')}
            aria-invalid={fieldErrors.name ? true : undefined}
            aria-describedby={fieldErrors.name ? 'contact-name-error' : undefined}
            className={`${inputBase} h-12 ${fieldErrors.name ? 'border-accent' : 'border-border'}`}
          />
          {fieldErrors.name && (
            <p id="contact-name-error" className="mt-2 text-sm text-accent">
              {fieldErrors.name}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="contact-email" className="text-sm font-medium text-foreground">
            {labels.email}
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            dir="ltr"
            autoComplete="email"
            value={values.email}
            onChange={onChange('email')}
            aria-invalid={fieldErrors.email ? true : undefined}
            aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
            className={`${inputBase} h-12 ${fieldErrors.email ? 'border-accent' : 'border-border'}`}
          />
          {fieldErrors.email && (
            <p id="contact-email-error" className="mt-2 text-sm text-accent">
              {fieldErrors.email}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="contact-message" className="text-sm font-medium text-foreground">
          {labels.message}
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={6}
          maxLength={5000}
          value={values.message}
          onChange={onChange('message')}
          aria-invalid={fieldErrors.message ? true : undefined}
          aria-describedby={fieldErrors.message ? 'contact-message-error' : undefined}
          className={`${inputBase} resize-y ${fieldErrors.message ? 'border-accent' : 'border-border'}`}
        />
        {fieldErrors.message && (
          <p id="contact-message-error" className="mt-2 text-sm text-accent">
            {fieldErrors.message}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <button
          type="submit"
          disabled={loading}
          aria-busy={loading}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full sm:w-auto bg-btn px-7 text-base font-medium text-btn-fg transition-[background-color,transform] duration-200 ease-out hover:bg-btn-hover active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {loading && <Loader2 aria-hidden="true" className="size-4 animate-spin motion-reduce:animate-none" />}
          {loading ? labels.sending : labels.send}
        </button>
        <p
          role="status"
          aria-live="polite"
          className={`text-sm ${status === 'error' ? 'text-accent' : 'text-foreground'}`}
        >
          {statusText}
        </p>
      </div>
    </form>
  );
}
