# portfolio-cards-mcp

Servidor MCP que deixa o Claude (Claude Code ou Claude Desktop) criar e editar os cards de projetos do
[andreruperto.dev](https://www.andreruperto.dev). Em vez de abrir o painel de admin a cada projeto novo, eu peço
dentro do próprio repositório: *"cria o card deste projeto no portfólio"*. O Claude lê o README e o código, escreve
o card, mostra para mim e cria como **rascunho**, que não aparece no site. Depois da imagem conferida, ele só
publica com o meu "pode publicar".

```
Projeto aberto no Claude Code ──► portfolio-cards-mcp (stdio, local) ──► API do portfólio (Express + Prisma)
   lê README e código               valida, evita card repetido          X-Api-Key só nas rotas de cards
```

## Ferramentas

| Ferramenta | Grava? | O que faz |
|---|---|---|
| `listar_cards` | não | id, posição, título, tags, slug e grupo, na ordem do site; marca os rascunhos |
| `ver_card` | não | o card completo, com `slug`, `grupo` e `resultado` (aparecem como `null` quando vazios) |
| `criar_card` | sim | cria como rascunho, no fim (ou na posição pedida); recusa título, GitHub ou slug repetido; aceita `slug`, `grupo` (`trabalho`, `clientes`, `pessoais`) e `resultado` |
| `publicar_card` | sim | publica um rascunho (recusa se estiver sem imagem) ou, com `publicado: false`, tira um card do site sem apagar |
| `editar_card` | sim | muda só os campos enviados, inclusive `slug`, `grupo` e `resultado` (`null` tira); slug de outro card é recusado |
| `reordenar_cards` | sim | põe os ids pedidos no topo e mantém o resto |
| `atualizar_screenshot` | sim | captura o site **no seu PC** (Chrome ou Edge instalados) a 2x e envia como imagem do card |
| `enviar_imagem` | sim | envia um arquivo .png/.jpg/.webp do PC, para sites que pedem login |

### Padrão da imagem
O mesmo dos prints do estudo de caso do Agregador: janela de 1440×900 em 2x (2880×1800), tema escuro, sem barra
de rolagem e só a primeira tela, que é o que o card mostra. O servidor guarda em WebP 82 e faz a miniatura de
880×480. Antes do print, `passos` deixam a tela no melhor estado, por exemplo no Cronomapa:

```json
[{ "clicar": "role=button[name=/Agrupar retratos/]" }, { "tecla": "End", "em": "#slider" }]
```

E o prompt **`novo_card`**, com o roteiro para escrever o card no tom do site (sem adjetivo vazio nem número
inventado). Apagar card fica de fora de propósito: só pelo painel de admin.

## Segurança
- A chave de serviço vai no cabeçalho `X-Api-Key` e só vale nas rotas de escrita de cards (`backend/src/chaveServico.js`).
- No servidor fica só o SHA-256 dela (`CARDS_API_KEY_SHA256`), comparado em tempo constante; chave errada responde
  401 e conta num limite de 10 erros a cada 15 minutos.
- A captura roda no PC e o servidor só recebe a imagem (`PUT /api/projects/:id/imagem`): o Chrome não cabe
  na memória do serviço no Railway (~180 MB) e era morto por falta de memória, deixando processos órfãos.
- A chave fica no `mcp/.env`, fora do Git. As ferramentas que gravam não vão para a lista de permissões do Claude
  Code: ele pede confirmação antes de cada uma.

## Instalação

```powershell
cd mcp
npm install
npm run gerar-chave   # grava a chave no mcp/.env e mostra só o hash
```

1. No Railway, no serviço do portfólio, crie a variável `CARDS_API_KEY_SHA256` com o hash mostrado.
2. Registre o servidor no Claude Code, para todos os projetos:

```powershell
claude mcp add portfolio-cards --scope user -- node C:/projetos/Portfolio-AndreRuperto/mcp/src/index.js
```

Para testar contra o back-end local, ponha `PORTFOLIO_API_URL=http://localhost:3001` no `mcp/.env`.

## Testes

```powershell
npm test
```

São 25 testes: o cliente da API (chave, erros 400/401/404/429/500 e de rede) e as ferramentas com a API simulada,
inclusive pelo protocolo MCP de ponta a ponta (`InMemoryTransport`). O back-end tem os testes da chave em
`backend/src/chaveServico.test.js`.
