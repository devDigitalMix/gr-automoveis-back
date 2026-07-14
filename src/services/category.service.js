import categoryRepositories from "../repositories/category.repositories.js";

async function getAllCategoriesService() {
  const categories = await categoryRepositories.getAllCategoriesRepository();
  return categories;
}

async function createCategoryService(data) {
  if (!data.name) throw new Error("Preencha todos os campos necessários");

  const newCategory = await categoryRepositories.createCategoryRepository(data);
  if (newCategory) return newCategory;
}

async function getCategoryByIdService(id) {
  const category = await categoryRepositories.findByIdCategoryRepository(id);
  if (!category) throw new Error("Categoria não encontrada");
  return category;
}

async function getCategoriesByIdsService(ids) {
  const categories =
    await categoryRepositories.getCategoriesByIdsRepository(ids);
  const cats = categories.map((cat) => {
    return {
      _id: cat._id,
      name: cat.name,
    };
  });
  // console.log(ids);
  // console.log(cats);
  return cats;
}

async function updateCategoryService(id, data) {
  if (!data.name) throw new Error("Envie pelo menos um campo");
  const category = await categoryRepositories.findByIdCategoryRepository(id);
  if (!category) throw new Error("Categoria não encontrada");
  const categoryATT = await categoryRepositories.updateCategoryRepository(
    id,
    data,
  );
  return categoryATT;
}

async function deleteCategoryService(id) {
  const category = await categoryRepositories.findByIdCategoryRepository(id);
  if (!category) throw new Error("Categoria não encontrada");
  await categoryRepositories.deleteCategoryRepository(id);
  return;
}

export default {
  getAllCategoriesService,
  createCategoryService,
  updateCategoryService,
  deleteCategoryService,
  getCategoryByIdService,
  getCategoriesByIdsService,
};
