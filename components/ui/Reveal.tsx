'use client';

import React from 'react';
import { m, useReducedMotion } from 'framer-motion';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** index in a staggered group; delay = stagger * 0.06s */
  stagger?: number;
  /** override delay in seconds */
  delay?: number;
  as?: 'div' | 'li' | 'section' | 'article' | 'span' | 'p';
}

const EASE = [0.16, 1, 0.3, 1] as const;

/** Once-only in-view fade + 12px rise. Static under reduced motion. */
export default function Reveal({ children, className, stagger = 0, delay, as = 'div' }: RevealProps) {
  const reduce = useReducedMotion();
  const MotionTag = m[as] as typeof m.div;

  if (reduce) {
    const Tag = as as 'div';
    return <Tag className={className}>{children}</Tag>;
  }

  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.4, ease: EASE, delay: delay ?? stagger * 0.06 }}
    >
      {children}
    </MotionTag>
  );
}
