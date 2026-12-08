// src/components/ProjectsSection.tsx
import { Button } from "@/components/ui/button";
import memojiFist from "@/assets/images/memoji-fist.webp";
import { useEffect, useState } from "react";
import ScrollReveal from "./ScrollReveal";
import { separarDestaques } from "@/lib/projetos";
import { useProjects } from "@/hooks/useProjects";
import FullPageViewer from "./projetos/FullPageViewer";
import { OutrosProjetos, ProjectCard } from "./projetos/ProjectCard";

const ProjectsSection = () => {
  const { projects, loading, erro, tentarDeNovo } = useProjects();
  const [openImage, setOpenImage] = useState<{ src: string; titulo: string } | null>(null);

  // A seção muda de altura quando os projetos chegam; quem entrou por /#projects precisa ser levado até ela de novo.
  useEffect(() => {
    if (!loading && window.location.hash === "#projects") {
      document.getElementById("projects")?.scrollIntoView();
    }
  }, [loading]);

  if (loading) {
    return (
      <section id="projects" className="py-24 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <p className="text-muted-foreground" role="status">Carregando projetos...</p>
          </div>
        </div>
      </section>
    );
  }

  if (erro) {
    return (
      <section id="projects" className="py-24 bg-card/50">
        <div className="container mx-auto px-4 text-center space-y-4" role="alert">
          <p className="text-muted-foreground">Não deu para carregar os projetos agora.</p>
          <button
            type="button"
            onClick={tentarDeNovo}
            className="min-h-11 px-5 rounded-lg border border-border hover:border-primary/50 transition-colors"
          >
            Tentar de novo
          </button>
          <p className="text-sm text-muted-foreground">
            Enquanto isso, o código está no{" "}
            <a className="text-primary underline" href="https://github.com/AndreRuperto" target="_blank" rel="noopener noreferrer">GitHub</a>.
          </p>
        </div>
      </section>
    );
  }

  const { destaques, outros } = separarDestaques(projects);

  return (
    <section id="projects" className="py-24 bg-card/50 scroll-mt-20">
      <div className="container mx-auto px-4">
        <ScrollReveal>
          <div className="text-center mb-16">
            <span className="section-title">Projetos</span>
            <h2 className="heading-md">
              Projetos em <span className="text-gradient">destaque</span>
            </h2>
          </div>
        </ScrollReveal>

        <div className="grid gap-8 mx-auto items-stretch md:grid-cols-2 lg:grid-cols-3 max-w-7xl">
          {destaques.map((project, index) => (
            <ScrollReveal key={project.id} delay={(index % 3) * 150} className="h-full">
              <ProjectCard project={project} onOpenImage={setOpenImage} />
            </ScrollReveal>
          ))}
        </div>

        {outros.length > 0 && <OutrosProjetos projects={outros} />}

        <ScrollReveal delay={200}>
        <div className="text-center mt-12">
          <div className="inline-flex items-center gap-4">
            <img src={memojiFist} alt="" width={64} height={64} className="w-16 h-16 object-contain" />
            <div className="text-left">
              <p className="text-muted-foreground">Quer ver mais projetos?</p>
              <Button variant="link" className="p-0 h-auto" asChild>
                <a href="https://github.com/AndreRuperto" target="_blank" rel="noopener noreferrer">
                  Acesse meu GitHub →
                </a>
              </Button>
            </div>
          </div>
        </div>
        </ScrollReveal>
      </div>

      {openImage && (
        <FullPageViewer src={openImage.src} titulo={openImage.titulo} onClose={() => setOpenImage(null)} />
      )}
    </section>
  );
};

export default ProjectsSection;
