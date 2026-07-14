import { Router } from "express";
import bannerController from "../controllers/banner.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import multer from "multer";

const bannerRouter = Router();

const storage = multer.memoryStorage();

export const upload = multer({
  storage,
});

bannerRouter.get("/", bannerController.getAllBannersController);
bannerRouter.get("/:id", bannerController.getBannerByIdController);
bannerRouter.use(authMiddleware);
bannerRouter.post(
  "/create",
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "imageV2", maxCount: 1 },
    { name: "imageV3", maxCount: 1 },
  ]),
  bannerController.createBannerController,
);
bannerRouter.patch(
  "/update/:id",
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "imageV2", maxCount: 1 },
    { name: "imageV3", maxCount: 1 },
  ]),
  bannerController.updateBannerController,
);
bannerRouter.delete("/delete/:id", bannerController.deleteBannerController);

export default bannerRouter;
