import { ArrowDown, ArrowLeft, ExternalLink, Lock, Maximize2, PlayCircle, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ESTUDOS, type EstudoDeCaso as Estudo } from "@/data/estudos";
import NotFound from "./NotFound";

// Página dos estudos de caso (/estudo-de-caso/<slug>): projetos com código fechado ou privado, em que a página
// mostra o problema, a arquitetura em diagrama, as decisões e os números com fonte. Os textos ficam em src/data/estudos.

// Em telas largas o título fica numa coluna à esquerda e o conteúdo ao lado: o texto mantém a largura de leitura
// (max-w-3xl) e as grades não ficam com a página inteira, o que deixava um vazio grande à direita dos parágrafos.
const Secao = ({ titulo, id, children }: { titulo: string; id?: string; children: React.ReactNode }) => (
  <section id={id} className="container mx-auto scroll-mt-20 py-10 md:py-14 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-12">
    <h2 className="heading-md mb-6 lg:mb-0 lg:text-2xl lg:[text-wrap:balance] lg:sticky lg:top-24 lg:self-start">{titulo}</h2>
    <div className="min-w-0">{children}</div>
  </section>
);

const Barras = ({ barras }: { barras: { rotulo: string; valor: number }[] }) => {
  const maior = Math.max(...barras.map((b) => b.valor));
  return (
    <ul className="mt-4 space-y-1.5 text-sm" aria-label="Commits por mês">
      {barras.map((b) => (
        <li key={b.rotulo} className="grid grid-cols-[4.5rem_1fr_2.5rem] items-center gap-3">
          <span className="font-mono text-muted-foreground">{b.rotulo}</span>
          <span className="h-3 rounded-sm" style={{ width: `${(b.valor / maior) * 100}%`, background: "var(--cor-texto-destaque)" }} aria-hidden="true" />
          <span className="font-mono text-right" style={{ color: "var(--cor-texto-primario)" }}>{b.valor}</span>
        </li>
      ))}
    </ul>
  );
};

