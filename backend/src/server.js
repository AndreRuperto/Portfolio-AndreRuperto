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
import { servirPreComprimido } from './precomprimido.js';
import { paginaPara, pareceArquivo, urlComWww, destinoMovido } from './paginas.js';
import { credenciaisValidas } from './credenciais.js';
import { criarAutenticacaoDeCards } from './chaveServico.js';
import { idValido, naoEncontrado, validarProjeto, validarReordenacao } from './validacaoProjeto.js';
import { converterParaWebp, gerarMiniatura, nomeDaMiniatura } from './imagens.js';
import { cacheDeProjetos, homeComProjetos } from './prerender.js';

// Carrega o .env correto baseado no NODE_ENV
const envFile = process.env.NODE_ENV === 'production' ? '.env.production' : '.env';
dotenv.config({ path: envFile });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// WebP quality for project screenshots.
const SCREENSHOT_QUALITY = 78;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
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

// HTML escape para prevenir XSS em templates de email
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Validação de email
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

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

// Email Templates
function buildNotificationEmail({ name, email, subject, message }) {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeSubject = escapeHtml(subject);
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br>');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; background-color: #110F0D; font-family: 'Sora', 'Segoe UI', Roboto, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #110F0D; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width: 600px; width: 100%;">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #F97316, #E8553A); padding: 32px 40px; border-radius: 16px 16px 0 0;">
              <h1 style="margin: 0; color: #110F0D; font-size: 22px; font-weight: 700;">Nova mensagem do portfolio</h1>
              <p style="margin: 8px 0 0; color: rgba(17,15,13,0.7); font-size: 14px;">Alguém entrou em contato pelo formulário</p>
            </td>
          </tr>
          <!-- Content -->
          <tr>
            <td style="background-color: #1A1715; padding: 32px 40px; border: 1px solid #332D29; border-top: none;">
              <!-- Nome -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
                <tr>
                  <td style="color: #F97316; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 1.5px; padding-bottom: 8px;">Nome</td>
                </tr>
                <tr>
                  <td style="color: #FAF8F6; font-size: 16px; padding: 14px 16px; background-color: #252019; border-radius: 10px; border-left: 3px solid #F97316;">${safeName}</td>
                </tr>
              </table>
              <!-- Email -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
                <tr>
                  <td style="color: #F97316; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 1.5px; padding-bottom: 8px;">Email</td>
                </tr>
                <tr>
                  <td style="padding: 14px 16px; background-color: #252019; border-radius: 10px; border-left: 3px solid #F97316;">
                    <a href="mailto:${safeEmail}" style="color: #F97316; text-decoration: none; font-size: 16px;">${safeEmail}</a>
                  </td>
                </tr>
              </table>
              <!-- Assunto -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
                <tr>
                  <td style="color: #F97316; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 1.5px; padding-bottom: 8px;">Assunto</td>
                </tr>
                <tr>
                  <td style="color: #FAF8F6; font-size: 16px; padding: 14px 16px; background-color: #252019; border-radius: 10px; border-left: 3px solid #F97316;">${safeSubject}</td>
                </tr>
              </table>
              <!-- Mensagem -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="color: #F97316; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 1.5px; padding-bottom: 8px;">Mensagem</td>
                </tr>
                <tr>
                  <td style="color: #FAF8F6; font-size: 15px; line-height: 1.7; padding: 16px; background-color: #252019; border-radius: 10px; border-left: 3px solid #F97316;">${safeMessage}</td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background-color: #1A1715; padding: 20px 40px; border: 1px solid #332D29; border-top: none; border-radius: 0 0 16px 16px; text-align: center;">
              <p style="margin: 0; color: #948C86; font-size: 12px;">Enviado pelo formulário de contato &middot; <a href="https://andreruperto.dev" style="color: #F97316; text-decoration: none;">andreruperto.dev</a></p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildConfirmationEmail({ name, subject, message }) {
  const safeName = escapeHtml(name);
  const safeSubject = escapeHtml(subject);
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br>');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; background-color: #110F0D; font-family: 'Sora', 'Segoe UI', Roboto, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #110F0D; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width: 600px; width: 100%;">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #F97316, #E8553A); padding: 40px; border-radius: 16px 16px 0 0; text-align: center;">
              <h1 style="margin: 0; color: #110F0D; font-size: 24px; font-weight: 700;">Mensagem recebida!</h1>
              <p style="margin: 8px 0 0; color: rgba(17,15,13,0.7); font-size: 14px;">Vou te responder em breve</p>
            </td>
          </tr>
          <!-- Content -->
          <tr>
            <td style="background-color: #1A1715; padding: 36px 40px; border: 1px solid #332D29; border-top: none;">
              <p style="color: #FAF8F6; font-size: 16px; line-height: 1.7; margin: 0 0 20px;">
                E aí, <strong>${safeName}</strong>!
              </p>
              <p style="color: #C4BBB3; font-size: 15px; line-height: 1.7; margin: 0 0 20px;">
                Recebi sua mensagem sobre "<strong style="color: #FAF8F6;">${safeSubject}</strong>" e vou te responder em até <strong style="color: #F97316;">24 horas</strong>.
              </p>

              <!-- Resumo -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin: 28px 0;">
                <tr>
                  <td style="color: #F97316; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 1.5px; padding-bottom: 8px;">Sua mensagem</td>
                </tr>
                <tr>
                  <td style="color: #948C86; font-size: 14px; line-height: 1.7; padding: 16px; background-color: #252019; border-radius: 10px; border-left: 3px solid #F97316;">${safeMessage}</td>
                </tr>
              </table>

              <p style="color: #C4BBB3; font-size: 15px; line-height: 1.7; margin: 0 0 28px;">
                Enquanto isso, dá uma olhada nos meus projetos no portfolio. Quem sabe a gente não constrói algo incrível juntos!
              </p>

              <!-- CTA Button -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center">
                    <a href="https://andreruperto.dev" style="display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #F97316, #E8553A); color: #110F0D; text-decoration: none; border-radius: 10px; font-size: 14px; font-weight: 600;">Ver Portfolio</a>
                  </td>
                </tr>
              </table>

              <!-- Assinatura -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 36px; border-top: 1px solid #332D29; padding-top: 24px;">
                <tr>
                  <td>
                    <p style="margin: 0; color: #FAF8F6; font-size: 15px; font-weight: 600;">André Ruperto</p>
                    <p style="margin: 4px 0 0; color: #F97316; font-size: 13px;">Desenvolvedor Full Stack · Python, Node.js e React</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background-color: #1A1715; padding: 20px 40px; border: 1px solid #332D29; border-top: none; border-radius: 0 0 16px 16px; text-align: center;">
              <p style="margin: 0; color: #948C86; font-size: 12px;">
                <a href="https://andreruperto.dev" style="color: #F97316; text-decoration: none;">andreruperto.dev</a>
                &nbsp;&middot;&nbsp;
                <a href="mailto:contato@andreruperto.dev" style="color: #F97316; text-decoration: none;">contato@andreruperto.dev</a>
              </p>
              <p style="margin: 8px 0 0; color: #6B645E; font-size: 11px;">Este e um email automatico de confirmacao.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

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
  const sampleData = {
    name: 'João Silva',
    email: 'joao@exemplo.com',
    subject: 'Orçamento para Desenvolvimento Web',
    message: 'Olá André,\n\nGostaria de conversar sobre um projeto de desenvolvimento web para minha empresa.\n\nO projeto envolve criar uma plataforma de e-commerce completa.\n\nAguardo seu retorno!'
  };

  res.send(buildConfirmationEmail(sampleData));
});

