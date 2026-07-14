import { Router } from "express";
import geralController from "../controllers/geral.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import multer from "multer";

const geralRouter = Router();

const storage = multer.memoryStorage();
const upload = multer({ storage });

geralRouter.get("/", geralController.getGeralController);

geralRouter.use(authMiddleware);
geralRouter.post("/create", geralController.createGeralController);
geralRouter.patch("/update/", geralController.updateGeralController);

// Atributos padrão
geralRouter.post("/atributes", geralController.addAtributeController);
geralRouter.patch(
  "/atributes/:atributeId",
  geralController.updateAtributeController,
);
geralRouter.delete(
  "/atributes/:atributeId",
  geralController.removeAtributeController,
);

// Variações de valor
geralRouter.post("/variations", geralController.addVariationController);
geralRouter.patch(
  "/variations/:variationId",
  geralController.updateVariationController,
);
geralRouter.delete(
  "/variations/:variationId",
  geralController.removeVariationController,
);

// Marcas
geralRouter.post(
  "/brands",
  upload.single("image"),
  geralController.addBrandController,
);
geralRouter.patch(
  "/brands/:brandId",
  upload.single("image"),
  geralController.updateBrandController,
);
geralRouter.delete("/brands/:brandId", geralController.removeBrandController);

export default geralRouter;
