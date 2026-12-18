import React from 'react';

interface TechLogoProps {
  slug: string;
  /** tailwind size classes, e.g. "size-5" */
  className?: string;
}

/** Monochrome brand logo rendered as a CSS mask so it follows currentColor (both themes). */
export default function TechLogo({ slug, className = 'size-5' }: TechLogoProps) {
  const url = `url(/icons/tech/${slug}.svg)`;
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 bg-current ${className}`}
      style={{
        WebkitMaskImage: url,
        maskImage: url,
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
        WebkitMaskPosition: 'center',
        maskPosition: 'center',
        WebkitMaskSize: 'contain',
        maskSize: 'contain',
      }}
    />
  );
}
