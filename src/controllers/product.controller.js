import productService from "../services/product.service.js";
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import dotenv from "dotenv";
import crypto from "crypto";
import categoryService from "../services/category.service.js";
import { processImage } from "../utils/image.util.js";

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

function normalizeS3Key(value = "") {
  if (typeof value !== "string" || !value.trim()) return null;
  const trimmed = value.trim();

  if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    return decodeURIComponent(parsed.pathname.replace(/^\/+/, "")) || null;
  } catch {
    return null;
  }
}

async function uploadToS3(file, key = randomImageName()) {
  // Redimensiona para máx. 1600px de largura e escolhe o formato mais leve
  const processed = await processImage(file);

  const params = {
    Bucket: bucketName,
    Key: key,
    Body: processed.buffer,
    ContentType: processed.mimetype,
  };

  await s3.send(new PutObjectCommand(params));
  return key;
}

async function deleteFromS3(key) {
  if (!key) return;

  await s3.send(
    new DeleteObjectCommand({
      Bucket: bucketName,
      Key: key,
    }),
  );
}

async function getAllProductsController(req, res) {
  var n = req.params.n;
  if (!n) {
    n = 12;
  } else {
    n = Number(n);
  }
  try {
    const products = await productService.getAllProductsService(n);
    if (products) {
      for (const product of products) {
        if (product.mainImage) {
          const getObjectParams = {
            Bucket: bucketName,
            Key: product.mainImage,
          };
          const command = new GetObjectCommand(getObjectParams);
          const url = await getSignedUrl(s3, command, { expiresIn: 3600 });
          product.mainImage = url;
        }
      }
    }
    return res.status(200).send(products);
  } catch (error) {
    return res.status(400).send(error.message);
  }
}
async function getFeaturedProductsController(req, res) {
  try {
    const products = await productService.getFeaturedProductsService();
    if (products) {
      for (const product of products) {
        if (product.mainImage) {
          const getObjectParams = {
            Bucket: bucketName,
            Key: product.mainImage,
          };
          const command = new GetObjectCommand(getObjectParams);
          const url = await getSignedUrl(s3, command, { expiresIn: 3600 });
          product.mainImage = url;
        }
      }
    }
    return res.status(200).send(products);
  } catch (error) {
    return res.status(400).send(error.message);
  }
}

