import { Router } from "express";
import cors from "cors";
import feedController from "../controllers/feed.controller.js";

const feedRouter = Router();

// Feeds são públicos — permite qualquer origin (Google Merchant, Meta, crawlers, etc.)
// Não usa credentials, então origin: "*" é válido aqui
feedRouter.get("/google", cors({ origin: "*" }), feedController.googleFeedController);
feedRouter.get("/meta", cors({ origin: "*" }), feedController.metaFeedController);

export default feedRouter;
