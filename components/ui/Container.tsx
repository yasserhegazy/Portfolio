import React from 'react';

interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  as?: 'div' | 'header' | 'footer' | 'nav';
}

export default function Container({ as: Tag = 'div', className = '', ...rest }: ContainerProps) {
  return <Tag className={`mx-auto w-full max-w-site px-5 sm:px-8 2xl:max-w-site-wide ${className}`} {...rest} />;
}