const Provas = ({ p }: { p: NonNullable<Estudo["provas"]> }) => (
  <Secao titulo={p.titulo}>
    <div className="grid gap-6 md:grid-cols-2">
      {p.itens.map((item) => (
        <article key={item.titulo} className="rounded-lg border p-5 md:p-6" style={CARTAO}>
          <h3 className="text-lg font-semibold" style={{ color: "var(--cor-texto-primario)" }}>{item.titulo}</h3>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{item.texto}</p>
          {item.barras && <Barras barras={item.barras} />}
          {item.citacoes?.map((c) => (
            <figure key={c.autor} className="mt-4 border-l-2 pl-4" style={{ borderColor: "var(--cor-texto-destaque)" }}>
              <blockquote className="text-sm italic" style={{ color: "var(--cor-texto-primario)" }}>"{c.texto}"</blockquote>
              <figcaption className="mt-1 text-xs text-muted-foreground">{c.autor}, {c.papel}</figcaption>
            </figure>
          ))}
          {item.link && (
            <a href={item.link.url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm underline" style={{ color: "var(--cor-texto-destaque)" }}>
              <ExternalLink className="h-4 w-4" aria-hidden="true" /> {item.link.label}
            </a>
          )}
        </article>
      ))}
    </div>
  </Secao>
);

const Trecho = ({ t }: { t: NonNullable<Estudo["trecho"]> }) => (
  <Secao titulo={t.titulo}>
    <p className="max-w-3xl text-muted-foreground leading-relaxed">{t.descricao}</p>
    <figure className="mt-6 max-w-3xl">
      <figcaption className="mb-2 font-mono text-xs text-muted-foreground">{t.arquivo}</figcaption>
      <pre className="overflow-x-auto rounded-lg border p-4 text-xs leading-relaxed md:text-sm" style={CARTAO} tabIndex={0}>
        <code>{t.codigo}</code>
      </pre>
    </figure>
    <p className="mt-4 max-w-3xl text-sm text-muted-foreground">{t.nota}</p>
  </Secao>
);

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

// preload="none": o vídeo só baixa quando a pessoa aperta o play; até lá aparece a capa.
const Demo = ({ d }: { d: NonNullable<Estudo["demo"]> }) => (
  <Secao titulo={d.titulo} id="demonstracao">
    <figure>
      <video controls playsInline preload="none" poster={d.capa} width={d.largura} height={d.altura}
        className="h-auto w-full rounded-lg border" style={CARTAO} aria-describedby="demo-roteiro">
        <source src={d.video} type="video/mp4" />
        {d.legenda && <track kind="captions" src={d.legenda} srcLang="pt-BR" label="Português" default />}
      </video>
      <figcaption className="mt-2 max-w-3xl text-sm text-muted-foreground">
        {d.descricao}{" "}
        <a href={d.video} className="font-medium text-primary hover:text-foreground transition-colors">Abrir o vídeo ({d.duracao})</a>
      </figcaption>
    </figure>
    <div id="demo-roteiro" className="mt-6 max-w-3xl">
      <p className="text-sm font-semibold" style={{ color: "var(--cor-texto-primario)" }}>O que aparece no vídeo</p>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-muted-foreground leading-relaxed">
        {d.roteiro.map((r) => <li key={r}>{r}</li>)}
      </ol>
    </div>
  </Secao>
);

const Telas = ({ t }: { t: NonNullable<Estudo["telas"]> }) => {
  const [aberta, setAberta] = useState<Tela | null>(null);
  return (
    <Secao titulo={t.titulo}>
      <div className="space-y-8">
        {t.itens.map((tela) => (
          <figure key={tela.src}>
            <button type="button" onClick={() => setAberta(tela)}
              className="group relative block w-full cursor-zoom-in overflow-hidden rounded-lg border text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              style={CARTAO}>
              <img src={tela.src} srcSet={`${tela.src} 1440w, ${tela.src2x} 2880w`} sizes="(min-width: 1024px) 1062px, 100vw"
                alt={tela.alt} width={tela.largura} height={tela.altura} loading="lazy" decoding="async"
                className="h-auto w-full" />
              <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                style={{ borderColor: "var(--cor-borda-forte)", background: "var(--cor-fundo-sutil)", color: "var(--cor-texto-primario)" }} aria-hidden="true">
                <Maximize2 className="h-3.5 w-3.5" /> Ampliar
              </span>
              <span className="sr-only"> (ampliar a imagem)</span>
            </button>
            <figcaption className="mt-2 max-w-3xl text-sm text-muted-foreground">{tela.legenda}</figcaption>
          </figure>
        ))}
      </div>
      <VerTela tela={aberta} aberta={aberta !== null} fechar={() => setAberta(null)} />
    </Secao>
  );
};

const Diagrama = ({ d }: { d: Estudo["diagrama"] }) => (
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

const CARTAO = { borderColor: "var(--cor-borda-padrao)", background: "var(--cor-fundo-superficie)" };

const Pagina = ({ e }: { e: Estudo }) => {
  useEffect(() => {
    document.title = `Estudo de caso: ${e.titulo} | André Ruperto`;
  }, [e.titulo]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main id="conteudo" tabIndex={-1} className="outline-none">
        <section className="container mx-auto pt-32 pb-6 md:pt-40">
          <a href="/#projects" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Voltar aos projetos
          </a>
          <div className={e.logo ? "lg:grid lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-center lg:gap-12 xl:grid-cols-[minmax(0,1fr)_22rem]" : undefined}>
            <div>
              <p className="section-title mt-6">Estudo de caso</p>
              <h1 className="heading-lg max-w-3xl">{e.titulo}</h1>
              <p className="mt-6 max-w-3xl text-lg text-muted-foreground leading-relaxed">{e.resumo}</p>
              <p className="mt-4 max-w-3xl text-sm text-muted-foreground leading-relaxed">{e.papel}</p>
              <p className="mt-4 inline-flex max-w-3xl items-start gap-2 rounded-md border px-3 py-1.5 text-sm"
                style={{ borderColor: "var(--cor-estado-privado-borda)", background: "var(--cor-estado-privado-fundo)", color: "var(--cor-estado-privado-texto)" }}>
                <Lock className="mt-0.5 w-4 h-4 shrink-0" aria-hidden="true" />
                {e.aviso}
              </p>
              {(e.demo || (e.links && e.links.length > 0)) && (
                <ul className="mt-4 flex flex-wrap gap-4">
                  {e.demo && (
                    <li>
                      <a href="#demonstracao"
                        className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary hover:text-foreground transition-colors">
                        <PlayCircle className="w-4 h-4" aria-hidden="true" />
                        Ver a demonstração ({e.demo.duracao}, sem convite)
                      </a>
                    </li>
                  )}
                  {e.links?.map((l) => (
                    <li key={l.url}>
                      <a href={l.url} target="_blank" rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary hover:text-foreground transition-colors">
                        <ExternalLink className="w-4 h-4" aria-hidden="true" />
                        {l.label}
                        <span className="sr-only"> (abre em outra aba)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {e.logo && (
              // Só em telas largas: no celular a logo empurraria o texto para baixo sem dizer nada novo.
              <div className="relative hidden aspect-square items-center justify-center rounded-3xl border lg:flex" style={CARTAO} aria-hidden="true">
                <div className="absolute inset-8 rounded-full opacity-20 blur-3xl" style={{ background: e.logo.cor }} />
                <img src={e.logo.src} alt="" width={128} height={128} className="relative w-3/5" />
              </div>
            )}
          </div>
          <dl className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
            {e.numeros.map((n) => (
              <div key={n.rotulo} className="flex flex-col rounded-lg border p-4" style={CARTAO}>
                <dt className="mt-1 text-sm text-muted-foreground">{n.rotulo}</dt>
                <dd className="order-first font-mono text-3xl font-semibold" style={{ color: "var(--cor-texto-primario)" }}>{n.valor}</dd>
              </div>
            ))}
          </dl>
        </section>

        <Secao titulo="O problema">
          <p className="max-w-3xl text-muted-foreground leading-relaxed">{e.problema}</p>
        </Secao>

        {e.demo && <Demo d={e.demo} />}

        {e.telas && <Telas t={e.telas} />}

        <Secao titulo="Arquitetura">
          <Diagrama d={e.diagrama} />
        </Secao>

        <Secao titulo={e.qualidade.titulo}>
          <ul className="max-w-3xl list-disc space-y-2 pl-5 text-muted-foreground leading-relaxed">
            {e.qualidade.itens.map((q) => <li key={q}>{q}</li>)}
          </ul>
        </Secao>

        <Secao titulo="O que o sistema faz">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {e.grupos.map((g) => (
              <div key={g.nome} className="rounded-lg border p-5" style={CARTAO}>
                <h3 className="font-semibold" style={{ color: "var(--cor-texto-primario)" }}>{g.nome}</h3>
                <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                  {g.itens.map((i) => <li key={i}>{i}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </Secao>

        <Secao titulo="Decisões e o que elas custaram">
          <div className="space-y-6">
            {e.decisoes.map((d, i) => (
              <article key={d.titulo} className="rounded-lg border p-5 md:p-6" style={CARTAO}>
                <h3 className="text-lg font-semibold" style={{ color: "var(--cor-texto-primario)" }}>
                  <span className="font-mono" style={{ color: "var(--cor-texto-destaque)" }}>{i + 1}.</span> {d.titulo}
                </h3>
                <dl className="mt-4 grid gap-4 text-sm leading-relaxed md:grid-cols-3">
                  <div><dt className="font-medium" style={{ color: "var(--cor-texto-primario)" }}>O que fiz</dt><dd className="mt-1 text-muted-foreground">{d.escolha}</dd></div>
                  <div><dt className="font-medium" style={{ color: "var(--cor-texto-primario)" }}>Por quê</dt><dd className="mt-1 text-muted-foreground">{d.porque}</dd></div>
                  <div><dt className="font-medium" style={{ color: "var(--cor-texto-primario)" }}>O custo</dt><dd className="mt-1 text-muted-foreground">{d.custo}</dd></div>
                </dl>
              </article>
            ))}
          </div>
        </Secao>

        {e.trecho && <Trecho t={e.trecho} />}

        {e.provas && <Provas p={e.provas} />}

        {e.incidente && (
          <Secao titulo={e.incidente.titulo}>
            <div className="max-w-3xl space-y-4 text-muted-foreground leading-relaxed">
              {e.incidente.paragrafos.map((p) => <p key={p}>{p}</p>)}
            </div>
          </Secao>
        )}

        <Secao titulo={e.fechamento.titulo}>
          <ul className="max-w-3xl list-disc space-y-2 pl-5 text-muted-foreground leading-relaxed">
            {e.fechamento.itens.map((f) => <li key={f}>{f}</li>)}
          </ul>
          <p className="mt-10 max-w-3xl text-sm text-muted-foreground">Fontes: {e.fontes}</p>
        </Secao>
      </main>
      <Footer />
    </div>
  );
};

const EstudoDeCaso = () => {
  const { slug = "" } = useParams();
  const estudo = Object.prototype.hasOwnProperty.call(ESTUDOS, slug) ? ESTUDOS[slug] : undefined;
  return estudo ? <Pagina e={estudo} /> : <NotFound />;
};

export default EstudoDeCaso;
