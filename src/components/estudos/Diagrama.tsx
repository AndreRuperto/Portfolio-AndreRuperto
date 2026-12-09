import { ArrowDown } from "lucide-react";
import type { EstudoDeCaso as Estudo } from "@/data/estudos";

// Diagrama da arquitetura: SVG largo em telas médias e grandes, sequência vertical no celular.
export const Diagrama = ({ d }: { d: Estudo["diagrama"] }) => (
  <figure className="rounded-lg border p-4 md:p-6" style={{ borderColor: "var(--cor-borda-padrao)", background: "var(--cor-fundo-superficie)" }}>
    {/* No celular o diagrama largo ficaria com letra de 5 px: vira uma sequência vertical. */}
    <ol className="space-y-2 md:hidden" aria-label="Fluxo dos dados">
      {d.etapas.map((e, i) => (
        <li key={e.titulo}>
          {i > 0 && <ArrowDown className="mx-auto mb-2 h-4 w-4" style={{ color: "var(--cor-texto-secundario)" }} aria-hidden="true" />}
          <div className="rounded-md border px-4 py-3"
            style={{ borderColor: e.destaque ? "var(--cor-acao-primaria)" : "var(--cor-borda-forte)",
              background: e.destaque ? "var(--cor-fundo-selecionado)" : "var(--cor-fundo-sutil)" }}>
            <p className="font-semibold" style={{ color: "var(--cor-texto-primario)" }}>{e.titulo}</p>
            <p className="text-sm text-muted-foreground">{e.sub}</p>
          </div>
        </li>
      ))}
    </ol>
    <svg viewBox="0 0 1020 300" role="img" aria-labelledby="diagrama-titulo diagrama-desc" className="hidden w-full h-auto md:block">
      <title id="diagrama-titulo">{d.titulo}</title>
      <desc id="diagrama-desc">{d.descricao}</desc>
      <defs>
        <marker id="ponta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill="var(--cor-texto-secundario)" />
        </marker>
      </defs>
      {d.setas.map(({ de: [x1, y1], para: [x2, y2], duasPontas }, i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--cor-texto-secundario)" strokeWidth="1.5"
          markerEnd="url(#ponta)" markerStart={duasPontas ? "url(#ponta)" : undefined} />
      ))}
      {d.caixas.map((c) => (
        <g key={c.titulo}>
          <rect x={c.x} y={c.y} width={c.w} height={60} rx="8"
            fill={c.destaque ? "var(--cor-fundo-selecionado)" : "var(--cor-fundo-sutil)"}
            stroke={c.destaque ? "var(--cor-acao-primaria)" : "var(--cor-borda-forte)"} strokeWidth="1.5" />
          <text x={c.x + c.w / 2} y={c.y + 26} textAnchor="middle" fontSize="16" fontWeight="600" fill="var(--cor-texto-primario)">{c.titulo}</text>
          <text x={c.x + c.w / 2} y={c.y + 46} textAnchor="middle" fontSize="13" fill="var(--cor-texto-secundario)">{c.sub}</text>
        </g>
      ))}
    </svg>
    <figcaption className="mt-3 text-sm text-muted-foreground">{d.legenda}</figcaption>
  </figure>
);
