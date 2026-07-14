import categoryService from "../services/category.service.js";

async function getAllCategoriesController(req, res) {
  try {
    const categories = await categoryService.getAllCategoriesService();
    return res.status(200).send(categories);
  } catch (error) {
    return res.status(400).send(error.message);
  }
}
async function createCategoryController(req, res) {
  try {
    const category = await categoryService.createCategoryService(req.body);
    return res.status(201).send(category);
  } catch (error) {
    return res.status(400).send(error.message);
  }
}
async function updateCategoryController(req, res) {
  try {
    const category = await categoryService.updateCategoryService(
      req.params.id,
      req.body
    );
    return res.status(200).send(category);
  } catch (error) {
    return res.status(400).send(error.message);
  }
}
async function deleteCategoryController(req, res) {
  try {
    await categoryService.deleteCategoryService(req.params.id);
    return res.status(200).send({ message: "Categoria deletada com sucesso" });
  } catch (error) {
    return res.status(400).send(error.message);
  }
}
async function getCategoryByIdController(req, res) {
  try {
    const category = await categoryService.getCategoryByIdService(
      req.params.id
    );
    return res.status(200).send(category);
  } catch (error) {
    return res.status(400).send(error.message);
  }
}

export default {
  getAllCategoriesController,
  createCategoryController,
  updateCategoryController,
  deleteCategoryController,
  getCategoryByIdController,
};
