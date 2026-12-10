import { createHash, timingSafeEqual } from 'crypto';

// Chave de serviço do servidor MCP dos cards (mcp/). Só o SHA-256 dela fica no servidor
// (CARDS_API_KEY_SHA256); sem a variável, nenhuma chave é aceita. Vale só nas rotas de escrita de projetos:
// quem usa é o middleware abaixo, aplicado nelas, e não o authMiddleware do resto do admin.

const HEX_SHA256 = /^[0-9a-f]{64}$/i;

export function chaveServicoValida(chave, hashEsperado) {
  if (typeof chave !== 'string' || chave.length === 0) return false;
  if (typeof hashEsperado !== 'string' || !HEX_SHA256.test(hashEsperado)) return false;
  const recebido = createHash('sha256').update(chave).digest();
  return timingSafeEqual(recebido, Buffer.from(hashEsperado, 'hex'));
}

/**
 * Middleware das rotas de cards: com X-Api-Key, decide só pela chave (errada → 401, sem tentar o JWT);
 * sem ela, segue o login normal do admin.
 */
export function criarAutenticacaoDeCards({ jwtMiddleware, env = process.env }) {
  return (req, res, next) => {
    const chave = req.headers['x-api-key'];
    if (chave === undefined) return jwtMiddleware(req, res, next);
    if (!chaveServicoValida(chave, env.CARDS_API_KEY_SHA256)) {
      return res.status(401).json({ error: 'Chave de serviço inválida' });
    }
    req.userId = 'mcp-cards';
    return next();
  };
}
