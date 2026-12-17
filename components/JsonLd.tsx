import { SITE_URL } from '@/lib/seo';

const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Yasser Hegazy',
  alternateName: 'Yaser Hijazi',
  url: SITE_URL,
  jobTitle: 'AI Product Engineer',
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'Islamic University of Gaza' },
  address: { '@type': 'PostalAddress', addressCountry: 'PS' },
  sameAs: [
    'https://www.linkedin.com/in/yasser-hegazy/',
    'https://github.com/yasserhegazy',
  ],
  knowsAbout: [
    'Applied AI', 'RAG', 'Multi-agent systems', 'LangGraph', 'FastAPI',
    'Laravel', 'Next.js', 'AWS', 'Backend engineering', 'Cloud cost optimization',
  ],
};

export default function JsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, '\\u003c') }}
    />
  );
}
