import Hero from '@/components/Hero';
import Experience from '@/components/Experience';
import WakibCaseStudy from '@/components/WakibCaseStudy';
import Projects from '@/components/Projects';
import AIWorkflow from '@/components/AIWorkflow';
import Skills from '@/components/Skills';
import Testimonials from '@/components/Testimonials';
import Contact from '@/components/Contact';

export default function Home() {
  return (
    <>
      <Hero />
      <Experience />
      <WakibCaseStudy />
      <Projects />
      <AIWorkflow />
      <Skills />
      <Testimonials />
      <Contact />
    </>
  );
}
