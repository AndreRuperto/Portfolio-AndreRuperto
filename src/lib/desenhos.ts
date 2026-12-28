// Logos e cenas dos projetos, desenhadas nas cores do site por scripts/desenhos/gerar.mjs (public/desenhos).
// São endereços de arquivo, e não imports: assim o Vite não embute os SVGs no JS inicial da home.

/**
 * Reserva para projeto sem `slug` no banco (card criado antes da coluna, ou pelo MCP): o título dá o identificador.
 * O caminho normal é o `slug` gravado no projeto; esta lista só não pode crescer.
 */
const SLUG_PELO_TITULO: [RegExp, string][] = [
  [/clareza no voto/i, "clareza-no-voto"],
  [/sistema interno/i, "sistema-interno"],
  [/^truco/i, "truco"],
  [/agregador de vagas/i, "agregador-de-vagas"],
  [/voa a[ií]/i, "voa-ai"],
  [/alice/i, "alice"],
  [/credenciamento/i, "credenciamento-pncp"],
  [/^databola/i, "databola"],
  [/painel de resultados/i, "painel-de-resultados"],
  [/documenta[cç][aã]o api/i, "documentacao-api"],
  [/gen[eé]tica/i, "genetica"],
  [/mangueira/i, "mangueira-peixoto"],
  [/blue ?(mais|\+)/i, "blue-mais"],
  [/controle financeiro/i, "controle-financeiro"],
  [/triagegeist/i, "triagegeist"],
  [/pac-?man/i, "pac-man"],
  [/cronomapa/i, "cronomapa"],
  [/good cities/i, "good-cities"],
  [/cobra o l/i, "cobra-o-l"],
  [/capi3d/i, "capi3d"],
  [/segundo c[eé]rebro/i, "segundo-cerebro"],
  [/riemann/i, "hipotese-de-riemann"],
];

export const arquivoDaLogo = (nome: string) => `/desenhos/logo-${nome}.svg`;
export const cenaDoEstudo = (slug: string) => `/desenhos/cena-${slug}.svg`;

/** Projetos que têm logo desenhada em public/desenhos (scripts/desenhos/logos.mjs). */
const COM_LOGO = new Set(SLUG_PELO_TITULO.map(([, slug]) => slug));

export interface Identificavel {
  title: string;
  slug?: string | null;
}

/** Identificador do projeto: o `slug` do banco ou, sem ele, o que o título indicar. */
export function slugDoProjeto(project: Identificavel): string | null {
  return project.slug || SLUG_PELO_TITULO.find(([re]) => re.test(project.title))?.[1] || null;
}

export function logoDoProjeto(project: Identificavel): string | null {
  const slug = slugDoProjeto(project);
  return slug && COM_LOGO.has(slug) ? arquivoDaLogo(slug) : null;
}
