import sharp from "sharp";

const MAX_WIDTH = 1600;

/**
 * Processa a imagem antes do upload para o S3:
 *
 * 1. REDIMENSIONA para no máximo 1600px de largura (altura acompanha a
 *    proporção automaticamente). `withoutEnlargement` garante que imagens
 *    menores que 1600px NÃO sejam esticadas — só reduz, nunca amplia.
 *
 * 2. ESCOLHE O FORMATO MAIS LEVE:
 *    - Se o original é JPG: gera as duas versões (JPG e WebP) já
 *      redimensionadas e usa a que ficar menor. Celulares já comprimem
 *      bem em JPG, então às vezes o WebP não compensa.
 *    - Qualquer outro formato (PNG, GIF, etc.): converte para WebP.
 *
 * - quality 90: qualidade visualmente idêntica ao original
 * - .rotate() sem argumentos: aplica a orientação EXIF (fotos de celular
 *   ficariam deitadas sem isso)
 * - animated: true preserva GIFs/WebPs animados
 *
 * Se o processamento falhar (arquivo corrompido, formato não suportado),
 * devolve o arquivo original para não travar o cadastro do produto.
 */
export async function processImage(file) {
  try {
    const base = sharp(file.buffer, { animated: true })
      .rotate()
      .resize({ width: MAX_WIDTH, withoutEnlargement: true });

    const isJpeg =
      file.mimetype === "image/jpeg" || file.mimetype === "image/jpg";

    if (isJpeg) {
      // Gera as duas versões e fica com a mais leve
      const [jpegBuffer, webpBuffer] = await Promise.all([
        base.clone().jpeg({ quality: 90, mozjpeg: true }).toBuffer(),
        base.clone().webp({ quality: 90, effort: 6, smartSubsample: true }).toBuffer(),
      ]);

      if (webpBuffer.length < jpegBuffer.length) {
        return { ...file, buffer: webpBuffer, mimetype: "image/webp" };
      }
      return { ...file, buffer: jpegBuffer, mimetype: "image/jpeg" };
    }

    // Já é webp — só redimensiona, mantendo o formato
    if (file.mimetype === "image/webp") {
      const buffer = await base
        .webp({ quality: 90, effort: 6, smartSubsample: true })
        .toBuffer();
      return { ...file, buffer, mimetype: "image/webp" };
    }

    // PNG, GIF e demais formatos — redimensiona e converte para WebP
    const buffer = await base
      .webp({ quality: 90, effort: 6, smartSubsample: true })
      .toBuffer();
    return { ...file, buffer, mimetype: "image/webp" };
  } catch (error) {
    console.error("[Image] Falha ao processar imagem, usando original:", error.message);
    return file;
  }
}
