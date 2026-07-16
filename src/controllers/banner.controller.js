import bannerService from "../services/banner.service.js";
import productService from "../services/product.service.js";
import productRepositories from "../repositories/product.repositories.js";
import bannerRepositories from "../repositories/banner.repositories.js";
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import dotenv from "dotenv";
import crypto from "crypto";

dotenv.config();

const randomImageName = (bytes = 32) =>
  crypto.randomBytes(bytes).toString("hex");

const bucketName = process.env.BUCKET_NAME;
const bucketRegion = process.env.BUCKET_REGION;
const accessKey = process.env.ACCESS_KEY;
const secretAccessKey = process.env.SECRET_ACCESS_KEY;

const s3 = new S3Client({
  credentials: {
    accessKeyId: accessKey,
    secretAccessKey: secretAccessKey,
  },
  region: bucketRegion,
});

function isHttpUrl(value = "") {
  return (
    typeof value === "string" &&
    (value.startsWith("http://") || value.startsWith("https://"))
  );
}

async function resolveBannerImageUrl(imageValue) {
  if (!imageValue) return imageValue;
  if (isHttpUrl(imageValue)) return imageValue;

  const getObjectParams = {
    Bucket: bucketName,
    Key: imageValue,
  };
  const command = new GetObjectCommand(getObjectParams);
  return getSignedUrl(s3, command, { expiresIn: 3600 });
}

async function uploadBannerFile(file) {
  const imageName = randomImageName();
  const params = {
    Bucket: bucketName,
    Key: imageName,
    Body: file.buffer,
    ContentType: file.mimetype,
  };

  await s3.send(new PutObjectCommand(params));
  return imageName;
}

/**
 * Apaga a imagem de um banner do S3, com proteções:
 * - ignora URLs externas (http/https) — não são objetos do bucket;
 * - NÃO apaga se a key pertence a algum produto (banners criados a partir
 *   de um produto reutilizam a mainImage dele);
 * - NÃO apaga se outro banner usa a mesma key.
 * Falha no S3 não interrompe a operação principal (só loga).
 */
async function deleteBannerImageFromS3(key, bannerId) {
  if (!key || isHttpUrl(key)) return;

  try {
    const usedByProduct =
      await productRepositories.existsByImageKeyRepository(key);
    if (usedByProduct) return;

    const usedByOtherBanner =
      await bannerRepositories.existsOtherBannerUsingImageRepository(
        key,
        bannerId,
      );
    if (usedByOtherBanner) return;

    await s3.send(
      new DeleteObjectCommand({
        Bucket: bucketName,
        Key: key,
      }),
    );
  } catch (error) {
    console.error("[S3] Falha ao deletar imagem do banner:", error.message);
  }
}

async function hydrateBannerImages(banner) {
  if (!banner) return banner;

  if (banner.image) {
    banner.image = await resolveBannerImageUrl(banner.image);
  }

  if (banner.imageV2) {
    banner.imageV2 = await resolveBannerImageUrl(banner.imageV2);
  }

  if (banner.imageV3) {
    banner.imageV3 = await resolveBannerImageUrl(banner.imageV3);
  }

  return banner;
}

