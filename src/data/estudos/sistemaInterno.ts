// Estudo de caso do sistema interno da Resende Mori Hutchison, escritório de advocacia (o código é do ex-empregador e
// não pode ser mostrado). O nome já é público no currículo e no LinkedIn; a logo do escritório não entra sem
// autorização dele, por isso o topo usa um símbolo neutro. Sem nome de cliente, sem tela real e sem número que não
// tenha fonte (docs/design/DESIGN.md: "Nada inventado"). Os números vêm do currículo do André (repositório curriculo, versoes.md, versão
// Engenharia de Dados); nenhum número aqui pode aparecer sem estar lá.
import type { EstudoDeCaso } from "./tipos";
import simbolo from "@/assets/estudos/sistema-interno/simbolo.svg";

export const sistemaInterno: EstudoDeCaso = {
  slug: "sistema-interno",
  titulo: "Sistema interno da Resende Mori Hutchison",
  resumo:
    "Um sistema em produção, usado no dia a dia desse escritório de advocacia, que substituiu planilhas e um " +
    "banco antigo por um só lugar para metas, processos, atendimentos e indicadores. Eu fiz o front, a API, o banco e os pipelines.",
  papel:
    "Analista de Dados Júnior (05/2025 a 06/2025) e depois Desenvolvedor Full Stack Júnior (06/2025 a 10/2026). " +
    "Fui o único desenvolvedor do sistema até 03/2026; com a chegada de mais 3 pessoas, segui como principal contribuidor.",
  emResumo: {
    papel: "Único desenvolvedor até 03/2026 e depois o principal contribuidor: front, API, banco e pipelines.",
    resultado: "Usado por ~100 pessoas; os KPIs passaram de cargas de 30 min a 1 h para 2 min (depois 10).",
    verificar: "O código é do escritório: aqui estão os commits por mês, um trecho da DAG e quem trabalhou comigo.",
  },
  logo: { src: simbolo, alt: "Balança da justiça", cor: "#FE7E29" },
  aviso: "Código fechado: o sistema é do escritório, então aqui vão a arquitetura e as decisões.",
  numeros: [
    { valor: "2 min", rotulo: "entre atualizações dos KPIs (04 a 06/2026); antes, cargas de 30 min a 1 h" },
    { valor: "30+", rotulo: "DAGs no Airflow, do MySQL legado ao PostgreSQL (36 em 04/2026)" },
    { valor: "2,5 mi", rotulo: "linhas na tabela de tarefas, com 15 anos de histórico" },
    { valor: "~100", rotulo: "pessoas usando o sistema no dia a dia" },
  ],
  problema:
    "As informações do escritório estavam num sistema antigo em MySQL, em planilhas e em ferramentas de mensagem e " +
    "e-mail. Cada setor montava os próprios números à mão, e ninguém via o andamento do escritório inteiro no " +
    "mesmo lugar. O sistema novo precisava reunir tudo sem desligar o antigo, que continuava em uso.",
  diagrama: {
    titulo: "Arquitetura do sistema interno",
    descricao:
      "O banco MySQL legado, as APIs de mensagens e e-mail e as planilhas alimentam o Airflow, que grava no PostgreSQL. " +
      "A API Node/Express lê o PostgreSQL e atende o front em React. Os indicadores aparecem pelo Power BI Embedded.",
    legenda:
      "Fluxo dos dados: as fontes antigas entram pelo Airflow, o sistema novo lê só do PostgreSQL (na nuvem, no Railway).",
    caixas: [
      { x: 20, y: 30, w: 200, titulo: "MySQL legado", sub: "servidor local do escritório" },
      { x: 20, y: 130, w: 200, titulo: "Mensagens, e-mail", sub: "APIs de terceiros" },
      { x: 20, y: 230, w: 200, titulo: "Planilhas", sub: "Google Sheets" },
      { x: 290, y: 130, w: 200, titulo: "Airflow", sub: "30+ DAGs, quase todas de 5 a 10 min", destaque: true },
      { x: 560, y: 130, w: 200, titulo: "PostgreSQL", sub: "views materializadas" },
      { x: 560, y: 30, w: 200, titulo: "API Node/Express", sub: "JWT, acesso por setor" },
      { x: 830, y: 30, w: 180, titulo: "React + TS", sub: "30+ módulos" },
      { x: 830, y: 230, w: 180, titulo: "Power BI Embedded", sub: "KPIs por setor" },
    ],
    setas: [
      { de: [220, 60], para: [290, 150] },
      { de: [220, 160], para: [290, 160] },
      { de: [220, 260], para: [290, 170] },
      { de: [490, 160], para: [560, 160] },
      { de: [660, 130], para: [660, 90] },
      { de: [760, 60], para: [830, 60] },
      { de: [760, 175], para: [830, 250] },
    ],
    etapas: [
      { titulo: "Fontes antigas", sub: "MySQL legado, mensagens, e-mail e planilhas" },
      { titulo: "Airflow", sub: "30+ DAGs, dias úteis das 9h às 18h, quase todas a cada 5 ou 10 min", destaque: true },
      { titulo: "PostgreSQL", sub: "upsert, soft delete e views materializadas para os KPIs" },
      { titulo: "API Node/Express", sub: "JWT, acesso por setor; Power BI Embedded para os KPIs" },
      { titulo: "React + TS", sub: "30+ módulos" },
    ],
  },
  qualidade: {
    titulo: "Como garanti que o dado chega certo",
    itens: [
      "Carga incremental pela data do registro, relendo os 2 últimos dias, com upsert por chave: reexecutar uma DAG não duplica nada.",
      "Retry automático no Airflow (1 ou 2 tentativas por DAG) e, nas cargas em lotes, reconexão quando a conexão cai, com até 3 tentativas por lote.",
      "Cada sincronização grava na tabela sync_status quantos registros processou e quando terminou.",
      "No sistema, testes com Jest e Vitest e CI no GitHub Actions.",
    ],
  },
  grupos: [
    { nome: "Gestão", itens: ["Metas e KPIs por setor", "Organograma", "Controle de usuários e acessos"] },
    { nome: "Jurídico", itens: ["Processos", "Ações", "Análise de aposentadoria", "Consulta de assistidos"] },
    { nome: "Relacionamento", itens: ["Atendimentos", "E-mails transacionais", "Portal para cliente institucional"] },
    { nome: "Dados", itens: ["Dashboards Power BI por setor", "Documentos", "Planilhas integradas"] },
  ],
  decisoes: [
    {
      titulo: "KPIs em views materializadas no PostgreSQL",
      escolha:
        "Os indicadores, que antes vinham de relatórios do Power BI com cargas agendadas no Microsoft Fabric, viraram " +
        "views materializadas sobre a tabela de tarefas finalizadas (2,5 milhões de linhas, 15 anos de histórico).",
      porque:
        "Com carga a cada 30 min a 1 h, a meta do dia ficava velha. Com a agregação pronta no banco, a página de " +
        "métricas passou a atualizar a cada 2 minutos (depois 10, pelo motivo da decisão 2) sem recalcular 15 anos de " +
        "dados a cada acesso.",
      custo:
        "Cada atualização recalcula a view, então o intervalo é um equilíbrio entre dado fresco e carga no banco; e a " +
        "regra do indicador passou a morar no SQL, que precisa ser versionado como código.",
    },
    {
      titulo: "De quanto em quanto tempo recalcular as views",
      escolha:
        "Em 18/03/2026, mais de 14 recálculos simultâneos das views, vindos da DAG e de instâncias da API, travavam " +
        "todas as consultas do painel. Pus um advisory lock no PostgreSQL, com o mesmo número na DAG e na API, para só " +
        "um recálculo rodar por vez, e um teste barato antes: só recalcula se MAX(updated_at) da tabela de tarefas mudou. " +
        "Com isso, em 04/2026 a API passou a conferir a cada 2 minutos, e em 06/2026 subi para 10 minutos.",
      porque:
        "Cada recálculo levava de 26 a 39 segundos; conferindo a cada 2 minutos, ele ocupava cerca de 25% do tempo do " +
        "banco. Com o teste de dado novo, a conferência custa uma consulta rápida e o recálculo pesado só roda quando a " +
        "DAG realmente escreveu linhas.",
      custo:
        "O KPI pode ficar até 10 minutos atrás da sincronização, e a regra de quando recalcular fica dividida entre a " +
        "DAG e a API, presa pelo número do lock.",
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
      porque: "Uma fonte com problema não atrasa as outras, e fora do expediente ninguém precisava de dado novo.",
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
  ],
  trecho: {
    titulo: "O upsert da sincronização de atendimentos",
    descricao:
      "O código é do escritório, então aqui vai um trecho só, sem nome de conexão nem de servidor. A DAG lê do MySQL " +
      "legado os registros dos 2 últimos dias e grava no PostgreSQL com um upsert que só reescreve a linha quando algum " +
      "valor mudou: sem isso, cada rodada de 10 minutos regravaria milhares de linhas iguais e dispararia o recálculo " +
      "das views à toa.",
    arquivo: "dags/atendimentos/sync_atendimentos.py, repositório privado de DAGs (commit 37752b0, 30/03/2026)",
    codigo: "# Watermark: relê os 2 últimos dias, para pegar o que o legado gravou com atraso.\npg_cursor.execute(\"SELECT MAX(data_criacao) FROM atendimentos\")\nlast_date = pg_cursor.fetchone()[0]\nif last_date:\n    cutoff = (last_date - timedelta(days=2)).strftime(\"%Y-%m-%d %H:%M:%S\")\n    where_clause = f\"WHERE `Data de criação` >= '{cutoff}'\"\n\n# Upsert que só escreve quando alguma coluna mudou de verdade.\nupdate_set = \", \".join(f\"{col} = EXCLUDED.{col}\" for col in PG_COLS if col != \"id_atendimento\")\nupdate_where = \" OR \".join(\n    f\"atendimentos.{col} IS DISTINCT FROM EXCLUDED.{col}\"\n    for col in PG_COLS if col != \"id_atendimento\"\n)\nupsert_query = f\"\"\"\n    INSERT INTO atendimentos ({\", \".join(PG_COLS)}, ativo)\n    VALUES ({\", \".join([\"%s\"] * len(PG_COLS))}, true)\n    ON CONFLICT (id_atendimento) DO UPDATE SET\n        {update_set}, ativo = true, updated_at = NOW()\n    WHERE {update_where} OR atendimentos.ativo IS DISTINCT FROM true;\n\"\"\"",
    nota:
      "Trecho resumido: a conexão, a leitura em lotes de 2.000 linhas e a reconciliação que marca como inativo o que " +
      "sumiu da origem ficam de fora. Os nomes de colunas são os da tabela de verdade.",
  },
  provas: {
    titulo: "Como conferir que fui eu",
    itens: [
      {
        titulo: "O histórico do repositório",
        texto:
          "O sistema começou num repositório meu, privado. O primeiro commit meu é de 06/06/2025, e até 01/2026 foram " +
          "320 commits em 89 dias diferentes. A contagem sai do git log desse repositório, mês a mês. O gráfico para em " +
          "janeiro porque cobre só esse repositório: o trabalho seguinte está no repositório do sistema no time, que também é privado.",
        barras: [
          { rotulo: "jun/25", valor: 88 },
          { rotulo: "jul/25", valor: 72 },
          { rotulo: "ago/25", valor: 30 },
          { rotulo: "set/25", valor: 12 },
          { rotulo: "out/25", valor: 7 },
          { rotulo: "nov/25", valor: 69 },
          { rotulo: "dez/25", valor: 40 },
          { rotulo: "jan/26", valor: 2 },
        ],
      },
      {
        titulo: "Quem trabalhou comigo",
        texto:
          "Recomendações no meu LinkedIn, escritas por quem estava no escritório: o gestor de RH e colegas do time do " +
          "sistema. Lá estão as recomendações completas.",
        citacoes: [
          { texto: "Iniciou e desenvolveu um importante projeto para a empresa.", autor: "Walter Baldez", papel: "Gestor de Recursos Humanos" },
          { texto: "Sempre busca otimizar processos para trazer mais eficiência ao time.", autor: "Caio Duarte", papel: "Desenvolvedor Full Stack, no mesmo time" },
        ],
        link: { url: "https://www.linkedin.com/in/andrerup/details/recommendations/", label: "Ler as recomendações no LinkedIn" },
      },
    ],
  },
  incidente: {
    titulo: "Uma manhã com o portal do cliente fora do ar",
    paragrafos: [
      "Em 03/02/2026 o sistema caiu, e quem percebeu primeiro foram as pessoas que atendem pelo portal onde os clientes " +
        "conversam com o escritório: reclamaram que ele estava fora do ar. Eram dois problemas, um atrás do outro.",
      "O primeiro foi o build no Railway. Entre 10h40 e 11h24, a main recebeu consertos seguidos: o CORS de produção, " +
        "scripts de build, a instalação das dependências do back-end e a troca de builder, do Nixpacks para o Railpack. " +
        "O segundo veio às 11h43, quando juntei à main um pacote de segurança que eu preparava numa branch desde as 10h07 " +
        "(proteção CSRF, limite de requisições, validação de upload e um logger que esconde dados sensíveis): o limite de " +
        "requisições barrava o healthcheck do Railway, e o logger novo entrava em recursão infinita.",
      "Os consertos foram até 12h30, todos no histórico do repositório: rotas /health e /ping fora do limite de " +
        "requisições, comando de start explícito em vez do padrão do builder e o logger corrigido. Na mesma tarde, ajustei " +
        "o pool de conexões e pus cache no Redis. A lição que levo é não juntar um pacote que mexe em todas as rotas com a " +
        "produção ainda instável: com o build resolvido primeiro, cada queda teria uma causa só.",
    ],
  },
  fechamento: {
    titulo: "O que eu faria diferente",
    itens: [
      "Dividir o servidor Express, que cresceu num arquivo só, em módulos por domínio desde o começo.",
      "Escrever testes para as regras de negócio e para as DAGs antes de o sistema crescer.",
      "Manter credenciais e arquivos enviados fora do repositório desde o primeiro commit.",
      "Atender o cliente institucional com o mesmo sistema (multi-cliente), em vez de uma cópia do código.",
    ],
  },
  fontes: "Números do currículo (versão Engenharia de Dados), com as datas do cargo; commits contados no git log do repositório do sistema (privado), em 08/12/2026; incidente e horários tirados do git log do repositório do sistema no time (03/02/2026); trecho do repositório privado de DAGs, commit 37752b0; DAGs contadas nesse repositório em 01/04/2026 (37: 36 do escritório e uma pessoal); evolução do recálculo das views nos commits do sistema de 18/03/2026 (495f457), 17/04/2026 (54073f15) e 23/06/2026 (299789de), com os tempos de 26 a 39 s e os ~25% anotados no código; recomendações do LinkedIn.",
};
