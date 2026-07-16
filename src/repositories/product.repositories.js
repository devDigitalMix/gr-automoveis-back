import Product from "../models/Product.js";

async function getAllProductsRepository(n) {
  // Exclui os destaques — eles têm seção própria na página principal
  return Product.find({ featured: { $ne: true } })
    .sort({ _id: -1 })
    .limit(n);
}

async function getFeaturedProductsRepository() {
  return Product.find({ featured: true }).sort({ _id: -1 }).limit(3);
}

async function countFeaturedRepository(excludeId) {
  const filter = { featured: true };
  if (excludeId) filter._id = { $ne: excludeId };
  return Product.countDocuments(filter);
}

async function createProductRepository(data) {
  return Product.create(data);
}

async function updateProductRepository(id, data) {
  return Product.findByIdAndUpdate(id, { $set: data }, { new: true });
}

// Adiciona imagens à galeria de forma ATÔMICA ($push) — seguro para
// requisições paralelas, ao contrário de ler e regravar o array inteiro
async function pushGalleryRepository(id, keys) {
  return Product.findByIdAndUpdate(
    id,
    { $push: { gallery: { $each: keys } } },
    { new: true },
  );
}

async function deleteProductRepository(id) {
  return Product.findByIdAndDelete(id);
}

async function findByIdProductRepository(id) {
  return Product.findById(id);
}

async function searchProductRepository(name, order, category, brand, page = 1, limit = 16) {
  const sortMap = {
    // Na ordenação padrão (mais recente), destaques vêm primeiro
    desc: { featured: -1, _id: -1 },
    asc: { _id: 1 },
    name_asc: { name: 1 },
    name_desc: { name: -1 },
    price_asc: { value: 1 },
    price_desc: { value: -1 },
  };

  const filter = name
    ? { name: { $regex: diacriticSensitiveRegex(name), $options: "i" } }
    : {};

  if (category && category.length > 0) {
    filter.category = { $in: category };
  }

  if (brand) {
    filter.brand = { $regex: diacriticSensitiveRegex(brand), $options: "i" };
  }

  const skip = (page - 1) * limit;

  const [products, total] = await Promise.all([
    Product.find(filter).sort(sortMap[order] || { _id: -1 }).skip(skip).limit(limit).lean(),
    Product.countDocuments(filter),
  ]);

  return { products, total };
}

async function updateBrandInProductsRepository(oldName, newName) {
  return Product.updateMany(
    { brand: oldName },
    { $set: { brand: newName } },
  );
}

async function updateVariationNameInProductsRepository(oldName, newName) {
  return Product.updateMany(
    { "variations.name": oldName },
    { $set: { "variations.$[el].name": newName } },
    { arrayFilters: [{ "el.name": oldName }] },
  );
}

async function removeVariationFromProductsRepository(name) {
  return Product.updateMany(
    { "variations.name": name },
    { $pull: { variations: { name } } },
  );
}

// Verifica se alguma key de imagem do S3 está em uso por algum produto
// (mainImage ou galeria). Usado antes de deletar imagens de banners que
// podem ter sido criadas a partir da imagem de um produto.
async function existsByImageKeyRepository(key) {
  return Product.exists({ $or: [{ mainImage: key }, { gallery: key }] });
}

async function getBrandsRepository() {
  return Product.distinct("brand", { brand: { $ne: null, $ne: "" } });
}

function diacriticSensitiveRegex(string = "") {
  return string
    .replace(/a/g, "[a,á,à,ä,â,ã]")
    .replace(/A/g, "[A,a,á,à,ä,â,ã]")
    .replace(/e/g, "[e,é,ë,è,ê]")
    .replace(/E/g, "[E,e,é,ë,è,ê]")
    .replace(/i/g, "[i,í,ï,ì]")
    .replace(/I/g, "[I,i,í,ï,ì]")
    .replace(/o/g, "[o,ó,ö,ò,ô,õ]")
    .replace(/O/g, "[O,o,ó,ö,ò,ô,õ]")
    .replace(/u/g, "[u,ü,ú,ù]")
    .replace(/U/g, "[U,u,ü,ú,ù]");
}

export default {
  getAllProductsRepository,
  getFeaturedProductsRepository,
  countFeaturedRepository,
  createProductRepository,
  updateProductRepository,
  pushGalleryRepository,
  deleteProductRepository,
  findByIdProductRepository,
  searchProductRepository,
  getBrandsRepository,
  existsByImageKeyRepository,
  updateBrandInProductsRepository,
  updateVariationNameInProductsRepository,
  removeVariationFromProductsRepository,
};
