# Próximos passos

## 03/12/2026 · branch `feat/experiencia-resultados`

- Seção Experiência reescrita com o resultado na frente; todos os números vêm de `C:\projetos\curriculo\versoes.md`.
- [ ] Cartão "Modelo de Credenciamento - PNCP" (no `/admin`): diz "Redução de 93,5%", mas foi um piloto que não foi para
  produção. Trocar por "reduziria", como no currículo.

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
