// express.json() (body-parser 1.x) rejects bodies sent with `Content-Encoding: br` with a 415 and a
// stack trace in the logs. This middleware decompresses Brotli JSON first and leaves `req.body` ready,
// so body-parser skips the request (it checks `req._body`). Other encodings pass through untouched.
import { createBrotliDecompress } from 'zlib';

export function brotliJson({ limit = 1024 * 1024 } = {}) {
  return (req, res, next) => {
    const encoding = String(req.headers['content-encoding'] || '').trim().toLowerCase();
    if (encoding !== 'br') return next();

    const type = String(req.headers['content-type'] || '').toLowerCase();
    if (!type.includes('json')) return next();

    const chunks = [];
    let size = 0;
    let finished = false;
    const fail = (status, message) => {
      if (finished) return;
      finished = true;
      res.status(status).json({ error: message });
    };

    const decompress = createBrotliDecompress();
    decompress.on('data', (chunk) => {
      size += chunk.length;
      if (size > limit) {
        decompress.destroy();
        req.unpipe(decompress);
        fail(413, 'Corpo da requisição muito grande');
        return;
      }
      chunks.push(chunk);
    });
    decompress.on('error', () => fail(400, 'Corpo comprimido inválido'));
    decompress.on('end', () => {
      if (finished) return;
      finished = true;
      const text = Buffer.concat(chunks).toString('utf8');
      try {
        req.body = text.length ? JSON.parse(text) : {};
      } catch {
        res.status(400).json({ error: 'JSON inválido' });
        return;
      }
      req._body = true;
      delete req.headers['content-encoding'];
      next();
    });

    req.pipe(decompress);
  };
}
