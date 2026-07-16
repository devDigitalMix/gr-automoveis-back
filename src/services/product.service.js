import mongoose from "mongoose";
import productRepositories from "../repositories/product.repositories.js";
// import categoryRepositories from "../repositories/category.repositories.js";
import categoryService from "./category.service.js";

async function getAllProductsService(n) {
  const products = await productRepositories.getAllProductsRepository(n);
  return products;
}

async function createProductService(data) {
  if (!data.name || data.value == null)
    throw new Error("Preencha todos os campos necessários");

  // garante número
  const numericValue =
    typeof data.value === "string"
      ? Number(
          data.value
            .replace(/\./g, "") // remove milhar
            .replace(",", "."), // troca vírgula por ponto
        )
      : Number(data.value);

  if (Number.isNaN(numericValue)) throw new Error("Valor inválido");

  data.value = numericValue;
  const newProduct = await productRepositories.createProductRepository(data);
  if (newProduct) return newProduct;
}

async function getProductByIdService(id) {
  const product = await productRepositories.findByIdProductRepository(id);
  if (!product) throw new Error("Produto não encontrado");

  return product;
}

async function updateProductService(id, data) {
  if (!data.name) throw new Error("Envie pelo menos um campo");
  const product = await productRepositories.findByIdProductRepository(id);
  if (!product) throw new Error("Produto não encontrado");
  const productATT = await productRepositories.updateProductRepository(
    id,
    data,
  );
  return productATT;
}

async function addGalleryImagesService(id, keys) {
  const product = await productRepositories.findByIdProductRepository(id);
  if (!product) throw new Error("Produto não encontrado");
  return productRepositories.pushGalleryRepository(id, keys);
}

async function deleteProductService(id) {
  const product = await productRepositories.findByIdProductRepository(id);
  if (!product) throw new Error("Produto não encontrado");
  await productRepositories.deleteProductRepository(id);
  return;
}

async function getFeaturedProductsService() {
  return productRepositories.getFeaturedProductsRepository();
}

async function toggleFeaturedService(id, featured) {
  const product = await productRepositories.findByIdProductRepository(id);
  if (!product) throw new Error("Produto não encontrado");

  if (featured) {
    // Conta os destaques atuais, ignorando o próprio produto
    const count = await productRepositories.countFeaturedRepository(id);
    if (count >= 3)
      throw new Error(
        "Já existem 3 carros em destaque. Remova um destaque antes de adicionar outro.",
      );
  }

  return productRepositories.updateProductRepository(id, { featured });
}

async function searchProductService(name, order, category, brand, page = 1, limit = 16) {
  if (!name && !order) throw new Error("Submit the product's name or order");
  return productRepositories.searchProductRepository(name, order, category, brand, page, limit);
}

async function getBrandsService() {
  const brands = await productRepositories.getBrandsRepository();
  return brands.filter(Boolean).sort();
}

export default {
  getAllProductsService,
  createProductService,
  updateProductService,
  addGalleryImagesService,
  deleteProductService,
  getProductByIdService,
  getFeaturedProductsService,
  toggleFeaturedService,
  searchProductService,
  getBrandsService,
};
