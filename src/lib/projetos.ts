// Regras de exibição dos projetos, compartilhadas entre a home e o admin.
import { slugDoProjeto, type Identificavel } from "./desenhos";

/** Quantos projetos aparecem em destaque na home; o resto vai para "Outros projetos", recolhido. */
export const DESTAQUES = 4;

export interface ProjectLink {
  url: string;
  label: string;
}

/** Projeto com página própria no site: o card ganha o link mesmo sem ele estar no banco. */
const ESTUDO: ProjectLink["label"] = "Ler o estudo de caso";
const PAGINAS_INTERNAS: Record<string, ProjectLink> = {
  "sistema-interno": { url: "/estudo-de-caso/sistema-interno", label: ESTUDO },
  "agregador-de-vagas": { url: "/estudo-de-caso/agregador-de-vagas", label: ESTUDO },
  "clareza-no-voto": { url: "/estudo-de-caso/clareza-no-voto", label: ESTUDO },
  databola: { url: "/estudo-de-caso/databola", label: ESTUDO },
  "segundo-cerebro": { url: "/estudo-de-caso/segundo-cerebro", label: ESTUDO },
  "hipotese-de-riemann": { url: "/estudo-de-caso/hipotese-de-riemann", label: ESTUDO },
};

/** Linha de papel no card: o que foi meu em cada projeto (banca de 07/12/2026 pediu a contribuição individual). */
const PAPEIS: Record<string, string> = {
  "clareza-no-voto": "Projeto pessoal, do desenho ao deploy: API, coleta de dados, banco, front e deploy",
  "agregador-de-vagas": "Projeto pessoal, do desenho ao deploy: API, coletor, fila de IA, front e deploy",
  truco: "Projeto pessoal, do desenho ao deploy: servidor em tempo real, motor de regras, front e testes",
  "sistema-interno": "Único desenvolvedor até 03/2026; depois, principal contribuidor num time de 4",
  "voa-ai": "Projeto pessoal, do desenho ao deploy: servidor, PWA, notificações e deploy",
};

const de = <T,>(tabela: Record<string, T>, project: Identificavel): T | null => {
  const slug = slugDoProjeto(project);
  return (slug && tabela[slug]) || null;
};

export function papelNoProjeto(project: Identificavel): string | null {
  return de(PAPEIS, project);
}

/** "Se fosse hoje": uma decisão de arquitetura revista, ligada ao ADR (banca de 09/12/2026). Só com ADR escrito. */
interface DecisaoDeHoje {
  texto: string;
  adr: string;
  /** Endereço público do ADR; sem ele, o repositório é privado e o card só cita o número. */
  url?: string;
}

const ADR_CLAREZA = "https://github.com/AndreRuperto/clareza-no-voto/blob/main/docs/adr/";
const ADR_VOA_AI = "https://github.com/AndreRuperto/voa-ai/blob/main/docs/adr/";

const DECISOES_DE_HOJE: Record<string, DecisaoDeHoje> = {
  "clareza-no-voto": {
    texto: "Manteria o agendador dentro do worker, mas já nasceria com o índice único que hoje impede duas execuções do mesmo job (entrou em 01/12/2026). O limite que ficou: o worker não pode ter duas réplicas, senão a tarefa semanal dispara duas vezes.",
    adr: "ADR 004", url: `${ADR_CLAREZA}004-celery-beat-dentro-do-worker.md`,
  },
  "agregador-de-vagas": {
    texto: "Manteria o score por regras e mediria, pelas vagas em que me candidatei ou que ignorei, qual nota acerta mais antes de dar mais peso à triagem da IA.",
    adr: "ADR 001",
  },
  "voa-ai": {
    texto: "Ficaria com o SQLite: com uma instância só, o Postgres seria mais um serviço para pagar. Migraria no dia em que precisar de uma segunda instância.",
    adr: "ADR 005", url: `${ADR_VOA_AI}005-sqlite-no-servidor.md`,
  },
};

export function decisaoDeHoje(project: Identificavel): DecisaoDeHoje | null {
  return de(DECISOES_DE_HOJE, project);
}

export function linksDoProjeto(project: Identificavel & { links: ProjectLink[] }): ProjectLink[] {
  const links = project.links || [];
  const interna = de(PAGINAS_INTERNAS, project);
  if (interna && !links.some((l) => l.url === interna.url)) return [interna, ...links];
  return links;
}

export function linkInterno(url: string) {
  return url.startsWith("/");
}

/** Ordena pela ordem do admin e separa os destaques do resto. */
export function separarDestaques<T extends { order: number }>(projects: T[]) {
  const ordenados = [...projects].sort((a, b) => a.order - b.order);
  return { destaques: ordenados.slice(0, DESTAQUES), outros: ordenados.slice(DESTAQUES) };
}

type Grupo = "trabalho" | "clientes" | "pessoais";

/** Ordem e título dos grupos de "Outros projetos". Projeto sem grupo gravado conta como pessoal. */
const GRUPOS: { id: Grupo; titulo: string }[] = [
  { id: "trabalho", titulo: "No trabalho" },
  { id: "clientes", titulo: "Para clientes" },
  { id: "pessoais", titulo: "Projetos pessoais" },
];

export function agruparOutros<T extends { grupo?: Grupo | null }>(projects: T[]) {
  return GRUPOS.map((g) => ({ ...g, projects: projects.filter((p) => (p.grupo ?? "pessoais") === g.id) }))
    .filter((g) => g.projects.length > 0);
}
