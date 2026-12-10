#!/usr/bin/env node
// Servidor MCP (stdio) dos cards do andreruperto.dev. Registro no Claude Code:
//   claude mcp add portfolio-cards --scope user -- node C:/projetos/Portfolio-AndreRuperto/mcp/src/index.js
// A chave fica no mcp/.env (PORTFOLIO_CARDS_KEY), criada por "npm run gerar-chave". Nada vai para o stdout
// além do protocolo: avisos saem pelo stderr.
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { criarApi } from './api.js';
import { registrar } from './ferramentas.js';

const arquivoEnv = fileURLToPath(new URL('../.env', import.meta.url));
if (existsSync(arquivoEnv)) process.loadEnvFile(arquivoEnv);

const baseUrl = process.env.PORTFOLIO_API_URL || 'https://www.andreruperto.dev';
const chave = process.env.PORTFOLIO_CARDS_KEY;
if (!chave) console.error('[portfolio-cards] sem PORTFOLIO_CARDS_KEY: só as ferramentas de leitura vão funcionar.');

const servidor = new McpServer({ name: 'portfolio-cards', version: '1.0.0' });
registrar(servidor, criarApi({ baseUrl, chave }));
await servidor.connect(new StdioServerTransport());
