import React from 'react';
import Link from 'next/link';

type Variant = 'primary' | 'ghost' | 'link';
type Size = 'sm' | 'md' | 'lg';

interface CommonProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children?: React.ReactNode;
}

type ButtonAsButton = CommonProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof CommonProps> & { href?: undefined };
type ButtonAsLink = CommonProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof CommonProps> & { href: string };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

const base =
  'inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap select-none transition-[color,background-color,border-color,transform] duration-200 ease-out active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none';

const variants: Record<Variant, string> = {
  primary: 'rounded-full bg-btn text-btn-fg hover:bg-btn-hover',
  ghost: 'rounded-full border border-border text-foreground hover:border-muted',
  link: 'rounded-sm text-accent underline-offset-4 hover:underline',
};

const sizes: Record<Variant, Record<Size, string>> = {
  primary: { sm: 'h-9 px-4 text-sm', md: 'h-11 px-6 text-[15px]', lg: 'h-12 px-7 text-base' },
  ghost: { sm: 'h-9 px-4 text-sm', md: 'h-11 px-6 text-[15px]', lg: 'h-12 px-7 text-base' },
  link: { sm: 'text-sm', md: 'text-[15px]', lg: 'text-base' },
};

export default function Button(props: ButtonProps) {
  const { variant = 'primary', size = 'md', className = '', children, ...rest } = props;
  const cls = `${base} ${variants[variant]} ${sizes[variant][size]} ${className}`;

  if (typeof rest.href === 'string') {
    const { href, target, rel, ...anchor } = rest as Omit<ButtonAsLink, keyof CommonProps>;
    const external = /^(https?:|mailto:|tel:)/.test(href) || /\.(pdf|zip)$/i.test(href);
    if (external || href.startsWith('#')) {
      const safeRel = target === '_blank' ? rel ?? 'noopener noreferrer' : rel;
      return (
        <a href={href} target={target} rel={safeRel} className={cls} {...anchor}>
          {children}
        </a>
      );
    }
    return (
      <Link href={href} target={target} rel={rel} className={cls} {...anchor}>
        {children}
      </Link>
    );
  }

  const { type = 'button', ...btn } = rest as Omit<ButtonAsButton, keyof CommonProps>;
  return (
    <button type={type} className={cls} {...btn}>
      {children}
    </button>
  );
}
