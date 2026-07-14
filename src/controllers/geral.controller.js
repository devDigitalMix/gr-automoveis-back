import geralService from "../services/geral.service.js";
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

async function uploadBrandImage(file) {
  const imageName = randomImageName();
  await s3.send(
    new PutObjectCommand({
      Bucket: bucketName,
      Key: imageName,
      Body: file.buffer,
      ContentType: file.mimetype,
    }),
  );
  return imageName;
}

async function deleteBrandImage(key) {
  if (!key || isHttpUrl(key)) return;
  await s3.send(
    new DeleteObjectCommand({
      Bucket: bucketName,
      Key: key,
    }),
  );
}

async function resolveBrandImageUrl(imageValue) {
  if (!imageValue) return imageValue;
  if (isHttpUrl(imageValue)) return imageValue;

  const command = new GetObjectCommand({
    Bucket: bucketName,
    Key: imageValue,
  });
  return getSignedUrl(s3, command, { expiresIn: 3600 });
}

async function hydrateBrandList(brands) {
  if (!brands?.length) return brands;
  const plain = brands.map((b) => (b.toObject ? b.toObject() : b));
  for (const brand of plain) {
    if (brand.image) {
      brand.image = await resolveBrandImageUrl(brand.image);
    }
  }
  return plain;
}

function findBrandById(geral, brandId) {
  if (!geral?.brands) return null;
  if (typeof geral.brands.id === "function") return geral.brands.id(brandId);
  return (
    geral.brands.find((b) => String(b._id) === String(brandId)) || null
  );
}

async function getGeralController(req, res) {
  try {
    const geral = await geralService.getGeralService();
    const geralData = geral?.toObject ? geral.toObject() : geral;
    if (geralData?.brands?.length) {
      geralData.brands = await hydrateBrandList(geralData.brands);
    }
    return res.status(200).send(geralData);
  } catch (error) {
    return res.status(400).send(error.message);
  }
}
async function createGeralController(req, res) {
  try {
    const geral = await geralService.createGeralService(req.body);
    return res.status(201).send(geral);
  } catch (error) {
    return res.status(400).send(error.message);
  }
}
async function updateGeralController(req, res) {
  try {
    const geral = await geralService.updateGeralService(req.body);
    return res.status(200).send(geral);
  } catch (error) {
    return res.status(400).send(error.message);
  }
}

async function addAtributeController(req, res) {
  try {
    const atributes = await geralService.addAtributeService(req.body);
    return res.status(201).send(atributes);
  } catch (error) {
    return res.status(400).send(error.message);
  }
}

async function updateAtributeController(req, res) {
  try {
    const { atributeId } = req.params;
    const atributes = await geralService.updateAtributeService(
      atributeId,
      req.body,
    );
    return res.status(200).send(atributes);
  } catch (error) {
    return res.status(400).send(error.message);
  }
}

async function removeAtributeController(req, res) {
  try {
    const { atributeId } = req.params;
    const atributes = await geralService.removeAtributeService(atributeId);
    return res.status(200).send(atributes);
  } catch (error) {
    return res.status(400).send(error.message);
  }
}

async function addVariationController(req, res) {
  try {
    const variations = await geralService.addVariationService(req.body);
    return res.status(201).send(variations);
  } catch (error) {
    return res.status(400).send(error.message);
  }
}

async function updateVariationController(req, res) {
  try {
    const { variationId } = req.params;
    const variations = await geralService.updateVariationService(variationId, req.body);
    return res.status(200).send(variations);
  } catch (error) {
    return res.status(400).send(error.message);
  }
}

async function removeVariationController(req, res) {
  try {
    const { variationId } = req.params;
    const variations = await geralService.removeVariationService(variationId);
    return res.status(200).send(variations);
  } catch (error) {
    return res.status(400).send(error.message);
  }
}

async function addBrandController(req, res) {
  try {
    const body = { ...req.body };

    if (req.file) {
      body.image = await uploadBrandImage(req.file);
    }

    const brands = await geralService.addBrandService(body);
    const hydrated = await hydrateBrandList(brands);
    return res.status(201).send(hydrated);
  } catch (error) {
    return res.status(400).send(error.message);
  }
}

async function updateBrandController(req, res) {
  try {
    const { brandId } = req.params;
    const body = { ...req.body };

    if (req.file) {
      const currentGeral = await geralService.getGeralService();
      const brandBefore = findBrandById(currentGeral, brandId);
      if (brandBefore?.image) await deleteBrandImage(brandBefore.image);
      body.image = await uploadBrandImage(req.file);
    } else if (body.image === "") {
      // remoção explícita da imagem, sem substituição
      const currentGeral = await geralService.getGeralService();
      const brandBefore = findBrandById(currentGeral, brandId);
      if (brandBefore?.image) await deleteBrandImage(brandBefore.image);
    }

    const brands = await geralService.updateBrandService(brandId, body);
    const hydrated = await hydrateBrandList(brands);
    return res.status(200).send(hydrated);
  } catch (error) {
    return res.status(400).send(error.message);
  }
}

async function removeBrandController(req, res) {
  try {
    const { brandId } = req.params;

    const currentGeral = await geralService.getGeralService();
    const brandBefore = findBrandById(currentGeral, brandId);

    const brands = await geralService.removeBrandService(brandId);

    if (brandBefore?.image) await deleteBrandImage(brandBefore.image);

    const hydrated = await hydrateBrandList(brands);
    return res.status(200).send(hydrated);
  } catch (error) {
    return res.status(400).send(error.message);
  }
}

export default {
  getGeralController,
  createGeralController,
  updateGeralController,
  addAtributeController,
  updateAtributeController,
  removeAtributeController,
  addVariationController,
  updateVariationController,
  removeVariationController,
  addBrandController,
  updateBrandController,
  removeBrandController,
};
