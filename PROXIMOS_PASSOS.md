# Próximos passos

## Pendências (lista única, limpa em 08/12/2026)

Os PRs #27, #28 e #29 foram mergeados em 08/12. Nas seções antigas, `[x]` é feito e `[~]` foi movido para cá.

### Segunda opinião sobre o portfólio (22/12/2026)
Decisão: ajustes pontuais, sem reforma. Claude: religar o Triagegeist, disponibilidade igual à do currículo e tempo real mais visível. Especialista: teto de 2 a 3 horas, tirar o Celery do Agregador (a produção roda só a API, com o agendador nela), subir o Truco, explicar o gráfico de commits e igualar os freelas ao currículo.
- [x] Textos do site e PDFs Full Stack e Engenharia de Dados (branch `feat/ajustes-segunda-opiniao`; fonte em `C:\projetos\curriculo\versoes.md`).
- [x] (22/12) Cards no ar: Agregador sem Celery, Truco em 3º, Mangueira com o back-end, Blue Mais no domínio próprio, "HealthTech" no Triagegeist.
- [x] (22/12) Triagegeist de volta ao ar: faltava memória (limite de 1,5 GB). O serviço agora lê o estado pronto dos modelos (PRs #6 e #7 do repositório dele) e usa cerca de 511 MB.
- Decisão do André (22/12): o topo continua "Brasília ou remoto"; híbrido ou presencial só em Brasília, outro estado não. Os três currículos passaram a dizer "Brasília - DF ou remoto".
- Em aberto, decisão do André: manter ou não o Cobra o L em "Outros projetos".

### Banca de 26/12/2026 (régua 2.1.8): 7,76, avançar (cobertura 97%)
Relatório: `C:/projetos/_auditoria-profissional/banca/2026-12-26-portfolio-full-stack-python.md`. Série nova: não comparar com o 8,04 de 09/12 (régua 2.1.3).
Branch `fix/banca-2612-site`:
- [x] Anel de foco nos campos do contato, Esc fecha o chat, nav com nome, `main` na 404 (com E2E).
- [x] `npm run typecheck` no CI; Lighthouse mede os cinco estudos; HTML em Brotli ou gzip (com teste).
- [x] "Se fosse hoje" do Clareza em dia com o ADR 004; data do último CI verde no estudo do Agregador (14/12/2026).
- [x] Nível buscado e inglês no contato; aviso de ampliar no toque; cartão de sequência nas cores do site; CSS sem uso fora.
- [x] Cards no ar (26/12): Clareza com 379 testes (CI de 23/12), Agregador com 656 testes, sem "e CI", e botão "Ver demonstração (sem cadastro)".
- [x] (26/12, #72) `slug`, `grupo` e `resultado` gravados no projeto, no lugar das regex de título; "Outros projetos" em trabalho, clientes e pessoais; linha de resultado nos 4 destaques; 409 para slug repetido.
- [x] (26/12) Migration `20261226120000_add_project_slug_grupo_resultado` aplicada em produção pelo `railway ssh` antes do merge: 20 projetos, 20 slugs distintos, grupos 4 no trabalho, 2 de clientes e 14 pessoais, 4 com resultado. No ar: grupos 3, 2 e 11 em "Outros projetos" e 4 linhas de resultado, em 1440 e 390 px.
- [x] (26/12, branch `feat/banca-2612-admin-mcp-celular`) `slug`, `grupo` e `resultado` no formulário do admin e no MCP dos cards (`criar_card`, `editar_card`, `ver_card`, `listar_cards`). O formulário agora mostra o erro da API sem fechar: 409 vira "Já existe um projeto com esse slug", 400 mostra os detalhes; antes a resposta do salvar era ignorada. Prova: `src/pages/AdminProjects.test.tsx` (5 testes) e `mcp/src/ferramentas.test.js` (34 no total).
- [x] (26/12, mesma branch) Home mais curta no celular: abaixo de `md`, 1 recomendação e 2 grupos de habilidades (back-end e front-end) à vista; o resto abre num botão com `aria-expanded` (`src/components/VerMaisNoCelular.tsx`). De `md` para cima nada muda e o botão não existe. Em 390 px a home caiu de 13.030 para 10.104 px de altura. Prova: `e2e/celular.e2e.ts`.
- [x] (26/12, mesma branch) Zoom no visualizador dos estudos (`src/components/estudos/Telas.tsx`): tocar na imagem mostra em 250% da largura (160% de `md` para cima) numa área que rola; tocar de novo reduz; fechar zera. Sem biblioteca: JS inicial em 92,9 kB de 100 kB. Prova: `e2e/celular.e2e.ts`.
- [x] (26/12) Card do Segundo cérebro criado como **rascunho** (#24, posição 21, fora do site): `slug` `segundo-cerebro`, `grupo` `pessoais`, `resultado` vazio, descrição só com números do estudo (9 ferramentas, 286 testes, 17 ADRs). Criado pelo `criar_card` do MCP conectado; `slug` e `grupo` gravados pelo `editar_card` desta branch contra a API de produção, que aceitou os dois.
- [x] (26/12) #75 mergeado a pedido do André, no ar, e a pasta principal atualizada (o MCP dos cards já está na versão nova para sessões novas).
- [x] (26/12) Imagem do card #24 enviada (tela de revisão do estudo, com notas inventadas, em 2880×1800).
- [x] (26/12) Card #24 (Segundo cérebro) publicado a pedido do André.
- Não conferido nesta branch: o formulário do admin no navegador contra a API de verdade (só com a API simulada; o MCP novo foi usado de verdade no card #24) e a pinça num celular de verdade (o teste cobre o toque e a rolagem no Chromium).
- [x] (26/12) Currículo Full Stack (`C:\projetos\curriculo`), PR #74.
- [x] (26/12) Testes recontados depois dos PRs #95: Clareza 388 (CI da `main`, 55b9752) e Agregador 685 (`pytest --collect-only` na `master` 5988159: 530 na API e 155 no coletor). Estudos e os 2 PDFs do site atualizados.
- [x] (26/12) Cards #19 (388) e #20 (685) atualizados em produção.
- [x] (26/12) Estudo do Clareza diz que parte dos registros de ética vem da imprensa e aparece como "Não conferido" (R01 da banca, ADR 008 do repositório dele).
- [ ] Clareza: rotular ou ocultar os registros de ética de curadoria em massa; reler o ano anterior da Câmara na rotina diária (virada do ano); foto com `onError`; README com 379.
- [ ] Agregador: CI parado por orçamento do GitHub Actions (André); lock das dependências; alerta de frescor por fonte.
- [ ] André: relato de uma entrega em time no estudo do sistema interno; bio do GitHub igual ao currículo; LinkedIn em PDF para a banca conferir.
- [ ] André: trocar a bio do GitHub (texto em `C:\projetos\curriculo\bio-github.md`); o `gh` não tem o escopo `user`.

### Logos e cenas (26/12/2026), branch `feat/logos-e-desenhos`
21 logos e 5 cenas em `public/desenhos`, geradas por `scripts/desenhos/gerar.mjs`; regras no `DESIGN.md` ("Logos e cenas") e no board da prancha.
- [x] Logo nos cartões, em "Outros projetos", na experiência e no topo dos estudos; cena nos 5 estudos, também no celular.
- [ ] André: dizer se quer a logo oficial da Resende Mori Hutchison (precisa de autorização do escritório; hoje é um desenho próprio).
- [ ] Card novo no banco: acrescentar o título em `src/lib/desenhos.ts` e o desenho em `scripts/desenhos/logos.mjs`.
- [ ] Depois do deploy, conferir o LCP dos estudos no Lighthouse do CI.

### Painel de visitas (18/12/2026)
`/admin/visitas`: visitas por dia, origem, páginas e cliques em 7, 30 ou 90 dias. Código em `backend/src/visitas.js`, `src/lib/visitas.ts` e `src/pages/AdminVisitas.tsx`. Não guarda IP, user-agent, cookie nem identificador; visita = página aberta por quem chegou de fora. Robôs conhecidos e navegadores com o login do admin não contam.
- [x] Testado num Postgres 16 local com navegador (origem, clique, F5, virada do dia em Brasília, celular, sem dados).
- [x] (18/12) Migration `20261218120000_add_visita` aplicada em produção pelo `railway ssh`, antes do merge; tabela conferida e os 20 projetos intactos.
- [x] (18/12) No ar: visita de teste (`teste-claude`) gravada e lida em produção.
- [x] (18/12) **Decisão do André: marcar já** os links do portfólio nos 3 currículos em PDF (7 links), uma marca por versão: `curriculo-full-stack`, `curriculo-dados`, `curriculo-bi`. A marca fica no `gerar.py` de `C:\projetos\curriculo`; texto e visual dos PDFs iguais aos anteriores.
  - Claude: sim, agora. Segunda opinião: sim, mas só na próxima geração dos PDFs; ler a soma das três em 90 dias, sem comparar versões.
  - Nunca usar marca por empresa ou vaga.
- [ ] Com o painel no ar, abrir `/?utm_source=curriculo-full-stack` sem login do admin e ver a origem no painel.
- Search Console (conferido em 18/12): `andreruperto.dev` já está lá como propriedade de domínio verificada; 7 páginas indexadas, nenhum sitemap enviado.
- [x] (18/12) `sitemap.xml` gerado das rotas de `backend/src/paginas.js` e citado no `robots.txt`; descrição do estudo do sistema interno com "mais de 30 DAGs", igual ao CV.
- [ ] André: enviar o sitemap no Search Console depois do deploy e ver qual URL dá 404 em Indexação.

### Currículos (18/12/2026)
- [x] PDFs Full Stack e Engenharia de Dados trocados: textos revistos contra vagas reais e avaliados pela especialista em currículo da banca, cabeçalho em 2 colunas (o e-mail passava da margem), Clareza no Voto também no de dados. Fonte: `C:\projetos\curriculo\versoes.md`.
- "26 a 39 s" por recálculo (estudo do sistema interno) vem de um comentário do código, não de medição guardada: falar como aproximado.

### Servidor MCP dos cards (09/12/2026)
Desenho em `docs/plans/2026-12-09-mcp-cards-design.md`; código em `mcp/` e `backend/src/chaveServico.js`.
- [x] (10/12) `cd mcp; npm install; npm run gerar-chave` e pôr o hash em `CARDS_API_KEY_SHA256` no Railway (serviço do portfólio).
- [x] (10/12) `claude mcp add portfolio-cards --scope user -- node C:/projetos/Portfolio-AndreRuperto/mcp/src/index.js`.
- [x] Teste real (10/12): `editar_card` no Truco com as mesmas tags passou pela chave, conteúdo igual; chave errada → 401. Falta o primeiro card novo de verdade.
- [x] Captura no PC (10/12): o Chrome não cabia nos ~180 MB do serviço; o servidor só recebe a imagem, o Puppeteer saiu.
- [x] Captura em 2x (10/12), no padrão dos prints do Agregador (1440×900 → 2880×1800), com `passos` antes do print; WebP 82 com smartSubsample.
- [x] Cronomapa (10/12): captura no PC com a linha do tempo em 2026 (176 governantes), refeita em 2x com "Agrupar retratos" pelo `atualizar_screenshot` com `passos` `[{"clicar":"role=button[name=/Agrupar retratos/]"},{"tecla":"End","em":"#slider"}]` e espera de 12 s. No site: 2880×1800 (225 kB) e miniatura 880×480 (40 kB), conferidas. O site não tem o ano na URL.

- [x] Todos os 12 cards com imagem em 2x (10/12): 2880×1800, só a primeira tela (as antigas de página inteira não cabem em 2x no WebP). Truco com `passos` `[{"clicar":"role=button[name=/^Pular/]"}]` e Painel 2026 com `[{"clicar":"role=button[name=/^Entendi/]"}]`, para fechar o tutorial e o aviso. O smartSubsample na imagem grande derrubava o servidor (+81 MB por envio); saiu no #56 e voltou no #57, depois do limite maior. Reenvio das 12 com ele: pico de 266 MB de 500 MB, sem corte. Pico depois: ~180 MB de 187 MB, sem corte; por isso o limite de memória do serviço Portfolio-AndreRuperto (só ele, ajuste do próprio serviço em production) subiu de 187,5 MB para 512 MB em 10/12. O Railway cobra pelo que é usado, não pelo limite.
- [x] Card como rascunho oculto (10/12, #58): coluna `Project.published` (padrão true); o MCP cria como rascunho e publica com `publicar_card`; o admin tem selo e botão de olho. Migration `20261210120000_add_project_published` aplicada em produção em 10/12 antes do merge (`prisma migrate deploy` pelo `railway ssh`): 20 cards publicados. O deploy não aplica migrations sozinho: migration nova vai para o banco por esse caminho, antes do código.

### Depende do André
- [x] Contar um incidente na RMH (03/02/2026, PR #44) e a decisão do recálculo das views na hora cheia (PR #47).
### Banca de 09/12/2026 (régua 2.1.3): 8,04, avançar (cobertura 93%)
Relatório: `C:/projetos/_auditoria-profissional/banca/2026-12-09-portfolio-full-stack-python.md`. Branch `feat/banca-0912-portfolio`:
- [x] P2 Lighthouse do CI mede também os dois estudos de caso; `lighthouse-mediana.mjs` dá uma mediana por página (e passou a ler a pasta passada como argumento, que antes era ignorada).
- [x] P2 LCP mobile de 2,7 s: o CSS das fontes do Google saiu do caminho crítico (#50). CI de c90cba4: home 1961 ms, sistema interno 2154 ms, Agregador 3058 ms; README e `docs/medicoes/lighthouse-2026-12-09.json` atualizados (#51).
- [ ] LCP do estudo do Agregador (3058 ms): ver se o vídeo ou o pôster entra no caminho crítico.
- [x] P3 Resumo "Em 30 segundos" (papel, resultado, onde verificar) no topo dos estudos.
- [x] P3 `WhatsAppButton`: `aria-expanded`, rótulo que alterna, `motion-reduce:animate-none` (a cor verde é a do WhatsApp; não há token para ela).
- [x] P3 Visualizador, telas e diagrama extraídos para `src/components/estudos/`.
- [x] P3 "Se fosse hoje" nos cards do Clareza (ADR 004), Agregador (ADR 001, privado) e Voa Aí (ADR 005) (#51): rascunho do Claude a partir do "Revisitar quando"; o André revisa o texto.
- [x] P1 CV (PDF): "a cada 2 minutos (depois 10, para poupar o banco)" nas 3 versões (#51).
- [x] P1 LinkedIn (09/12): "a cada 2 minutos (depois 10, para poupar o banco)" no Sobre e na experiência da Resende. P2: "Em destaque" agora abre pelo Clareza no Voto (Truco em 2º).

### Banca de 08/12/2026, rodada 3: 7,93, avançar (cobertura 98,5%, 5 de 5 votos)
Relatório: `C:\projetos\_auditoria-profissional\banca\2026-12-08-portfolio-full-stack-python-3.md` (também no backlog da auditoria).
- [x] P2 "2 min" → "2 min (depois 10, para poupar o banco)" em `ResumeSection.tsx:180` e `backend/src/paginas.js:16`.
- [x] P2 CV (PDF) com o mesmo ajuste (#51); LinkedIn: ver o P1 acima.
- [x] P2 Card do sistema interno: capa com o fluxo (PR #49) e 2º nos destaques (ordem trocada no banco de produção em 08/12: Clareza, sistema interno, Agregador, Truco).
- [x] P2 Declarar uso de assistentes de IA no estudo do Agregador.
- [ ] P2 Caminho de verificação da autoria: PRs públicos do Clareza; "código em entrevista / referência sob pedido" no estudo da RMH.
- [ ] P2 Alerta de frescor da coleta no Agregador, contado no estudo.
- [x] P2 Nome acessível único nos botões "Ampliar" (ex.: "Ampliar: Filtros").
- [x] P2 JS inicial menor (109 kB br / 395 kB): lazy no que não está na primeira dobra.
- [x] P2 E2E Playwright: home → estudo → ampliar → fechar.
- [ ] P2 LightGBM e SHAP nas habilidades sem projeto: tirar ou ligar (André decide).
- [ ] P3 Contagem de testes do Truco igual no site e no CV; tirar `style={{}}` com cor do `EstudoDeCaso.tsx`.
- [ ] Clareza (no repositório dele): dinheiro em `Decimal`, legado do sync numa migração única, 422 num formato só, token de 15–60 min.

### Checklist de 08/12/2026 (respostas do André)
- [x] **Número dos KPIs resolvido** com a cópia de 24/09/2026 (`D:\Downloads\Arquivo-2026-12-02\site-institucional-2026-09-24.zip`): a API conferiu a cada 2 min de 17/04 a 23/06/2026 (54073f15) e depois a cada 10 min (299789de), porque o recálculo levava de 26 a 39 s e ocupava ~25% do banco. O estudo agora conta isso. Texto antigo, que estava incompleto: O "2 min" não está no código: a DAG de tarefas rodava a cada 1 min (13 a 17/03), depois a cada 10 min, e as views passaram a ser recalculadas de hora em hora em 19/03 (DAGs 5b152a2). A API Node, em `C:\Users\Usuário\site-institucional`, só recalcula como reserva, a cada 2 h, quando há dado novo (d3c7752). O número aparece no estudo (`sistemaInterno.ts`: números, diagrama, decisão 1 e "de 2 a 60 min"), em `ResumeSection.tsx:180`, em `backend/src/paginas.js:16`, no CV e no LinkedIn. Os agendamentos das DAGs vão de 1 min a 1 vez por dia, não "de 2 min a 1 h".
- [x] Contar no estudo o caso de 18/03 (commit 495f457 do sistema): mais de 14 REFRESH simultâneos travavam todas as consultas do painel, e o advisory lock resolveu.
- [x] Qlik: usado pouco, no estágio (MGI); continua só no card do MGI.
- [x] Agregador: fica privado.
- [x] DataBola: privado, porque a API de dados é paga. O card já está sem link de código (`github: null`).
- [ ] Triagegeist: pode abrir, mas antes é preciso tirar `data/*.csv` e `*.parquet`, que são dados da competição do Kaggle e talvez não possam ser redistribuídos, e rodar o `gitleaks detect --source .`. Depois, pôr o link no card pelo admin.
- [ ] Capi3D: subir de novo no Railway e melhorar. Passa pela auditoria antes, porque é ideia grande.
- [x] Clareza: lint ok e `REDIS_URL` configurada.
- [ ] **REDIS_URL do Clareza apareceu com a senha num print do chat (08/12).** O host é interno do Railway, mas o mais seguro é gerar uma senha nova no serviço Redis.
- [ ] GitHub: fixar truco, clareza-no-voto e voa-ai (André).
- [x] LinkedIn, recomendações: não pedir de novo.
- [ ] LinkedIn, certificado recente (André).
- [ ] LinkedIn, webinar da AliceWS: data **15/12/2025** ("Lançamento da integração do Robô Alice com o sistema Compras.gov.br", https://www.youtube.com/watch?v=234EGymqotI, 72 min). Papel: documentação e base da integração; André não estava no evento. Passar o vídeo pelo shorts factory para ver se ele foi citado.
- [ ] LinkedIn, assistente financeiro: manter. O link seria o do GitHub (`whatsapp_gastos_ai`), se o repositório for público.
- [ ] LinkedIn, projeto de eleições: usar "1e2turnos".
- [ ] Entrevista: treinar com o roteiro (André, depois).
- [ ] Revisar o texto do Agregador, sobretudo "Mostro o código numa entrevista".
- [x] Agregador: fica privado (decidido em 08/12).
- [x] DataBola e Triagegeist: os cards já estão sem link de código; o Triagegeist segue no checklist acima.
- [~] Capi3D e GitHub: movidos para o checklist acima.
- [~] LinkedIn (recomendação, certificado, webinar, assistente, eleições): respondido em 08/12 e movido para o checklist acima.
- [ ] Esclarecer o "não são 4, são 3" dito pelo André ao mexer no card do Agregador (08/12): talvez o fluxo de 4 etapas do estudo (`src/data/estudos/agregadorEtapas.ts`) devesse ter 3.
- [ ] Entrevista: treinar com o roteiro (https://claude.ai/artifact/N2q3oLF596bjW3w2NcZ1MG), incluindo explicar os 1.200+ testes do Truco.

### Código: os 10 itens feitos em 08/12 (branch `feat/pendencias-codigo`)
- [x] Vídeo do hero com `preload="none"` e poster (primeiro quadro, 7 KB): os 3,5 MB só baixam no play.
- [x] Admin: corpo do CRUD validado (`backend/src/validacaoProjeto.js`; 400 com a lista de erros, 404 para id que não existe) e reordenação numa `$transaction`.
- [x] Miniaturas 880×480 com `sharp` (`backend/src/imagens.js`); a API devolve `thumbnail` e o card usa ela.
- [x] Home pré-renderizada: lista em `<script id="projetos-iniciais">` (o React não chama a API), JSON-LD ItemList e `<noscript>` (`backend/src/prerender.js`, cache de 60 s).
- [x] knip no CI (`knip.json`); saíram 4 arquivos e 5 dependências sem uso.
- [x] Favicon "A." da prancha (`scripts/favicon/gerar.mjs`), com apple-touch-icon e `site.webmanifest`.
- [x] `/admin` e EmailPreview conferidos no navegador, num Postgres descartável com os 20 projetos copiados da API pública.
- [x] Railway: o build tem Node 22 e "Chrome do Puppeteer ok", mas a conversão PNG→WebP caía a cada início (ConnectionClosedError). Agora é com `sharp`, sem Chrome.
- [x] Cores do shadcn trocadas pelos tokens da prancha (`tailwind.config.ts` com `color-mix`). Texto, bordas e cinzas mudam um pouco, para os valores da prancha.
- [x] Clareza no Voto, P3: PR #73 (clareza-no-voto, mergeado em 08/12) com ruff + ESLint no CI, contagem real dos testes no README e limite de login no Redis.

### Logos nas habilidades (08/12)
- [x] Ícones novos: SQLAlchemy, APIs REST (OpenAPI), pytest, Jest/Vitest, Railway, pandas, Databricks e Playwright.
- [x] SQL, Microsoft Fabric e "XGBoost, LightGBM, SHAP" com ícones genéricos (banco, camadas, árvore), no estilo Lucide: SQL não tem logo oficial, e os outros não estão no simple-icons.
- [x] Conferido no navegador: nenhum ícone quebrado. SQLAlchemy (#FF6B4D) e pandas (#F2479F) ficaram mais claros, para o contraste com o fundo do ícone. "Qlik Sense" saiu (uso pequeno, no MGI).

### Depois do merge e do deploy
- [x] (08/12, deploy do PR #31: 4 imagens viraram WebP e 12 miniaturas foram geradas) Conferir os logs: "✓ Imagem do projeto … convertida para WebP" (Clareza, Truco, Voa Aí e Painel ainda servem PNG) e "✓ Miniatura …". Esse passo muda o campo `image` no banco de produção, como o código antigo já pretendia.
- [x] Clareza: descrição no banco de produção com "277 testes automatizados no back-end" (08/12, railway ssh, com o OK do André).
- [ ] Clareza: pôr o job `lint` como obrigatório no ruleset da `main` e conferir se a API tem `REDIS_URL` no Railway (sem ela, o limite de login fica na memória, como antes).
- [ ] EmailPreview passa o token na URL (`?token=`) para o iframe; trocar por cabeçalho se for mexer de novo.

---

## 08/12/2026 · banca 2.1.1 do portfólio (7,97, avançar com ressalvas): correções de código

Resumo da banca em `_auditoria-profissional/banca/2026-12-08-portfolio-full-stack-python.md`.
- [x] r119: `/Curriculo-Andre-Ruperto.pdf` (versão de 10/11) saiu de `public/` e responde 301 para o PDF Full Stack
      atual (`destinoMovido` em `backend/src/paginas.js`). Entrou no PR #32.
- [x] r125: Node 22 em todos os jobs do CI (igual ao `engines` e à produção); ESLint com 0 avisos (pasta `.claude`
      ignorada, regra de fast refresh desligada só em `components/ui`). Entrou no PR #32.
- [x] r124: legenda WebVTT do vídeo do hero (`public/legendas/intro-video.vtt`, tirada do áudio com faster-whisper) e
      botão Pausar/Continuar alcançável pelo Tab; o foco vai para ele quando o vídeo começa.
- [x] r126: nenhum link ou botão visível abaixo de 24 px em 375×812 (rodapé, "Ler mais", fotos da formatura, GitHub, e-mail).
- [x] r127: o card do Agregador mostra o fluxo da arquitetura do estudo de caso no lugar do ícone
      (`src/data/estudos/agregadorEtapas.ts`).
- [ ] André: conferir a legenda. O transcritor ouviu "sou **o** desenvolvedor Full Stack"; se a fala for sem o "o",
      é só tirar em `public/legendas/intro-video.vtt`.

## 08/12/2026 · banca 2.1 do portfólio (7,77, avançar) e correções de código

Banca de 07/12 (régua 2.1, série nova; não comparar com a 2.0): 7,77, conclusiva, os 5 votaram avançar.
Resumo em `_auditoria-profissional/banca/2026-12-07-portfolio-full-stack-python.md`.

Feito:
- PR #25 (mergeado): link "Pular para o conteúdo"; orçamento do JS/CSS iniciais e Lighthouse CI mobile no CI
  (passou: LCP ≤ 4 s, CLS ≤ 0,1, acessibilidade ≥ 0,9); ~49 MB de assets sem uso, lovable-tagger e react-query
  removidos; ProjectsSection dividido; gráfico de atividade de terceiro (402) removido.
- Descrição do Clareza no banco: "234 testes automatizados no back-end" (era "cerca de 160").
- Clareza PR #72: e-mail sem diferenciar caixa (migração), sync manual na fila com 202, /ready e 422 em /politicos.
- Este PR: o relatório do Lighthouse passa a ser guardado como artefato (a pasta é oculta).

Falta:
- [x] PR #72 do Clareza mergeado e no ar (/ready 200; a migração do e-mail passou).
- [x] CV com Node.js no título, Truco nos projetos e "Full Stack" padronizado (r099, r100, r101): PR #27.
- [x] Destaques: 4 projetos Full Stack (Clareza, Agregador, Truco, sistema interno) com a linha de papel (r111, r112);
      ordem já gravada no banco, linha de papel em `src/lib/projetos.ts` (PAPEIS).
- [x] Depende do André: prova do sistema interno (r107); trecho público do Agregador (r108); duração do cargo → feito: r107 e r108 no PR #29 (Dev desde 06/2025); só o Qlik segue aberto, no topo.
      de Analista e Qlik (r102).
- [~] P3 do Clareza que ficaram: lint (r109), testes no estudo de caso (r110), limitador de login em memória (r118). → em "Pendências", no topo.

## 07/12/2026 · LinkedIn alinhado ao Full Stack (sem código)

Perfil https://www.linkedin.com/in/andrerup/ editado pelo Claude in Chrome, sempre com o aviso para a rede desligado.
Avaliação de um recrutador técnico (subagente, vaga Full Stack Júnior), repetida a cada leva:
5,5 → 7,4 → 8,1 → 8,3 → 8,2 → 8,4 → 8,4 → 8,3 → 8,3 → 8,4 → **8,4** (decisão: chamaria para entrevista).
Teto estimado sem experiência nova: ~8,8. Notas por parte na última: título 9,0, Sobre 9,0, experiência 8,5,
projetos 8,5, competências 8,0, destaques 8,0, recomendações 7,5, formação e certificações 7,0.

O que mudou no perfil:
- Título "Desenvolvedor Full Stack Júnior | Python (FastAPI), Node.js, React e TypeScript | PostgreSQL" e capa laranja
  (1584×396, gerada em `C:\tmp\capa`), combinando com GitHub e portfólio.
- Sobre reescrito: abre com o pedido de vaga e o modelo de trabalho (Brasília; presencial, híbrido ou remoto), resume a
  RMH ("05/2025 a 10/2026; full stack desde 08/2025"), lista Clareza, Agregador e Truco, freelance "fora do expediente",
  formação e o link do portfólio no fim. Localização: Brasília, DF.
- Experiência: freelance "Fora do expediente, desenvolvi…"; cargo Full Stack com o link do estudo de caso
  (`andreruperto.dev/estudo-de-caso/sistema-interno`, em texto: links do portfólio não geram prévia no LinkedIn).
- Projetos: Truco (atual) entrou; Clareza com "No ar" e código aberto; Turnos com site e código
  (github.com/AndreRuperto/turnos); assistente financeiro reescrito. Cada projeto com as competências que prova.
- Competências: de 77 para 53, todas as técnicas ligadas a cargo ou projeto. Saíram as sem prova (Arquitetura de
  software, Teste de unidade, OAuth, Refatoração, JSON, DevOps, Inteligência artificial). GraphQL voltou ligada ao
  cargo Full Stack (Autentique). Principais: React.js, Node.js, FastAPI, PostgreSQL e TypeScript. As de dados
  (Data warehouse, Modelagem dimensional, Ciência de dados) ficaram de propósito: Dados é a trilha secundária.
- Open to Work (feito pelo André): presencial, híbrido e remoto; localidades Brasília e Brasil.
- Destaques, nesta ordem: Truco (GitHub), Clareza (GitHub + site no ar), portfólio (miniatura nova), post da
  formatura, post de despedida da RMH, perfil do GitHub.
- Currículo: data do certificado da Hashtag corrigida para 2024 (PR #22); og-image com o título Full Stack (PR #23).

Não dá ou não vale: reordenar certificações (o LinkedIn não deixa); destaque do estudo de caso (a prévia falha sempre).

Depende do André (o que ainda sobe a nota):
- [~] Pedir a um dos devs da RMH que edite a recomendação com um fato técnico (RBAC, integrações, KPIs, o suporte aos → em "Pendências", no topo.
  novos devs). Sustentaria "referência técnica do time" e corrigiria o "extinto" (instinto). Decidiu não pedir por ora.
- [~] Certificado recente de Node, React ou nuvem; os do Curso em Vídeo (2022–2023) pesam pouco. → em "Pendências", no topo.
- [~] Data e papel no webinar da AliceWS (15/12/2025 cai depois da saída do MGI). → em "Pendências", no topo.
- [~] Truco: saber explicar os 1.200+ testes (quantos unitários, de regras, E2E) e o uso de IA; o recrutador vai perguntar. → em "Pendências", no topo.
- [~] Assistente financeiro sem link para conferir: pôr um link ou tirar. → em "Pendências", no topo.
- [~] Nome do projeto de eleições: Turnos, 1turno ou 1e2turnos. → em "Pendências", no topo.

## 06/12/2026 (noite) · branch `feat/estudo-de-caso-agregador`

Segunda banca V2, agora com o código local aberto à banca: **7,38**, conclusiva (resumo na auditoria,
`banca/2026-12-06-portfolio-full-stack-python-codigo.md`). Depois dela:
- PR #16 (mergeado): o aviso do formulário de contato é anunciado ao leitor de tela, e o erro não some mais sozinho.
- Clareza no Voto público, depois do gitleaks no histórico inteiro. A senha do banco que esteve num script foi
  trocada em 11/11. O card ganhou o link "Código" no banco de produção, e a pasta `.claude` saiu do repositório
  (clareza-no-voto, PR #62).
- Esta branch: os estudos de caso viraram `/estudo-de-caso/:slug`, com os dados em `src/data/estudos/`, e ganharam o
  **estudo de caso do Agregador de Vagas**, com o incidente da coleta parada. As fontes estão no próprio arquivo de
  dados. A página entrou como lazy, e o card do Agregador ganha o link automaticamente (`src/lib/projetos.ts`).

- Posicionamento: o André prefere trabalhar como Dev Full Stack. O topo agora diz "Desenvolvedor Full Stack · Python, React
  e dados", há um botão só, "Baixar currículo" (versão Full Stack), e um link discreto para a versão de Engenharia de Dados,
  como sugeriu o recrutador. Título, metas, rodapé, contato e ordem das habilidades seguem o mesmo posicionamento.
  A ordem de prioridades no CLAUDE.md global e na auditoria ainda põe Dados primeiro: falta o André confirmar a troca.

- Banca V2 com o posicionamento Full Stack: **7,77**, conclusiva (antes 7,38). Depois dela: "Sobre mim" reescrito com
  o foco Full Stack e a frase "no trabalho, o back-end foi em Node.js; em Python, ..."; card do Agregador com 588 testes
  (banco de produção); currículo Full Stack com "1 ano e meio na Resende Mori Hutchison" e o bullet do MGI concreto.

Falta:
- [x] Clareza: P1 do tech lead e P2 do Clareza no ar em 06/12, PRs #68 (limite de login, senha, /sync sem erro
  interno), #69 (transação por deputado no sync de gastos) e #70 (Vitest, Playwright na busca, job no CI, README).
- [x] Front: link "Pular para o conteúdo", tirar o React Query sem uso, widget do GitHub com 402. → feito no PR #25 (skip link, React Query e widget 402 removidos).
- [x] Alinhar o LinkedIn com o currículo Full Stack (feito em 07/12, ver acima).
- [x] Proteger a main do Clareza (CI obrigatório; clareza-no-voto, PR #71).
- [~] André revisar o texto do Agregador, sobretudo a frase "Mostro o código numa entrevista". → em "Pendências", no topo.
- [~] Contar um incidente na RMH (`incidente: null` em `src/data/estudos/sistemaInterno.ts`). → em "Pendências", no topo.
- [x] Recomendações P2 do frontend (banca): `useProjects()` com React Query, separar o `ProjectsSection`, knip, → feito no PR #25 (ProjectsSection dividido, Lighthouse CI; React Query saiu); vídeo e knip seguem no topo.
  vídeo com `preload="none"` e Lighthouse CI.
- [x] Currículo Full Stack: título "Python, FastAPI, React", o Clareza (código aberto) e o link do estudo de caso do Agregador; o Triagegeist saiu desta versão para caber em 2 páginas.

## 06/12/2026 (tarde) · branch `feat/portfolio-candidato`

Segunda leva da banca de 06/12. Inclui o rascunho do estudo de caso (PR #9), que esta branch substitui.
- Projetos: os 6 primeiros pela ordem do admin ficam em destaque; o resto vai para "Outros projetos", recolhido
  (`src/lib/projetos.ts`, `DESTAQUES = 6`). O admin mostra a linha onde começam os recolhidos.
- Estudo de caso em `/estudo-de-caso/sistema-interno`, com os números do currículo (`curriculo/versoes.md`):
  KPIs de 30 min–1 h para 2 min com views materializadas, ~50 DAGs MySQL → Airflow → PostgreSQL, 2,5 mi linhas,
  ~100 pessoas. O card do estudo de caso ganha o link sozinho. A rota tem título e canonical no servidor (antes, 404).
- Habilidades na ordem do currículo: engenharia de dados (SQL, Airflow, pandas, Celery) e back-end (FastAPI, Alembic) primeiro.
- `/#projects` rola até os projetos depois que a lista chega; texto do topo sem `opacity:0` (LCP).
- `andreruperto.dev` redireciona (301) para `www.andreruperto.dev`, igual ao canonical.
- Conferido no navegador em 1280 e 375 px com a API de produção, sem rolagem lateral.

- Banca V2 (perfil full-stack-python, sobre esta branch): composta **6,15**, cobertura 100%
  (`_auditoria-profissional/banca/2026-12-06-portfolio-full-stack-python.md`). Já corrigido: login recusa sem
  `ADMIN_USER`/`ADMIN_PASSWORD` (tempo constante), testes do backend no CI, README.

### Depende do André
- [x] `ADMIN_USER` existe no Railway (confirmado pelo André em 06/12).
- Números conferidos nas fontes (06/12):
  - PNCP: `D:\Estágio\pncp-credenciamento-dev
otebooks\deeplearning_refactored_v2.ipynb` (teste de 16/09/2024):
    1.496 pedidos, 97 aceites reais; o modelo prevê 121 aceites (vão para uma pessoa, 92% a menos) e acerta 98% das
    rejeições; acurácia 94,65%. O currículo está certo. O card do site dizia "de 1494 para 97" (97 são os aceites
    reais); trocado no banco de produção em 06/12 pelo texto do `backend/scripts/seed.ts` (railway ssh, com o OK do André).
  - Agregador: 27 fontes no código (14 scrapers + 13 no coletor), 6.461 vagas em 01/12 (README dele), 559 testes
    (445 backend + 114 coletor). O site já estava certo; o currículo foi corrigido (`curriculo/versoes.md`, PDFs regerados).
  - TCC no site corrigido para AcessiVision, como no currículo.
- [x] Título do CV Full Stack com Python e o Clareza no Voto nele: decisão de posicionamento do André. → feito: título Full Stack com Node.js e Clareza no CV (PR #27).
- [~] Revisar o texto do estudo de caso (decisões, custos, "o que faria diferente") e contar 1 incidente → em "Pendências", no topo.
  (`incidente` em `src/data/estudoDeCaso.ts`; a seção só aparece quando deixar de ser `null`).
- [x] Clareza no Voto e Agregador: decidir se o repositório fica público. Antes, rodar `gitleaks detect --source .` → Clareza público desde 06/12; Agregador segue privado (no topo).
  no histórico; depois, pôr o link no campo GitHub do admin.
- [~] DataBola e Triagegeist: o "Código" dá 404 (repositórios privados). Publicar ou apagar o campo GitHub no admin. → em "Pendências", no topo.
- [x] "HeathTech" e a descrição do Capi3D ("modelagem 3D em Python"; o repositório é um jogo em Three.js): corrigir no admin. → HeathTech corrigido; Capi3D segue no topo.
- [x] Fechar o PR #9 depois do merge desta branch (os commits dele já estão aqui). → feito: PR #9 mergeado.

### Ficou para depois
- [x] Banca P1 de código: menu do celular com fundo e `aria-expanded`; tela completa do projeto como diálogo
  (Esc, foco, Tab preso, setas/PageDown, toque). Feito em 06/12.
- [~] Banca P2: schema no CRUD do admin (400/404), reordenação em `$transaction`, vídeo do hero com `preload="none"` e poster. → em "Pendências", no topo.
- [~] Imagens dos projetos: a captura tem 1280 px e aparece com ~440 px; gerar miniatura (ex.: `sharp`) no backend. → em "Pendências", no topo.
- [~] Pré-renderizar a home (projetos no HTML) para SEO e para não depender do fetch. → em "Pendências", no topo.

---

## 06/12/2026 · branch `fix/banca-portfolio`

Banca (recrutador nota 6, frontend sênior 5,5; histórico em `_auditoria-profissional/banca/2026-12-06-portfolio.md`).
Corrigido no código:
- Freelancer fora da página de candidato: sem WhatsApp na home (continua em /servicos), sem "Disponível para Freelas",
  contato voltado a vaga, "Serviços" saiu do menu e foi para o rodapé.
- Sem contadores que não batiam ("+3.0 Anos Exp.", "15 Projetos"); um e-mail só (contato@andreruperto.dev, MX no Zoho);
  rodapé, letreiro e keywords alinhados ao topo; "Advocacia Ruperto" → Mangueira & Peixoto.
- SEO: título/descrição/canonical por rota no servidor (`backend/src/paginas.js`), 404 de verdade, noindex no admin,
  JSON-LD Person; cache de 1 ano em `/assets`.
- Memojis em WebP (100 KB → 3–14 KB); fontes por `<link>` com preconnect e menos pesos; admin carregado sob demanda.
- Projetos: aviso e "Tentar de novo" se a API falhar (com teste); aria-label no play e no e-mail.
- TypeScript `strict` ligado; vitest só em `src/`.

### Depende do André (não é código)
- [x] No admin (`/admin/projects`): deixar 6–8 projetos na home, nesta ordem: Clareza no Voto, Agregador de Vagas, → feito: ordem no banco (Clareza, Agregador, Truco, sistema interno, Voa Aí…) e 4 destaques Full Stack (PR #28).
  Voa Aí, estudo de caso RMH, depois Truco/Genética; tirar Cobra o L, Painel 2026, DataBola, Pac-Man, Cronomapa,
  Good Cities, Capi3D da home. Corrigir "HeathTech" (está no banco).
- [~] Clareza no Voto e Agregador: abrir o código (repositório público) ou tirar o "Código" e explicar o porquê. → em "Pendências", no topo.
- [~] Links de código que dão 404: DataBola e Triagegeist (privados ou renomeados). → em "Pendências", no topo.
- [x] Estudo de caso da RMH: publicar (PR #9 é o rascunho) e ligar o card a ele. → feito: /estudo-de-caso/sistema-interno no ar, ligado ao card.
- [~] GitHub: fixar os repositórios-vitrine no perfil. → em "Pendências", no topo.
- [~] capi3d.com.br não respondeu na avaliação. → em "Pendências", no topo.
- [x] Depois do deploy: conferir `curl -I` em `/assets/*.js` (immutable), `/servicos` (canonical próprio) e `/xyz` (404). → conferido em 08/12: /assets immutable, /servicos com canonical próprio, /xyz 404.

---

## 03/12/2026 · branch `feat/experiencia-resultados`

- Seção Experiência reescrita com o resultado na frente; todos os números vêm de `C:\projetos\curriculo\versoes.md`.
- [x] (feito em 06/12) Cartão "Modelo de Credenciamento - PNCP" (no `/admin`): diz "Redução de 93,5%", mas o teste original
  dá 92% e 121 pedidos. Trocar a descrição por: "Modelo que prevê a resposta aos pedidos de credenciamento no PNCP, antes analisados à mão, com dados da Receita Federal. Feito com a equipe no Ministério da Gestão. Ele rejeita sozinho e deixa os prováveis aceites para uma pessoa: no teste com 1.496 pedidos reais, só 121 iriam para análise humana (92% a menos), com 98% das rejeições certas. Não foi para produção."

## 02/12/2026 · branch `fix/railway-desligamento-chrome-br`

- Os e-mails "Deployment crashed" vinham do container antigo sendo desligado (SIGTERM sem tratamento); o servidor agora
  fecha limpo.
- O Chrome do Puppeteer nunca funcionou em produção: no Node 26 a extração do zip para no meio. Node fixado em 22
  (`.node-version`, `engines`), e o `postinstall` do backend confere e reinstala o Chrome (falha o build no Railway se faltar).
- `Content-Encoding: br` em JSON agora é aceito (`backend/src/brotliJson.js`, testes com `npm test` no backend).
- [~] Depois do merge: conferir no Railway que o build usou Node 22, que os logs mostram "Chrome do Puppeteer ok" e → em "Pendências", no topo.
  que as imagens viraram WebP; e que o próximo deploy não manda e-mail de crash.
- [x] Railway: start command trocado para `cd backend && exec node src/server.js` em 02/12 (o `exec` entrega o sinal direto ao Node).

---

**Data:** 24/11/2026 · **Branch:** `feat/visual-v2-candidato`

## O que foi feito nesta sessão (v2 do sistema de design)

- Sistema de design em `docs/design/` (`tokens.json` → `tokens.css`, `DESIGN.md`), gerado pela /prancha v4; 25 pares de contraste medidos, todos passam.
- Prancha atualizada (v2): https://claude.ai/artifact/9S36CXLu9YPj8gVrEPKZZM
- Site: sem gradiente, glow nem vidro; topo com posicionamento de candidato ("Desenvolvedor Python/Full Stack com foco em dados"); home reordenada (Projetos → Experiência → Habilidades → Sobre → GitHub → Contato); serviços para cliente em `/servicos`; título e metas do `index.html` no mesmo posicionamento.

## Estado atual

- Passam: `tsc`, `eslint` nos arquivos mexidos, `npm test`, `npm run build`. Conferido no navegador em 1280 px e 375 px, início e `/servicos`, sem rolagem lateral.
- Os componentes ainda usam as variáveis HSL do shadcn (mesmos valores da paleta); só as classes globais, o topo e o selo usam `var(--cor-…)`.
- Não conferido: a lista de projetos (vem da API, que não roda no teste local) e o `/admin`.

## Próximos passos

- [x] No admin (`/admin/projects`): pôr Clareza no Voto, Agregador de Vagas, Voa Aí e o estudo de caso RMH primeiro, e tirar o link "Código" dos repositórios privados → feito (ver 06/12).
- [x] Estudo de caso da RMH: página `/estudo-de-caso/sistema-interno` (branch `feat/estudo-de-caso`), conteúdo em → feito: publicada; só o incidente segue aberto, no topo.
  `src/data/estudoDeCaso.ts`. Falta o André confirmar os números e o período, revisar as 3 decisões e contar 1 incidente
  (`incidente` está `null`, a seção não aparece). Depois do merge, pôr o link da página no card (admin ou
  `scripts/curadoria_projetos.py`).
- [~] Favicon: a prancha propõe o ícone "A."; o site ainda usa o memoji → em "Pendências", no topo.
- [~] Migrar as variáveis do shadcn para os tokens de função, se valer o tempo → em "Pendências", no topo.
- [~] Olhar `/admin` e `EmailPreview` no navegador → em "Pendências", no topo.

## Histórico

- 18/11/2026: prancha v1, fontes no Tailwind, tokens de estado, anel de foco, cartão único de depoimento, rótulos em português.

## Comandos úteis

```bash
npm ci
npm run dev
npm run lint && npm test && npm run build
node ~/.claude/skills/prancha/scripts/tokens.mjs docs/design --design-md docs/design/DESIGN.md
```
