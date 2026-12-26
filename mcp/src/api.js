// Cliente da API de projetos do portfólio (backend/src/server.js). Toda resposta de erro vira um ErroApi com uma
// mensagem que o Claude pode repetir ao André sem precisar interpretar status HTTP.

export class ErroApi extends Error {
  constructor(mensagem, status = null) {
    super(mensagem);
    this.name = 'ErroApi';
    this.status = status;
  }
}

function mensagemDeErro(status, corpo) {
  const detalhes = Array.isArray(corpo?.detalhes) ? `: ${corpo.detalhes.join('; ')}` : '';
  switch (status) {
    case 400:
      return `O servidor recusou o pedido (${corpo?.error ?? 'dados inválidos'})${detalhes}`;
    case 401:
      return 'A chave de serviço foi recusada. Confira PORTFOLIO_CARDS_KEY no mcp/.env e CARDS_API_KEY_SHA256 no Railway (rode "npm run gerar-chave" na pasta mcp).';
    case 413:
      return 'A imagem passou do limite de 15 MB; capture só o topo da página (pagina_inteira: false).';
    case 404:
      return corpo?.error ?? 'Card não encontrado';
    case 409:
      return `${corpo?.error ?? 'Já existe um projeto com esse slug'}. Escolha outro slug (listar_cards mostra os que já existem); nada foi salvo.`;
    case 429:
      return corpo?.error ?? 'Muitas tentativas seguidas; espere 15 minutos.';
    default:
      return `O servidor respondeu ${status}${corpo?.error ? ` (${corpo.error})` : ''}`;
  }
}

export function criarApi({ baseUrl, chave, fetch = globalThis.fetch, timeoutMs = 90_000 }) {
  const raiz = baseUrl.replace(/\/+$/, '');

  async function pedir(metodo, caminho, corpo, tipo = 'application/json') {
    if (metodo !== 'GET' && !chave) {
      throw new ErroApi('Falta a chave de serviço: rode "npm run gerar-chave" na pasta mcp e ponha o hash no Railway.');
    }
    let resposta;
    try {
      resposta = await fetch(`${raiz}${caminho}`, {
        method: metodo,
        headers: {
          Accept: 'application/json',
          ...(corpo !== undefined ? { 'Content-Type': tipo } : {}),
          ...(chave ? { 'X-Api-Key': chave } : {}),
        },
        body: corpo === undefined ? undefined : Buffer.isBuffer(corpo) ? corpo : JSON.stringify(corpo),
        redirect: 'error', // um 301 trocaria o POST por GET em silêncio; melhor falhar e corrigir a URL
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (erro) {
      const motivo = erro?.name === 'TimeoutError' ? `sem resposta em ${timeoutMs / 1000} s` : (erro?.cause?.code ?? erro?.message);
      throw new ErroApi(`Não consegui falar com ${raiz} (${motivo}). Confira PORTFOLIO_API_URL.`);
    }
    let dados = null;
    const texto = await resposta.text();
    if (texto) {
      try { dados = JSON.parse(texto); } catch { dados = null; }
    }
    if (!resposta.ok) throw new ErroApi(mensagemDeErro(resposta.status, dados), resposta.status);
    return dados;
  }

  return {
    // Com a chave, a lista inclui os rascunhos (published = false), que o site não mostra.
    listar: () => pedir('GET', chave ? '/api/projects/todos' : '/api/projects'),
    criar: (card) => pedir('POST', '/api/projects', card),
    editar: (id, campos) => pedir('PUT', `/api/projects/${id}`, campos),
    reordenar: (items) => pedir('PUT', '/api/projects/reorder', { items }),
    enviarImagem: (id, imagem, tipo) => pedir('PUT', `/api/projects/${id}/imagem`, imagem, tipo),
  };
}
