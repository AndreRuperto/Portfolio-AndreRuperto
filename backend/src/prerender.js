// Home com os projetos já no HTML: o React lê a lista de um <script type="application/json"> em vez de esperar
// o fetch da API, e buscadores e prévias de link recebem a lista (JSON-LD ItemList e <noscript>) sem rodar JS.
const SITE = 'https://www.andreruperto.dev';

const escaparHtml = (t) => String(t)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// JSON dentro de <script>: "<" vira o escape unicode, para nenhum texto do banco fechar a tag (</script>) nem abrir comentário.
const jsonNoScript = (valor) => JSON.stringify(valor).replace(/</g, '\\u003c');

const absoluta = (url) => (url && url.startsWith('/') ? `${SITE}${url}` : url);

function itemList(projetos) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Projetos de André Ruperto',
    itemListElement: projetos.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'CreativeWork',
        name: p.title,
        description: p.description,
        ...(p.image ? { image: absoluta(p.image) } : {}),
        ...(p.links?.[0]?.url ? { url: absoluta(p.links[0].url) } : {}),
        ...(p.tags?.length ? { keywords: p.tags.join(', ') } : {}),
        author: { '@type': 'Person', name: 'André Ruperto' },
      },
    })),
  };
}

function listaNoscript(projetos) {
  const itens = projetos.map((p) => {
    const links = (p.links || [])
      .filter((l) => l?.url && l?.label)
      .map((l) => `<a href="${escaparHtml(l.url)}">${escaparHtml(l.label)}</a>`)
      .join(' · ');
    return `<li><h3>${escaparHtml(p.title)}</h3><p>${escaparHtml(p.description)}</p>${links ? `<p>${links}</p>` : ''}</li>`;
  });
  return `<noscript><section><h2>Projetos</h2><ul>${itens.join('')}</ul></section></noscript>`;
}

/** Devolve o HTML da home com os projetos embutidos. */
export function homeComProjetos(html, projetos) {
  const blocos = [
    `<script id="projetos-iniciais" type="application/json">${jsonNoScript(projetos)}</script>`,
    `<script type="application/ld+json">${jsonNoScript(itemList(projetos))}</script>`,
    listaNoscript(projetos),
  ].join('\n    ');
  return html.replace('</body>', `    ${blocos}\n  </body>`);
}

/** Cache curto da lista da home, para não ir ao banco a cada visita. As rotas de escrita chamam `esquecer`. */
export function cacheDeProjetos(buscar, { ttlMs = 60_000, agora = () => Date.now() } = {}) {
  let valor = null;
  let validoAte = 0;
  return {
    async obter() {
      if (valor && agora() < validoAte) return valor;
      valor = await buscar();
      validoAte = agora() + ttlMs;
      return valor;
    },
    esquecer() {
      valor = null;
      validoAte = 0;
    },
  };
}
