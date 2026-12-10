# Servidor MCP dos cards do portfólio (desenho, 09/12/2026)

## Problema
Cada projeto novo virava card à mão no painel de admin. A ideia veio do Forkfolio, que lê o GitHub e atualiza o
portfólio sozinho. Aqui, quem escreve o card é o Claude Code, que já lê o repositório, e quem aprova é o André.

## Decisão
Um servidor MCP local (Node, stdio, SDK oficial) em `mcp/`, que fala com a API de projetos que já existe.
Descartados: skill + script (só funciona no Claude Code e não rende nada para mostrar) e atualização automática a
cada push (publica texto sem revisão no site que os recrutadores leem).

## Ferramentas
| Ferramenta | Grava? | O que faz |
|---|---|---|
| `listar_cards` | não | id, ordem, título e tags de todos os cards |
| `ver_card` | não | o card completo |
| `criar_card` | sim | cria no fim da ordem (ou na posição pedida) |
| `editar_card` | sim | muda só os campos enviados |
| `reordenar_cards` | sim | recebe a lista de ids na ordem nova |
| `atualizar_screenshot` | sim | captura o site no PC e envia a imagem (veja abaixo) |
| `enviar_imagem` | sim | envia um arquivo de imagem do PC |

Apagar fica só no painel de admin. O prompt `novo_card` traz o roteiro para escrever o card no tom do site.

## Segurança
- Chave de serviço no cabeçalho `X-Api-Key`, aceita só nas rotas de escrita de projetos e no screenshot.
- No servidor fica só o SHA-256 da chave (`CARDS_API_KEY_SHA256`); sem a variável, a chave fica desligada.
- Comparação em tempo constante; chave errada responde 401 e conta num limite de 10 erros em 15 minutos.
- A chave em si fica no `mcp/.env` (fora do Git) ou na variável `PORTFOLIO_CARDS_KEY`.
- As ferramentas que gravam não entram na lista de permissões: o Claude Code pede o "sim" antes de cada uma.

## Testes
Back-end: chave certa, errada, ausente, variável faltando, JWT continua valendo. MCP: cada ferramenta com a API
simulada, e os erros 400, 401, 404 e de rede viram mensagens legíveis.

## Captura no PC (10/12/2026)
A primeira versão pedia a captura ao servidor, que abria o Chrome do Puppeteer. Em produção ele não abria: o
serviço tem ~180 MB de memória, o Chrome era morto por falta de memória e deixava processos órfãos. A captura
passou para o PC (playwright-core com o Chrome ou o Edge instalados) e o servidor ganhou `PUT /api/projects/:id/imagem`,
que só valida e converte com o sharp. O Puppeteer saiu do back-end e o admin passou a enviar um arquivo.

## Fora por enquanto
Card como rascunho oculto (coluna nova + filtro no site, ~2 h). Revisitar se algum card sair errado no ar.
