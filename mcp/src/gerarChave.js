// Cria a chave de serviço e grava no mcp/.env (fora do Git). Na tela sai só o SHA-256, que é o que vai para a
// variável CARDS_API_KEY_SHA256 do serviço no Railway. Com --nova, troca uma chave que já existe.
import { createHash, randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const arquivo = fileURLToPath(new URL('../.env', import.meta.url));
const atual = existsSync(arquivo) ? readFileSync(arquivo, 'utf8') : '';
const linha = /^PORTFOLIO_CARDS_KEY=(.*)$/m;

let chave = atual.match(linha)?.[1]?.trim();
if (chave && !process.argv.includes('--nova')) {
  console.log('Já existe uma chave no mcp/.env (use --nova para trocar). Hash dela:');
} else {
  chave = randomBytes(32).toString('base64url');
  const novo = linha.test(atual)
    ? atual.replace(linha, `PORTFOLIO_CARDS_KEY=${chave}`)
    : `${atual}${atual && !atual.endsWith('\n') ? '\n' : ''}PORTFOLIO_CARDS_KEY=${chave}\n`;
  writeFileSync(arquivo, novo, { mode: 0o600 });
  console.log('Chave nova gravada no mcp/.env. Ponha este hash no Railway:');
}
console.log(`CARDS_API_KEY_SHA256=${createHash('sha256').update(chave).digest('hex')}`);
