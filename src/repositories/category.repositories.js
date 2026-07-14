import Category from "../models/Category.js";

async function getAllCategoriesRepository() {
  return Category.find().sort({ _id: -1 });
}

async function createCategoryRepository(data) {
  return Category.create(data);
}

async function updateCategoryRepository(id, data) {
  return Category.findByIdAndUpdate(id, data, { new: true });
}

async function deleteCategoryRepository(id) {
  return Category.findByIdAndDelete(id);
}

async function findByIdCategoryRepository(id) {
  return Category.findById(id);
}

async function getCategoriesByIdsRepository(ids) {
  return Category.find({ _id: { $in: ids } });
}

export default {
  getAllCategoriesRepository,
  createCategoryRepository,
  updateCategoryRepository,
  deleteCategoryRepository,
  findByIdCategoryRepository,
  getCategoriesByIdsRepository,
};
