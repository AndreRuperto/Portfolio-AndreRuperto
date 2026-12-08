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
- Portfólio de projetos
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

Home no Lighthouse, perfil mobile de laboratório, mediana de 3 rodadas no CI de 08/12/2026 (commit `60a312f`):

**LCP 2290 ms · CLS 0,014 · TBT 26 ms · desempenho 97.**

O número sai do relatório que o CI guarda (artefato `lighthouse`) pelo `node scripts/lighthouse-mediana.mjs`; as
três rodadas estão em [`docs/medicoes/lighthouse-2026-12-08.json`](docs/medicoes/lighthouse-2026-12-08.json).
Cada execução do CI escreve a mediana nova no resumo do job. É medida de laboratório (build estático, sem rede
real), não de usuários.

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
