import React from 'react';
import Container from './Container';

interface SectionProps extends Omit<React.HTMLAttributes<HTMLElement>, 'id'> {
  id: string;
  /** id of the heading element, for aria-labelledby */
  labelledBy?: string;
  /** class for the inner container */
  containerClassName?: string;
}

export default function Section({ id, labelledBy, className = '', containerClassName = '', children, ...rest }: SectionProps) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={`py-20 md:py-28 ${className}`} {...rest}>
      <Container className={containerClassName}>{children}</Container>
    </section>
  );
}
