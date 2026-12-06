// Regras de exibição dos projetos, compartilhadas entre a home e o admin.

/** Quantos projetos aparecem em destaque na home; o resto vai para "Outros projetos", recolhido. */
export const DESTAQUES = 6;

export interface ProjectLink {
  url: string;
  label: string;
}

/** Projeto com página própria no site: o card ganha o link mesmo sem ele estar no banco. */
const PAGINAS_INTERNAS: [RegExp, ProjectLink][] = [
  [/estudo de caso/i, { url: "/estudo-de-caso/sistema-interno", label: "Ler o estudo de caso" }],
  [/agregador de vagas/i, { url: "/estudo-de-caso/agregador-de-vagas", label: "Ler o estudo de caso" }],
];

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
