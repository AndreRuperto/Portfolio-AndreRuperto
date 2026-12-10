// Imagem do card enviada pronta (captura feita no PC pelo MCP, ou arquivo escolhido no admin).
// Antes o servidor abria o Chrome para capturar o site, mas o Chrome não cabe na memória do serviço no
// Railway (~180 MB): era morto por falta de memória e deixava processos órfãos. Aqui só entra o sharp.
import path from 'path';
import sharp from 'sharp';
import { converterParaWebp, gerarMiniatura, nomeDaMiniatura } from './imagens.js';

export const TIPOS_ACEITOS = ['image/png', 'image/jpeg', 'image/webp'];
export const TAMANHO_MAXIMO = '15mb';
const FORMATOS = new Set(['png', 'jpeg', 'webp']);
const LARGURA_MINIMA = 600;

const erroDeValidacao = (mensagem) => Object.assign(new Error(mensagem), { validacao: true });

/** Valida, converte para WebP e gera a miniatura. Devolve os caminhos públicos. */
export async function salvarImagemDoProjeto({ buffer, id, uploadsDir }) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw erroDeValidacao(`Envie a imagem no corpo do pedido (${TIPOS_ACEITOS.join(', ')}).`);
  }
  let meta;
  try {
    meta = await sharp(buffer, { limitInputPixels: false }).metadata();
  } catch {
    throw erroDeValidacao('O arquivo enviado não é uma imagem válida.');
  }
  if (!FORMATOS.has(meta.format)) throw erroDeValidacao(`Formato ${meta.format} não aceito; use PNG, JPEG ou WebP.`);
  if (meta.width < LARGURA_MINIMA) {
    throw erroDeValidacao(`A imagem tem ${meta.width} px de largura; o mínimo é ${LARGURA_MINIMA} (capture a 1280).`);
  }

  const image = `/uploads/site-project-${id}.webp`;
  const destino = path.join(uploadsDir, path.basename(image));
  await converterParaWebp(buffer, destino);
  // A miniatura sai do que chegou, e não do arquivo recém-gravado (que o sharp poderia ler de um cache antigo).
  await gerarMiniatura(buffer, path.join(uploadsDir, nomeDaMiniatura(image)));
  return { image, thumbnail: `/uploads/${nomeDaMiniatura(image)}` };
}
