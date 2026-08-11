import { Router } from "express";
import authController from "../controllers/auth.controller.js";

const authRouter = Router();

authRouter.post("/login", authController.loginController);
// TODO: temporário — remover depois
// authRouter.post("/seed-admin", authController.seedAdminController);

export default authRouter;
