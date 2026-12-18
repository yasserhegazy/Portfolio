import Hero from '@/components/Hero';
import Experience from '@/components/Experience';
import WakibCaseStudy from '@/components/WakibCaseStudy';
import Projects from '@/components/Projects';
import AIWorkflow from '@/components/AIWorkflow';
import Skills from '@/components/Skills';
import Testimonials from '@/components/Testimonials';
import Contact from '@/components/Contact';
import PageCable from '@/components/cable/PageCable';

export default function Home() {
  return (
    <div className="relative isolate">
      <PageCable />
      <Hero />
      <Experience />
      <WakibCaseStudy />
      <Projects />
      <AIWorkflow />
      <Skills />
      <Testimonials />
      <Contact />
    </div>
  );
}
