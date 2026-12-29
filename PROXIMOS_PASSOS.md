# Próximos passos

Estado técnico do site. Este arquivo é público: aqui só entram código, decisões técnicas e comandos.

**Atualizado em:** 29/12/2026

## Estado atual

- Site no ar em [www.andreruperto.dev](https://www.andreruperto.dev): home, `/servicos`, estudos de caso em `/estudo-de-caso/:slug` e admin em `/admin`.
- O CI roda lint, tipos, knip, testes do site, da API e do servidor MCP, build, orçamento de JS e CSS, Lighthouse e E2E em Chromium.

## Pendências

- [ ] Melhorar o LCP do estudo do Agregador (3058 ms no CI de 09/12/2026): ver se o vídeo ou o pôster entra no caminho crítico.
- [ ] Conferir no Lighthouse do CI o LCP dos estudos depois das cenas novas.
- [ ] Tirar o `style={{}}` com cor de `src/pages/EstudoDeCaso.tsx` e usar os tokens.
- [ ] Conferir a legenda do vídeo do topo (`public/legendas/intro-video.vtt`), que veio de transcrição automática.
- [ ] Testar num celular de verdade a pinça nas imagens dos estudos; o E2E cobre só toque e rolagem.

## Decisões que valem lembrar

- **Público:** a home fala com recrutador, e `/servicos`, com cliente.
- **Projetos:** `slug`, `grupo` e `resultado` ficam no banco. Projeto novo nasce como rascunho e só aparece no site depois de publicado.
- **Card novo:** precisa do título em `src/lib/desenhos.ts` e do desenho em `scripts/desenhos/logos.mjs`.
- **Migrations:** o deploy não aplica sozinho. A migration vai para o banco antes do código que depende dela.
- **Home pré-renderizada:** a lista de projetos vai no HTML (`backend/src/prerender.js`, cache de 60 s).
- **Imagens:** a captura é feita fora do servidor, em 2880×1800; a API converte para WebP e gera a miniatura com `sharp`.
- **Visitas:** o painel não guarda IP, user-agent, cookie nem identificador (`backend/src/visitas.js`).
- **Node 22** em todo lugar (`.node-version` e `engines`).

Identidade visual em [docs/design/DESIGN.md](docs/design/DESIGN.md), servidor MCP dos cards em [mcp/README.md](mcp/README.md) e medições em [docs/medicoes](docs/medicoes).

## Comandos úteis

```bash
npm ci
npm run dev
npm run lint && npm run typecheck && npm test
npm run build && npm run orcamento && npm run e2e
cd backend && npm test
```
