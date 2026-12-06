// src/components/ProjectsSection.tsx
import { ArrowRight, ExternalLink, Github, Eye, X, ChevronsDown, ChevronDown, Quote, Database, FileText, MessageCircle, Gamepad2, Box, Building2, Brain, Code2, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import memojiFist from "@/assets/images/memoji-fist.webp";
import { useState, useEffect, useRef, useCallback } from "react";
import ScrollReveal from "./ScrollReveal";
import { linkInterno, linksDoProjeto, separarDestaques, type ProjectLink } from "@/lib/projetos";

interface Project {
  id: number;
  title: string;
  description: string;
  tags: string[];
  image: string | null;
  links: ProjectLink[];
  github: string | null;
  order: number;
  testimonialAuthor: string | null;
  testimonialRole: string | null;
  testimonialText: string | null;
  testimonialPhoto: string | null;
}

const API_URL = import.meta.env.VITE_API_URL || '/api';

const SLOW_SPEED = 2;  // px por frame
const FAST_SPEED = 8;  // px por frame

/**
 * Tela inteira de um projeto, num diálogo. A área rola de forma nativa (toque, roda do mouse, setas, PageDown);
 * os botões "Devagar" e "Rápido" rolam sozinhos enquanto estão pressionados (mouse ou dedo).
 * Esc fecha, o foco fica preso no diálogo e volta para o card ao fechar.
 */
function FullPageViewer({ src, titulo, onClose }: { src: string; titulo: string; onClose: () => void }) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const fecharRef = useRef<HTMLButtonElement>(null);
  const animRef = useRef<number>(0);
  const [showTip, setShowTip] = useState(true);

  useEffect(() => {
    const anterior = document.activeElement as HTMLElement | null;
    fecharRef.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      cancelAnimationFrame(animRef.current);
      document.body.style.overflow = overflow;
      anterior?.focus?.();
    };
  }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
      return;
    }
    const area = areaRef.current;
    if (area && document.activeElement === area) {
      const pagina = area.clientHeight * 0.9;
      const destino: Record<string, number> = {
        ArrowDown: area.scrollTop + 60,
        ArrowUp: area.scrollTop - 60,
        PageDown: area.scrollTop + pagina,
        PageUp: area.scrollTop - pagina,
        " ": area.scrollTop + (e.shiftKey ? -pagina : pagina),
        Home: 0,
        End: area.scrollHeight,
      };
      if (e.key in destino) {
        e.preventDefault();
        area.scrollTo({ top: destino[e.key] });
        return;
      }
    }
    if (e.key !== "Tab" || !dialogRef.current) return;
    const focaveis = dialogRef.current.querySelectorAll<HTMLElement>('button, [tabindex="0"]');
    if (focaveis.length === 0) return;
    const primeiro = focaveis[0];
    const ultimo = focaveis[focaveis.length - 1];
    if (e.shiftKey && document.activeElement === primeiro) {
      e.preventDefault();
      ultimo.focus();
    } else if (!e.shiftKey && document.activeElement === ultimo) {
      e.preventDefault();
      primeiro.focus();
    }
  };

  const rolar = useCallback((velocidade: number) => {
    cancelAnimationFrame(animRef.current);
    const tick = () => {
      const area = areaRef.current;
      if (!area) return;
      area.scrollTop += velocidade;
      if (area.scrollTop + area.clientHeight < area.scrollHeight) animRef.current = requestAnimationFrame(tick);
    };
    animRef.current = requestAnimationFrame(tick);
  }, []);

  const parar = useCallback(() => cancelAnimationFrame(animRef.current), []);

  // Pelo teclado, Enter/Espaço no botão dá um passo de rolagem.
  const passo = (velocidade: number) => (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      areaRef.current?.scrollBy({ top: velocidade * 60, behavior: "smooth" });
    }
  };

  const botaoRolagem = (velocidade: number) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      rolar(velocidade);
    },
    onPointerUp: parar,
    onPointerLeave: parar,
    onPointerCancel: parar,
    onKeyDown: passo(velocidade),
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Tela completa de ${titulo}`}
      onKeyDown={onKeyDown}
      className="fixed inset-0 z-[200] bg-black/90 flex flex-col items-center justify-center p-4"
      onClick={onClose}
    >
      <button
        ref={fecharRef}
        onClick={onClose}
        className="absolute top-4 right-4 min-h-11 min-w-11 flex items-center justify-center text-white hover:text-primary transition-colors z-20"
        aria-label="Fechar"
      >
        <X className="w-8 h-8 text-primary" />
      </button>

      {showTip && (
        <div
          className="absolute top-4 left-4 right-16 md:left-1/2 md:right-auto md:-translate-x-1/2 z-30 bg-primary text-primary-foreground px-5 py-3 rounded-xl text-sm font-medium shadow-lg flex items-center gap-3 max-w-lg"
          onClick={(e) => e.stopPropagation()}
        >
          <span>Role a imagem ou segure os botões abaixo para descer pela página.</span>
          <button
            onClick={() => setShowTip(false)}
            aria-label="Fechar a dica"
            className="shrink-0 min-h-11 min-w-11 flex items-center justify-center hover:opacity-70 transition-opacity"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div
        ref={areaRef}
        tabIndex={0}
        aria-label="Imagem da página; use as setas para rolar"
        className="relative overflow-y-auto overscroll-contain rounded-lg max-w-6xl w-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
        style={{ maxHeight: "80vh" }}
        onClick={(e) => e.stopPropagation()}
      >
        <img src={src} alt={`Tela completa de ${titulo}`} className="w-full" />
      </div>

      <div className="flex gap-4 mt-4" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          {...botaoRolagem(SLOW_SPEED)}
          className="flex items-center gap-2 min-h-11 px-5 rounded-xl font-medium transition-colors select-none touch-none bg-card border border-border text-foreground hover:border-primary/50"
        >
          <ChevronDown className="w-5 h-5" />
          Devagar
        </button>
        <button
          type="button"
          {...botaoRolagem(FAST_SPEED)}
          className="flex items-center gap-2 min-h-11 px-5 rounded-xl font-medium transition-colors select-none touch-none bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <ChevronsDown className="w-5 h-5" />
          Rápido
        </button>
      </div>
    </div>
  );
}

// Capa para card sem imagem: mesma altura do bloco da imagem (h-60 + 2 px de borda), para os cards da mesma linha ficarem alinhados.
const ICONES: [RegExp, LucideIcon][] = [
  [/escrit[oó]rio|estudo de caso/i, Building2],
  [/documenta/i, FileText],
  [/whatsapp/i, MessageCircle],
  [/pac-?man|jogo/i, Gamepad2],
  [/3d/i, Box],
  [/machine learning|\bml\b|random forest|xgboost/i, Brain],
  [/airflow|databricks|sql|etl|dados/i, Database],
];

function CapaSemImagem({ project }: { project: Project }) {
  const texto = `${project.title} ${(project.tags || []).join(" ")}`;
  const Icone = ICONES.find(([re]) => re.test(texto))?.[1] ?? Code2;
  return (
    <div
      aria-hidden="true"
      className="mb-4 h-[calc(15rem+2px)] rounded-lg border border-border/50 relative overflow-hidden flex items-center justify-center bg-[radial-gradient(circle_at_50%_40%,hsl(var(--primary)/0.14),transparent_65%)]"
    >
      <div className="absolute inset-0 opacity-[0.06] bg-[linear-gradient(hsl(var(--foreground))_1px,transparent_1px),linear-gradient(90deg,hsl(var(--foreground))_1px,transparent_1px)] bg-[size:24px_24px]" />
      <span className="relative flex items-center justify-center w-16 h-16 rounded-2xl border border-primary/30 bg-primary/10">
        <Icone className="w-8 h-8 text-primary" strokeWidth={1.75} />
      </span>
    </div>
  );
}

const ProjectsSection = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [openImage, setOpenImage] = useState<{ src: string; titulo: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(false);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    const fetchProjects = async () => {
      setLoading(true);
      setErro(false);
      try {
        const response = await fetch(`${API_URL}/projects`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        setProjects(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error('Erro ao carregar projetos:', error);
        setErro(true);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, [tentativa]);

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
            onClick={() => setTentativa((n) => n + 1)}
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

function LinkDoProjeto({ link }: { link: ProjectLink }) {
  const interno = linkInterno(link.url);
  return (
    <Button variant={interno ? "default" : "outline"} size="sm" asChild>
      {interno ? (
        <a href={link.url}>
          <ArrowRight className="w-4 h-4" />
          {link.label}
        </a>
      ) : (
        <a href={link.url} target="_blank" rel="noopener noreferrer">
          <ExternalLink className="w-4 h-4" />
          {link.label}
        </a>
      )}
    </Button>
  );
}

function LinkDoCodigo({ github }: { github: string }) {
  return (
    <Button variant="ghost" size="sm" asChild>
      <a href={github} target="_blank" rel="noopener noreferrer">
        <Github className="w-4 h-4" />
        Código
      </a>
    </Button>
  );
}

function ProjectCard({ project, onOpenImage }: { project: Project; onOpenImage: (img: { src: string; titulo: string }) => void }) {
  return (
    <article className="group relative h-full bg-card rounded-2xl border border-border p-6 hover:border-primary/50 transition-all duration-300 hover:-translate-y-1">
      {project.image ? (
        <div className="mb-4 rounded-lg overflow-hidden border border-border/50 relative group/image">
          <img
            src={project.image}
            alt={`Tela de ${project.title}`}
            loading="lazy"
            decoding="async"
            width={640}
            height={240}
            className="w-full h-60 object-cover object-top"
          />
          <button
            onClick={() => onOpenImage({ src: project.image as string, titulo: project.title })}
            className="absolute inset-0 bg-black/60 opacity-0 group-hover/image:opacity-100 focus-visible:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
            aria-label={`Ver a tela de ${project.title} em tamanho completo`}
          >
            <Eye className="w-8 h-8 text-primary" />
          </button>
        </div>
      ) : (
        <CapaSemImagem project={project} />
      )}

      <h3 className="text-xl font-bold mb-3">{project.title}</h3>
      <p className="text-muted-foreground mb-4">{project.description}</p>

      {project.testimonialText && (
        <figure className="mb-4 p-4 rounded-xl bg-secondary/60 border border-border">
          <Quote className="w-4 h-4 text-primary mb-2" />
          <blockquote className="text-sm italic text-foreground/90 line-clamp-4">"{project.testimonialText}"</blockquote>
          {project.testimonialAuthor && (
            <figcaption className="mt-2 text-xs text-muted-foreground flex items-center gap-2">
              {project.testimonialPhoto && (
                <img src={project.testimonialPhoto} alt="" loading="lazy" className="w-6 h-6 rounded-full object-cover" />
              )}
              <span>— <span className="text-foreground font-medium">{project.testimonialAuthor}</span>
              {project.testimonialRole && `, ${project.testimonialRole}`}</span>
            </figcaption>
          )}
        </figure>
      )}

      <ul className="flex flex-wrap gap-2 mb-6" aria-label="Tecnologias">
        {project.tags.map((tag, j) => (
          <li key={j} className="px-3 py-1 text-xs font-mono bg-secondary rounded-full text-primary">
            {tag}
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap gap-3">
        {linksDoProjeto(project).map((link, j) => <LinkDoProjeto key={j} link={link} />)}
        {project.github && <LinkDoCodigo github={project.github} />}
      </div>
    </article>
  );
}

function OutrosProjetos({ projects }: { projects: Project[] }) {
  const [aberto, setAberto] = useState(false);
  return (
    <div className="max-w-7xl mx-auto mt-16">
      <div className="flex justify-center">
        <Button
          variant="outline"
          size="lg"
          onClick={() => setAberto((a) => !a)}
          aria-expanded={aberto}
          aria-controls="outros-projetos"
        >
          <ChevronDown className={`w-4 h-4 transition-transform ${aberto ? "rotate-180" : ""}`} />
          {aberto ? "Esconder outros projetos" : `Outros projetos (${projects.length})`}
        </Button>
      </div>
      {aberto && (
        <ul id="outros-projetos" className="mt-8 grid gap-4 md:grid-cols-2">
          {projects.map((project) => (
            <li key={project.id} className="bg-card rounded-xl border border-border p-5 flex flex-col">
              <h3 className="text-lg font-bold mb-2">{project.title}</h3>
              <p className="text-sm text-muted-foreground mb-3 line-clamp-3">{project.description}</p>
              <p className="text-xs font-mono text-primary mb-4">{project.tags.slice(0, 5).join(" · ")}</p>
              <div className="flex flex-wrap gap-3 mt-auto">
                {linksDoProjeto(project).map((link, j) => <LinkDoProjeto key={j} link={link} />)}
                {project.github && <LinkDoCodigo github={project.github} />}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default ProjectsSection;