async function toggleFeaturedController(req, res) {
  try {
    const { id } = req.params;
    const featured =
      req.body.featured === true || req.body.featured === "true";

    const product = await productService.toggleFeaturedService(id, featured);
    return res.status(200).json(product);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
}

async function createProductController(req, res) {
  try {
    const body = req.body;
    if (body.value) {
      body.value = Number(body.value);
    }

    /* -------- MAIN IMAGE -------- */
    if (req.files?.mainImage?.length) {
      const file = req.files.mainImage[0];
      body.mainImage = await uploadToS3(file);
    }

    /* -------- GALLERY -------- */
    if (req.files?.gallery?.length) {
      const galleryImages = [];

      for (const file of req.files.gallery) {
        const imageName = await uploadToS3(file);
        galleryImages.push(imageName);
      }

      body.gallery = galleryImages;
    }

    /* -------- ATRIBUTOS (JSON) -------- */
    if (body.atributes) {
      body.atributes = JSON.parse(body.atributes);
    }

    /* -------- CATEGORY (JSON) -------- */
    if (body.category) {
      body.category = JSON.parse(body.category);
    }

    /* -------- VARIATIONS (JSON) -------- */
    if (body.variations) {
      body.variations = JSON.parse(body.variations);
    }

    const product = await productService.createProductService(body);

    return res.status(201).json(product);
  } catch (error) {
    console.error(error);
    return res.status(400).json({ error: error.message });
  }
}

async function updateProductController(req, res) {
  try {
    const { id } = req.params;
    const body = req.body;
    if (body.value) {
      body.value = Number(body.value);
    }

    const productBefore = await productService.getProductByIdService(id);

    if (!productBefore) {
      return res.status(404).send("Produto não encontrado");
    }

    /* ---------- MAIN IMAGE ---------- */
    if (req.files?.mainImage?.length) {
      const file = req.files.mainImage[0];

      // apaga imagem antiga
      if (productBefore.mainImage) {
        await deleteFromS3(productBefore.mainImage);
      }

      // sobe nova
      const imageName = await uploadToS3(file);
      body.mainImage = imageName;
    }

    /* ---------- GALLERY ---------- */
    let currentGallery = [...(productBefore.gallery || [])];

    if (body.removedGallery) {
      const removedGalleryRaw = JSON.parse(body.removedGallery);
      const removedGallery = Array.isArray(removedGalleryRaw)
        ? [...new Set(removedGalleryRaw.map(normalizeS3Key).filter(Boolean))]
        : [];

      if (Array.isArray(removedGallery) && removedGallery.length > 0) {
        for (const key of removedGallery) {
          await deleteFromS3(key);
        }

        currentGallery = currentGallery.filter(
          (key) => !removedGallery.includes(key),
        );
        body.gallery = currentGallery;
      }
    }

    if (req.files?.gallery?.length) {
      const newImages = [];

      for (const file of req.files.gallery) {
        const imageName = await uploadToS3(file);
        newImages.push(imageName);
      }

      // adiciona novas imagens à galeria existente
      body.gallery = [...currentGallery, ...newImages];
    }
    delete body.removedGallery;

    /* ---------- ATRIBUTOS ---------- */
    if (body.atributes) {
      body.atributes = JSON.parse(body.atributes);
    }
    if (body.category) {
      body.category = JSON.parse(body.category);
    }
    if (body.variations) {
      body.variations = JSON.parse(body.variations);
    }
    const product = await productService.updateProductService(id, body);

    return res.status(200).json(product);
  } catch (error) {
    console.error(error);
    return res.status(400).json({ error: error.message });
  }
}

/**
 * Recebe uma (ou poucas) imagens da galeria por requisição e adiciona ao
 * produto com $push atômico — permite ao frontend enviar várias em
 * paralelo sem risco de uma sobrescrever a galeria da outra.
 */
async function addGalleryImagesController(req, res) {
  try {
    const { id } = req.params;
    const files = req.files || [];

    if (!files.length) {
      return res.status(400).json({ error: "Nenhuma imagem enviada" });
    }

    const keys = [];
    for (const file of files) {
      keys.push(await uploadToS3(file));
    }

    await productService.addGalleryImagesService(id, keys);

    return res.status(200).json({ added: keys });
  } catch (error) {
    console.error(error);
    return res.status(400).json({ error: error.message });
  }
}

async function deleteProductController(req, res) {
  try {
    const { id } = req.params;

    const product = await productService.getProductByIdService(id);

    if (!product) {
      return res.status(404).send("Produto não encontrado");
    }

    /* ---------- MAIN IMAGE ---------- */
    if (product.mainImage) {
      await deleteFromS3(product.mainImage);
    }

    /* ---------- GALLERY ---------- */
    if (product.gallery?.length) {
      for (const image of product.gallery) {
        await deleteFromS3(image);
      }
    }

    /* ---------- DELETE DB ---------- */
    await productService.deleteProductService(id);

    return res
      .status(200)
      .send({ message: "Produto e imagens deletados com sucesso" });
  } catch (error) {
    console.error(error);
    return res.status(400).send(error.message);
  }
}

async function getProductByIdController(req, res) {
  try {
    const product = await productService.getProductByIdService(req.params.id);
    const categories = await categoryService.getCategoriesByIdsService(
      product.category,
    );
    const productData = product.toObject();
    productData.category = categories;

    if (productData.mainImage) {
      const getObjectParams = {
        Bucket: bucketName,
        Key: productData.mainImage,
      };
      const command = new GetObjectCommand(getObjectParams);
      const url = await getSignedUrl(s3, command, { expiresIn: 3600 });
      productData.mainImage = url;
    }

    if (productData.gallery.length > 0) {
      const tempList = [];
      const galleryMeta = [];

      for (const item of productData.gallery) {
        const getObjectParams = {
          Bucket: bucketName,
          Key: item,
        };
        const command = new GetObjectCommand(getObjectParams);
        const url = await getSignedUrl(s3, command, { expiresIn: 3600 });
        tempList.push(url);
        galleryMeta.push({ key: item, url });
      }

      productData.gallery = tempList;
      productData.galleryMeta = galleryMeta;
    }

    return res.status(200).send(productData);
  } catch (error) {
    return res.status(400).send(error.message);
  }
}

async function searchProductController(req, res) {
  try {
    const { name = "", order = "desc", brand = "" } = req.query;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 16);

    // Express agrupa params repetidos (category=id1&category=id2) em array
    const category = req.query.category
      ? Array.isArray(req.query.category)
        ? req.query.category
        : [req.query.category]
      : [];

    const { products, total } = await productService.searchProductService(
      name,
      order,
      category,
      brand,
      page,
      limit,
    );

    if (products?.length) {
      for (const product of products) {
        if (product.mainImage) {
          const getObjectParams = {
            Bucket: bucketName,
            Key: product.mainImage,
          };
          const command = new GetObjectCommand(getObjectParams);
          const url = await getSignedUrl(s3, command, { expiresIn: 3600 });
          product.mainImage = url;
        }
      }
    }

    const hasMore = page * limit < total;
    return res.status(200).json({ products, total, page, hasMore });
  } catch (error) {
    console.error(error);
    return res.status(400).send(error.message);
  }
}

async function getBrandsController(req, res) {
  try {
    const brands = await productService.getBrandsService();
    return res.status(200).json(brands);
  } catch (error) {
    return res.status(400).send(error.message);
  }
}

export default {
  getAllProductsController,
  getFeaturedProductsController,
  toggleFeaturedController,
  createProductController,
  updateProductController,
  addGalleryImagesController,
  deleteProductController,
  getProductByIdController,
  searchProductController,
  getBrandsController,
};
