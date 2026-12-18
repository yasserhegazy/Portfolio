import JsonLd from '@/components/JsonLd';
import localFont from 'next/font/local';
import './globals.css';
import Providers from '@/components/ui/Providers';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import FloatingActions from '@/components/FloatingActions';

// Self-hosted so builds never depend on reaching Google Fonts.
const GeistSans = localFont({
  src: './fonts/Geist.woff2',
  variable: '--font-geist-sans',
  weight: '100 900',
  display: 'swap',
});
const GeistMono = localFont({
  src: './fonts/GeistMono.woff2',
  variable: '--font-geist-mono',
  weight: '100 900',
  display: 'swap',
  preload: false,
});
const plexArabic = localFont({
  src: [
    { path: './fonts/PlexArabic-400.woff2', weight: '400', style: 'normal' },
    { path: './fonts/PlexArabic-600.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-arabic',
  display: 'swap',
  preload: false,
});

// Runs before paint: dark by default, saved choice wins; also restores lang/dir.
const themeScript = `(function(){try{var d=document.documentElement;var t=localStorage.getItem('theme');var l=t==='light'?'light':'dark';d.classList.add(l);d.classList.remove(l==='light'?'dark':'light');var g=localStorage.getItem('language');if(g==='ar'||g==='en'){d.lang=g;d.dir=g==='ar'?'rtl':'ltr';}}catch(e){}})();`;

export { siteMetadata as metadata } from '@/lib/seo';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`dark ${GeistSans.variable} ${GeistMono.variable} ${plexArabic.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans antialiased">
        <JsonLd />
        <Providers>
          <div className="flex min-h-[100dvh] flex-col overflow-x-clip">
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-btn focus:px-4 focus:py-2 focus:text-btn-fg"
            >
              Skip to content
            </a>
            <Navbar />
            <main id="main" tabIndex={-1} className="flex-grow focus:outline-none">{children}</main>
            <Footer />
            <FloatingActions />
          </div>
        </Providers>
      </body>
    </html>
  );
}
