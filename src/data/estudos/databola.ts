// Estudo de caso do DataBola (repositório privado; /previsoes abre sem login). Os números saem do repositório do projeto,
// na main, commit 33804a8 (19/12/2026): docs/PREDICT_*.md, docs/DATABOLA_PREDICT.md, vasco/predict_production.py e os JSON
// de reports/. O placar foi recalculado jogo a jogo a partir de reports/calibrated-v04-fit2023/match-predictions.json;
// a conta (inclusive "sempre o time da casa", por liga e intervalos) sai de um script guardado fora deste repositório.
// Só se comparam números dos mesmos 4.452 jogos. O antigo "Brier 0,633 contra 0,660" era da v0.3, só na Premier League
// 2025 (350 jogos): não usar.
import type { EstudoDeCaso } from "./tipos";

export const databola: EstudoDeCaso = {
  slug: "databola",
  titulo: "DataBola",
  resumo:
    "Um site de dados de futebol com um modelo que calcula a chance de cada resultado, de título e de rebaixamento. " +
    "Esta página conta como testei o modelo: com a regra escrita antes, contra um palpite simples e descartando o que não ajudou.",
  papel:
    "Projeto pessoal, desde 10/2026: coleta, banco, API, telas, modelo e testes. Desenvolvido com apoio de assistentes " +
    "de IA, inclusive no código e nos experimentos do modelo; as decisões sobre o que vai ao ar são minhas.",
  emResumo: {
    papel: "Projeto pessoal, da coleta ao modelo, com apoio de assistentes de IA.",
    resultado: "Em 4.452 jogos, o modelo acertou 52,2% dos resultados; escolher sempre o time da casa acertaria 44,2%.",
    verificar: "A página de previsões abre sem login e mostra o placar do modelo; o código eu mostro numa entrevista.",
  },
  cena: "Desenho: uma bola de futebol dentro de um anel com 52,2% preenchido, o acerto do modelo.",
  aviso:
    "Código privado. As previsões abrem sem login; a lista de jogos pede conta Google. As chances são experimentais e não " +
    "são recomendação de aposta.",
  links: [{ url: "https://databola.up.railway.app/previsoes", label: "Ver as previsões (sem login)" }],
  numeros: [
    { valor: "52,2%", rotulo: "de acerto da versão no ar, a v0.4 calibrada; sempre o time da casa: 44,2%" },
    { valor: "0,587", rotulo: "de erro nas chances (Brier, menor é melhor); a frequência de cada liga: 0,651" },
    { valor: "4.452", rotulo: "jogos no teste, de 9 ligas, entre 05/2024 e 05/2026" },
    { valor: "7", rotulo: "ideias testadas que não entraram no modelo" },
  ],
  problema:
    "Um modelo de futebol sempre parece bom quando não tem com o que ser comparado. Metade dos jogos certos impressiona " +
    "até alguém lembrar que o time da casa ganha 44 de cada 100. E, testando ideias até uma funcionar, é fácil " +
    "confundir sorte com melhora. Eu precisava saber se o modelo ganhava de um palpite simples e se cada mudança era ganho de verdade.",
  diagrama: {
    titulo: "Arquitetura do DataBola e do teste do modelo",
    descricao:
      "A coleta busca jogos na API-Football e grava no PostgreSQL. O modelo v0.4 usa os placares do banco para estimar a força de " +
      "cada time, e a página de previsões mostra as chances. Separado do site, um arquivo congelado com os jogos alimenta o " +
      "teste, que segue uma regra escrita antes e gera relatórios. A decisão de mudar o modelo no ar é manual.",
    legenda:
      "Em cima, o que está no ar. Embaixo, a pesquisa: ela lê uma cópia congelada dos jogos e nunca muda o modelo do site sozinha.",
    caixas: [
      { x: 20, y: 30, w: 200, titulo: "Coleta", sub: "17 competições, por API" },
      { x: 290, y: 30, w: 180, titulo: "PostgreSQL", sub: "jogos e estatísticas" },
      { x: 540, y: 30, w: 200, titulo: "Modelo v0.4", sub: "ataque e defesa por time", destaque: true },
      { x: 810, y: 30, w: 190, titulo: "Previsões", sub: "FastAPI, HTML e JS" },
      { x: 20, y: 210, w: 200, titulo: "Regra escrita antes", sub: "commit com os critérios" },
      { x: 290, y: 210, w: 180, titulo: "Jogos congelados", sub: "arquivo com hash" },
      { x: 540, y: 210, w: 200, titulo: "Teste no passado", sub: "só dados anteriores" },
      { x: 810, y: 210, w: 190, titulo: "Relatório", sub: "passou ou não passou" },
    ],
    setas: [
      { de: [220, 60], para: [290, 60] },
      { de: [470, 60], para: [540, 60] },
      { de: [740, 60], para: [810, 60] },
      { de: [380, 90], para: [380, 210] },
      { de: [220, 240], para: [290, 240] },
      { de: [470, 240], para: [540, 240] },
      { de: [740, 240], para: [810, 240] },
      { de: [860, 210], para: [690, 90] },
    ],
    etapas: [
      { titulo: "Coleta", sub: "API-Football, 17 competições" },
      { titulo: "PostgreSQL", sub: "jogos e estatísticas" },
      { titulo: "Modelo v0.4", sub: "ataque e defesa por time; é o que está no ar", destaque: true },
      { titulo: "Previsões", sub: "página aberta, sem login" },
      { titulo: "Teste no passado", sub: "regra escrita antes, jogos congelados, relatório; a mudança no site é manual" },
    ],
  },
  qualidade: {
    titulo: "Como o teste foi feito",
    itens: [
      "Cada previsão usa só jogos anteriores a ela, com pelo menos 24 horas de folga. O teste percorre 15 temporadas de liga, em seis momentos de cada uma.",
      "O Brier mede o erro das porcentagens: quem dá 90% para o que não aconteceu perde mais do que quem dá 40%. Zero é perfeito; dar um terço para cada resultado marca 0,667.",
      "Todos os modelos são comparados nos mesmos 4.452 jogos. A v0.4 calibrada ficou em 0,587, a versão anterior em 0,606 e a frequência histórica de cada liga em 0,651.",
      "A vantagem sobre a frequência é de 0,065, com intervalo de 90% entre 0,053 e 0,077, e aparece nas 15 temporadas. O intervalo sorteia temporadas inteiras, porque jogos da mesma liga não são independentes.",
      "Na conta de acertos, a vantagem sobre sempre escolher o time da casa é de 8,0 pontos, entre 6,1 e 9,9. No Brasileirão ela cai para 1,7 ponto: 333 acertos contra 322, em 659 jogos.",
    ],
  },
  grupos: [
    { nome: "Previsões", itens: ["Vitória, empate e derrota por jogo", "Chances de título e rebaixamento", "Quadro com o placar do modelo"] },
    { nome: "Competições", itens: ["17 na coleta", "Chances em 10 ligas de pontos corridos", "Fase de liga da Champions e da Europa League"] },
    { nome: "Dados", itens: ["Jogos, eventos e escalações", "Estatísticas por partida", "Páginas de time e de jogador"] },
    { nome: "Pesquisa", itens: ["Critérios escritos antes", "Relatórios com hash no Git", "Teste com jogos de 2027 preparado"] },
  ],
  decisoes: [
    {
      titulo: "Escrever a regra antes de rodar",
      escolha:
        "Nos testes de 25/11/2026, a hipótese, os parâmetros e os critérios de aprovação entraram num commit antes " +
        "das execuções. No ajuste de mando, por exemplo, o critério principal era errar menos com o intervalo de 90% inteiro abaixo de zero.",
      porque:
        "Com muitas ideias e os mesmos jogos, alguma melhora por acaso. A regra fixa impede escolher depois a liga, o ano ou a " +
        "métrica em que a ideia ficou bonita.",
      custo:
        "Ideias com algum sinal ficam de fora. E o registro é um commit meu, às vezes minutos antes do código, em temporadas que eu já conhecia: " +
        "reduz a chance de eu me enganar, mas não vale como prova independente.",
    },
    {
      titulo: "Aceitar o resultado nulo",
      escolha:
        "Sete ideias não entraram: forma recente, correção de empates (Dixon–Coles), mando por temporada, incerteza nas forças, " +
        "variação extra por temporada, outra memória dos jogos e escalação.",
      porque:
        "A forma recente piorou o modelo. O mando por temporada mudou o erro em 0,000005, ou seja, nada. A escalação ajudou nos 109 jogos " +
        "com mais mudanças no time, mas na média geral o intervalo cruzou o zero, e escolher só esses jogos depois seria mudar a regra.",
      custo:
        "O modelo no ar ignora quem vai jogar, mesmo com um sinal de que isso importa em parte dos jogos. A escalação ficou só como " +
        "diagnóstico no teste de 2027.",
    },
    {
      titulo: "Calibrar as chances com um ano separado",
      escolha:
        "O modelo era tímido: os favoritos ganhavam mais do que ele dizia. Dois números, ajustados só com jogos de 2023, corrigem " +
        "as chances de cada jogo, e o efeito foi medido em 2024 e 2025.",
      porque:
        "O log loss, outra medida de erro das chances, caiu de 0,9869 para 0,9839, com o intervalo de 90% todo abaixo de zero. " +
        "Ajustar e medir nos mesmos jogos daria um ganho falso.",
      custo:
        "O ganho é pequeno: no Brier, o intervalo encosta no zero. O acerto caiu de 52,5% para 52,2%, o Brasileirão piorou um pouco e título e rebaixamento seguem sem calibração.",
    },
    {
      titulo: "Pôr a v0.4 no ar antes da prova final",
      escolha:
        "Em 06/12/2026 troquei a v0.3.1 pela v0.4, que estima ataque e defesa de cada time e dá mais peso aos jogos recentes. " +
        "Foi uma decisão minha, sem esperar o teste com jogos de 2027.",
      porque:
        "Jogo a jogo, ela errou menos nos mesmos 4.452 jogos: Brier de 0,588 contra 0,606, antes da calibração, e acerto de 52,5% contra 50,7%.",
      custo:
        "Ela não tinha passado nos critérios de promoção que a própria pesquisa usava. Nas chances de rebaixamento o erro caiu 5%, mas nas de título subiu 20%, " +
        "e no total das duas a diferença não se separa do acaso.",
    },
  ],
  trecho: {
    titulo: "O código da calibração",
    descricao:
      "O repositório é privado, então aqui vai a função que corrige as chances de cada jogo no site. O parâmetro a deixa o modelo mais ou " +
      "menos confiante e o b ajusta o empate. No fim, as três chances voltam a somar 1.",
    arquivo: "vasco/predict_calibration_1x2.py (commit 33804a8)",
    codigo:
      "def apply(probs, a, b):\n    logits = [a * math.log(max(FLOOR, p)) + (b if i == DRAW else 0.) for i, p in enumerate(probs)]\n    top = max(logits)\n    ex = [math.exp(v - top) for v in logits]\n    total = sum(ex)\n    return [v / total for v in ex]",
    nota: "No ar, a = 1,312 e b = 0,315, ajustados em 1.673 jogos de 2023 e fixos desde então.",
  },
  incidente: {
    titulo: "O modelo melhorou sem mudar nada",
    paragrafos: [
      "As chances de rebaixamento saem de simulação: o computador sorteia 10 mil vezes os jogos que faltam e conta quantas vezes cada time cai. " +
        "Nos testes de 25/11/2026, a correção de empates e o ajuste de mando não ajudaram na previsão dos jogos, mas pareciam reduzir o erro nas chances de rebaixamento " +
        "a 10 rodadas do fim: 0,00054 e 0,00029 a menos no Brier, com o intervalo de 90% abaixo de zero.",
      "O sinal de alerta foi que os pontos esperados de cada time quase não tinham mudado. Cada modelo usava um sorteio diferente, então comparei a v0.4 com " +
        "ela mesma, trocando só o sorteio. O erro também caiu, 0,00048, com o intervalo abaixo de zero. O intervalo media a variação entre temporadas e " +
        "não enxergava a do sorteio.",
      "Passei a usar os mesmos números aleatórios dos dois lados da comparação. O ganho da correção de empates caiu para 0,00008 e o do mando sumiu. " +
        "Um terceiro resultado, a incerteza nas forças, tinha sido anotado como melhora de 1,0% e 1,3%; refeito, virou piora de 0,45% e melhora de 0,53%, sem " +
        "diferença clara do zero. Os três ficaram fora do modelo, e o sorteio comum virou o padrão dos testes seguintes.",
    ],
  },
  fechamento: {
    titulo: "O que ainda não está resolvido",
    itens: [
      "O placar é retrospectivo: as temporadas de 2024 e 2025 já tinham sido analisadas durante o desenvolvimento. Falta a prova com jogos futuros.",
      "O teste de 2027 já tem critérios e rotina prontos, mas avalia outro candidato, que soma gols esperados e chutes no alvo. Ele não vai confirmar sozinho a versão que está no ar.",
      "Não comparei o modelo com as casas de apostas, porque não tenho o histórico das cotações.",
      "Desde 14/12/2026 a fonte dos jogos está no plano grátis, que não cobre a temporada atual. Até 19/12, última conferência, nenhum jogo novo tinha entrado, e as previsões dependem disso.",
      "O modelo não conhece escalação, lesão nem transferência, e os critérios de desempate da tabela são simplificados.",
    ],
  },
  fontes:
    "relatórios e documentos de teste do repositório do DataBola, no commit 33804a8, de 19/12/2026. O placar e os intervalos foram recalculados em " +
    "23/12/2026 a partir das previsões guardadas de cada jogo. A comparação com o time da casa foi feita para esta página.",
};
