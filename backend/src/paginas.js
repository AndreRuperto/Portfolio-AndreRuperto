// Metadados por rota da SPA: o HTML que o Google e as prévias de link leem já sai com o título,
// a descrição e o canonical da página certa, e rota que não existe responde 404 de verdade.
const SITE = 'https://www.andreruperto.dev';

const ROTAS = {
  '/': null, // usa o que já está no index.html
  '/servicos': {
    titulo: 'Sites com painel para o seu negócio | André Ruperto',
    descricao:
      'Sites sob medida, com painel para você editar o conteúdo sem mexer no código. Veja os trabalhos já entregues e o que os clientes dizem.',
    canonical: `${SITE}/servicos`,
  },
  '/estudo-de-caso/sistema-interno': {
    titulo: 'Estudo de caso: sistema interno de um escritório de advocacia | André Ruperto',
    descricao:
      'MySQL legado → Airflow (mais de 30 DAGs) → PostgreSQL com views materializadas: os KPIs passaram a atualizar a cada 2 minutos (depois 10, para poupar o banco), antes 30 min a 1 h. Arquitetura, decisões e o que eu faria diferente.',
    canonical: `${SITE}/estudo-de-caso/sistema-interno`,
  },
  '/estudo-de-caso/agregador-de-vagas': {
    titulo: 'Estudo de caso: Agregador de Vagas | André Ruperto',
    descricao:
      'Vagas de 27 fontes num lugar só, com nota de aderência explicável, duplicadas num cartão e IA em três provedores numa fila. Arquitetura em FastAPI, decisões registradas e o incidente da coleta parada.',
    canonical: `${SITE}/estudo-de-caso/agregador-de-vagas`,
  },
  '/estudo-de-caso/clareza-no-voto': {
    titulo: 'Estudo de caso: Clareza no Voto | André Ruperto',
    descricao:
      'Uma ficha pública de cada parlamentar, montada com dados abertos oficiais. Como descobri o sinal trocado nos gastos, o que mudou na importação e como confiro cada total com a fonte.',
    canonical: `${SITE}/estudo-de-caso/clareza-no-voto`,
  },
  '/estudo-de-caso/databola': {
    titulo: 'Estudo de caso: DataBola | André Ruperto',
    descricao:
      'Um modelo que calcula chances de resultado no futebol, testado em 4.452 jogos contra palpites simples, com a regra escrita antes e sete ideias descartadas.',
    canonical: `${SITE}/estudo-de-caso/databola`,
  },
  '/estudo-de-caso/segundo-cerebro': {
    titulo: 'Estudo de caso: Segundo cérebro | André Ruperto',
    descricao:
      'Uma memória só para Claude, ChatGPT e Codex. As IAs propõem mudanças nas notas, e a aprovação fica fora do chat. Decisões, testes e o que ainda não está resolvido.',
    canonical: `${SITE}/estudo-de-caso/segundo-cerebro`,
  },
  '/estudo-de-caso/hipotese-de-riemann': {
    titulo: 'Estudo de caso: Hipótese de Riemann no PC de casa | André Ruperto',
    descricao:
      'Como conferi num computador comum a prova formal da Hipótese de Riemann, escrita por outras pessoas: cada passo, os checadores, a comparação com o MIT e o que ficou de fora.',
    canonical: `${SITE}/estudo-de-caso/hipotese-de-riemann`,
  },
};

const NAO_ENCONTRADA = {
  titulo: 'Página não encontrada | André Ruperto',
  descricao: 'Esta página não existe. Veja os projetos de André Ruperto, desenvolvedor Full Stack com Python, Node.js e React.',
  canonical: null,
  noindex: true,
};

const escapar = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function aplicar(html, meta) {
  const titulo = escapar(meta.titulo);
  const descricao = escapar(meta.descricao);
  let saida = html
    .replace(/<title>[^<]*<\/title>/, `<title>${titulo}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${descricao}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${titulo}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${descricao}$2`)
    .replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${titulo}$2`)
    .replace(/(<meta name="twitter:description" content=")[^"]*(")/, `$1${descricao}$2`);
  if (meta.canonical) {
    saida = saida
      .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${meta.canonical}$2`)
      .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${meta.canonical}$2`);
  } else {
    saida = saida.replace(/\s*<link rel="canonical"[^>]*>/, '');
  }
  if (meta.noindex) saida = saida.replace('</head>', '    <meta name="robots" content="noindex" />\n  </head>');
  return saida;
}

const semBarraFinal = (caminho) => (caminho.length > 1 ? caminho.replace(/\/+$/, '') : caminho);

/** Rota pública do site sem a barra do fim, ou null se ela não existe. */
export function rotaConhecida(caminho) {
  const rota = semBarraFinal(caminho);
  return Object.hasOwn(ROTAS, rota) ? rota : null;
}

/** Devolve { status, html } para a rota pedida (caminho sem query string). */
export function paginaPara(caminho, html) {
  const rota = semBarraFinal(caminho);
  if (rota in ROTAS) return { status: 200, html: ROTAS[rota] ? aplicar(html, ROTAS[rota]) : html };
  if (rota.startsWith('/admin')) {
    return { status: 200, html: aplicar(html, { titulo: 'Admin | André Ruperto', descricao: 'Área restrita.', canonical: null, noindex: true }) };
  }
  return { status: 404, html: aplicar(html, NAO_ENCONTRADA) };
}

/** Sitemap com as rotas públicas: sai do mesmo mapa das páginas, então página nova entra sozinha. */
export function sitemap() {
  const urls = Object.keys(ROTAS).map((rota) => `  <url><loc>${SITE}${rota}</loc></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

/** Arquivo com extensão (ex.: /assets/x.js, /foto.png) que não existe não deve receber o HTML da SPA. */
// Endereços antigos que ainda circulam (links salvos, LinkedIn): levam ao arquivo atual em vez de servir a versão velha.
const MOVIDOS = {
  '/Curriculo-Andre-Ruperto.pdf': '/curriculo/Andre-Ruperto-Full-Stack.pdf',
};

/** Destino de um endereço que mudou de lugar, ou null. */
export const destinoMovido = (caminho) => MOVIDOS[caminho] ?? null;

export const pareceArquivo = (caminho) => /\.[a-z0-9]{1,8}$/i.test(caminho);

/**
 * O site responde com e sem www; o canonical aponta para www. Quem chega pelo domínio sem www vai para o
 * mesmo caminho com www (301), para não haver duas cópias da mesma página. Devolve a URL nova ou null.
 */
export function urlComWww(host, urlOriginal) {
  if ((host || '').split(':')[0].toLowerCase() !== 'andreruperto.dev') return null;
  return `${SITE}${urlOriginal}`;
}
