// Logos e cenas dos projetos, desenhadas nas cores do site por scripts/desenhos/gerar.mjs (public/desenhos).
// São endereços de arquivo, e não imports: assim o Vite não embute os SVGs no JS inicial da home.

/** Título do card (vem do banco) → nome da logo. Projeto novo sem logo cai no ícone por tipo do ProjectCard. */
const LOGOS: [RegExp, string][] = [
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
];

export const arquivoDaLogo = (nome: string) => `/desenhos/logo-${nome}.svg`;
export const cenaDoEstudo = (slug: string) => `/desenhos/cena-${slug}.svg`;

export function logoDoProjeto(title: string): string | null {
  const nome = LOGOS.find(([re]) => re.test(title))?.[1];
  return nome ? arquivoDaLogo(nome) : null;
}