// API Routes
const listarProjetos = async () => (await prisma.project.findMany({ orderBy: { order: 'asc' } })).map(comMiniatura);
// Lista usada para pré-renderizar a home; as rotas de escrita esquecem o cache.
const projetosDaHome = cacheDeProjetos(listarProjetos);

app.get('/api/projects', async (req, res) => {
  try {
    res.json(await listarProjetos());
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


app.post('/api/projects/:id/screenshot', authCards, async (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ error: 'URL é obrigatória' });
  }

  const id = idValido(req.params.id);

  if (!id) {
    return res.status(400).json({ error: 'ID do projeto inválido' });
  }

  const fileName = `site-project-${id}.webp`;
  const outputPath = path.join(uploadsDir, fileName);

  let browser;

  try {
    const { default: puppeteer } = await import('puppeteer');

    browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
      ],
    });

    const page = await browser.newPage();

    await page.setViewport({
      width: 1280,
      height: 720,
      deviceScaleFactor: 1,
    });

    await page.emulateMediaFeatures([
      { name: 'prefers-color-scheme', value: 'dark' },
    ]);

    // 1. Carrega a página
    await page.goto(url, {
      waitUntil: 'networkidle0',
      timeout: 60000,
    });

    // 2. Aguarda o carregamento das fontes
    await page.evaluate(async () => {
      await document.fonts.ready;
    });

    // 3. Percorre a página para ativar lazy loading
    await page.evaluate(async () => {
      const delay = ms =>
        new Promise(resolve => setTimeout(resolve, ms));

      const step = window.innerHeight;
      let previousHeight = 0;
      let currentHeight = document.body.scrollHeight;

      while (previousHeight !== currentHeight) {
        previousHeight = currentHeight;

        for (
          let position = 0;
          position < currentHeight;
          position += step
        ) {
          window.scrollTo(0, position);
          await delay(500);
        }

        currentHeight = document.body.scrollHeight;
      }

      window.scrollTo(0, 0);
    });

    // 4. Aguarda o carregamento das imagens
    await page.evaluate(async () => {
      const images = Array.from(document.images);

      await Promise.all(
        images.map(img => {
          if (img.complete) {
            return Promise.resolve();
          }

          return new Promise(resolve => {
            img.addEventListener('load', resolve, { once: true });
            img.addEventListener('error', resolve, { once: true });
          });
        })
      );
    });

    // 5. Aguarda a estabilização visual dos gráficos
    // (page.waitForTimeout não existe mais no Puppeteer 22+)
    await sleep(10000);

    // 6. Retorna ao topo
    await page.evaluate(() => {
      window.scrollTo(0, 0);
    });

    await sleep(1000);

    // 7. Captura o screenshot em WebP: a página inteira em PNG chegava a vários MB
    await page.screenshot({
      path: outputPath,
      fullPage: true,
      type: 'webp',
      quality: SCREENSHOT_QUALITY,
    });

    // 8. Miniatura do card (refeita a cada captura) e a imagem no banco
    const imagePath = `/uploads/${fileName}`;
    await gerarMiniatura(outputPath, path.join(uploadsDir, nomeDaMiniatura(imagePath)));

    await prisma.project.update({
      where: { id },
      data: { image: imagePath },
    });
    projetosDaHome.esquecer();

    res.json({
      success: true,
      image: imagePath,
      thumbnail: `/uploads/${nomeDaMiniatura(imagePath)}`,
    });

  } catch (error) {
    console.error('Erro ao capturar screenshot:', error);

    res.status(500).json({
      error: 'Erro ao capturar screenshot',
    });

  } finally {
    if (browser) {
      await browser.close();
    }
  }
});


