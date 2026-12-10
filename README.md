# Portfólio - André Ruperto

Portfólio de André Ruperto, desenvolvedor Full Stack com Python, React e dados.

## Sobre

Este é meu portfólio profissional, desenvolvido para apresentar meus projetos, habilidades e experiências na área de Desenvolvimento, Ciência de Dados, Machine Learning e Automação de Processos.

**Website**: [andreruperto.dev](https://andreruperto.dev)

## Tecnologias Utilizadas

- **React** - Biblioteca JavaScript para construção de interfaces
- **TypeScript** - Superset tipado do JavaScript
- **Vite** - Build tool e dev server
- **Tailwind CSS** - Framework CSS utility-first
- **shadcn/ui** - Componentes UI reutilizáveis
- **Lucide React** - Ícones
- **Framer Motion** - Animações

## Funcionalidades

- Design responsivo e moderno
- Seção de apresentação com vídeo introdutório
- Portfólio de projetos, com os cards criados e editados pelo Claude por um servidor MCP ([`mcp/`](mcp/README.md))
- Atividade do GitHub em tempo real
- Formulário de contato integrado
- Download de CV e apresentação
- Links para redes sociais

## Desenvolvimento Local

### Pré-requisitos

- Node.js 22 (o mesmo do CI e do `engines`)
- npm ou yarn

### Instalação

```sh
# Clone o repositório
git clone https://github.com/AndreRuperto/portfolio-AndreRuperto.git

# Entre no diretório
cd portfolio-AndreRuperto

# Instale as dependências
npm install

# Inicie o servidor de desenvolvimento
npm run dev
```

### Scripts Disponíveis

```sh
npm run dev          # Inicia o servidor de desenvolvimento
npm run build        # Cria a build de produção
npm run preview      # Visualiza a build de produção
npm run lint         # Executa o linter
```

## Desempenho medido

Lighthouse, perfil mobile de laboratório, mediana de 3 rodadas por página no CI de 09/12/2026 (commit `c90cba4`):

| Página | LCP | CLS | TBT | Desempenho |
|---|---:|---:|---:|---:|
| Home | 1961 ms | 0,005 | 36 ms | 99 |
| Estudo de caso do Agregador | 3058 ms | 0 | 0 ms | 94 |
| Estudo de caso do sistema interno | 2154 ms | 0,012 | 0 ms | 98 |

O número sai do relatório que o CI guarda (artefato `lighthouse`) pelo `node scripts/lighthouse-mediana.mjs`; as
rodadas estão em [`docs/medicoes/lighthouse-2026-12-09.json`](docs/medicoes/lighthouse-2026-12-09.json). Antes
de tirar o CSS das fontes do caminho crítico (PR #50), o LCP da home era 2704 ms. Cada execução do CI escreve a
mediana nova no resumo do job. É medida de laboratório (build estático, sem rede real), não de usuários.

## Estrutura do Projeto

```
src/
├── components/      # Componentes React
│   ├── ui/         # Componentes UI do shadcn
│   └── ...         # Componentes das seções
├── pages/          # Páginas da aplicação
├── assets/         # Imagens, vídeos e PDFs
├── hooks/          # Custom hooks
└── lib/            # Utilitários e configurações
backend/            # API Express + Prisma (cards, contato, admin)
mcp/                # Servidor MCP dos cards (Claude Code / Claude Desktop)
```

## Identidade e sistema de design

A prancha de identidade (cores, tipografia, estados, voz, componentes e telas no celular) fica no claude.ai:
https://claude.ai/artifact/9S36CXLu9YPj8gVrEPKZZM

Os tokens de `src/index.css` e `tailwind.config.ts` seguem essa prancha. Se mudar algo no código, atualize a prancha.

## Contato

- **Email**: andreruperto@gmail.com
- **LinkedIn**: [linkedin.com/in/andrerup](https://linkedin.com/in/andrerup)
- **GitHub**: [github.com/AndreRuperto](https://github.com/AndreRuperto)

## Licença

© 2026 André Ruperto. Todos os direitos reservados.
