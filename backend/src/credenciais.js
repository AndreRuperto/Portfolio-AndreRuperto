import { createHash, timingSafeEqual } from 'crypto';

// Compara em tempo constante (hash antes, para os tamanhos baterem) e recusa se a variável não estiver definida:
// sem isso, um corpo sem username passaria quando ADMIN_USER faltasse (undefined === undefined).
const igual = (a, b) =>
  timingSafeEqual(createHash('sha256').update(String(a)).digest(), createHash('sha256').update(String(b)).digest());

export function credenciaisValidas(username, password, env = process.env) {
  const usuario = env.ADMIN_USER;
  const senha = env.ADMIN_PASSWORD;
  if (!usuario || !senha || typeof username !== 'string' || typeof password !== 'string') return false;
  const usuarioOk = igual(username, usuario);
  const senhaOk = igual(password, senha);
  return usuarioOk && senhaOk;
}
