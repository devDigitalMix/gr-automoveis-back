import { Router } from "express";
import userRouter from "./user.route.js";
import categoryRouter from "./category.route.js";
import productRouter from "./product.route.js";
import bannerRouter from "./banner.route.js";
import geralRouter from "./geral.route.js";
import authRouter from "./auth.route.js";
import feedRouter from "./feed.route.js";

const router = Router();

router.use("/user", userRouter);
router.use("/category", categoryRouter);
router.use("/product", productRouter);
router.use("/banner", bannerRouter);
router.use("/geral", geralRouter);
router.use("/auth", authRouter);
router.use("/feed", feedRouter);

export default router;
