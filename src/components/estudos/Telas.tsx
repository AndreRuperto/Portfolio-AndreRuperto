import { Maximize2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { EstudoDeCaso as Estudo } from "@/data/estudos";
import { Secao } from "./comum";
import { CARTAO } from "./estilo";

type Tela = NonNullable<Estudo["telas"]>["itens"][number];

// Visualizador da imagem em tamanho grande: <dialog> nativo (showModal prende o foco, Esc fecha), com botão de
// fechar e clique fora da imagem fechando também. Abrir a imagem crua numa aba nova deixava a pessoa sem saída.
const VerTela = ({ tela, aberta, fechar }: { tela: Tela | null; aberta: boolean; fechar: () => void }) => {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (aberta && !d.open) d.showModal();
    if (!aberta && d.open) d.close();
  }, [aberta]);
  return (
    <dialog ref={ref} onClose={fechar} onClick={(ev) => { if (ev.target === ev.currentTarget) fechar(); }}
      aria-label={tela ? `Tela ampliada: ${tela.legenda}` : undefined}
      className="m-auto max-h-[95vh] w-[min(96vw,1800px)] max-w-none rounded-lg border bg-transparent p-0 backdrop:bg-black/80"
      style={{ borderColor: "var(--cor-borda-padrao)" }}>
      {tela && (
        <div className="relative" style={{ background: "var(--cor-fundo-superficie)" }}>
          <button type="button" onClick={fechar} autoFocus
            className="absolute right-3 top-3 inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors hover:text-foreground"
            style={{ borderColor: "var(--cor-borda-forte)", background: "var(--cor-fundo-sutil)", color: "var(--cor-texto-primario)" }}>
            <X className="h-5 w-5" aria-hidden="true" />
            <span className="sr-only">Fechar</span>
          </button>
          <img src={tela.src2x} alt={tela.alt} width={tela.largura} height={tela.altura} className="block h-auto max-h-[85vh] w-full object-contain" />
          <p className="px-4 py-3 text-sm text-muted-foreground">{tela.legenda}</p>
        </div>
      )}
    </dialog>
  );
};

// Prints do sistema, cada um abrindo no visualizador.
export const Telas = ({ t }: { t: NonNullable<Estudo["telas"]> }) => {
  const [aberta, setAberta] = useState<Tela | null>(null);
  return (
    <Secao titulo={t.titulo}>
      <div className="space-y-8">
        {t.itens.map((tela) => (
          <figure key={tela.src}>
            <button type="button" onClick={() => setAberta(tela)} aria-label={`Ampliar a imagem: ${tela.alt}`}
              className="group relative block w-full cursor-zoom-in overflow-hidden rounded-lg border text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              style={CARTAO}>
              <img src={tela.src} srcSet={`${tela.src} 1440w, ${tela.src2x} 2880w`} sizes="(min-width: 1024px) 1062px, 100vw"
                alt={tela.alt} width={tela.largura} height={tela.altura} loading="lazy" decoding="async"
                className="h-auto w-full" />
              <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                style={{ borderColor: "var(--cor-borda-forte)", background: "var(--cor-fundo-sutil)", color: "var(--cor-texto-primario)" }} aria-hidden="true">
                <Maximize2 className="h-3.5 w-3.5" /> Ampliar
              </span>
            </button>
            <figcaption className="mt-2 max-w-3xl text-sm text-muted-foreground">{tela.legenda}</figcaption>
          </figure>
        ))}
      </div>
      <VerTela tela={aberta} aberta={aberta !== null} fechar={() => setAberta(null)} />
    </Secao>
  );
};
