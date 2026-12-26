// Estudo de caso do Agregador de Vagas (repositório privado; site por convite). Cada número e cada decisão saem do
// próprio repositório, no commit bef3c29 (23/12/2026): README.md, docs/adr/001 a 005, docs/measurements/README.md
// (com os JSON de 01/12 e 14/12/2026) e os PRs #73 (agendador na API) e #81 a #84. Os testes foram contados na master
// 5988159 (26/12/2026) com pytest --collect-only (530 no backend, 155 no coletor) e os arquivos de qa-ui/tests (19). Os números de
// vagas são os de docs/measurements/2026-12-14-base.json. Número novo só entra aqui depois de medido lá.
import { etapasAgregador } from "./agregadorEtapas";
import type { EstudoDeCaso } from "./tipos";
import telaVagas from "@/assets/estudos/agregador/vagas.webp";
import telaVagas2x from "@/assets/estudos/agregador/vagas@2x.webp";
import telaFiltros from "@/assets/estudos/agregador/filtros.webp";
import telaFiltros2x from "@/assets/estudos/agregador/filtros@2x.webp";
import telaTriagem from "@/assets/estudos/agregador/triagem-com-ia.webp";
import telaTriagem2x from "@/assets/estudos/agregador/triagem-com-ia@2x.webp";
import telaIA from "@/assets/estudos/agregador/provedor-de-ia.webp";
import telaIA2x from "@/assets/estudos/agregador/provedor-de-ia@2x.webp";

