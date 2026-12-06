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
  /** Por que o código não está aberto e o que a página mostra no lugar. */
  aviso: string;
  links?: { url: string; label: string }[];
  numeros: { valor: string; rotulo: string }[];
  problema: string;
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
  grupos: { nome: string; itens: string[] }[];
  decisoes: Decisao[];
  incidente: { titulo: string; paragrafos: string[] } | null;
  fechamento: { titulo: string; itens: string[] };
  /** De onde vêm os números e as afirmações da página. */
  fontes: string;
}
