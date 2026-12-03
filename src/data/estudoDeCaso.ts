// Estudo de caso do sistema interno de um escritório de advocacia (o código é do ex-empregador e não pode ser
// mostrado). Sem nome de cliente, sem tela real e sem número que não tenha fonte (docs/design/DESIGN.md:
// "Nada inventado"). Os números vêm do levantamento do histórico dos repositórios privados feito na auditoria
// de 25/11/2026 e precisam da confirmação do André antes de publicar.

export type Decisao = { titulo: string; escolha: string; porque: string; custo: string };

export const numeros = [
  { valor: "30+", rotulo: "módulos no sistema" },
  { valor: "~100", rotulo: "pessoas usando" },
  { valor: "~50", rotulo: "DAGs no Airflow" },
  { valor: "325", rotulo: "commits no portal, jun/2025 a jan/2026" },
];

export const grupos = [
  { nome: "Gestão", itens: ["Metas e KPIs por setor", "Organograma", "Controle de usuários e acessos"] },
  { nome: "Jurídico", itens: ["Processos", "Ações", "Análise de aposentadoria", "Consulta de assistidos"] },
  { nome: "Relacionamento", itens: ["Atendimentos", "E-mails transacionais", "Portal para cliente institucional"] },
  { nome: "Dados", itens: ["Dashboards Power BI por setor", "Documentos", "Planilhas integradas"] },
];

export const decisoes: Decisao[] = [
  {
    titulo: "Sincronização incremental com upsert e soft delete",
    escolha:
      "Cada DAG lê do MySQL legado só o que mudou, grava no PostgreSQL com INSERT … ON CONFLICT DO UPDATE e, numa " +
      "reconciliação, marca como inativo o que sumiu da origem, em vez de apagar.",
    porque:
      "O sistema novo precisava dos dados do legado durante o expediente, sem travar o banco de origem e sem perder " +
      "histórico quando um registro era removido lá.",
    custo:
      "Toda consulta do sistema novo precisa filtrar os inativos, e a reconciliação completa é mais pesada que a " +
      "carga incremental, então roda com menos frequência.",
  },
  {
    titulo: "Uma DAG por domínio, no horário comercial",
    escolha:
      "Atendimentos, processos, envelopes, mensagens e e-mails têm DAGs separadas, de 2 a 60 minutos conforme a " +
      "urgência, rodando das 9h às 18h em dias úteis.",
    porque:
      "Uma fonte com problema não atrasa as outras, e fora do expediente ninguém precisava de dado novo.",
    custo: "São muitas DAGs para acompanhar; foi preciso um registro de sincronização para saber o que atrasou.",
  },
  {
    titulo: "Power BI Embedded com acesso por setor",
    escolha:
      "Os indicadores ficaram no Power BI, embutido no sistema, e cada pessoa só vê os relatórios do próprio setor.",
    porque:
      "A área de negócio já mantinha os relatórios no Power BI; reescrever os gráficos no React duplicaria esse " +
      "trabalho.",
    custo: "Depende da licença e do token de embed da Microsoft, e o visual dos relatórios fica fora do sistema.",
  },
];

// Ainda falta o André contar: um incidente que resolveu (o que quebrou, como descobriu, o que mudou depois).
export const incidente: { titulo: string; texto: string } | null = null;

export const faria_diferente = [
  "Dividir o servidor Express, que cresceu num arquivo só, em módulos por domínio desde o começo.",
  "Escrever testes para as regras de negócio e para as DAGs antes de o sistema crescer.",
  "Manter credenciais e arquivos enviados fora do repositório desde o primeiro commit.",
  "Atender o cliente institucional com o mesmo sistema (multi-cliente), em vez de uma cópia do código.",
];
