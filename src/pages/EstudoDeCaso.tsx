import { ArrowLeft, Code2, ExternalLink, Lock, PlayCircle } from "lucide-react";
import { useEffect } from "react";
import { useParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ESTUDOS, type EstudoDeCaso as Estudo } from "@/data/estudos";
import { Secao } from "@/components/estudos/comum";
import { CARTAO } from "@/components/estudos/estilo";
import { Diagrama } from "@/components/estudos/Diagrama";
import { Telas } from "@/components/estudos/Telas";
import { arquivoDaLogo, cenaDoEstudo } from "@/lib/desenhos";
import NotFound from "./NotFound";

// Página dos estudos de caso (/estudo-de-caso/<slug>): projetos com código fechado ou privado, em que a página
// mostra o problema, a arquitetura em diagrama, as decisões e os números com fonte. Os textos ficam em src/data/estudos.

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
          <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-center lg:gap-12 xl:grid-cols-[minmax(0,1fr)_26rem]">
            <div>
              <div className="mb-4 mt-6 flex items-center gap-4">
                <img src={arquivoDaLogo(e.slug)} alt="" width={64} height={64} className="h-14 w-14 md:h-16 md:w-16" />
                <p className="section-title mb-0">Estudo de caso</p>
              </div>
              <h1 className="heading-lg max-w-3xl">{e.titulo}</h1>
              <p className="mt-6 max-w-3xl text-lg text-muted-foreground leading-relaxed">{e.resumo}</p>
              {/* Para quem tem 30 segundos: papel, resultado e onde verificar, antes do resto da página. */}
              <dl aria-label="Em 30 segundos" className="mt-6 max-w-3xl space-y-2 rounded-lg border p-4 text-sm leading-relaxed" style={CARTAO}>
                {([["Papel", e.emResumo.papel], ["Resultado", e.emResumo.resultado], ["Onde verificar", e.emResumo.verificar]] as const).map(([rotulo, texto]) => (
                  <div key={rotulo} className="sm:grid sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-3">
                    <dt className="font-semibold" style={{ color: "var(--cor-texto-primario)" }}>{rotulo}</dt>
                    <dd className="text-muted-foreground">{texto}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 max-w-3xl text-sm text-muted-foreground leading-relaxed">{e.papel}</p>
              <p className="mt-4 inline-flex max-w-3xl items-start gap-2 rounded-md border px-3 py-1.5 text-sm"
                style={e.codigoAberto ? CARTAO : { borderColor: "var(--cor-estado-privado-borda)", background: "var(--cor-estado-privado-fundo)", color: "var(--cor-estado-privado-texto)" }}>
                {e.codigoAberto
                  ? <Code2 className="mt-0.5 w-4 h-4 shrink-0" aria-hidden="true" />
                  : <Lock className="mt-0.5 w-4 h-4 shrink-0" aria-hidden="true" />}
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
            {/* No celular a cena vem depois do texto; em telas largas, ao lado. */}
            <img src={cenaDoEstudo(e.slug)} alt={e.cena} width={480} height={480}
              className="mx-auto mt-8 aspect-square h-auto w-full max-w-sm rounded-3xl border lg:mt-0 lg:max-w-none" style={CARTAO} />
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

        {e.passos && (
          <Secao titulo={e.passos.titulo}>
            <ol className="max-w-3xl border-l-2 pl-6" style={{ borderColor: "var(--cor-borda-forte)" }}>
              {e.passos.itens.map((p) => (
                <li key={p.quando} className="relative pb-8 last:pb-0">
                  <span aria-hidden="true" className="absolute -left-[31px] top-2 h-3 w-3 rounded-full" style={{ background: "var(--cor-acao-primaria)" }} />
                  <p className="font-mono text-sm" style={{ color: "var(--cor-texto-destaque)" }}>{p.quando}</p>
                  <h3 className="mt-1 text-lg font-semibold" style={{ color: "var(--cor-texto-primario)" }}>{p.titulo}</h3>
                  <p className="mt-1 text-muted-foreground leading-relaxed">{p.texto}</p>
                </li>
              ))}
            </ol>
          </Secao>
        )}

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

        <Secao titulo={e.tituloGrupos ?? "O que o sistema faz"}>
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