export const agregador: EstudoDeCaso = {
  slug: "agregador-de-vagas",
  titulo: "Agregador de Vagas",
  resumo:
    "Junta vagas de tecnologia de 27 fontes num lugar só, tira as duplicadas, dá a cada vaga uma nota de aderência " +
    "ao perfil e acompanha as candidaturas até a resposta. Fiz para a minha própria busca de emprego, e ele está no ar.",
  papel:
    "Projeto pessoal, do desenho ao deploy, desde 10/2026: coleta, API, banco, front, coletor para Windows e " +
    "a fila de IA. É multiusuário, com cadastro por convite. Desenvolvido com apoio de assistentes de IA (Claude " +
    "Code); a arquitetura, as decisões, a revisão do código e os testes são meus.",
  emResumo: {
    papel: "Projeto pessoal, feito por mim do desenho ao deploy, com apoio de assistentes de IA.",
    resultado: "27 fontes de vagas, 9.224 vagas na base em 14/12/2026 e 685 testes em Python.",
    verificar: "Vídeo de 45 s nesta página ou o botão Ver demonstração no site, sem convite; o código eu mostro numa entrevista.",
  },
  cena: "Desenho: muitos cartões de vaga caem num funil em V e sai um só, com a nota dele.",
  aviso:
    "Código privado e cadastro por convite; o login tem o botão Ver demonstração, que entra numa conta somente " +
    "leitura com um perfil fictício. Aqui vão a arquitetura, as decisões e os números medidos. Mostro o código numa " +
    "entrevista; é só pedir pelo contato@andreruperto.dev.",
  links: [{ url: "https://agregador-vagas.up.railway.app", label: "Ver o site (tem demonstração)" }],
  numeros: [
    { valor: "27", rotulo: "fontes de vagas: 14 coletadas no servidor e 13 num coletor no PC" },
    { valor: "9.224", rotulo: "vagas na base em 14/12/2026, 4,2% duplicadas entre fontes" },
    { valor: "685", rotulo: "testes em Python (530 na API e 155 no coletor), mais 19 specs Playwright" },
    { valor: "3", rotulo: "provedores de IA na mesma fila; dois deles sem custo por tarefa" },
  ],
  problema:
    "Procurar vaga de tecnologia no Brasil é abrir uma dúzia de sites por dia, ver a mesma vaga em três deles e não " +
    "saber qual vale a pena ler primeiro. Algumas das plataformas com mais vagas recusam pedidos vindos de " +
    "servidor na nuvem. O sistema precisava juntar tudo, explicar por que uma vaga está no " +
    "topo e não criar um custo fixo de IA num projeto pessoal.",
  // Gravado em 08/12/2026 numa cópia local do Agregador (commit 338c317), com o mesmo código da produção e uma base
  // inventada: 18 vagas de empresas fictícias e uma pessoa de exemplo. A nota, as facetas e o pipeline saem do código real.
  // Seed e roteiro no repositório: backend/scripts/demo_seed.py e qa-ui/demo/gravar-demo.cjs.
  // Narração gravada por mim no Ponto (teleprompter), em −16 LUFS; a legenda é o roteiro lido, cena a cena.
  demo: {
    titulo: "Veja funcionando",
    descricao:
      "45 segundos do sistema rodando, com a minha narração e legenda. Os dados são sintéticos: empresas, vagas e a " +
      "pessoa do perfil são inventadas. " +
      "O código é o mesmo que está no ar.",
    video: "/demos/agregador-demo-narrado.mp4",
    legenda: "/demos/agregador-demo.vtt",
    capa: "/demos/agregador-demo-capa.jpg",
    duracao: "45 s",
    largura: 1280,
    altura: 720,
    roteiro: [
      "O painel, com as vagas novas do dia, as candidaturas ativas e a taxa de resposta.",
      "A lista de vagas de várias fontes, ordenada pela nota, com busca e filtros guardados na URL.",
      "A nota de uma vaga aberta em partes: skills, cargo, senioridade e local.",
      "O detalhe da vaga, com as skills que o perfil tem, as que aceita aprender, a descrição e a fonte.",
      "O pipeline em lista e em quadro: aprovada, aplicada, entrevista, oferta e encerrada.",
    ],
  },
  // Vagas, filtros e triagem: gerados em 23/12/2026 numa cópia local (commit bef3c29, front compilado em 16/12), com
  // dados inventados por backend/scripts/demo_seed.py e as fontes renomeadas para "Fonte A", "Fonte B"... As respostas
  // da triagem também foram escritas à mão e entraram pela mesma fila que o coletor usa. Os itens Terminal e Convites
  // do menu foram escondidos para o enquadramento. O do provedor de IA é do site no ar em 08/12/2026, na minha conta,
  // com nome e e-mail trocados na tela por dados de exemplo.
  telas: {
    titulo: "Como ele é por dentro",
    itens: [
      { src: telaFiltros, src2x: telaFiltros2x, largura: 1440, altura: 900,
        alt: "Tela Explore as vagas, com 8 vagas de dados inventados: busca por título ou empresa e filtros de modelo, país, estado, nível, salário, idioma, score, fonte, triagem, data de entrada e ordenação por maior score; abaixo, o aviso das triagens na fila do Claude Code.",
        legenda: "Os filtros: modelo de trabalho, país e estado, nível, salário, idioma, nota, fonte, resultado da triagem e data de entrada, além de vagas adicionadas por link ou por post. Logo abaixo, a fila de triagem do Claude Code mostrando o que está analisando agora. Dados inventados." },
      { src: telaVagas, src2x: telaVagas2x, largura: 1440, altura: 900,
        alt: "Lista de vagas do Agregador com dados inventados: cada vaga tem título, empresa, local, a fonte de onde veio (Fonte C, Fonte D e outras) e um círculo com a nota de 0 a 100, com os botões Aplicar, Ver fit e Ignorar.",
        legenda: "A lista de vagas, ordenada pela nota. Nas triadas, o círculo mostra a nota da IA e, embaixo, a nota por regras, para dar para comparar as duas. Empresas inventadas e fontes renomeadas." },
      { src: telaTriagem, src2x: telaTriagem2x, largura: 1440, altura: 900,
        alt: "Triagem com IA de uma vaga inventada: nota 96, aderência alta, recomendação candidatar, 5 requisitos com evidência e 0 lacunas; cada requisito traz o trecho do perfil que o comprova. Ao lado, a análise de fit por regras: skills 50 de 50, cargo 25 de 25, senioridade 9 de 15 e local 10 de 10.",
        legenda: "A triagem com IA: cada requisito da vaga vem com o trecho do perfil que o comprova, e o que não tem trecho vira lacuna. Ao lado, a nota por regras, separada por skills, cargo, senioridade e local. Vaga, perfil e resposta de exemplo." },
      { src: telaIA, src2x: telaIA2x, largura: 1440, altura: 900,
        alt: "Tela de configuração do provedor de IA, com dois cartões: Coletor local (Claude Code ou Codex), marcado como atual, e OpenAI API (ChatGPT), com a chave configurada no servidor.",
        legenda: "Onde se escolhe o provedor de IA. O coletor no PC usa a assinatura que eu já pago; a API da OpenAI roda no servidor quando o PC está desligado." },
    ],
  },
  diagrama: {
    titulo: "Arquitetura do Agregador de Vagas",
    descricao:
      "As 14 fontes abertas são coletadas por um agendador dentro da API, a cada 6 horas. As 13 fontes que bloqueiam " +
      "servidor são coletadas por um programa no PC, que manda as vagas em lotes para a API e também processa a fila de " +
      "IA. A API em FastAPI calcula a nota, marca as duplicadas e grava no PostgreSQL; o front em React e os bots de " +
      "WhatsApp e Telegram leem dela.",
    legenda:
      "Duas portas de entrada para as vagas: o servidor coleta o que aceita acesso da nuvem, e o coletor no PC coleta o " +
      "resto e roda a IA com a assinatura do usuário.",
    caixas: [
      { x: 20, y: 30, w: 200, titulo: "14 fontes abertas", sub: "Gupy, Greenhouse, Lever…" },
      { x: 20, y: 230, w: 200, titulo: "13 fontes fechadas", sub: "recusam servidor na nuvem" },
      { x: 290, y: 30, w: 200, titulo: "Agendador na API", sub: "coleta a cada 6 h" },
      { x: 290, y: 230, w: 200, titulo: "Coletor no PC", sub: "lotes de 50 · IA local" },
      { x: 560, y: 130, w: 200, titulo: "API FastAPI", sub: "nota, duplicadas, fila de IA", destaque: true },
      { x: 830, y: 30, w: 180, titulo: "PostgreSQL", sub: "32 migrações" },
      { x: 830, y: 130, w: 180, titulo: "React 19 + PWA", sub: "lista, nota, pipeline" },
      { x: 830, y: 230, w: 180, titulo: "Avisos", sub: "WhatsApp e Telegram" },
    ],
    setas: [
      { de: [220, 60], para: [290, 60] },
      { de: [220, 260], para: [290, 260] },
      { de: [490, 60], para: [560, 150] },
      { de: [490, 260], para: [560, 170], duasPontas: true },
      { de: [760, 150], para: [830, 60], duasPontas: true },
      { de: [760, 160], para: [830, 160], duasPontas: true },
      { de: [760, 170], para: [830, 250], duasPontas: true },
    ],
    etapas: etapasAgregador,
  },
  qualidade: {
    titulo: "Como garanto que a coleta e a nota são confiáveis",
    itens: [
      "Cada fonte é uma classe com erro próprio: uma fonte fora do ar ou bloqueada aparece na tela e não para as outras.",
      "Duplicadas ganham um ponteiro para a original em vez de serem apagadas, e a marcação pode rodar de novo sem efeito extra.",
      "A resposta da IA é validada como JSON antes de gravar; se não servir, a tarefa vira erro com o motivo e pode ser refeita.",
      "Os números do README saem de um script de medição que grava o JSON bruto, com data e commit, só com contagens.",
      "685 testes em Python, com as fontes e os três provedores de IA simulados, 19 specs Playwright no desktop e no celular, e um workflow de CI para todo PR, com a última execução verde em 14/12/2026 (hoje parado, como conto em \"O que ainda não está resolvido\").",
    ],
  },
  grupos: [
    { nome: "Vagas", itens: ["Lista com filtros guardados na URL", "Nota com as skills que tem e as que faltam", "Um cartão só para a vaga repetida"] },
    { nome: "IA", itens: ["Triagem da vaga", "Currículo contra a vaga", "Respostas para o formulário"] },
    { nome: "Candidaturas", itens: ["Pipeline da aprovação à proposta", "Material usado em cada uma"] },
    { nome: "Avisos", itens: ["Vagas novas no WhatsApp ou no Telegram", "Resumo diário no WhatsApp"] },
  ],
  decisoes: [
    {
      titulo: "Nota por regras, com a triagem da IA por cima",
      escolha:
        "Toda vaga recebe uma nota de 0 a 100 em quatro partes com peso fixo: skills 50, cargo 25, senioridade 15 e " +
        "local 10. Quando a IA tria a vaga, a nota dela substitui a das regras na tela e na ordem da lista.",
      porque:
        "Mandar toda vaga para a IA custaria tempo ou dinheiro a cada coleta, e a ordem não daria para testar nem " +
        "explicar. Só com regras, a nota erra nas vagas de título enganoso, que são as que mais fazem perder tempo.",
      custo:
        "A lista mistura dois critérios: vagas triadas ficam com a nota da IA e as outras com a das regras, e a tela " +
        "precisa deixar claro qual está sendo mostrada.",
    },
    {
      titulo: "Coletor no PC para as fontes que bloqueiam servidor",
      escolha:
        "As 13 fontes que recusam acesso vindo da nuvem rodam num programa para Windows, no PC de quem usa, que manda as " +
        "vagas para a API em lotes de 50.",
      porque:
        "Proxy residencial tem custo mensal, e guardar a senha de outras plataformas no servidor é um risco que não " +
        "vale num projeto pessoal. Desistir dessas fontes não dava: são as de maior volume no Brasil.",
      custo:
        "Essas fontes só atualizam com o PC ligado e o coletor aberto, e há dois lugares de código de coleta, com " +
        "testes separados e um executável para empacotar.",
    },
    {
      titulo: "Fila de IA no servidor, com três provedores",
      escolha:
        "O site nunca chama a IA direto: enfileira a tarefa com o prompt completo. Claude Code e Codex CLI, no coletor, " +
        "ou a API da OpenAI, no servidor, consomem a mesma fila. A reserva é um UPDATE condicional, sem trava.",
      porque:
        "Com Claude Code ou Codex, a análise usa a assinatura que a pessoa já paga, sem custo por tarefa. O UPDATE " +
        "condicional garante que dois coletores nunca peguem a mesma tarefa e roda igual no SQLite dos testes.",
      custo:
        "Com os provedores locais, a análise só anda com o PC ligado. Uma tarefa abandonada volta para a fila depois " +
        "de 15 minutos, então pode rodar duas vezes.",
    },
    {
      titulo: "Isolamento das tarefas de IA",
      escolha:
        "O Claude Code roda sem nenhuma ferramenta e em modo seguro; o Codex, em sandbox só de leitura. Os dois numa " +
        "pasta temporária vazia, com o prompt pelo stdin e timeout de 600 s.",
      porque:
        "O texto de uma vaga vem de terceiros e pode trazer instruções para a IA. Sem isolamento, uma vaga maliciosa " +
        "poderia pedir para ler arquivos ou rodar comandos no PC de quem usa.",
      custo:
        "O isolamento do Codex depende do sandbox do próprio Codex, e se uma tarefa precisar de ferramenta de verdade, " +
        "ela vai ter de entrar com uma lista do que é permitido.",
    },
    {
      titulo: "Vaga repetida vira um cartão, sem apagar a cópia",
      escolha:
        "Cada vaga ganha uma chave empresa|título normalizada (sem acento, sem Ltda, sem \"remoto\" ou \"PJ\"). Mesma " +
        "chave, fontes diferentes e locais compatíveis: a cópia aponta para a mais antiga e a tela mostra \"também em\".",
      porque:
        "Apagar a cópia perderia o link da outra fonte, que pode ser o único caminho para se candidatar. Comparar texto " +
        "por similaridade seria mais lento e juntaria vagas parecidas de empresas diferentes.",
      custo:
        "Títulos escritos de forma muito diferente continuam duplicados, e toda consulta da lista e da nota precisa " +
        "filtrar as cópias.",
    },
  ],
  trecho: {
    titulo: "O código da reserva na fila de IA",
    descricao:
      "O repositório é privado, então aqui vai o trecho que decide quem pega cada tarefa. Dois coletores podem pedir " +
      "trabalho no mesmo instante; a reserva é um UPDATE que só vale se a tarefa ainda estiver esperando, e o número " +
      "de linhas alteradas diz quem ganhou. Uma tarefa presa há tempo demais em \"running\" volta a valer.",
    arquivo: "backend/app/services/ai_queue.py (commit bef3c29)",
    codigo: "def claim_next(db: Session) -> AiTask | None:\n    \"\"\"The oldest waiting task, reserved for the caller.\n\n    The reservation is a conditional UPDATE, so two collectors polling at the same moment never\n    get the same task: only the one whose UPDATE still finds it waiting wins.\n    \"\"\"\n    stale = _now() - CLAIM_TIMEOUT\n    waiting = (AiTask.status == \"pending\") | ((AiTask.status == \"running\") & (AiTask.claimed_at < stale))\n    for candidate in db.query(AiTask.id).filter(waiting).order_by(AiTask.id).limit(5).all():\n        won = (\n            db.query(AiTask)\n            .filter(AiTask.id == candidate.id, waiting)\n            .update({\"status\": \"running\", \"claimed_at\": _now()}, synchronize_session=False)\n        )\n        db.commit()\n        if won:\n            return db.get(AiTask, candidate.id)\n    return None",
    nota:
      "Sem SELECT ... FOR UPDATE nem trava no banco: o mesmo código roda no PostgreSQL de produção e no SQLite dos testes.",
  },
  incidente: {
    titulo: "A coleta do servidor ficou parada um mês sem ninguém ver",
    paragrafos: [
      "As 14 fontes do servidor deviam rodar a cada 6 horas, mas o agendamento só existia no beat do Celery. No docker " +
        "compose ele sobe junto e tudo funcionava; em produção o Railway subia só a API, sem worker. A coleta e o resumo " +
        "diário do WhatsApp nunca rodaram lá, e as vagas do servidor na base eram de 02 a 06/11.",
      "Descobri em 01/12, quando escrevi um script para medir a base de produção e ter números com fonte no README: zero " +
        "vagas novas do servidor em 7 dias e nenhum evento de coleta registrado. As vagas do mês vinham todas do coletor " +
        "no PC, por isso a lista nunca pareceu vazia.",
      "A correção pôs o agendador dentro da própria API: a cada 5 minutos ele confere o que está devido, roda cada tarefa " +
        "numa thread e grava início, fim e erro numa tabela de eventos, para um deploy não repetir a coleta. Sem serviço " +
        "novo no Railway, e com 9 testes novos. A primeira rodada levou 3 minutos, sem erro, e trouxe 1.286 vagas novas " +
        "de 12 das 14 fontes. Desde então, número do README sai de medição em produção, não do ambiente local.",
      "Em 14/12 entrou um alerta de frescor: de hora em hora o agendador confere a coleta e, se ela passar 24 horas " +
        "sem trazer vaga nova, grava o evento, me manda uma notificação e mostra o aviso no painel.",
    ],
  },
  fechamento: {
    titulo: "O que ainda não está resolvido",
    itens: [
      "Na medição de 14/12, três das 14 fontes do servidor não trouxeram vaga em 7 dias: Adzuna (sem chave), Get on " +
        "Board e Remotive.",
      "O alerta de frescor só dispara quando a coleta inteira para; uma fonte que muda de formato e para sozinha não avisa.",
      "O CI no GitHub Actions está parado porque o orçamento da conta bloqueia os jobs; os testes têm rodado no meu PC.",
      "As 13 fontes do coletor e a IA local dependem do PC ligado; a API da OpenAI cobre a IA quando ele está desligado.",
    ],
  },
  fontes:
    "README, decisões registradas (ADRs 001 a 005), medições de 01/12 e 14/12/2026 e os PRs #73 e #81 a #84 do repositório do Agregador, no commit bef3c29, onde os testes foram contados. O vídeo foi gravado em 08/12/2026, com dados sintéticos, no commit 338c317.",
};
