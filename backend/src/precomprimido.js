// Entrega a versão Brotli pré-comprimida (arquivo.br, gerada no build por scripts/comprimir-dist.mjs)
// quando o navegador manda `Accept-Encoding: br`. Sem br aceito, ou sem o .br, segue para o express.static.
import { existsSync } from 'fs';
import path from 'path';

const TIPOS = {
  '.js': 'application/javascript; charset=UTF-8',
  '.mjs': 'application/javascript; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=UTF-8',
  '.txt': 'text/plain; charset=UTF-8',
};

export function aceitaBrotli(cabecalho) {
  return String(cabecalho || '')
    .split(',')
    .map((parte) => parte.trim().toLowerCase().split(';'))
    .some(([codificacao, ...params]) => codificacao === 'br' && !params.some((p) => /^\s*q=0(\.0*)?\s*$/.test(p)));
}

export function servirPreComprimido(raiz, { cacheControl } = {}) {
  const base = path.resolve(raiz);
  return (req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    const tipo = TIPOS[path.extname(req.path).toLowerCase()];
    if (!tipo) return next();
    res.vary('Accept-Encoding');
    if (!aceitaBrotli(req.headers['accept-encoding'])) return next();

    let relativo;
    try {
      relativo = decodeURIComponent(req.path);
    } catch {
      return next();
    }
    const arquivo = path.resolve(base, `.${relativo}`);
    if (!arquivo.startsWith(base + path.sep)) return next(); // nada fora da pasta (../)
    const comprimido = `${arquivo}.br`;
    if (!existsSync(comprimido)) return next();

    res.set('Content-Encoding', 'br');
    res.type(tipo);
    if (cacheControl) res.set('Cache-Control', cacheControl);
    res.sendFile(comprimido, (erro) => {
      if (erro && !res.headersSent) next(erro);
    });
  };
}
