// Estudo de caso do Clareza no Voto (repositório público, site no ar). Os números e as decisões saem do próprio
// repositório, no commit cbb286f: README.md, docs/adr/002 a 006, docs/measurements (JSON de 01 e 06/12/2026),
// backend/app/workers/sync_gastos.py e os PRs #32, #39, #57, #59 e #60. Contagem de testes: CI da main (55b9752) de 26/12/2026.
// Regra desta página: nenhum nome de político ou partido, nem em print. O repositório cita nomes; aqui eles não entram.
import type { EstudoDeCaso } from "./tipos";
import telaInicio from "@/assets/estudos/clareza/inicio.webp";
import telaInicio2x from "@/assets/estudos/clareza/inicio@2x.webp";

export const clareza: EstudoDeCaso = {
  slug: "clareza-no-voto",
  titulo: "Clareza no Voto",
  resumo:
    "Uma ficha pública de cada parlamentar, montada com dados abertos oficiais: gastos da cota, presença, votações, " +
    "emendas e campanha. O maior trabalho foi descobrir quando o dado oficial, ou a minha importação dele, estava errado. A exceção é parte dos registros de ética, que vem da imprensa " +
    "e aparece como \"Não conferido\".",
  papel:
    "Projeto pessoal, do desenho ao deploy, desde 03/2026: coleta, banco, API, front e identidade visual. " +
    "Desenvolvido com apoio de assistentes de IA (Claude Code); a arquitetura, as decisões, a revisão do código e os " +
    "testes são meus.",
  emResumo: {
    papel: "Projeto pessoal, feito por mim do desenho ao deploy, com apoio de assistentes de IA.",
    resultado: "De 469 parlamentares com gasto total negativo a nenhum total anual negativo na amostra de 40 deputados.",
    verificar: "Site e código abertos: decisões, medições com o JSON bruto e testes estão no repositório.",
  },
  cena: "Desenho: uma nota de gastos em frente ao Congresso, com uma linha grifada entre colchetes.",
  aviso:
    "Código público e site aberto, sem cadastro para consultar. Esta página não cita nenhum político: o assunto aqui é a " +
    "qualidade do dado.",
  codigoAberto: true,
  links: [
    { url: "https://clareza-no-voto.up.railway.app", label: "Ver o site" },
    { url: "https://github.com/AndreRuperto/clareza-no-voto", label: "Ver o código" },
  ],
  numeros: [
    { valor: "469", rotulo: "de 638 parlamentares com gasto total negativo em 11/2026, pelo sinal trocado na fonte" },
    { valor: "191", rotulo: "lançamentos reais que a chave antiga juntava, numa amostra de 2.608" },
    { valor: "937.741", rotulo: "gastos no banco em 06/12/2026, depois do reprocesso de 2023 a 2026" },
    { valor: "388", rotulo: "testes no back-end, rodados no CI em SQLite e em PostgreSQL" },
  ],
  problema:
    "Os dados sobre deputados e senadores são públicos, mas ficam espalhados por Câmara, Senado, TSE e outras fontes, " +
    "cada uma com seu formato. Juntar tudo numa ficha traz um risco: um erro da fonte ou da importação vira uma " +
    "afirmação errada sobre uma pessoa pública. O sistema precisava atualizar todo dia, poder repetir a carga sem " +
    "duplicar nada e avisar quando o número gravado não fecha com a origem.",
  // Print da página inicial do site no ar, em 23/12/2026, sem edição. As telas de ranking e de ficha mostram nome e
  // foto de parlamentares, por isso ficaram de fora.
  telas: {
    titulo: "Como ele é por dentro",
    itens: [
      { src: telaInicio, src2x: telaInicio2x, largura: 1440, altura: 900,
        alt: "Página inicial do Clareza no Voto: título Confira o que fizeram com o seu voto, campo de busca por nome ou estado, um botão para cada estado e, abaixo, os atalhos para os rankings de gastos, presença, fidelidade ao partido e emendas.",
        legenda: "A página inicial, com a busca, os estados e os atalhos para os rankings. As fichas e os rankings mostram nome e foto de parlamentares, então não aparecem aqui; estão abertos no site." },
    ],
  },
  diagrama: {
    titulo: "Arquitetura do Clareza no Voto",
    descricao:
      "Os dados abertos da Câmara, do Senado e de outras fontes, como TSE e IBGE, são coletados por um worker Celery, com " +
      "fila no Redis. O worker grava no PostgreSQL e confere o que gravou: contagem, total e data do dado mais novo. A API " +
      "em FastAPI lê do banco e atende o site em Next.js e um servidor MCP local.",
    legenda:
      "As fontes oficiais só são consultadas pela coleta, nunca durante uma visita: uma fonte fora do ar atrasa a " +
      "atualização, mas não derruba a ficha.",
    caixas: [
      { x: 20, y: 30, w: 200, titulo: "Câmara", sub: "cota, votos e presença" },
      { x: 20, y: 130, w: 200, titulo: "Senado", sub: "despesas, votos e presença" },
      { x: 20, y: 230, w: 200, titulo: "Outras fontes", sub: "TSE, Transferegov, IBGE…" },
      { x: 290, y: 30, w: 200, titulo: "Redis", sub: "fila das tarefas" },
      { x: 290, y: 130, w: 200, titulo: "Worker Celery", sub: "coleta e agendador", destaque: true },
      { x: 290, y: 230, w: 200, titulo: "Conferência", sub: "contagem, total e frescor" },
      { x: 560, y: 130, w: 200, titulo: "PostgreSQL", sub: "um id por lançamento" },
      { x: 830, y: 30, w: 180, titulo: "Next.js", sub: "ficha, busca, rankings" },
      { x: 830, y: 130, w: 180, titulo: "API FastAPI", sub: "lê do próprio banco" },
      { x: 830, y: 230, w: 180, titulo: "Servidor MCP", sub: "Claude Code e Codex" },
    ],
    setas: [
      { de: [220, 60], para: [290, 150] },
      { de: [220, 160], para: [290, 160] },
      { de: [220, 260], para: [290, 170] },
      { de: [390, 90], para: [390, 130], duasPontas: true },
      { de: [390, 190], para: [390, 230] },
      { de: [490, 160], para: [560, 160] },
      { de: [760, 160], para: [830, 160] },
      { de: [920, 130], para: [920, 90] },
      { de: [920, 190], para: [920, 230] },
    ],
    etapas: [
      { titulo: "Fontes oficiais", sub: "Câmara, Senado, TSE, Transferegov, IBGE e outras" },
      { titulo: "Worker Celery", sub: "coleta diária, com fila no Redis e agendador no mesmo processo", destaque: true },
      { titulo: "PostgreSQL", sub: "cada gasto da Câmara com um id próprio do lançamento" },
      { titulo: "Conferência", sub: "contagem, total e frescor; se não fecha, a execução pede revisão" },
      { titulo: "API FastAPI", sub: "lê do próprio banco; atende o site em Next.js e o servidor MCP" },
    ],
  },
  qualidade: {
    titulo: "Como garanto que o gasto gravado bate com a fonte",
    itens: [
      "Depois de gravar, o job compara com a resposta da Câmara a contagem e o total de cada deputado no ano. Se não fecham, a execução termina pedindo revisão.",
      "Resposta vazia, ou sem mais de 20% do que já estava gravado no ano, não apaga nada: o job termina pedindo revisão.",
      "O último passo da rotina diária confere o frescor: gasto da Câmara com mais de 45 dias, ou votação e presença com mais de 60, viram erro.",
      "Cada deputado é gravado numa transação própria: quem abre a ficha durante o reprocesso vê o estado antigo ou o novo, nunca zero.",
      "Os casos que quebraram viraram testes com os valores reais da API: a nota de R$ 589 que vinha como −589, a compensação de passagem e os bilhetes iguais no mesmo dia.",
      "O CI roda a suíte do back-end em SQLite e num PostgreSQL 16, com as migrações subindo, descendo e subindo de novo.",
    ],
  },
  grupos: [
    { nome: "Ficha", itens: ["Gastos por categoria e fornecedor", "Presença e votações nominais", "Emendas e campanha"] },
    { nome: "Rankings", itens: ["Mediana dos colegas ao lado", "Filtros por estado, partido e cargo"] },
    { nome: "Acompanhar", itens: ["Conta para seguir parlamentares", "Feed com o que mudou"] },
    { nome: "Operação", itens: ["Painel com cada sincronização", "Erros à vista e botão para rodar de novo"] },
  ],
  decisoes: [
    {
      titulo: "Valor do gasto pelo documento menos a glosa",
      escolha:
        "O valor de cada despesa é valorDocumento menos valorGlosa. O campo valorLiquido da Câmara, que parecia o certo, " +
        "só é usado quando o documento não vem.",
      porque:
        "O valorLiquido saía com o sinal trocado em boa parte das despesas. Tirar o sinal de tudo apagaria os negativos de " +
        "verdade, que são as compensações de passagem aérea, e inflaria os totais.",
      custo:
        "O que já estava gravado precisou de um reprocesso de cerca de uma hora, deputado a deputado, desde 2023. E o site " +
        "passou a divergir de propósito de um campo oficial, o que obriga a documentar o motivo.",
    },
    {
      titulo: "Um id por lançamento, no lugar de data, valor e CNPJ",
      escolha:
        "Cada gasto da Câmara tem como id o hash de tudo o que ela publica sobre o lançamento, mais o número da " +
        "ocorrência. O banco tem uma restrição única sobre ele.",
      porque:
        "A chave antiga juntava 7% dos lançamentos da amostra. O código do documento com a parcela, a alternativa mais " +
        "simples, juntava ainda mais (271 contra 191), porque a compensação de uma passagem repete o código do bilhete.",
      custo:
        "Se a Câmara corrige um valor ou uma data, o id muda: a linha antiga sai, entra outra, e a marca de gasto fora do " +
        "padrão precisa ser refeita. Adotar as linhas antigas também deixou duplicatas, contadas no incidente abaixo.",
    },
    {
      titulo: "Mediana e percentil, sem nota para o parlamentar",
      escolha:
        "Cada indicador mostra o valor, a mediana dos colegas da mesma Casa e o percentil. Não existe nota composta, nem " +
        "cor de bom ou ruim.",
      porque:
        "Uma nota de 0 a 10 embute pesos, e peso é opinião. A média também não serve: poucos parlamentares gastam muito " +
        "mais que o resto e puxam o número.",
      custo:
        "A página não responde à pergunta que muita gente faz, quem é melhor. E quem tem menos de 10 sessões ou 10 votos " +
        "comparáveis fica sem percentil, com o aviso de dado insuficiente.",
    },
    {
      titulo: "Gasto fora do padrão é o 1% maior do grupo",
      escolha:
        "Uma despesa é marcada quando passa de 99% das despesas da mesma categoria, na mesma Casa e no mesmo ano, em grupos " +
        "com pelo menos 100 despesas.",
      porque:
        "A regra estatística mais comum (Q3 + 3 × IQR) marcava 27.303 despesas, 8 mil delas abastecimentos comuns. Um " +
        "limite fixo em reais envelheceria com a inflação.",
      custo:
        "Cerca de 1% de cada grupo é marcado todo ano, haja ou não algo estranho. Por isso a marca quer dizer \"vale abrir " +
        "primeiro\", nunca irregularidade, e pode mudar de um dia para o outro.",
    },
    {
      titulo: "Agendador dentro do worker",
      escolha:
        "O agendador do Celery roda no mesmo processo do worker, e o serviço separado saiu do Railway. Um índice único no " +
        "banco impede duas execuções ativas do mesmo job.",
      porque:
        "O serviço separado ocupava cerca de 74 MB o tempo todo para disparar duas tarefas, e memória ligada é o que mais " +
        "pesa na conta de um projeto pessoal.",
      custo:
        "O worker ficou preso a uma réplica só: com duas, a tarefa semanal dispararia em dobro. Para escalar a coleta, é " +
        "preciso separar o agendador de novo.",
    },
  ],
  trecho: {
    titulo: "O código que separa lançamentos iguais",
    descricao:
      "Três passagens do mesmo valor, no mesmo dia e da mesma companhia podem ser três gastos reais. A função calcula o " +
      "hash do que a Câmara publica e acrescenta o número da ocorrência: o primeiro igual termina em :0, o segundo em :1. " +
      "Rodar de novo dá os mesmos ids, então a carga atualiza a linha em vez de criar outra.",
    arquivo: "backend/app/workers/sync_gastos.py (commit cbb286f)",
    codigo: "def ids_lancamento(raws: list[dict]) -> list[str]:\n    \"\"\"Um id por lançamento, na ordem de `raws`.\n\n    Lançamentos idênticos em tudo (três passagens iguais no mesmo dia, por exemplo) são reais e\n    contam separados: cada um recebe o número da sua ocorrência. Como são idênticos, não importa\n    qual fica com qual número, e o id não muda entre rodadas.\n    \"\"\"\n    vistos: Counter[str] = Counter()\n    ids = []\n    for raw in raws:\n        h = hashlib.sha1(_base_lancamento(raw).encode(\"utf-8\")).hexdigest()[:40]\n        ids.append(f\"{h}:{vistos[h]}\")\n        vistos[h] += 1\n    return ids",
    nota:
      "Um teste em test_gastos_lancamento.py cobre os dois lados: lançamentos idênticos recebem ids " +
      "diferentes, e a mesma lista devolve sempre os mesmos ids.",
  },
  incidente: {
    titulo: "469 parlamentares com gasto negativo, e o segundo erro que isso escondia",
    paragrafos: [
      "Em 17/11/2026, o ranking do próprio site mostrava 469 de 638 parlamentares com gasto total negativo, todos " +
        "deputados. Conferi 1.153 lançamentos de dois deles direto na API da Câmara: em 1.021, o valorLiquido vinha com o " +
        "sinal trocado, e em 1.152 o valor sem o sinal era igual ao documento menos a glosa. A importação confiava no " +
        "campo errado. A fórmula mudou no mesmo dia, com testes para a nota comum, a glosa e a compensação legítima.",
      "Corrigir o código não corrigiu o banco. O reprocesso falhou em 35 de 104 lotes; os de 2023 quebravam com notas de " +
        "dezembro lançadas no ano seguinte. O conserto saiu na mesma noite, mas o job só rodou de novo em 01/12, quando uma " +
        "medição de 40 deputados mostrou 2025 completo para apenas 4 deles. Depois dessa rodada eram 38, e sobrou um " +
        "total anual negativo em 160: −R$ 2.826 aqui, contra R$ 6,40 na Câmara.",
      "Esse resto tinha outra causa, e era minha. Para não duplicar nada, eu identificava um gasto por data, valor e CNPJ; " +
        "três passagens iguais no mesmo dia viravam uma. O registro dessa decisão dizia que isso era raro. Medido em " +
        "9 deputados, eram 191 de 2.608 lançamentos. A chave nova entrou em 06/12, junto com as conferências que fazem o " +
        "job pedir revisão.",
      "O reprocesso ainda precisou de duas correções no mesmo dia. Na primeira rodada, 2025 e 2026 não gravaram nada: a " +
        "Câmara passou a mandar um código de 36 caracteres e a coluna aceitava 30. A segunda terminou sem erro e mesmo assim " +
        "deixou 2.592 linhas antigas ao lado das novas, R$ 2,7 milhões contados duas vezes. Limpas as sobras, a medição " +
        "da noite deu zero totais negativos nos 160 da amostra.",
    ],
  },
  fechamento: {
    titulo: "O que ainda não está resolvido",
    itens: [
      "A medição usa uma amostra fixa de 40 dos 513 deputados. Ela mostra a tendência, mas não prova que todas as fichas batem.",
      "Total negativo ainda pode aparecer quando a própria Câmara soma negativo, por compensações de passagem num ano sem outras despesas. Nesse caso o site repete a fonte.",
      "O id por lançamento vale só para a Câmara; os gastos do Senado seguem com outra deduplicação.",
      "Algumas despesas do Senado vêm com a data digitada errada. A ficha mostra a data publicada, avisa e usa o ano informado pelo Senado.",
      "Processos judiciais só entram com o CPF do parlamentar, para não confundir homônimos. Como a base pública do CNJ não traz as partes, hoje nenhum aparece.",
      "Nem todo registro de ética vem de fonte oficial: parte entrou numa carga em lote, com fontes de imprensa, ainda não conferida um a um. O site marca esses registros como \"Não conferido\" e pede para abrir a fonte (ADR 008).",
    ],
  },
  fontes:
    "README, decisões registradas (ADRs 002 a 006 e 008), medições de 01 e 06/12/2026 com o JSON bruto, código da coleta de gastos e os PRs #32, #39, #57, #59, #60 e #95 do repositório público, no commit cbb286f. Testes contados no CI da main em 23/12/2026. O print é do site no ar, na mesma data.",
};
