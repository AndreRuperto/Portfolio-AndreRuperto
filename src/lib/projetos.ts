// Regras de exibição dos projetos, compartilhadas entre a home e o admin.

/** Quantos projetos aparecem em destaque na home; o resto vai para "Outros projetos", recolhido. */
export const DESTAQUES = 4;

export interface ProjectLink {
  url: string;
  label: string;
}

/** Projeto com página própria no site: o card ganha o link mesmo sem ele estar no banco. */
const PAGINAS_INTERNAS: [RegExp, ProjectLink][] = [
  [/estudo de caso/i, { url: "/estudo-de-caso/sistema-interno", label: "Ler o estudo de caso" }],
  [/agregador de vagas/i, { url: "/estudo-de-caso/agregador-de-vagas", label: "Ler o estudo de caso" }],
  [/clareza no voto/i, { url: "/estudo-de-caso/clareza-no-voto", label: "Ler o estudo de caso" }],
  [/^databola/i, { url: "/estudo-de-caso/databola", label: "Ler o estudo de caso" }],
  [/segundo c[eé]rebro/i, { url: "/estudo-de-caso/segundo-cerebro", label: "Ler o estudo de caso" }],
];

/** Linha de papel no card: o que foi meu em cada projeto (banca de 07/12/2026 pediu a contribuição individual). */
const PAPEIS: [RegExp, string][] = [
  [/clareza no voto/i, "Projeto pessoal, do desenho ao deploy: API, coleta de dados, banco, front e deploy"],
  [/agregador de vagas/i, "Projeto pessoal, do desenho ao deploy: API, coletor, fila de IA, front e deploy"],
  [/^truco/i, "Projeto pessoal, do desenho ao deploy: servidor em tempo real, motor de regras, front e testes"],
  [/estudo de caso/i, "Único desenvolvedor até 03/2026; depois, principal contribuidor num time de 4"],
  [/voa a[ií]/i, "Projeto pessoal, do desenho ao deploy: servidor, PWA, notificações e deploy"],
];

export function papelNoProjeto(title: string): string | null {
  return PAPEIS.find(([re]) => re.test(title))?.[1] ?? null;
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

const DECISOES_DE_HOJE: [RegExp, DecisaoDeHoje][] = [
  [/clareza no voto/i, {
    texto: "Manteria o agendador dentro do worker, mas já nasceria com o índice único que hoje impede duas execuções do mesmo job (entrou em 01/12/2026). O limite que ficou: o worker não pode ter duas réplicas, senão a tarefa semanal dispara duas vezes.",
    adr: "ADR 004", url: `${ADR_CLAREZA}004-celery-beat-dentro-do-worker.md`,
  }],
  [/agregador de vagas/i, {
    texto: "Manteria o score por regras e mediria, pelas vagas em que me candidatei ou que ignorei, qual nota acerta mais antes de dar mais peso à triagem da IA.",
    adr: "ADR 001",
  }],
  [/voa a[ií]/i, {
    texto: "Ficaria com o SQLite: com uma instância só, o Postgres seria mais um serviço para pagar. Migraria no dia em que precisar de uma segunda instância.",
    adr: "ADR 005", url: `${ADR_VOA_AI}005-sqlite-no-servidor.md`,
  }],
];

export function decisaoDeHoje(title: string): DecisaoDeHoje | null {
  return DECISOES_DE_HOJE.find(([re]) => re.test(title))?.[1] ?? null;
}

export function linksDoProjeto(project: { title: string; links: ProjectLink[] }): ProjectLink[] {
  const links = project.links || [];
  const interna = PAGINAS_INTERNAS.find(([re]) => re.test(project.title))?.[1];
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
