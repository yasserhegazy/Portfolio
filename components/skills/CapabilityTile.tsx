import React from 'react';
import { ArrowUpRight, type LucideIcon } from 'lucide-react';
import TechLogo from './TechLogo';

export interface ToolSlot {
  /** icon slugs for this tool; empty array renders a plain text chip */
  slugs: readonly string[];
  /** render the label as a mono wordmark chip (AWS has no icon) */
  wordmark?: boolean;
  /** short visible label; falls back to the translated tool name */
  label?: string;
  /** lucide icon for concepts without a brand logo */
  icon?: LucideIcon;
}

interface CapabilityTileProps {
  title: string;
  tools: readonly string[];
  slots: readonly ToolSlot[];
  evidence: string;
  evidenceId: string;
  evidenceLabel: string;
  /** visual treatment */
  variant: 'tinted' | 'plain';
  /** larger logos for hero tiles */
  large?: boolean;
  className?: string;
}

const patterns: Record<CapabilityTileProps['variant'], string> = {
  tinted: 'bg-[color-mix(in_srgb,var(--accent)_9%,var(--surface))] border-[color-mix(in_srgb,var(--accent)_35%,var(--border))]',
  plain: 'bg-surface border-border',
};

export default function CapabilityTile({
  title,
  tools,
  slots,
  evidence,
  evidenceId,
  evidenceLabel,
  variant,
  large = false,
  className = '',
}: CapabilityTileProps) {
  return (
    <article
      className={`group relative isolate flex flex-col overflow-hidden rounded-card border p-5 transition-colors duration-300 ease-out hover:border-[color-mix(in_srgb,var(--accent)_55%,var(--border))] md:p-6 ${patterns[variant]} ${className}`}
    >
      <h3 className={`font-semibold tracking-tight text-foreground text-balance ${large ? 'text-2xl md:text-3xl' : 'text-xl'}`}>
        {title}
      </h3>

      <ul className={`mt-5 flex flex-wrap gap-2 ${large ? 'md:mt-7 md:gap-2.5' : ''}`}>
        {tools.map((tool, i) => {
          const slot = slots[i] ?? { slugs: [] };
          const label = slot.label ?? tool;
          return (
            <li
              key={tool}
              className={`inline-flex items-center gap-2 rounded-full border border-border bg-background/60 text-foreground ${
                large ? 'px-3.5 py-2 text-[15px]' : 'px-3 py-1.5 text-sm'
              }`}
            >
              {slot.slugs.map((s) => (
                <TechLogo key={s} slug={s} className={large ? 'size-5' : 'size-4'} />
              ))}
              {slot.icon && (
                <slot.icon aria-hidden="true" strokeWidth={1.75} className={`shrink-0 text-muted ${large ? 'size-5' : 'size-4'}`} />
              )}
              {slot.wordmark && (
                <span aria-hidden="true" className="font-mono text-xs font-semibold tracking-[0.12em] text-accent">
                  AWS
                </span>
              )}
              <span className={slot.wordmark ? 'font-mono text-[13px]' : undefined}>{label}</span>
            </li>
          );
        })}
      </ul>

      <a
        href={`#${evidenceId}`}
        className="mt-auto inline-flex items-center gap-1.5 self-start min-h-11 rounded-sm pt-4 text-sm text-muted transition-colors duration-200 ease-out hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <span className="sr-only">{evidenceLabel}: </span>
        <span dir="auto" className="tabular border-b border-current/40 pb-px">{evidence}</span>
        <ArrowUpRight
          aria-hidden="true"
          className="size-3.5 transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
        />
      </a>
    </article>
  );
}
