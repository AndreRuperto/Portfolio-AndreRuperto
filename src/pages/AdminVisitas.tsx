import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

const API_URL = import.meta.env.VITE_API_URL || "/api";
const PERIODOS = [7, 30, 90];

interface Totais { visitas: number; paginas: number; cliques: number }
interface Item { nome: string; total: number }
interface Resumo {
  dias: number;
  atual: Totais & { celular: number };
  anterior: Totais;
  porDia: { dia: string; visitas: number }[];
  origens: Item[]; paginas: Item[]; cliques: Item[];
}

const NOMES: Record<string, string> = {
  "/": "Home",
  "/servicos": "Serviços",
  "/estudo-de-caso/sistema-interno": "Estudo: sistema interno",
  "/estudo-de-caso/agregador-de-vagas": "Estudo: Agregador de Vagas",
  "/estudo-de-caso/clareza-no-voto": "Estudo: Clareza no Voto",
  "/estudo-de-caso/databola": "Estudo: DataBola",
  "/estudo-de-caso/segundo-cerebro": "Estudo: Segundo cérebro",
  "/estudo-de-caso/hipotese-de-riemann": "Estudo: Hipótese de Riemann",
  "(não encontrada)": "Página que não existe",
  direto: "Direto (sem origem)",
  "curriculo-full-stack": "Currículo Full Stack",
  "curriculo-dados": "Currículo Dados",
  "curriculo-bi": "Currículo Dados e BI",
  github: "GitHub",
  linkedin: "LinkedIn",
  instagram: "Instagram",
  email: "E-mail",
  whatsapp: "WhatsApp",
  "contato-enviado": "Formulário enviado",
};
const nomeDe = (nome: string) => NOMES[nome] ?? nome.replace(/^site:/, "");
const diaCurto = (dia: string) => dia.split("-").reverse().slice(0, 2).join("/");
const CARTAO = "rounded-xl border border-border bg-card p-5";

function Numero({ rotulo, valor, antes, dias }: { rotulo: string; valor: number; antes: number; dias: number }) {
  return (
    <div className={CARTAO}>
      <p className="text-sm text-muted-foreground">{rotulo}</p>
      <p className="mt-1 text-3xl font-bold">{valor.toLocaleString("pt-BR")}</p>
      <p className="mt-1 text-xs text-muted-foreground">{antes.toLocaleString("pt-BR")} nos {dias} dias anteriores</p>
    </div>
  );
}

function PorDia({ dados }: { dados: Resumo["porDia"] }) {
  const maior = Math.max(...dados.map((d) => d.visitas));
  const total = dados.reduce((s, d) => s + d.visitas, 0);
  return (
    <section className={CARTAO}>
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-semibold">Visitas por dia</h2>
        <span className="text-xs text-muted-foreground">Maior dia: {maior}</span>
      </div>
      <div role="img" aria-label={`${total} visitas em ${dados.length} dias; maior dia com ${maior}`}
        className="mt-5 flex h-40 items-stretch gap-0.5 border-b border-border">
        {dados.map((d) => (
          <div key={d.dia} className="group relative flex min-w-0 flex-1 items-end hover:bg-secondary" title={`${diaCurto(d.dia)}: ${d.visitas}`}>
            <span className="w-full rounded-t-sm bg-primary" style={{ height: maior ? `${(d.visitas / maior) * 100}%` : 0 }} />
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-xs text-muted-foreground">
        <span>{diaCurto(dados[0].dia)}</span>
        <span>{diaCurto(dados[dados.length - 1].dia)}</span>
      </div>
    </section>
  );
}

function Ranking({ titulo, itens, vazio }: { titulo: string; itens: Item[]; vazio: string }) {
  const maior = itens[0]?.total ?? 0;
  return (
    <section className={CARTAO}>
      <h2 className="font-semibold">{titulo}</h2>
      {itens.length === 0 && <p className="mt-4 text-sm text-muted-foreground">{vazio}</p>}
      <ul className="mt-4 space-y-3">
        {itens.map((i) => (
          <li key={i.nome} className="text-sm">
            <div className="flex justify-between gap-3">
              <span className="truncate" title={nomeDe(i.nome)}>{nomeDe(i.nome)}</span>
              <span className="font-mono">{i.total}</span>
            </div>
            <div className="mt-1 h-1.5 rounded-full bg-secondary" aria-hidden="true">
              <div className="h-full rounded-full bg-primary" style={{ width: `${(i.total / maior) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

const AdminVisitas = () => {
  const [dias, setDias] = useState(30);
  const [resumo, setResumo] = useState<Resumo | null>(null);
  const [erro, setErro] = useState(false);
  const [tentativa, setTentativa] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const controle = new AbortController();
    setErro(false);
    fetch(`${API_URL}/admin/visitas?dias=${dias}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("admin_token")}` },
      signal: controle.signal,
    })
      .then(async (res) => {
        if (res.status === 401) return navigate("/admin/login");
        if (!res.ok) throw new Error(`Erro ${res.status}`);
        setResumo(await res.json());
      })
      .catch(() => { if (!controle.signal.aborted) setErro(true); });
    return () => controle.abort();
  }, [dias, tentativa, navigate]);

  const visitas = resumo?.atual.visitas ?? 0;

  return (
    <main id="conteudo" className="min-h-screen bg-background">
      <div className="mx-auto max-w-5xl px-4 py-10">
        <Link to="/admin/projects" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-primary">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Projetos
        </Link>
        <div className="mb-8 mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Visitas</h1>
            <p className="mt-1 text-sm text-muted-foreground">Sem robôs conhecidos e sem os navegadores em que você está logado.</p>
          </div>
          <div role="group" aria-label="Período" className="flex gap-2">
            {PERIODOS.map((p) => (
              <Button key={p} variant={p === dias ? "default" : "outline"} aria-pressed={p === dias} onClick={() => setDias(p)}>
                {p} dias
              </Button>
            ))}
          </div>
        </div>

        {erro ? (
          <div role="alert" className={CARTAO}>
            <p>Não deu para buscar as visitas.</p>
            <Button variant="outline" className="mt-4" onClick={() => setTentativa((t) => t + 1)}>Tentar de novo</Button>
          </div>
        ) : !resumo ? (
          <p className="py-20 text-center text-muted-foreground">Carregando...</p>
        ) : (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <Numero rotulo="Visitas" valor={visitas} antes={resumo.anterior.visitas} dias={resumo.dias} />
              <Numero rotulo="Páginas abertas" valor={resumo.atual.paginas} antes={resumo.anterior.paginas} dias={resumo.dias} />
              <Numero rotulo="Cliques" valor={resumo.atual.cliques} antes={resumo.anterior.cliques} dias={resumo.dias} />
            </div>
            <PorDia dados={resumo.porDia} />
            <div className="grid gap-4 md:grid-cols-3">
              <Ranking titulo="De onde vieram" itens={resumo.origens} vazio="Nenhuma visita no período." />
              <Ranking titulo="Páginas" itens={resumo.paginas} vazio="Nenhuma página aberta no período." />
              <Ranking titulo="Onde clicaram" itens={resumo.cliques} vazio="Nenhum clique no período." />
            </div>
            {visitas > 0 && (
              <p className="text-sm text-muted-foreground">
                {Math.round((resumo.atual.celular / visitas) * 100)}% das visitas foram pelo celular.
              </p>
            )}
          </div>
        )}
      </div>
    </main>
  );
};

export default AdminVisitas;
