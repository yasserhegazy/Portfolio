import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[60dvh] max-w-site flex-col items-start justify-center px-5 sm:px-8">
      <p className="font-mono text-sm text-muted tabular">404</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-foreground">This page does not exist.</h1>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/"
          className="inline-flex items-center rounded-full bg-btn px-5 py-2.5 font-medium text-btn-fg transition-colors hover:bg-btn-hover"
        >
          Back to home
        </Link>
        <a
          href="/cv/Yasser-Hegazy-CV.pdf"
          download
          className="inline-flex items-center rounded-full border border-border px-5 py-2.5 font-medium text-foreground transition-colors hover:border-muted"
        >
          Download CV
        </a>
      </div>
    </section>
  );
}
