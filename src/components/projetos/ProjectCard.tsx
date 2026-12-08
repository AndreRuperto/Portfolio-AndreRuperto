// src/components/projetos/ProjectCard.tsx
import { ArrowDown, ArrowRight, ExternalLink, Github, Eye, ChevronDown, Quote, Database, FileText, MessageCircle, Gamepad2, Box, Building2, Brain, Code2, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { linkInterno, linksDoProjeto, papelNoProjeto, type ProjectLink } from "@/lib/projetos";
import { etapasAgregador } from "@/data/estudos/agregadorEtapas";
import type { Project } from "./tipos";

// Projeto sem tela pública (código privado, site por convite): a capa é o fluxo da arquitetura do estudo de caso,
// no lugar do ícone genérico (banca de 08/12/2026, r127).
const CAPAS_DIAGRAMA: [RegExp, { titulo: string; etapas: typeof etapasAgregador }][] = [
  [/agregador de vagas/i, { titulo: "Arquitetura do Agregador de Vagas", etapas: etapasAgregador }],
];

function CapaDiagrama({ titulo, etapas }: { titulo: string; etapas: typeof etapasAgregador }) {
  return (
    <div
      role="img"
      aria-label={`${titulo}: ${etapas.map((e) => e.titulo).join(", depois ")}`}
      className="mb-4 h-[calc(15rem+2px)] rounded-lg border border-border/50 relative overflow-hidden flex items-center justify-center px-4"
      style={{ background: "var(--cor-fundo-superficie)" }}
    >
      <ol className="w-full max-w-sm flex flex-col items-stretch gap-1.5" aria-hidden="true">
        {etapas.map((e, i) => (
          <li key={e.titulo} className="flex flex-col items-center gap-1.5">
            {i > 0 && <ArrowDown className="h-3.5 w-3.5" style={{ color: "var(--cor-texto-secundario)" }} />}
            <span
              className="w-full rounded-md border px-3 py-1.5 text-center text-sm font-semibold leading-tight"
              style={{
                borderColor: e.destaque ? "var(--cor-acao-primaria)" : "var(--cor-borda-forte)",
                background: e.destaque ? "var(--cor-fundo-selecionado)" : "var(--cor-fundo-sutil)",
                color: "var(--cor-texto-primario)",
              }}
            >
              {e.titulo}
            </span>
          </li>
        ))}
      </ol>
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
      className="mb-4 h-[calc(15rem+2px)] rounded-lg border border-border/50 relative overflow-hidden flex items-center justify-center bg-[radial-gradient(circle_at_50%_40%,color-mix(in_srgb,var(--cor-acao-primaria)_14%,transparent),transparent_65%)]"
    >
      <div className="absolute inset-0 opacity-[0.06] bg-[linear-gradient(var(--cor-texto-primario)_1px,transparent_1px),linear-gradient(90deg,var(--cor-texto-primario)_1px,transparent_1px)] bg-[size:24px_24px]" />
      <span className="relative flex items-center justify-center w-16 h-16 rounded-2xl border border-primary/30 bg-primary/10">
        <Icone className="w-8 h-8 text-primary" strokeWidth={1.75} />
      </span>
    </div>
  );
}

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

export function ProjectCard({ project, onOpenImage }: { project: Project; onOpenImage: (img: { src: string; titulo: string }) => void }) {
  const papel = papelNoProjeto(project.title);
  const capaDiagrama = CAPAS_DIAGRAMA.find(([re]) => re.test(project.title))?.[1];
  return (
    <article className="group relative h-full bg-card rounded-2xl border border-border p-6 hover:border-primary/50 transition-all duration-300 hover:-translate-y-1">
      {project.image ? (
        <div className="mb-4 rounded-lg overflow-hidden border border-border/50 relative group/image">
          <img
            src={project.thumbnail ?? project.image}
            alt={`Tela de ${project.title}`}
            loading="lazy"
            decoding="async"
            width={880}
            height={480}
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
      ) : capaDiagrama ? (
        <CapaDiagrama {...capaDiagrama} />
      ) : (
        <CapaSemImagem project={project} />
      )}

      <h3 className="text-xl font-bold mb-2">{project.title}</h3>
      {papel && <p className="text-sm font-medium text-primary mb-3">{papel}</p>}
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

export function OutrosProjetos({ projects }: { projects: Project[] }) {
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
