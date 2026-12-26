import { ChevronDown } from "lucide-react";

interface Props {
  aberto: boolean;
  alternar: () => void;
  /** id do elemento que contém os itens recolhidos. */
  controla: string;
  /** Texto com a lista recolhida, ex.: "Ver mais 3 recomendações". */
  abrir: string;
  fechar: string;
}

/**
 * Botão que mostra ou recolhe o resto de uma lista na home, só em tela pequena (banca de 26/12/2026: a home
 * ficava longa demais no celular). No computador ele não existe e a lista aparece inteira: quem usa põe
 * "hidden md:block" nos itens recolhidos, então de `md` para cima eles aparecem sem depender do botão.
 */
const VerMaisNoCelular = ({ aberto, alternar, controla, abrir, fechar }: Props) => (
  <div className="mt-6 text-center md:hidden">
    <button
      type="button"
      onClick={alternar}
      aria-expanded={aberto}
      aria-controls={controla}
      className="inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      style={{ borderColor: "var(--cor-borda-forte)", background: "var(--cor-fundo-sutil)", color: "var(--cor-texto-primario)" }}
    >
      {aberto ? fechar : abrir}
      <ChevronDown aria-hidden="true" className={`h-4 w-4 transition-transform motion-reduce:transition-none ${aberto ? "rotate-180" : ""}`} />
    </button>
  </div>
);

export default VerMaisNoCelular;
