import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import AboutSection from "@/components/AboutSection";
import ResumeSection from "@/components/ResumeSection";
import SkillsSection from "@/components/SkillsSection";
import ProjectsSection from "@/components/ProjectsSection";
import ContactSection from "@/components/ContactSection";
import GithubActivity from '@/components/GithubActivity';
import TestimonialsSection from "@/components/TestimonialsSection";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main id="conteudo" tabIndex={-1} className="outline-none">
        <HeroSection />
        <ProjectsSection />
        <ResumeSection />
        <TestimonialsSection apenasLinkedin />
        <SkillsSection />
        <AboutSection />
        <GithubActivity />
        <ContactSection />
      </main>
      <Footer temContato />
    </div>
  );
};

export default Index;
