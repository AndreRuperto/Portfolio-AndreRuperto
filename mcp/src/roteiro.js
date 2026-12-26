// Roteiro do prompt `novo_card`: como escrever um card no tom do andreruperto.dev (pt-BR, direto, verificável).
export const ROTEIRO_NOVO_CARD = `Monte o card deste projeto para o portfólio andreruperto.dev.

1. Leia o README, o package.json/pyproject e a estrutura do código. Descubra: o que o projeto resolve e para quem,
   como funciona por dentro (arquitetura, partes que dão trabalho), a stack principal, se tem testes/CI, onde está
   no ar e se o repositório é público (gh repo view --json visibility,url).
2. Chame listar_cards para ver se ele já tem card (se tiver, proponha editar_card) e para sugerir a posição.
3. Escreva o card:
   - title: o nome do projeto, sem slogan;
   - description: 2 a 4 frases em português do Brasil. A primeira diz o que ele faz; a segunda, como funciona por
     dentro (ex.: "Workers Celery coletam da Câmara..."); um número só se estiver no código ou no README
     (fontes, testes, usuários). Nada de "moderno", "robusto", "inovador" nem número inventado;
   - tags: 3 a 6 tecnologias, da principal para a de apoio, com a grafia oficial (FastAPI, PostgreSQL, Node.js);
   - links: "Ver site" para o endereço no ar; outros só se ajudarem a verificar (ex.: "Testes no CI", "Vídeo");
   - github: a URL do repositório se ele for público; null se for privado;
   - slug: o nome em minúsculas com hífen (ex.: "segundo-cerebro"); é ele que liga o card ao estudo de caso e à logo;
   - grupo: trabalho (feito no emprego), clientes (feito para um cliente) ou pessoais;
   - resultado: só se houver um resultado medido para dizer em uma linha; senão, deixe de fora.
4. Mostre o card completo ao André, numa tabela curta, com a posição sugerida. Só chame criar_card depois do
   "pode criar": o card nasce como rascunho e não aparece no site.
5. Ponha a imagem: se o projeto tem site aberto, use atualizar_screenshot (com "passos" para mostrar a tela no
   melhor estado: ano ou dado atual, opções que limpam a tela) e confira a imagem; se o site pede login, peça uma
   imagem ao André e use enviar_imagem.
6. Mostre ao André o card com a imagem e só chame publicar_card depois do "pode publicar".`;