// Contact form endpoint
app.post('/api/contact', contactLimiter, async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    // Validação
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: 'Todos os campos são obrigatórios' });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Email inválido' });
    }

    if (name.length > 100 || subject.length > 200 || message.length > 5000) {
      return res.status(400).json({ error: 'Um ou mais campos excedem o tamanho máximo permitido' });
    }

    // 1. Enviar email de notificação para você (André)
    const { data: notificationData, error: notificationError } = await resend.emails.send({
      from: 'Portfolio <contato@andreruperto.dev>',
      to: ['contato@andreruperto.dev'],
      replyTo: email,
      subject: `[Portfolio] ${subject}`,
      html: buildNotificationEmail({ name, email, subject, message })
    });

    if (notificationError) {
      console.error('Erro ao enviar email de notificação:', notificationError);
      return res.status(500).json({ error: 'Erro ao enviar mensagem' });
    }

    // 2. Enviar email de confirmação para quem enviou
    const { error: confirmationError } = await resend.emails.send({
      from: 'André Ruperto <contato@andreruperto.dev>',
      to: [email],
      subject: 'Recebi sua mensagem!',
      html: buildConfirmationEmail({ name, subject, message })
    });

    if (confirmationError) {
      console.error('Erro ao enviar email de confirmação:', confirmationError);
    }

    res.json({
      success: true,
      messageId: notificationData.id,
      confirmationSent: !confirmationError
    });
  } catch (error) {
    console.error('Erro ao processar contato:', error);
    res.status(500).json({ error: 'Erro ao enviar mensagem' });
  }
});

// Serve uploaded screenshots (persisted volume)
// UPLOADS_DIR permite rodar o modo produção fora do Railway (teste local) sem criar /app/uploads na raiz do disco.
const uploadsDir = process.env.UPLOADS_DIR || (process.env.NODE_ENV === 'production'
  ? '/app/uploads'
  : path.join(__dirname, '../../public/uploads'));
mkdirSync(uploadsDir, { recursive: true });
app.use('/uploads', express.static(uploadsDir));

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
    res.status(status).set('Cache-Control', 'no-cache').type('html').send(html);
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
