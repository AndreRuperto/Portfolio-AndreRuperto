// src/components/projetos/ProjectCard.tsx
import { ArrowRight, ExternalLink, Github, Eye, ChevronDown, Quote, Database, FileText, MessageCircle, Gamepad2, Box, Building2, Brain, Code2, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { agruparOutros, decisaoDeHoje, linkInterno, linksDoProjeto, papelNoProjeto, type ProjectLink } from "@/lib/projetos";
import telaAgregador from "@/assets/estudos/agregador/vagas.webp";
import telaAgregador2x from "@/assets/estudos/agregador/vagas@2x.webp";
import { logoDoProjeto, slugDoProjeto } from "@/lib/desenhos";
import type { Project } from "./tipos";

// Projeto com código privado e site por convite: a capa é um print do sistema guardado no repositório (dados
// pessoais trocados na tela antes do print, como nos estudos de caso), no lugar de uma imagem cadastrada no admin.
const CAPAS_PRINT: Record<string, { src: string; grande: string; alt: string }> = {
  "agregador-de-vagas": { src: telaAgregador, grande: telaAgregador2x,
    alt: "Tela do Agregador de Vagas: lista de vagas com a empresa, o local, a fonte e a nota de 0 a 100 de cada uma" },
};

// Projeto do ex-empregador: não há tela que possa ser mostrada, então a capa é o fluxo da arquitetura (o mesmo do
// estudo de caso, resumido). Fica aqui, e não importado de src/data/estudos, para não puxar o estudo para o JS inicial.
const CAPAS_FLUXO: Record<string, string[]> = {
  "sistema-interno": ["MySQL legado", "Airflow · 30+ DAGs", "PostgreSQL", "API Node", "React + TS"],
};

/** Logo do projeto nas cores do site (public/desenhos). Decorativa: o nome do projeto vem sempre ao lado. */
function Logo({ project, className }: { project: Project; className: string }) {
  const src = logoDoProjeto(project);
  return src ? <img src={src} alt="" width={64} height={64} loading="lazy" decoding="async" className={`shrink-0 ${className}`} /> : null;
}

function CapaFluxo({ etapas, project }: { etapas: string[]; project: Project }) {
  return (
    <div
      aria-hidden="true"
      className="mb-4 h-[calc(15rem+2px)] rounded-lg border border-border/50 relative overflow-hidden flex items-center justify-center gap-6 sm:gap-10 bg-[radial-gradient(circle_at_50%_40%,color-mix(in_srgb,var(--cor-acao-primaria)_14%,transparent),transparent_65%)]"
    >
      <div className="absolute inset-0 opacity-[0.06] bg-[linear-gradient(var(--cor-texto-primario)_1px,transparent_1px),linear-gradient(90deg,var(--cor-texto-primario)_1px,transparent_1px)] bg-[size:24px_24px]" />
      <Logo project={project} className="relative h-24 w-24 sm:h-32 sm:w-32" />
      <ol className="relative flex flex-col items-center gap-1">
        {etapas.map((etapa, i) => (
          <li key={etapa} className="flex flex-col items-center gap-1">
            {i > 0 && <span className="h-2 w-px bg-primary/50" />}
            <span className={`rounded-md border px-3 py-1 font-mono text-xs ${i === 1 ? "border-primary/60 bg-primary/15 text-primary" : "border-border bg-card/80 text-foreground"}`}>
              {etapa}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

// Capa para card sem imagem e sem logo: o ícone sai do tipo do projeto (tags e título), não de um projeto em particular.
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
      {logoDoProjeto(project) ? (
        <Logo project={project} className="relative h-32 w-32" />
      ) : (
        <span className="relative flex items-center justify-center w-16 h-16 rounded-2xl border border-primary/30 bg-primary/10">
          <Icone className="w-8 h-8 text-primary" strokeWidth={1.75} />
        </span>
      )}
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
  const papel = papelNoProjeto(project);
  const hoje = decisaoDeHoje(project);
  const slug = slugDoProjeto(project) ?? "";
  const capaPrint = project.image ? undefined : CAPAS_PRINT[slug];
  const imagem = project.image ? { mini: project.thumbnail ?? project.image, grande: project.image, alt: `Tela de ${project.title}` }
    : capaPrint ? { mini: capaPrint.src, grande: capaPrint.grande, alt: capaPrint.alt } : null;
  const capaFluxo = imagem ? undefined : CAPAS_FLUXO[slug];
  return (
    <article className="group relative h-full bg-card rounded-2xl border border-border p-6 hover:border-primary/50 transition-all duration-300 hover:-translate-y-1">
      {imagem ? (
        <div className="mb-4 rounded-lg overflow-hidden border border-border/50 relative group/image">
          <img
            src={imagem.mini}
            alt={imagem.alt}
            loading="lazy"
            decoding="async"
            width={880}
            height={480}
            className="w-full h-60 object-cover object-top"
          />
          <button
            onClick={() => onOpenImage({ src: imagem.grande, titulo: project.title })}
            className="absolute inset-0 bg-black/60 opacity-0 group-hover/image:opacity-100 focus-visible:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
            aria-label={`Ver a tela de ${project.title} em tamanho completo`}
          >
            <Eye className="w-8 h-8 text-primary" />
          </button>
          {/* Em tela de toque não existe hover: o aviso de que a imagem amplia fica sempre à vista. */}
          <span aria-hidden="true" className="pointer-events-none absolute bottom-2 right-2 hidden h-8 w-8 items-center justify-center rounded-full bg-black/70 [@media(hover:none)]:flex">
            <Eye className="h-4 w-4 text-primary" />
          </span>
        </div>
      ) : capaFluxo ? (
        <CapaFluxo etapas={capaFluxo} project={project} />
      ) : (
        <CapaSemImagem project={project} />
      )}

      <div className="mb-3 flex items-center gap-3">
        {/* Sem imagem, a capa já traz a logo grande. */}
        {imagem && <Logo project={project} className="h-12 w-12" />}
        <h3 className="text-xl font-bold">{project.title}</h3>
      </div>
      {papel && <p className="text-sm font-medium text-primary mb-3">{papel}</p>}
      <p className="text-muted-foreground mb-4">{project.description}</p>

      {project.resultado && (
        <p className="mb-4 text-sm leading-relaxed text-foreground">
          <span className="font-semibold text-primary">Resultado: </span>
          {project.resultado}
        </p>
      )}

      {hoje && (
        <p className="mb-4 text-sm leading-relaxed text-muted-foreground border-l-2 border-primary/60 pl-3">
          <span className="font-semibold text-foreground">Se fosse hoje: </span>
          {hoje.texto}{" "}
          {hoje.url ? (
            <a href={hoje.url} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">
              {hoje.adr}<span className="sr-only"> (abre em outra aba)</span>
            </a>
          ) : (
            <span>({hoje.adr}, repositório privado)</span>
          )}
        </p>
      )}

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
        <div id="outros-projetos" className="mt-8 space-y-10">
        {agruparOutros(projects).map((grupo) => (
        <section key={grupo.id} aria-labelledby={`outros-${grupo.id}`}>
        <h3 id={`outros-${grupo.id}`} className="mb-4 font-mono text-sm uppercase tracking-wider text-muted-foreground">
          {grupo.titulo} <span className="text-primary">· {grupo.projects.length}</span>
        </h3>
        <ul className="grid gap-4 md:grid-cols-2">
          {grupo.projects.map((project) => (
            <li key={project.id} className="bg-card rounded-xl border border-border p-5 flex flex-col">
              <div className="mb-3 flex items-center gap-3">
                <Logo project={project} className="h-14 w-14" />
                <h4 className="text-lg font-bold">{project.title}</h4>
              </div>
              <p className="text-sm text-muted-foreground mb-3 line-clamp-3">{project.description}</p>
              {project.testimonialText && (
                <figure className="mb-3 p-3 rounded-lg bg-secondary/60 border border-border">
                  <blockquote className="text-sm italic text-foreground/90 line-clamp-4">"{project.testimonialText}"</blockquote>
                  {project.testimonialAuthor && (
                    <figcaption className="mt-2 text-xs text-muted-foreground">
                      — <span className="text-foreground font-medium">{project.testimonialAuthor}</span>
                      {project.testimonialRole && `, ${project.testimonialRole}`}
                    </figcaption>
                  )}
                </figure>
              )}
              <p className="text-xs font-mono text-primary mb-4">{project.tags.slice(0, 5).join(" · ")}</p>
              <div className="flex flex-wrap gap-3 mt-auto">
                {linksDoProjeto(project).map((link, j) => <LinkDoProjeto key={j} link={link} />)}
                {project.github && <LinkDoCodigo github={project.github} />}
              </div>
            </li>
          ))}
        </ul>
        </section>
        ))}
        </div>
      )}
    </div>
  );
}
