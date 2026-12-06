# Próximos passos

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
- [ ] Clareza: os P1 do tech lead e os P2 do Clareza estão nos PRs #68 (limite de login, senha, /sync sem erro
  interno), #69 (transação por deputado no sync de gastos) e #70 (Vitest, Playwright na busca, job no CI, README).
  Falta o merge pelo André; depois, apagar os worktrees `C:/projetos/_wt-clareza-*`.
- [ ] Front: link "Pular para o conteúdo", tirar o React Query sem uso, widget do GitHub com 402.
- [ ] André: alinhar o LinkedIn com o currículo Full Stack; proteger a main do Clareza.
- [ ] André revisar o texto do Agregador, sobretudo a frase "Mostro o código numa entrevista".
- [ ] Contar um incidente na RMH (`incidente: null` em `src/data/estudos/sistemaInterno.ts`).
- [ ] Recomendações P2 do frontend (banca): `useProjects()` com React Query, separar o `ProjectsSection`, knip,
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
- [ ] Título do CV Full Stack com Python e o Clareza no Voto nele: decisão de posicionamento do André.
- [ ] Revisar o texto do estudo de caso (decisões, custos, "o que faria diferente") e contar 1 incidente
  (`incidente` em `src/data/estudoDeCaso.ts`; a seção só aparece quando deixar de ser `null`).
- [ ] Clareza no Voto e Agregador: decidir se o repositório fica público. Antes, rodar `gitleaks detect --source .`
  no histórico; depois, pôr o link no campo GitHub do admin.
- [ ] DataBola e Triagegeist: o "Código" dá 404 (repositórios privados). Publicar ou apagar o campo GitHub no admin.
- [ ] "HeathTech" e a descrição do Capi3D ("modelagem 3D em Python"; o repositório é um jogo em Three.js): corrigir no admin.
- [ ] Fechar o PR #9 depois do merge desta branch (os commits dele já estão aqui).

### Ficou para depois
- [x] Banca P1 de código: menu do celular com fundo e `aria-expanded`; tela completa do projeto como diálogo
  (Esc, foco, Tab preso, setas/PageDown, toque). Feito em 06/12.
- [ ] Banca P2: schema no CRUD do admin (400/404), reordenação em `$transaction`, vídeo do hero com `preload="none"` e poster.
- [ ] Imagens dos projetos: a captura tem 1280 px e aparece com ~440 px; gerar miniatura (ex.: `sharp`) no backend.
- [ ] Pré-renderizar a home (projetos no HTML) para SEO e para não depender do fetch.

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
- [ ] No admin (`/admin/projects`): deixar 6–8 projetos na home, nesta ordem: Clareza no Voto, Agregador de Vagas,
  Voa Aí, estudo de caso RMH, depois Truco/Genética; tirar Cobra o L, Painel 2026, DataBola, Pac-Man, Cronomapa,
  Good Cities, Capi3D da home. Corrigir "HeathTech" (está no banco).
- [ ] Clareza no Voto e Agregador: abrir o código (repositório público) ou tirar o "Código" e explicar o porquê.
- [ ] Links de código que dão 404: DataBola e Triagegeist (privados ou renomeados).
- [ ] Estudo de caso da RMH: publicar (PR #9 é o rascunho) e ligar o card a ele.
- [ ] GitHub: fixar os repositórios-vitrine no perfil.
- [ ] capi3d.com.br não respondeu na avaliação.
- [ ] Depois do deploy: conferir `curl -I` em `/assets/*.js` (immutable), `/servicos` (canonical próprio) e `/xyz` (404).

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
- [ ] Depois do merge: conferir no Railway que o build usou Node 22, que os logs mostram "Chrome do Puppeteer ok" e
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

- [ ] No admin (`/admin/projects`): pôr Clareza no Voto, Agregador de Vagas, Voa Aí e o estudo de caso RMH primeiro, e tirar o link "Código" dos repositórios privados
- [ ] Estudo de caso da RMH: página `/estudo-de-caso/sistema-interno` (branch `feat/estudo-de-caso`), conteúdo em
  `src/data/estudoDeCaso.ts`. Falta o André confirmar os números e o período, revisar as 3 decisões e contar 1 incidente
  (`incidente` está `null`, a seção não aparece). Depois do merge, pôr o link da página no card (admin ou
  `scripts/curadoria_projetos.py`).
- [ ] Favicon: a prancha propõe o ícone "A."; o site ainda usa o memoji
- [ ] Migrar as variáveis do shadcn para os tokens de função, se valer o tempo
- [ ] Olhar `/admin` e `EmailPreview` no navegador

## Histórico

- 18/11/2026: prancha v1, fontes no Tailwind, tokens de estado, anel de foco, cartão único de depoimento, rótulos em português.

## Comandos úteis

```bash
npm ci
npm run dev
npm run lint && npm test && npm run build
node ~/.claude/skills/prancha/scripts/tokens.mjs docs/design --design-md docs/design/DESIGN.md
```
