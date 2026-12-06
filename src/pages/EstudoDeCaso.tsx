import { ArrowDown, ArrowLeft, Lock } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { decisoes, faria_diferente, grupos, incidente, numeros, papel, qualidade } from "@/data/estudoDeCaso";

// Estudo de caso do sistema interno de um escritório de advocacia. O código é do ex-empregador: aqui vão o
// problema, a arquitetura em diagrama e as decisões, sem nome de cliente e sem tela real.

const Secao = ({ titulo, children }: { titulo: string; children: React.ReactNode }) => (
  <section className="container mx-auto px-4 py-10 md:py-14">
    <h2 className="heading-md mb-6">{titulo}</h2>
    {children}
  </section>
);

type Caixa = { x: number; y: number; w: number; titulo: string; sub: string; destaque?: boolean };

const CAIXAS: Caixa[] = [
  { x: 20, y: 30, w: 200, titulo: "MySQL legado", sub: "servidor local do escritório" },
  { x: 20, y: 130, w: 200, titulo: "Mensagens, e-mail", sub: "APIs de terceiros" },
  { x: 20, y: 230, w: 200, titulo: "Planilhas", sub: "Google Sheets" },
  { x: 290, y: 130, w: 200, titulo: "Airflow", sub: "~50 DAGs, de 2 min a 1 h", destaque: true },
  { x: 560, y: 130, w: 200, titulo: "PostgreSQL", sub: "views materializadas" },
  { x: 560, y: 30, w: 200, titulo: "API Node/Express", sub: "JWT, acesso por setor" },
  { x: 830, y: 30, w: 170, titulo: "React + TS", sub: "30+ módulos" },
  { x: 830, y: 230, w: 170, titulo: "Power BI Embedded", sub: "KPIs por setor" },
];

const SETAS: [number, number, number, number][] = [
  [220, 60, 290, 150], [220, 160, 290, 160], [220, 260, 290, 170],
  [490, 160, 560, 160], [660, 130, 660, 90], [760, 60, 830, 60], [760, 175, 830, 250],
];

const ETAPAS = [
  { titulo: "Fontes antigas", sub: "MySQL legado, mensagens, e-mail e planilhas" },
  { titulo: "Airflow", sub: "~50 DAGs, dias úteis das 9h às 18h, de 2 min a 1 h", destaque: true },
  { titulo: "PostgreSQL", sub: "upsert, soft delete e views materializadas para os KPIs" },
  { titulo: "API Node/Express", sub: "JWT, acesso por setor; Power BI Embedded para os KPIs" },
  { titulo: "React + TS", sub: "30+ módulos" },
];

