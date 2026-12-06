// Estudo de caso do sistema interno de um escritório de advocacia (o código é do ex-empregador e não pode ser
// mostrado). Sem nome de cliente, sem tela real e sem número que não tenha fonte (docs/design/DESIGN.md:
// "Nada inventado"). Os números vêm do currículo do André (repositório curriculo, versoes.md, versão
// Engenharia de Dados); nenhum número aqui pode aparecer sem estar lá.

export type Decisao = { titulo: string; escolha: string; porque: string; custo: string };

export const numeros = [
  { valor: "2 min", rotulo: "entre atualizações dos KPIs; antes, cargas de 30 min a 1 h" },
  { valor: "~50", rotulo: "DAGs no Airflow, do MySQL legado ao PostgreSQL" },
  { valor: "2,5 mi", rotulo: "linhas na tabela de tarefas, com 15 anos de histórico" },
  { valor: "~100", rotulo: "pessoas usando o sistema no dia a dia" },
];

/** Meu papel, nas datas do currículo. */
export const papel =
  "Analista de Dados Júnior (05/2025 a 08/2025) e depois Desenvolvedor Full Stack Júnior (08/2025 a 10/2026). " +
  "Fui o único desenvolvedor do sistema até 03/2026; com a chegada de mais 3 pessoas, segui como principal contribuidor.";

/** Checagens que rodam depois de cada carga. */
export const qualidade = [
  "Carga incremental pela data de alteração, com upsert por chave: reexecutar uma DAG não duplica nada.",
  "Retry automático em falha, com logs e alertas.",
  "Depois de cada carga: contagem de linhas entre MySQL e PostgreSQL, nulos e chaves duplicadas.",
  "Testes das DAGs com pytest; no sistema, Jest e Vitest, com CI no GitHub Actions.",
];

export const grupos = [
  { nome: "Gestão", itens: ["Metas e KPIs por setor", "Organograma", "Controle de usuários e acessos"] },
  { nome: "Jurídico", itens: ["Processos", "Ações", "Análise de aposentadoria", "Consulta de assistidos"] },
  { nome: "Relacionamento", itens: ["Atendimentos", "E-mails transacionais", "Portal para cliente institucional"] },
  { nome: "Dados", itens: ["Dashboards Power BI por setor", "Documentos", "Planilhas integradas"] },
];

export const decisoes: Decisao[] = [
  {
    titulo: "KPIs em views materializadas no PostgreSQL",
    escolha:
      "Os indicadores, que antes vinham de relatórios do Power BI com cargas agendadas no Microsoft Fabric, viraram " +
      "views materializadas sobre a tabela de tarefas finalizadas (2,5 milhões de linhas, 15 anos de histórico).",
    porque:
      "Com carga a cada 30 min a 1 h, a meta do dia ficava velha. Com a agregação pronta no banco, a página de " +
      "métricas passou a atualizar a cada 2 minutos sem recalcular 15 anos de dados a cada acesso.",
    custo:
      "Cada atualização recalcula a view, então o intervalo é um equilíbrio entre dado fresco e carga no banco; e a " +
      "regra do indicador passou a morar no SQL, que precisa ser versionado como código.",
  },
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
