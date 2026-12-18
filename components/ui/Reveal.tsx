'use client';

import React from 'react';
import { m } from 'framer-motion';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** index in a staggered group; delay = stagger * 0.06s */
  stagger?: number;
  /** override delay in seconds */
  delay?: number;
  as?: 'div' | 'li' | 'section' | 'article' | 'span' | 'p';
  /** Above-the-fold: CSS-only entrance, visible in server HTML (no JS needed, good LCP). */
  immediate?: boolean;
}

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Once-only in-view fade + 12px rise. The same element renders on server and
 * client (no hydration mismatch); MotionConfig reducedMotion="user" drops the
 * movement for reduced-motion users and keeps only the fade.
 */
export default function Reveal({ children, className, stagger = 0, delay, as = 'div', immediate }: RevealProps) {
  const d = delay ?? stagger * 0.06;

  if (immediate) {
    const Tag = as as 'div';
    return (
      <Tag className={['reveal-in', className].filter(Boolean).join(' ')} style={{ '--d': `${d}s` } as React.CSSProperties}>
        {children}
      </Tag>
    );
  }

  const MotionTag = m[as] as typeof m.div;

  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.4, ease: EASE, delay: d }}
    >
      {children}
    </MotionTag>
  );
}