const Diagrama = () => (
  <figure className="rounded-lg border p-4 md:p-6" style={{ borderColor: "var(--cor-borda-padrao)", background: "var(--cor-fundo-superficie)" }}>
    {/* No celular o diagrama largo ficaria com letra de 5 px: vira uma sequência vertical. */}
    <ol className="space-y-2 md:hidden" aria-label="Fluxo dos dados">
      {ETAPAS.map((e, i) => (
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
      <title id="diagrama-titulo">Arquitetura do sistema interno</title>
      <desc id="diagrama-desc">
        O banco MySQL legado, as APIs de mensagens e e-mail e as planilhas alimentam o Airflow, que grava no PostgreSQL.
        A API Node/Express lê o PostgreSQL e atende o front em React. Os indicadores aparecem pelo Power BI Embedded.
      </desc>
      <defs>
        <marker id="ponta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill="var(--cor-texto-secundario)" />
        </marker>
      </defs>
      {SETAS.map(([x1, y1, x2, y2], i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--cor-texto-secundario)" strokeWidth="1.5" markerEnd="url(#ponta)" />
      ))}
      {CAIXAS.map((c) => (
        <g key={c.titulo}>
          <rect x={c.x} y={c.y} width={c.w} height={60} rx="8"
            fill={c.destaque ? "var(--cor-fundo-selecionado)" : "var(--cor-fundo-sutil)"}
            stroke={c.destaque ? "var(--cor-acao-primaria)" : "var(--cor-borda-forte)"} strokeWidth="1.5" />
          <text x={c.x + c.w / 2} y={c.y + 26} textAnchor="middle" fontSize="16" fontWeight="600" fill="var(--cor-texto-primario)">{c.titulo}</text>
          <text x={c.x + c.w / 2} y={c.y + 46} textAnchor="middle" fontSize="13" fill="var(--cor-texto-secundario)">{c.sub}</text>
        </g>
      ))}
    </svg>
    <figcaption className="mt-3 text-sm text-muted-foreground">
      Fluxo dos dados: as fontes antigas entram pelo Airflow, o sistema novo lê só do PostgreSQL (na nuvem, no Railway).
    </figcaption>
  </figure>
);

const EstudoDeCaso = () => (
  <div className="min-h-screen bg-background">
    <Header />
    <main>
      <section className="container mx-auto px-4 pt-32 pb-6 md:pt-40">
        <a href="/#projects" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Voltar aos projetos
        </a>
        <p className="section-title mt-6">Estudo de caso</p>
        <h1 className="heading-lg max-w-3xl">Sistema interno de um escritório de advocacia</h1>
        <p className="mt-6 max-w-2xl text-lg text-muted-foreground leading-relaxed">
          Um sistema em produção, usado no dia a dia do escritório, que substituiu planilhas e um banco antigo por um
          só lugar para metas, processos, atendimentos e indicadores. Eu fiz o front, a API, o banco e os pipelines.
        </p>
        <p className="mt-4 max-w-2xl text-sm text-muted-foreground leading-relaxed">{papel}</p>
        <p className="mt-4 inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm"
          style={{ borderColor: "var(--cor-estado-privado-borda)", background: "var(--cor-estado-privado-fundo)", color: "var(--cor-estado-privado-texto)" }}>
          <Lock className="w-4 h-4" aria-hidden="true" />
          Código fechado: o sistema é do escritório, então aqui vão a arquitetura e as decisões.
        </p>
        <dl className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
          {numeros.map((n) => (
            <div key={n.rotulo} className="flex flex-col rounded-lg border p-4" style={{ borderColor: "var(--cor-borda-padrao)", background: "var(--cor-fundo-superficie)" }}>
              <dt className="mt-1 text-sm text-muted-foreground">{n.rotulo}</dt>
              <dd className="order-first font-mono text-3xl font-semibold" style={{ color: "var(--cor-texto-primario)" }}>{n.valor}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Secao titulo="O problema">
        <p className="max-w-3xl text-muted-foreground leading-relaxed">
          As informações do escritório estavam num sistema antigo em MySQL, em planilhas e em ferramentas de mensagem e
          e-mail. Cada setor montava os próprios números à mão, e ninguém via o andamento do escritório inteiro no
          mesmo lugar. O sistema novo precisava reunir tudo sem desligar o antigo, que continuava em uso.
        </p>
      </Secao>

      <Secao titulo="Arquitetura">
        <Diagrama />
      </Secao>

      <Secao titulo="Como garanti que o dado chega certo">
        <ul className="max-w-3xl list-disc space-y-2 pl-5 text-muted-foreground leading-relaxed">
          {qualidade.map((q) => <li key={q}>{q}</li>)}
        </ul>
      </Secao>

      <Secao titulo="O que o sistema faz">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {grupos.map((g) => (
            <div key={g.nome} className="rounded-lg border p-5" style={{ borderColor: "var(--cor-borda-padrao)", background: "var(--cor-fundo-superficie)" }}>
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
          {decisoes.map((d, i) => (
            <article key={d.titulo} className="rounded-lg border p-5 md:p-6" style={{ borderColor: "var(--cor-borda-padrao)", background: "var(--cor-fundo-superficie)" }}>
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

      {incidente && (
        <Secao titulo={incidente.titulo}>
          <p className="max-w-3xl text-muted-foreground leading-relaxed">{incidente.texto}</p>
        </Secao>
      )}

      <Secao titulo="O que eu faria diferente">
        <ul className="max-w-3xl list-disc space-y-2 pl-5 text-muted-foreground leading-relaxed">
          {faria_diferente.map((f) => <li key={f}>{f}</li>)}
        </ul>
      </Secao>
    </main>
    <Footer />
  </div>
);

export default EstudoDeCaso;