async function getAllBannersController(req, res) {
  try {
    const banners = await bannerService.getAllBannersService();
    if (banners) {
      for (const banner of banners) {
        await hydrateBannerImages(banner);
      }
    }
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
    return res.status(200).send(banners);
  } catch (error) {
    return res.status(400).send(error.message);
  }
}
async function createBannerController(req, res) {
  try {
    const body = { ...req.body };
    // FormData envia strings; converte para boolean
    if (body.hasBackground !== undefined) {
      body.hasBackground = body.hasBackground === "true" || body.hasBackground === true;
    }
    if (body.hasText !== undefined) {
      body.hasText = body.hasText === "true" || body.hasText === true;
    }
    const { productId } = body;

    // Produto é opcional: sem produto, o banner precisa de imagem enviada
    let product = null;
    if (productId) {
      product = await productService.getProductByIdService(productId);
      if (!product?.mainImage) {
        return res.status(400).send("Produto sem imagem principal");
      }
    } else {
      delete body.productId;
    }

    if (req.files?.image?.[0]) {
      body.image = await uploadBannerFile(req.files.image[0]);
    } else if (!body.image) {
      if (!product?.mainImage) {
        return res.status(400).send("Envie uma imagem para o banner");
      }
      body.image = product.mainImage;
    }

    if (req.files?.imageV2?.[0]) {
      body.imageV2 = await uploadBannerFile(req.files.imageV2[0]);
    }

    if (req.files?.imageV3?.[0]) {
      body.imageV3 = await uploadBannerFile(req.files.imageV3[0]);
    }

    body.name = body.name || product?.name;
    body.brand = body.brand || product?.brand || "";

    if (!body.name) {
      return res.status(400).send("Informe um nome para o banner");
    }

    const banner = await bannerService.createBannerService(body);
    return res.status(201).send(banner);
  } catch (error) {
    return res.status(400).send(error.message);
  }
}
async function updateBannerController(req, res) {
  try {
    const body = { ...req.body };
    if (body.hasBackground !== undefined) {
      body.hasBackground = body.hasBackground === "true" || body.hasBackground === true;
    }
    if (body.hasText !== undefined) {
      body.hasText = body.hasText === "true" || body.hasText === true;
    }

    // Busca o estado atual para limpar do S3 as imagens substituídas/removidas
    const bannerBefore = await bannerService.getBannerByIdService(
      req.params.id,
    );

    if (req.files?.image?.[0]) {
      body.image = await uploadBannerFile(req.files.image[0]);
    }

    if (req.files?.imageV2?.[0]) {
      body.imageV2 = await uploadBannerFile(req.files.imageV2[0]);
    }

    if (req.files?.imageV3?.[0]) {
      body.imageV3 = await uploadBannerFile(req.files.imageV3[0]);
    }

    const banner = await bannerService.updateBannerService(
      req.params.id,
      body,
    );

    // Apaga do S3 as imagens antigas que foram substituídas ou removidas
    if (req.files?.image?.[0] && bannerBefore.image !== body.image) {
      await deleteBannerImageFromS3(bannerBefore.image, req.params.id);
    }
    if (
      (req.files?.imageV2?.[0] || body.removeImageV2 === "true") &&
      bannerBefore.imageV2 &&
      bannerBefore.imageV2 !== body.imageV2
    ) {
      await deleteBannerImageFromS3(bannerBefore.imageV2, req.params.id);
    }
    if (
      (req.files?.imageV3?.[0] || body.removeImageV3 === "true") &&
      bannerBefore.imageV3 &&
      bannerBefore.imageV3 !== body.imageV3
    ) {
      await deleteBannerImageFromS3(bannerBefore.imageV3, req.params.id);
    }

    return res.status(200).send(banner);
  } catch (error) {
    return res.status(400).send(error.message);
  }
}

async function deleteBannerController(req, res) {
  try {
    const { id } = req.params;

    // Busca antes de deletar para saber quais imagens limpar do S3
    const banner = await bannerService.getBannerByIdService(id);

    await bannerService.deleteBannerService(id);

    // Limpa as imagens do S3 (após remover o registro do banco)
    for (const key of [banner.image, banner.imageV2, banner.imageV3]) {
      await deleteBannerImageFromS3(key, id);
    }

    return res
      .status(200)
      .send({ message: "Banner e imagens deletados com sucesso" });
  } catch (error) {
    return res.status(400).send(error.message);
  }
}
async function getBannerByIdController(req, res) {
  try {
    const banner = await bannerService.getBannerByIdService(req.params.id);
    await hydrateBannerImages(banner);
    return res.status(200).send(banner);
  } catch (error) {
    return res.status(400).send(error.message);
  }
}

export default {
  getAllBannersController,
  createBannerController,
  updateBannerController,
  deleteBannerController,
  getBannerByIdController,
};
