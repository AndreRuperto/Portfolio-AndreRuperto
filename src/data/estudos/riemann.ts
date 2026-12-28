// Estudo de caso da replicação da prova formal da Hipótese de Riemann. O repositório é privado: a página publica o relatório
// em PDF, os hashes e o registro do con-agua. Regra do texto: a prova é de terceiros, e nada aqui pode sugerir o contrário.
import type { EstudoDeCaso } from "./tipos";

export const riemann: EstudoDeCaso = {
  slug: "hipotese-de-riemann",
  titulo: "A Hipótese de Riemann no PC de casa",
  resumo:
    "Conferi num computador comum uma prova de um dos sete Problemas do Milênio, escrita para o computador verificar. " +
    "A prova é de outras pessoas; o trabalho foi repetir a verificação e entender cada diferença.",
  papel:
    "Projeto pessoal, de 26 a 28/12/2026. O Claude escreveu e rodou os comandos; eu decidi o que conferir, até onde ir e o " +
    "que publicar. O ChatGPT ajudou a procurar o que já existia.",
  emResumo: {
    papel: "Projeto pessoal, com os comandos escritos e rodados pelo Claude sob a minha direção.",
    resultado: "A prova passou em todos os checadores, e o arquivo saiu idêntico, byte a byte, ao publicado pelo MIT.",
    verificar: "No relatório em PDF, nos hashes desta página e no comentário público no Mathlib.",
  },
  cena: "Desenho: um computador numa mesa, com cinco linhas conferidas na tela; dele sobe uma linha com os zeros alinhados.",
  aviso: "Os scripts ficam num repositório privado. O relatório, os hashes e o registro do con-agua estão abertos nesta página.",
  links: [
    { url: "/relatorios/hipotese-de-riemann.pdf", label: "Ler o relatório (PDF, 4 páginas)" },
    { url: "https://github.com/leanprover-community/mathlib4/issues/47606#issuecomment-8148680099", label: "Ver o comentário no Mathlib" },
  ],
  numeros: [
    { valor: "7", rotulo: "checagens de kernel, por 6 programas, todas com o mesmo veredito" },
    { valor: "5,17 GB", rotulo: "no arquivo da prova, idêntico ao do MIT com o cache oficial do Mathlib" },
    { valor: "4", rotulo: "bytes de diferença ao compilar tudo do zero, com a causa encontrada" },
    { valor: "1h18", rotulo: "para o con-agua aceitar a edição curta" },
  ],
  problema:
    "Em 1859, Riemann supôs que os zeros não triviais da função zeta ficam todos numa mesma linha. Isso diz como os números primos " +
    "se distribuem. Em novembro de 2026, Levent Alpöge publicou, com o Claude, uma prova escrita em Lean, uma linguagem em que o " +
    "computador confere cada passo. Eram uns 17 milhões de linhas. Dias depois, Luke Sernau e colegas publicaram uma edição curta, " +
    "de cerca de 76 mil linhas de código. A pergunta deste projeto é simples: ela passa num PC que não é de universidade nem dos autores?",
  passos: {
    titulo: "Passo a passo",
    itens: [
      { quando: "26/12", titulo: "Compilar e ler o enunciado",
        texto: "A edição curta compilou no Windows sem erro. O teorema provado usa a definição RiemannHypothesis do Mathlib, a biblioteca de matemática do Lean, e depende só dos três axiomas padrão." },
      { quando: "26/12, à noite", titulo: "Comparar com o MIT",
        texto: "Exportei a prova inteira para um arquivo de 5,17 GB. O hash saiu igual ao que Andrew Sutherland, do MIT, tinha publicado. Três checadores aceitaram o arquivo." },
      { quando: "27/12, 9h36", titulo: "Chamar o juiz oficial",
        texto: "O Comparator compara os enunciados, confere os axiomas e chama os outros checadores, rodando isolado do resto do sistema. A resposta: \"Your solution is okay!\"." },
      { quando: "27/12, 13h10", titulo: "Rodar o con-agua",
        texto: "É um checador verificado até o nível do assembly. Aceitou a prova em 1h18. Não encontrei registro público anterior dele nesta edição." },
      { quando: "27/12, 14h32", titulo: "O Linux cai",
        texto: "A compilação de tudo do zero, Mathlib incluído, parou no meio quando a virtualização do Windows caiu. Descartei os arquivos dos cinco minutos finais e retomei." },
      { quando: "27/12, 20h54", titulo: "Aceita também do zero",
        texto: "O juiz oficial repetiu o veredito sobre a prova compilada das fontes. O arquivo, porém, tinha quatro bytes diferentes." },
      { quando: "28/12, 0h15", titulo: "Testar a repetição",
        texto: "Exportei a prova publicada mais seis vezes. As seis saíram iguais à do MIT." },
      { quando: "28/12, de manhã", titulo: "Procurar o que já existia",
        texto: "Quase tudo repetia trabalho já publicado. Um resultado sobre a função zeta que parecia novo tinha saído um mês antes, mais completo, feito por Carlos Toledo." },
      { quando: "28/12, 8h21", titulo: "Explicar os quatro bytes",
        texto: "Achei a causa, provei com uma troca de arquivo e deixei o caso registrado no Mathlib. A história está mais abaixo." },
    ],
  },
  diagrama: {
    titulo: "Caminho da conferência",
    descricao:
      "O código da edição curta e o Mathlib são compilados. A prova compilada vira um arquivo exportado, que é comparado com o do MIT " +
      "pelo hash e entregue aos checadores independentes do compilador.",
    legenda: "O arquivo exportado é o ponto central: dá para comparar com o de outra pessoa e entregar a checadores que não dependem da minha compilação.",
    caixas: [
      { x: 20, y: 30, w: 200, titulo: "Edição curta", sub: "código fixado num commit" },
      { x: 20, y: 230, w: 200, titulo: "Mathlib", sub: "do cache ou das fontes" },
      { x: 290, y: 130, w: 200, titulo: "Compilação", sub: "Windows e Linux" },
      { x: 560, y: 130, w: 200, titulo: "Arquivo exportado", sub: "5,17 GB", destaque: true },
      { x: 820, y: 30, w: 190, titulo: "Hash do MIT", sub: "byte a byte" },
      { x: 820, y: 230, w: 190, titulo: "Checadores", sub: "seis programas" },
    ],
    setas: [
      { de: [220, 60], para: [290, 145] },
      { de: [220, 260], para: [290, 175] },
      { de: [490, 160], para: [560, 160] },
      { de: [760, 145], para: [820, 60] },
      { de: [760, 175], para: [820, 260] },
    ],
    etapas: [
      { titulo: "Edição curta e Mathlib", sub: "código fixado em commits exatos" },
      { titulo: "Compilação", sub: "no Windows e no Linux" },
      { titulo: "Arquivo exportado", sub: "5,17 GB, com a prova inteira", destaque: true },
      { titulo: "Hash do MIT", sub: "comparação byte a byte" },
      { titulo: "Checadores", sub: "seis programas leem o mesmo arquivo" },
    ],
  },
  qualidade: {
    titulo: "Como sei que o teste testa",
    itens: [
      "O enunciado foi comparado com a definição do Mathlib. Uma prova correta da afirmação errada não serviria.",
      "Dei ao con-agua só os enunciados, sem a prova. Ele recusou, como devia.",
      "O hash de cada arquivo foi conferido antes de entregá-lo aos checadores.",
      "Na troca que explicou os quatro bytes, exportei também sem trocar nada. O hash antigo se repetiu.",
      "Os checadores são só em parte independentes: con-leche, con-ron e con-agua usam o mesmo algoritmo.",
    ],
  },
  tituloGrupos: "O que foi conferido",
  grupos: [
    { nome: "Enunciado", itens: ["É a definição do Mathlib", "Só três axiomas padrão", "Cinco teoremas, entre eles a Hipótese de Riemann"] },
    { nome: "Arquivo", itens: ["Mesmo tamanho e hash do MIT", "Igual no Windows e no Linux", "Seis repetições iguais"] },
    { nome: "Checadores", itens: ["Kernel do Lean, em dois modos", "nanoda e lean4lean", "con-leche, con-ron e con-agua"] },
    { nome: "Do zero", itens: ["Mathlib compilado das fontes", "Mesmo veredito do juiz oficial", "Diferença de 4 bytes explicada"] },
  ],
  decisoes: [
    {
      titulo: "Conferir a edição curta, não a original",
      escolha: "Fiz a verificação completa na edição de 76 mil linhas. Da original, conferi os hashes, procurei lacunas nos 175.187 arquivos e compilei uma amostra de 756.",
      porque: "A original não cabe neste PC, e outras pessoas já a compilaram inteira.",
      custo: "Da original, só posso dizer que a amostra passou.",
    },
    {
      titulo: "Repetir compilando tudo das fontes",
      escolha: "Depois do primeiro veredito, comecei de uma pasta vazia, sem usar o Mathlib pronto.",
      porque: "Com o cache oficial, parte do resultado depende de arquivos que outra máquina compilou.",
      custo: "Mais de nove horas de máquina, com uma queda no meio. Continua sendo preciso confiar no binário do Lean, que baixei pronto.",
    },
    {
      titulo: "Procurar antes de dizer que é novo",
      escolha: "Comparei cada resultado com o que já estava publicado e escrevi \"não encontrei\" no lugar de \"somos os primeiros\".",
      porque: "Muita gente trabalhou nessa prova nas mesmas semanas. O resultado sobre a função zeta mostrou que o risco era real.",
      custo: "Sobrou pouca coisa sem registro anterior, e mesmo essas podem existir onde não procurei.",
    },
  ],
  trecho: {
    titulo: "O registro do con-agua",
    descricao: "As três rodadas do dia 27/12: só os enunciados, que ele precisa recusar; a prova inteira; e a prova comparada com os enunciados.",
    arquivo: "conagua.log",
    codigo: `con-agua  13528dda27c638de1c0f0f335c8e50aeb7def276
prova     ab7b4223b9bd748a1aa68bdb63afb6d6264121fc834aadba7ba3d3796c32115b

11:50:24  início  só os enunciados
11:52:08  fim     declined: use of the sorryAx axiom in value
11:52:08  início  prova
13:10:21  fim     accept
13:10:22  início  prova e enunciados
14:22:22  fim     accept`,
    nota: "Registro resumido, com os rótulos traduzidos. As respostas do programa estão como ele escreveu. Edição curta: lsernau/grh-lean, pasta grh-compact, commit 72fead1.",
  },
  provas: {
    titulo: "Como conferir",
    itens: [
      { titulo: "O hash publicado pelo MIT", texto: "A página de Andrew Sutherland traz o arquivo da edição curta com 5.172.274.528 bytes e o SHA-256 que começa em ab7b4223, o mesmo que obtive.",
        link: { url: "https://math.mit.edu/~drew/shortgrh/", label: "Abrir a página do MIT" } },
      { titulo: "O caso dos quatro bytes, no Mathlib", texto: "O comentário explica a diferença para quem mantém a biblioteca, no relato que outra pessoa já tinha aberto.",
        link: { url: "https://github.com/leanprover-community/mathlib4/issues/47606#issuecomment-8148680099", label: "Ler o comentário" } },
      { titulo: "A prova conferida", texto: "O código é aberto. O resultado vale para a pasta grh-compact, no commit 72fead1.",
        link: { url: "https://github.com/lsernau/grh-lean", label: "Abrir a edição curta" } },
    ],
  },
  incidente: {
    titulo: "Quatro bytes fora do lugar",
    paragrafos: [
      "Compilada do zero, a prova passava em tudo, mas o arquivo tinha quatro bytes diferentes do publicado pelo MIT. Eram três nomes internos de variáveis, num único lema do Mathlib. Não mudavam a lógica, só que eu não sabia de onde vinham.",
      "Recompilei aquele arquivo 13 vezes, com 1 a 12 threads e com o processador ocupado. O resultado foi sempre o mesmo, então não era acaso.",
      "A pista estava no código: o lema usa um comando chamado \"says\", que trabalha diferente quando existe a variável de ambiente CI. Os servidores que montam o cache oficial definem essa variável, e o meu PC não.",
      "Com CI definida, o arquivo saiu idêntico ao oficial. Troquei só ele, exportei a prova inteira de novo e o hash do MIT apareceu.",
      "O defeito já era conhecido: outra pessoa tinha relatado a diferença oito dias antes, e já havia um conserto proposto. Cheguei à mesma causa sem ter lido o relato, e acrescentei lá o efeito sobre esta prova.",
    ],
  },
  fechamento: {
    titulo: "O que este trabalho não mostra",
    itens: [
      "Que alguém entendeu a prova. Eu não li a matemática dela, e o Instituto Clay, que mantém o prêmio, diz que ainda falta a compreensão humana.",
      "Que a prova original foi refeita aqui. A verificação completa é da edição curta.",
      "Que o PC é à prova de erro. Uma exportação de outro arquivo, escrito para um teste, saiu corrompida uma vez. O con-ron a recusou, as três repetições saíram certas e a causa segue sem explicação.",
    ],
  },
  fontes:
    "registros de execução e diário técnico de 26 a 28/12/2026, no repositório do projeto (privado); página de Andrew Sutherland no MIT; " +
    "issue 47606 e PR 47694 do mathlib4; issue 8747 da comunidade do Lean, de Carlos Toledo; Instituto Clay, 23/12/2026. A prova é de " +
    "Levent Alpöge, com o Claude; a edição curta, de Luke Sernau e colegas.",
};
