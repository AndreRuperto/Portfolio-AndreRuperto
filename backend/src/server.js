// backend/src/server.js
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { existsSync, mkdirSync, readFileSync } from 'fs';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import { Resend } from 'resend';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { brotliJson } from './brotliJson.js';
import { servirPreComprimido, enviarHtml } from './precomprimido.js';
import { paginaPara, pareceArquivo, sitemap, urlComWww, destinoMovido } from './paginas.js';
import { credenciaisValidas } from './credenciais.js';
import { criarAutenticacaoDeCards } from './chaveServico.js';
import { idValido, naoEncontrado, validarProjeto, validarReordenacao, repetido } from './validacaoProjeto.js';
import { converterParaWebp, gerarMiniatura, nomeDaMiniatura } from './imagens.js';
import { salvarImagemDoProjeto, TAMANHO_MAXIMO, TIPOS_ACEITOS } from './uploadImagem.js';
import { periodoValido, resumoDeVisitas, visitaDoPedido } from './visitas.js';
import { cacheDeProjetos, homeComProjetos } from './prerender.js';
import { buildConfirmationEmail, buildNotificationEmail } from './emailsContato.js';
import { criarRotaDeContato, criarTetoDiario, limiteDiario } from './contato.js';

// Carrega o .env correto baseado no NODE_ENV
const envFile = process.env.NODE_ENV === 'production' ? '.env.production' : '.env';
dotenv.config({ path: envFile });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const prisma = new PrismaClient();
const resend = new Resend(process.env.RESEND_API_KEY);

app.set('trust proxy', 1);
app.use((req, res, next) => {
  const destino = urlComWww(req.headers.host, req.originalUrl);
  if (destino && (req.method === 'GET' || req.method === 'HEAD')) return res.redirect(301, destino);
  const movido = destinoMovido(req.path);
  if (movido && (req.method === 'GET' || req.method === 'HEAD')) return res.redirect(301, movido);
  next();
});
app.use(cors());
app.use(brotliJson({ limit: 1024 * 1024 }));
app.use(express.json({ limit: '1mb' }));

