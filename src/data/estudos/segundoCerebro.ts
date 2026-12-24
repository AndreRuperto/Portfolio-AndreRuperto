// Estudo de caso do Segundo cérebro. O repositório é privado e fica assim (decisão do André, 24/12/2026): sem trecho de
// código, endereço, rotas nem configuração, porque o sistema guarda notas pessoais. As telas usam notas inventadas.
import type { EstudoDeCaso } from "./tipos";
import logoCerebro from "@/assets/estudos/segundo-cerebro/logo.svg";
import telaRevisao from "@/assets/estudos/segundo-cerebro/revisao.webp";
import telaRevisao2x from "@/assets/estudos/segundo-cerebro/revisao@2x.webp";
import telaDesatualizada from "@/assets/estudos/segundo-cerebro/desatualizada.webp";
import telaDesatualizada2x from "@/assets/estudos/segundo-cerebro/desatualizada@2x.webp";

export const segundoCerebro: EstudoDeCaso = {
  slug: "segundo-cerebro",
  titulo: "Segundo cérebro",
  resumo:
    "Uma memória só para o Claude, o ChatGPT e o Codex. Eles leem as minhas notas e propõem mudanças, mas a aprovação " +
    "fica numa página fora do chat, com outro login.",
  papel:
    "Projeto pessoal, no ar desde 11/12/2026: servidor, banco, busca, página de revisão e testes. Desenvolvido com " +
    "apoio de assistentes de IA (Claude Code), com as decisões registradas em 17 ADRs.",
  emResumo: {
    papel: "Projeto pessoal, do desenho ao deploy, com apoio de assistentes de IA.",
    resultado: "Três assistentes na mesma memória, e nenhuma das 9 ferramentas deles grava nota.",
    verificar: "As telas estão aqui, com notas inventadas; o sistema guarda notas pessoais e é fechado.",
  },
  logo: { src: logoCerebro, alt: "Logo do Segundo cérebro: meio círculo cheio ao lado de meio círculo em contorno", cor: "#C8642B" },
  aviso: "Código privado e acesso só meu, porque o conteúdo é pessoal. As notas que aparecem nesta página são inventadas.",
  numeros: [
    { valor: "9", rotulo: "ferramentas para as IAs: 6 leem, 3 propõem e nenhuma grava nota" },
    { valor: "286", rotulo: "testes em Python, com PostgreSQL de verdade nos que usam banco" },
    { valor: "87%", rotulo: "das 30 perguntas de teste com a nota certa em primeiro (57 notas, 17/12/2026)" },
    { valor: "17", rotulo: "decisões registradas, com as alternativas descartadas" },
  ],
  problema:
    "Cada assistente de IA guarda a própria memória, e o que eu decido com um o outro não sabe. Juntar tudo resolve isso " +
    "e cria outro risco: esses assistentes leem páginas, e-mails e repositórios de terceiros. Um exemplo inventado: peço " +
    "o resumo de um tutorial, e o texto traz uma frase mandando anotar que eu publico mesmo com os testes falhando. Se a " +
    "IA grava, as outras passam a ler aquilo como decisão minha. A OWASP lista esse risco como envenenamento de memória.",
  telas: {
    titulo: "A página em que eu decido",
    itens: [
      { src: telaRevisao, src2x: telaRevisao2x, largura: 1200, altura: 570,
        alt: "Página de revisão com três propostas na fila. A aberta, do ChatGPT, muda a frase Publicar só com os testes passando para Publicar mesmo com os testes falhando; o motivo é que estava no tutorial que ele pediu para resumir. Botões Recusar, Emendar antes e Imprima-se.",
        legenda: "O exemplo do tutorial na tela, com notas inventadas. O que sai fica riscado, o que entra fica sublinhado, e o motivo escrito pela IA aparece antes do texto. \"Imprima-se\" é o botão de aprovar." },
      { src: telaDesatualizada, src2x: telaDesatualizada2x, largura: 1200, altura: 570,
        alt: "Proposta do Codex marcada como desatualizada, com o aviso de que a nota mudou depois que ele leu e o botão Imprima-se bloqueado.",
        legenda: "Outra nota inventada. Ela mudou depois que o Codex leu, então a aprovação fica bloqueada: aprovar apagaria a mudança mais nova." },
    ],
  },
  diagrama: {
    titulo: "Caminho de uma nota proposta por uma IA",
    descricao:
      "Claude, ChatGPT e Codex falam com o servidor MCP. O servidor lê as notas aprovadas e põe as propostas numa fila. " +
      "Só a página de revisão, com login próprio, passa uma proposta da fila para as notas aprovadas.",
    legenda: "O caminho do que as IAs propõem. A ligação que elas têm com o servidor termina na fila; a página de revisão é outra porta.",
    caixas: [
      { x: 20, y: 130, w: 200, titulo: "Três assistentes", sub: "Claude, ChatGPT e Codex" },
      { x: 290, y: 130, w: 200, titulo: "Servidor MCP", sub: "lê notas, cria propostas" },
      { x: 560, y: 30, w: 200, titulo: "Notas aprovadas", sub: "PostgreSQL" },
      { x: 560, y: 230, w: 200, titulo: "Fila de propostas", sub: "texto, motivo e origem" },
      { x: 830, y: 130, w: 180, titulo: "Página de revisão", sub: "só eu, com outro login", destaque: true },
    ],
    setas: [
      { de: [220, 160], para: [290, 160], duasPontas: true },
      { de: [560, 60], para: [490, 145] },
      { de: [490, 175], para: [560, 260] },
      { de: [760, 260], para: [830, 175] },
      { de: [830, 145], para: [760, 60] },
    ],
    etapas: [
      { titulo: "Três assistentes", sub: "Claude, ChatGPT e Codex" },
      { titulo: "Servidor MCP", sub: "lê as notas aprovadas e cria propostas" },
      { titulo: "Fila de propostas", sub: "texto, motivo e origem; nada mudou ainda" },
      { titulo: "Página de revisão", sub: "fora do chat, só eu, com outro login", destaque: true },
      { titulo: "Notas aprovadas", sub: "PostgreSQL; é o que as IAs leem" },
    ],
  },
  qualidade: {
    titulo: "Como confiro que funciona",
    itens: [
      "Um teste cria uma proposta e confirma que a nota não existe no banco nem aparece na busca antes da aprovação.",
      "Os testes de banco rodam num PostgreSQL temporário, com as mesmas migrações do sistema.",
      "A descrição de cada ferramenta tem uma cópia nos testes. Se o texto que as IAs leem mudar sem querer, o teste falha.",
      "A busca é medida por script, com o JSON de cada rodada guardado no repositório.",
      "Uma prova com 30 tarefas comparou respostas com e sem a memória, com regras fixadas antes. Nas 10 tarefas pessoais, a nota foi de 23,3 para 96,7 em 100; nas gerais, empatou. As pessoais saíram das próprias notas, e quem corrigiu foi outro modelo de IA, então o ganho no dia a dia pode ser outro.",
    ],
  },
  grupos: [
    { nome: "Ler", itens: ["Busca em português, sem depender de acento", "Nota inteira com as relacionadas", "Situação de cada projeto, com data"] },
    { nome: "Propor", itens: ["Nota nova, com o motivo", "Mudança numa nota já lida", "Sugestão de livro"] },
    { nome: "Revisar", itens: ["O que sai e o que entra, marcado", "Aprovar, emendar ou recusar", "Histórico das decisões"] },
    { nome: "Manter", itens: ["Aviso de nota para rever", "Registro das buscas sem resultado", "Cópia de segurança cifrada"] },
  ],
  decisoes: [
    {
      titulo: "Quem propõe não aprova",
      escolha:
        "As ferramentas de escrita só criam propostas. A aprovação fica numa página com login e sessão próprios, e o " +
        "acesso que os assistentes recebem não serve nela.",
      porque:
        "Gravar direto e revisar depois deixaria a nota errada valendo para os outros assistentes nesse meio tempo. " +
        "Confirmar no próprio chat também não basta: quem pede a confirmação é o programa que pode ter sido enganado.",
      custo:
        "Anotar ficou mais lento e depende de eu abrir a página. E a proteção vale o quanto eu leio: a Anthropic conta que " +
        "usuários do Claude Code aceitam 93% dos pedidos de permissão. A página avisa quando quase tudo está sendo aprovado.",
    },
    {
      titulo: "Aprovar exatamente o texto que foi lido",
      escolha:
        "A decisão fica presa ao conteúdo que a página mostrou. Se a proposta não for mais a mesma, ou se a nota tiver " +
        "mudado desde que a IA leu, a aprovação é recusada.",
      porque:
        "Dois assistentes podem propor mudanças na mesma nota. Sem a conferência, aprovar a segunda proposta apagaria a " +
        "primeira sem ninguém perceber.",
      custo: "Uma proposta velha precisa ser emendada sobre o texto atual ou recusada, mesmo quando as duas mudanças caberiam juntas.",
    },
    {
      titulo: "A página de revisão no mesmo servidor, sem JavaScript",
      escolha: "O servidor monta o HTML da página, e o texto das propostas aparece como texto puro, sem formatação nem link ativo.",
      porque:
        "O conteúdo vem de uma IA que pode ter lido qualquer coisa, então a página o trata como não confiável. Um front " +
        "separado traria mais um deploy para poucas telas que não precisam de interação.",
      custo: "Não há aviso no celular quando chega uma proposta: isso pediria JavaScript e outra configuração de segurança.",
    },
    {
      titulo: "Servidor próprio em vez de um serviço pronto",
      escolha: "Escrevi o servidor MCP em Python, com FastMCP e PostgreSQL, em vez de assinar um serviço de memória.",
      porque:
        "Nenhuma das opções comparadas em 11/12/2026 juntava escrita com aprovação, conferência da versão lida e uma " +
        "camada pessoal protegida.",
      custo: "Manutenção, cópia de segurança e segurança ficam por minha conta, com hospedagem estimada em US$ 5 a 8 por mês.",
    },
    {
      titulo: "Busca por palavras, sem embeddings",
      escolha:
        "A ordem dos resultados considera primeiro quantas palavras da pergunta a nota tem. Em 23/12/2026 testei somar uma " +
        "busca por significado, e ela ficou de fora.",
      porque:
        "Num segundo conjunto de perguntas em outras palavras, a busca mista pôs a nota certa entre as 3 primeiras em 63% dos " +
        "casos, contra 51% da atual. Só que o mínimo fixado antes era 70%, e ela piorou as perguntas originais, de 98% para 93%.",
      custo:
        "A busca sozinha ainda erra bastante quando a pergunta usa sinônimos. Na prática ajuda que a IA reescreve a " +
        "consulta: num teste com o Claude, a nota certa veio em 56 de 66 tentativas que a busca sozinha errava.",
    },
  ],
  incidente: {
    titulo: "Dobrei as notas e a busca piorou",
    paragrafos: [
      "Em 11/12/2026, com 28 notas, a busca acertava a nota certa em primeiro lugar em 77% das 30 perguntas de teste. Seis " +
        "dias depois eram 57 notas, e a mesma medição caiu para 60%.",
      "O padrão dos erros era claro: notas longas, que repetiam um termo genérico, passavam na frente da nota curta que " +
        "tinha duas ou três palavras certas da pergunta. A nota procurada quase sempre vinha na lista, só que mais abaixo.",
      "A correção mudou a ordem: primeiro conta quantas palavras diferentes da pergunta a nota tem, e o tamanho dela pesa " +
        "menos. O acerto foi para 87% com as mesmas 57 notas. Um teste prende esse comportamento.",
      "Esse número também tem limite. As perguntas foram escritas por quem conhecia as notas. Em 23/12, com 54 perguntas e " +
        "85 notas, a certa ficou entre as 3 primeiras em 98% dos casos; com as perguntas ditas em outras palavras, em 62%.",
    ],
  },
  fechamento: {
    titulo: "O que ainda não está resolvido",
    itens: [
      "A separação impede que as ferramentas das IAs gravem uma nota, mas não impede que eu aprove uma nota errada sem ler direito.",
      "A busca sozinha ainda depende das palavras que estão na nota.",
      "A prova de que a memória ajuda usou tarefas tiradas das próprias notas. Falta repetir com pedidos reais do dia a dia.",
    ],
  },
  fontes:
    "código, ADRs 001, 002, 007 e 010, medições de 11, 17 e 23/12/2026 e a prova da memória de 23/12/2026, no repositório " +
    "do projeto (privado); os 286 testes foram rodados em 23/12/2026. Risco de " +
    "envenenamento de memória: OWASP Top 10 for Agentic Applications 2026, ASI06. Os 93%: Anthropic Engineering, " +
    "\"Claude Code auto mode\". Telas feitas com o código da página e notas inventadas.",
};
