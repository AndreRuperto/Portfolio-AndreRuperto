// Forma comum dos estudos de caso. Regra de todos: nenhum número sem fonte citada no próprio arquivo de dados
// (docs/design/DESIGN.md: "Nada inventado").

export type Decisao = { titulo: string; escolha: string; porque: string; custo: string };

/** Caixa do diagrama largo (viewBox 1020 × 300). */
export type Caixa = { x: number; y: number; w: number; titulo: string; sub: string; destaque?: boolean };

/** Seta do diagrama: x1, y1, x2, y2 e, se tiver, ponta nas duas pontas. */
export type Seta = { de: [number, number]; para: [number, number]; duasPontas?: boolean };

export interface EstudoDeCaso {
  slug: string;
  titulo: string;
  /** Uma ou duas frases logo abaixo do título. */
  resumo: string;
  papel: string;
  /** Para a triagem rápida: papel, resultado medido e onde verificar, uma linha cada. */
  emResumo: { papel: string; resultado: string; verificar: string };
  /** O que a cena desenhada mostra (texto alternativo). A logo e a cena vêm do slug: public/desenhos/{logo,cena}-<slug>.svg. */
  cena: string;
  /** Por que o código não está aberto e o que a página mostra no lugar. */
  aviso: string;
  /** Repositório público: o aviso troca o cadeado pelo ícone de código e a cor de "privado" pela neutra. */
  codigoAberto?: boolean;
  links?: { url: string; label: string }[];
  numeros: { valor: string; rotulo: string }[];
  problema: string;
  /** Linha do tempo do trabalho, na ordem em que aconteceu. */
  passos?: { titulo: string; itens: { quando: string; titulo: string; texto: string }[] };
  /** Prints do sistema de verdade, tirados sem dados pessoais. Só onde o sistema é meu. */
  telas?: { titulo: string; itens: { src: string; /** A mesma tela com o dobro de pixels, para telas 2x e para o visualizador. */ src2x: string; alt: string; legenda: string; largura: number; altura: number }[] };
  diagrama: {
    titulo: string;
    descricao: string;
    legenda: string;
    caixas: Caixa[];
    setas: Seta[];
    /** Versão do celular: a mesma arquitetura em sequência vertical. */
    etapas: { titulo: string; sub: string; destaque?: boolean }[];
  };
  qualidade: { titulo: string; itens: string[] };
  /** Título da seção dos grupos; sem ele, "O que o sistema faz". */
  tituloGrupos?: string;
  grupos: { nome: string; itens: string[] }[];
  decisoes: Decisao[];
  incidente: { titulo: string; paragrafos: string[] } | null;
  /** Provas que não dependem só do meu texto: histórico do repositório, palavras de quem trabalhou comigo. */
  provas?: {
    titulo: string;
    itens: {
      titulo: string;
      texto: string;
      barras?: { rotulo: string; valor: number }[];
      citacoes?: { texto: string; autor: string; papel: string }[];
      link?: { url: string; label: string };
    }[];
  };
  /** Vídeo curto do sistema rodando com dados sintéticos, para quem não tem convite. Fica em public/demos. */
  demo?: { titulo: string; descricao: string; video: string; /** Legenda WebVTT da narração. */ legenda?: string; capa: string; duracao: string; largura: number; altura: number; roteiro: string[] };
  /** Um trecho real do código, para quem quer ver como foi feito. */
  trecho?: { titulo: string; descricao: string; arquivo: string; codigo: string; nota: string };
  fechamento: { titulo: string; itens: string[] };
  /** De onde vêm os números e as afirmações da página. */
  fontes: string;
}