// Rate limiters
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 5,
  message: { error: 'Muitas tentativas de login. Tente novamente em 15 minutos.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Erros da chave de serviço do MCP dos cards: só conta pedidos com X-Api-Key que deram errado.
const chaveLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  skip: (req) => req.headers['x-api-key'] === undefined,
  skipSuccessfulRequests: true,
  message: { error: 'Muitas tentativas com a chave de serviço. Tente novamente em 15 minutos.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hora
  max: 5,
  message: { error: 'Muitas mensagens enviadas. Tente novamente mais tarde.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const visitasLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
});

// Middleware de autenticação
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const queryToken = req.query.token;

  const token = authHeader ? authHeader.replace('Bearer ', '') : queryToken;

  if (!token) {
    return res.status(401).json({ error: 'Token não fornecido' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Token inválido' });
  }
};

// Rotas de escrita dos cards: login do admin ou chave de serviço do MCP (mcp/).
const authCards = [chaveLimiter, criarAutenticacaoDeCards({ jwtMiddleware: authMiddleware })];

// Auth Routes
app.post('/api/auth/login', loginLimiter, (req, res) => {
  const { username, password } = req.body;

  if (credenciaisValidas(username, password)) {
    const token = jwt.sign(
      { id: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({ token, success: true });
  } else {
    res.status(401).json({ error: 'Usuário ou senha incorretos' });
  }
});

// Admin Routes - Email Preview
app.get('/api/admin/email-preview/notification', authMiddleware, (req, res) => {
  const sampleData = {
    name: 'João Silva',
    email: 'joao@exemplo.com',
    subject: 'Orçamento para Desenvolvimento Web',
    message: 'Olá André,\n\nGostaria de conversar sobre um projeto de desenvolvimento web para minha empresa.\n\nO projeto envolve criar uma plataforma de e-commerce completa.\n\nAguardo seu retorno!'
  };

  res.send(buildNotificationEmail(sampleData));
});

app.get('/api/admin/email-preview/confirmation', authMiddleware, (req, res) => {
  res.send(buildConfirmationEmail());
});

// API Routes
// O site só vê os publicados; rascunhos (published = false) aparecem só para o admin e o MCP, em /api/projects/todos.
const listarProjetos = async ({ comRascunhos = false } = {}) =>
  (await prisma.project.findMany({ where: comRascunhos ? {} : { published: true }, orderBy: { order: 'asc' } })).map(comMiniatura);
// Lista usada para pré-renderizar a home; as rotas de escrita esquecem o cache.
const projetosDaHome = cacheDeProjetos(() => listarProjetos());

app.get('/api/projects', async (req, res) => {
  try {
    res.json(await listarProjetos());
  } catch (error) {
    console.error('Erro ao buscar projetos:', error);
    res.status(500).json({ error: 'Erro ao buscar projetos' });
  }
});

app.get('/api/projects/todos', authCards, async (req, res) => {
  try {
    res.json(await listarProjetos({ comRascunhos: true }));
  } catch (error) {
    console.error('Erro ao buscar projetos:', error);
    res.status(500).json({ error: 'Erro ao buscar projetos' });
  }
});

app.post('/api/projects', authCards, async (req, res) => {
  const { data, erros } = validarProjeto(req.body);
  if (erros) return res.status(400).json({ error: 'Projeto inválido', detalhes: erros });
  try {
    const project = await prisma.project.create({ data });
    projetosDaHome.esquecer();
    res.status(201).json(project);
  } catch (error) {
    if (repetido(error)) return res.status(409).json({ error: 'Já existe um projeto com esse slug' });
    console.error('Erro ao criar projeto:', error);
    res.status(500).json({ error: 'Erro ao criar projeto' });
  }
});

app.put('/api/projects/reorder', authCards, async (req, res) => {
  const { items, erros } = validarReordenacao(req.body);
  if (erros) return res.status(400).json({ error: 'Reordenação inválida', detalhes: erros });
  try {
    // Uma transação: ou todos mudam de posição, ou nenhum (antes, um id errado deixava a ordem pela metade).
    await prisma.$transaction(items.map(({ id, order }) => prisma.project.update({ where: { id }, data: { order } })));
    projetosDaHome.esquecer();
    res.json({ success: true });
  } catch (error) {
    if (naoEncontrado(error)) return res.status(404).json({ error: 'Algum projeto da lista não existe; nada foi alterado' });
    console.error('Erro ao reordenar:', error);
    res.status(500).json({ error: 'Erro ao reordenar projetos' });
  }
});

app.put('/api/projects/:id', authCards, async (req, res) => {
  const id = idValido(req.params.id);
  if (!id) return res.status(400).json({ error: 'ID do projeto inválido' });
  const { data, erros } = validarProjeto(req.body, { parcial: true });
  if (erros) return res.status(400).json({ error: 'Projeto inválido', detalhes: erros });
  try {
    const project = await prisma.project.update({ where: { id }, data });
    projetosDaHome.esquecer();
    res.json(project);
  } catch (error) {
    if (naoEncontrado(error)) return res.status(404).json({ error: 'Projeto não encontrado' });
    if (repetido(error)) return res.status(409).json({ error: 'Já existe um projeto com esse slug' });
    console.error('Erro ao atualizar projeto:', error);
    res.status(500).json({ error: 'Erro ao atualizar projeto' });
  }
});

app.delete('/api/projects/:id', authMiddleware, async (req, res) => {
  const id = idValido(req.params.id);
  if (!id) return res.status(400).json({ error: 'ID do projeto inválido' });
  try {
    await prisma.project.delete({ where: { id } });
    projetosDaHome.esquecer();
    res.json({ message: 'Projeto deletado' });
  } catch (error) {
    if (naoEncontrado(error)) return res.status(404).json({ error: 'Projeto não encontrado' });
    console.error('Erro ao deletar projeto:', error);
    res.status(500).json({ error: 'Erro ao deletar projeto' });
  }
});


// Imagem do card enviada pronta: o MCP captura o site no PC (mcp/src/captura.js) e o admin envia um arquivo.
// O servidor não abre mais o Chrome: ele não cabia na memória do serviço no Railway.
app.put(
  '/api/projects/:id/imagem',
  authCards,
  express.raw({ type: TIPOS_ACEITOS, limit: TAMANHO_MAXIMO }),
  async (req, res) => {
    const id = idValido(req.params.id);
    if (!id) return res.status(400).json({ error: 'ID do projeto inválido' });
    if (!TIPOS_ACEITOS.includes(req.headers['content-type']?.split(';')[0].trim())) {
      return res.status(415).json({ error: `Envie a imagem como ${TIPOS_ACEITOS.join(', ')}` });
    }
    try {
      if (!(await prisma.project.findUnique({ where: { id }, select: { id: true } }))) {
        return res.status(404).json({ error: 'Projeto não encontrado' });
      }
      const caminhos = await salvarImagemDoProjeto({ buffer: req.body, id, uploadsDir });
      await prisma.project.update({ where: { id }, data: { image: caminhos.image } });
      projetosDaHome.esquecer();
      res.json({ success: true, ...caminhos });
    } catch (error) {
      if (error.validacao) return res.status(400).json({ error: error.message });
      console.error('Erro ao salvar a imagem do projeto:', error);
      res.status(500).json({ error: 'Erro ao salvar a imagem do projeto' });
    }
  },
);


// Visitas: o site avisa cada página aberta e clique importante (src/lib/visitas.ts). Responde 204 sempre, também
// quando descarta, para o visitante nunca ver erro por causa da contagem.
app.post('/api/visitas', visitasLimiter, async (req, res) => {
  const data = visitaDoPedido(req.body, req.headers);
  if (data) {
    try {
      await prisma.visita.create({ data });
    } catch (error) {
      console.error('Erro ao registrar a visita:', error);
    }
  }
  res.status(204).end();
});

app.get('/api/admin/visitas', authMiddleware, async (req, res) => {
  try {
    res.set('Cache-Control', 'no-store').json(await resumoDeVisitas(prisma, periodoValido(req.query.dias)));
  } catch (error) {
    console.error('Erro ao montar o painel de visitas:', error);
    res.status(500).json({ error: 'Erro ao buscar as visitas' });
  }
});

// Formulário de contato: limite por IP (contactLimiter) e teto diário somando todo mundo (contato.js).
app.post('/api/contact', contactLimiter, criarRotaDeContato({
  enviarEmail: (email) => resend.emails.send(email),
  teto: criarTetoDiario(limiteDiario(process.env.CONTACT_DAILY_LIMIT)),
}));

// Serve uploaded screenshots (persisted volume)
// UPLOADS_DIR permite rodar o modo produção fora do Railway (teste local) sem criar /app/uploads na raiz do disco.
const uploadsDir = process.env.UPLOADS_DIR || (process.env.NODE_ENV === 'production'
  ? '/app/uploads'
  : path.join(__dirname, '../../public/uploads'));
mkdirSync(uploadsDir, { recursive: true });
app.use('/uploads', express.static(uploadsDir));

app.get('/sitemap.xml', (req, res) => res.set('Cache-Control', 'public, max-age=3600').type('application/xml').send(sitemap()));

// Serve static files from React build (only in production)
if (process.env.NODE_ENV === 'production') {
  const distDir = path.join(__dirname, '../dist');
  // Arquivos com hash no nome (/assets) nunca mudam: cache de 1 ano. O resto revalida a cada hora.
  // Antes do static: a versão .br gerada no build, para quem aceita Brotli (cerca de 20% menor que o gzip).
  app.use('/assets', servirPreComprimido(path.join(distDir, 'assets'), {
    cacheControl: 'public, max-age=31536000, immutable',
  }));
  app.use(express.static(distDir, {
    index: false,
    setHeaders: (res, arquivo) => {
      if (arquivo.includes(`${path.sep}assets${path.sep}`)) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      else res.setHeader('Cache-Control', 'public, max-age=3600');
    },
  }));

  const indexHtml = readFileSync(path.join(distDir, 'index.html'), 'utf8');
  app.get('*', async (req, res) => {
    if (pareceArquivo(req.path)) return res.status(404).type('text').send('Arquivo não encontrado');
    let { status, html } = paginaPara(req.path, indexHtml);
    if (req.path === '/') {
      // Se o banco falhar, a home sai sem a lista e o React busca pela API, como antes.
      try {
        html = homeComProjetos(html, await projetosDaHome.obter());
      } catch (error) {
        console.error('Erro ao pré-renderizar os projetos da home:', error);
      }
    }
    enviarHtml(req, res, status, html);
  });
}

// Imagens dos projetos, uma vez depois que o servidor sobe (com o sharp, sem Chrome):
// - PNG antigo (capturas em /public ou no volume) vira WebP no volume, e o projeto passa a apontar para ele;
// - cada imagem ganha a miniatura do card (mini-*.webp no volume), que a API devolve em `thumbnail`.
// O que já existe é pulado, então os reinícios seguintes não fazem nada.
// Antes isso usava o Chrome do Puppeteer com a imagem num data URL, e o Chrome caía (ConnectionClosedError).
async function prepararImagensDosProjetos() {
  const publicDir = process.env.NODE_ENV === 'production'
    ? path.join(__dirname, '../dist')
    : path.join(__dirname, '../../public');
  const projects = await prisma.project.findMany({ where: { image: { not: null } } });

  for (const project of projects) {
    try {
      const arquivo = (imagem) => imagem.startsWith('/uploads/')
        ? path.join(uploadsDir, path.basename(imagem))
        : path.join(publicDir, imagem);
      let imagem = project.image;
      if (!existsSync(arquivo(imagem))) {
        console.warn(`Imagem não encontrada para o projeto ${project.id}: ${imagem}`);
        continue;
      }

      if (imagem.toLowerCase().endsWith('.png')) {
        const fileName = path.basename(imagem, path.extname(imagem)) + '.webp';
        await converterParaWebp(arquivo(imagem), path.join(uploadsDir, fileName));
        imagem = `/uploads/${fileName}`;
        await prisma.project.update({ where: { id: project.id }, data: { image: imagem } });
        console.log(`✓ Imagem do projeto ${project.id} convertida para WebP (${fileName})`);
      }

      const mini = path.join(uploadsDir, nomeDaMiniatura(imagem));
      if (!existsSync(mini)) {
        await gerarMiniatura(arquivo(imagem), mini);
        console.log(`✓ Miniatura do projeto ${project.id} (${path.basename(mini)})`);
      }
    } catch (error) {
      console.error(`Erro ao preparar a imagem do projeto ${project.id}:`, error);
    }
  }
  projetosDaHome.esquecer();
}

/** Projeto com a miniatura do card, quando ela já existe no volume. */
function comMiniatura(project) {
  if (!project.image) return { ...project, thumbnail: null };
  const nome = nomeDaMiniatura(project.image);
  return { ...project, thumbnail: existsSync(path.join(uploadsDir, nome)) ? `/uploads/${nome}` : null };
}

const PORT = process.env.PORT || 3001;
const ENV = process.env.NODE_ENV || 'development';

const server = app.listen(PORT, () => {
  console.log(`\n✓ Server running on port ${PORT} (${ENV})`);
  console.log(`✓ API: http://localhost:${PORT}/api`);
  console.log(`✓ Frontend: http://localhost:${PORT}\n`);
  prepararImagensDosProjetos().catch((error) => console.error('Erro ao preparar as imagens dos projetos:', error));
});

// On every deploy Railway stops the old container with SIGTERM. Without a handler Node dies from the
// signal, exits non-zero and Railway reports the old deployment as "crashed". Close cleanly instead.
let shuttingDown = false;
function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`${signal} recebido, encerrando o servidor...`);
  const forceExit = setTimeout(() => process.exit(0), 10_000);
  forceExit.unref();
  server.close(() => {
    prisma.$disconnect().finally(() => process.exit(0));
  });
  server.closeIdleConnections?.();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
