import { Router } from "express";
import categoryController from "../controllers/category.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";

const categoryRouter = Router();

categoryRouter.get("/", categoryController.getAllCategoriesController);
categoryRouter.get("/:id", categoryController.getCategoryByIdController);
categoryRouter.use(authMiddleware);
categoryRouter.post("/create", categoryController.createCategoryController);
categoryRouter.patch(
  "/update/:id",
  categoryController.updateCategoryController
);
categoryRouter.delete(
  "/delete/:id",
  categoryController.deleteCategoryController
);

export default categoryRouter;
