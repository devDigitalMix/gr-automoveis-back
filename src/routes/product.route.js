import { Router } from "express";
import productController from "../controllers/product.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import multer from "multer";

const productRouter = Router();

const storage = multer.memoryStorage();

export const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB por imagem
  },
});

productRouter.get("/get/:n", productController.getAllProductsController);
productRouter.get("/featured", productController.getFeaturedProductsController);
productRouter.get("/brands", productController.getBrandsController);
productRouter.get("/search", productController.searchProductController);
productRouter.get("/id/:id", productController.getProductByIdController);
productRouter.use(authMiddleware);
productRouter.post(
  "/create",
  upload.fields([
    { name: "mainImage", maxCount: 1 },
    { name: "gallery", maxCount: 20 },
  ]),
  productController.createProductController,
);
productRouter.patch(
  "/update/:id",
  upload.fields([
    { name: "mainImage", maxCount: 1 },
    { name: "gallery", maxCount: 20 },
  ]),
  productController.updateProductController,
);
productRouter.post(
  "/gallery/:id",
  upload.array("gallery", 5),
  productController.addGalleryImagesController,
);
productRouter.patch(
  "/featured/:id",
  productController.toggleFeaturedController,
);
productRouter.delete("/delete/:id", productController.deleteProductController);

export default productRouter;
