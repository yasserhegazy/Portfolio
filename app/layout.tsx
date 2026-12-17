import JsonLd from '@/components/JsonLd';
import { Geist, Geist_Mono } from 'next/font/google';
import { IBM_Plex_Sans_Arabic } from 'next/font/google';
import './globals.css';
import Providers from '@/components/ui/Providers';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import FloatingActions from '@/components/FloatingActions';

const GeistSans = Geist({ subsets: ['latin'], variable: '--font-geist-sans', display: 'swap' });
const GeistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', display: 'swap', preload: false });

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  variable: '--font-arabic',
  weight: ['400', '600'],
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
          <div className="min-h-[100dvh] flex flex-col">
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
