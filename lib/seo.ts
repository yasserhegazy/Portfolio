import type { Metadata } from 'next';

export const SITE_URL = 'https://yasserhegazy.com';
const TITLE = 'Yasser Hegazy · AI Product Engineer';
const DESC =
  'AI Product Engineer shipping applied AI, backend and AWS systems with measurable business impact: 1,000+ daily users, ~49% cloud savings and ~93% less storage.';

export const siteMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESC,
  authors: [{ name: 'Yasser Hegazy' }],
  creator: 'Yasser Hegazy',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    title: TITLE,
    description: DESC,
    siteName: 'Yasser Hegazy',
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: TITLE }],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESC,
    images: ['/opengraph-image'],
  },
  robots: { index: true, follow: true },
};
