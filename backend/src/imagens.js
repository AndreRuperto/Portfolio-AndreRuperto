// Imagens dos projetos com o sharp (sem abrir o Chrome).
// - Capturas antigas em PNG pesam vários MB: viram WebP.
// - A captura tem 1280 px de largura e a página inteira, mas o card mostra só o topo, com ~440 px:
//   cada projeto ganha uma miniatura de 880×480 (2× para telas de alta densidade), com o recorte no topo.
import path from 'path';
import sharp from 'sharp';

// Sem o cache de arquivos do sharp: ele guarda a imagem pelo caminho, e a miniatura de um card que ganha imagem
// nova (mesmo nome, site-project-<id>.webp) saía da versão anterior. Também poupa memória num serviço de ~180 MB,
// onde uma conversão por vez basta.
sharp.cache(false);
sharp.concurrency(1);

// 82 e smartSubsample (cor mais fiel nas bordas): com 72/78 apareciam blocos no fundo escuro e em volta dos
// retratos com borda dourada (comparado no card do Cronomapa, 10/12/2026); a miniatura ganha só ~9 kB.
// Na imagem grande de 2880×1800 o smartSubsample sobe o gasto de um envio de ~29 MB para ~81 MB: com o limite
// antigo de 187,5 MB o servidor reiniciava; o limite do serviço no Railway subiu para 512 MB (10/12/2026).
export const QUALIDADE_WEBP = 82;
export const MINIATURA = { largura: 880, altura: 480, qualidade: 82 };
// O WebP aceita no máximo 16383 px de altura; capturas maiores são cortadas no fim.
export const ALTURA_MAXIMA = 16000;

/** Nome do arquivo da miniatura de uma imagem: /uploads/site-project-15.webp → mini-site-project-15.webp */
export function nomeDaMiniatura(imagem) {
  return `mini-${path.basename(imagem, path.extname(imagem))}.webp`;
}

/** Converte qualquer imagem para WebP, cortando no fim o que passar de ALTURA_MAXIMA. */
export async function converterParaWebp(origem, destino) {
  const { width, height } = await sharp(origem, { limitInputPixels: false }).metadata();
  let img = sharp(origem, { limitInputPixels: false });
  if (height > ALTURA_MAXIMA) img = img.extract({ left: 0, top: 0, width, height: ALTURA_MAXIMA });
  await img.webp({ quality: QUALIDADE_WEBP, smartSubsample: true }).toFile(destino);
}

/** Miniatura do topo da imagem, no tamanho do card. */
export async function gerarMiniatura(origem, destino) {
  await sharp(origem, { limitInputPixels: false })
    .resize({ width: MINIATURA.largura, height: MINIATURA.altura, fit: 'cover', position: 'top', withoutEnlargement: false })
    .webp({ quality: MINIATURA.qualidade, smartSubsample: true })
    .toFile(destino);
}
