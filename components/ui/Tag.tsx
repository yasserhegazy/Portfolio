import React from 'react';

/** Plain mono text label. No pill, no border. */
export default function Tag({ className = '', ...rest }: React.HTMLAttributes<HTMLSpanElement>) {
  return <span className={`font-mono text-[13px] leading-5 text-muted ${className}`} {...rest} />;
}
