import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import dotenv from "dotenv";
import Product from "../models/Product.js";
import "../models/Category.js";

dotenv.config();

const s3 = new S3Client({
  credentials: {
    accessKeyId: process.env.ACCESS_KEY,
    secretAccessKey: process.env.SECRET_ACCESS_KEY,
  },
  region: process.env.BUCKET_REGION,
});

// 6 dias — dentro do limite de 7 dias do AWS para presigned URLs
// Google e Meta recrawleiam o feed a cada 24-48h, então as URLs sempre estarão válidas
const FEED_URL_EXPIRY = 60 * 60 * 24 * 6;

async function getSignedImageUrl(key) {
  if (!key || typeof key !== "string" || !key.trim()) return null;
  try {
    const command = new GetObjectCommand({
      Bucket: process.env.BUCKET_NAME,
      Key: key.trim(),
    });
    return await getSignedUrl(s3, command, { expiresIn: FEED_URL_EXPIRY });
  } catch {
    return null;
  }
}

function escapeXml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function formatPrice(value) {
  return `${Number(value).toFixed(2)} BRL`;
}

// Diferenças entre as plataformas:
// - Google aceita no máx. 10 imagens adicionais; Meta aceita até 20
// - identifier_exists é específico do Google (Meta ignora, mas omitimos por limpeza)
const PLATFORM_CONFIG = {
  google: { maxAdditionalImages: 10, identifierExists: true },
  meta: { maxAdditionalImages: 20, identifierExists: false },
};

async function generateFeed(platform) {
  const config = PLATFORM_CONFIG[platform];
  const storeUrl = (process.env.STORE_URL || "https://seusite.com.br").replace(/\/$/, "");
  const storeName = process.env.STORE_NAME || "Showroom";

  // Busca apenas produtos com imagem e preço válidos
  const products = await Product.find({
    mainImage: { $exists: true, $ne: null, $ne: "" },
    value: { $gt: 0 },
    name: { $exists: true, $ne: "" },
  })
    .populate("category", "name")
    .lean();

  const items = await Promise.all(
    products.map(async (product) => {
      const imageUrl = await getSignedImageUrl(product.mainImage);
      if (!imageUrl) return null;

      const additionalImages = await Promise.all(
        (product.gallery || [])
          .slice(0, config.maxAdditionalImages)
          .map((key) => getSignedImageUrl(key)),
      );
      const validAdditional = additionalImages.filter(Boolean);

      const title = escapeXml(product.name);
      // Usa desc se disponível, senão cai no name
      const description = escapeXml(
        product.desc?.trim() || product.text?.trim() || product.name,
      );
      // URLs também precisam ter & escapado para XML válido
      const productUrl = escapeXml(`${storeUrl}/product/${product._id}`);
      const imageUrlEscaped = escapeXml(imageUrl);

      let xml = `    <item>\n`;
      xml += `      <g:id>${product._id}</g:id>\n`;
      xml += `      <g:title>${title}</g:title>\n`;
      xml += `      <g:description>${description}</g:description>\n`;
      xml += `      <g:link>${productUrl}</g:link>\n`;
      xml += `      <g:image_link>${imageUrlEscaped}</g:image_link>\n`;

      for (const imgUrl of validAdditional) {
        // & nas presigned URLs do S3 precisam ser &amp; em XML
        xml += `      <g:additional_image_link>${escapeXml(imgUrl)}</g:additional_image_link>\n`;
      }

      xml += `      <g:availability>in stock</g:availability>\n`;
      xml += `      <g:price>${formatPrice(product.value)}</g:price>\n`;

      // Veículos usados em showroom — condição "used"
      xml += `      <g:condition>used</g:condition>\n`;

      if (product.brand?.trim()) {
        xml += `      <g:brand>${escapeXml(product.brand)}</g:brand>\n`;
      }

      // Categorias da loja — usadas para identificar o tipo (carro, moto, etc.)
      // product_type é aceito por Google e Meta; até 5 ocorrências por item
      const categoryNames = (product.category || [])
        .map((c) => c?.name?.trim())
        .filter(Boolean)
        .slice(0, 5);

      for (const catName of categoryNames) {
        xml += `      <g:product_type>${escapeXml(catName)}</g:product_type>\n`;
      }

      // Sem GTIN/MPN em veículos usados — obrigatório declarar (apenas Google)
      if (config.identifierExists) {
        xml += `      <g:identifier_exists>no</g:identifier_exists>\n`;
      }

      // Atributos extras como custom labels (até 5 — label_0 a label_4, ambas plataformas)
      const primaryAttrs = (product.atributes || [])
        .filter((a) => a.primary && a.name && a.content)
        .slice(0, 5);

      primaryAttrs.forEach((attr, i) => {
        xml += `      <g:custom_label_${i}>${escapeXml(attr.content)}</g:custom_label_${i}>\n`;
      });

      xml += `    </item>`;
      return xml;
    }),
  );

  const validItems = items.filter(Boolean);

  const now = new Date().toUTCString();

  // xmlns:g antes de version — conforme especificação oficial do Google
  // O Meta usa o mesmo formato/namespace do Google Merchant
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>${escapeXml(storeName)}</title>
    <link>${escapeXml(storeUrl)}</link>
    <description>${escapeXml(storeName)} - Catalogo de veiculos</description>
    <lastBuildDate>${now}</lastBuildDate>
${validItems.join("\n")}
  </channel>
</rss>`;
}

export async function generateGoogleFeed() {
  return generateFeed("google");
}

export async function generateMetaFeed() {
  return generateFeed("meta");
}
