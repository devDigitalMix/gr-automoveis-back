import { Router } from "express";
import userController from "../controllers/user.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";

const userRouter = Router();

// Todas as rotas de usuário exigem login.
// O primeiro admin é criado fora do HTTP, por `npm run create-admin`.
userRouter.use(authMiddleware);
userRouter.post("/create", userController.createUserController);
userRouter.get("/", userController.getAllUsersController);
userRouter.patch("/update/:id", userController.updateUserController);
userRouter.get("/findById/:id?", userController.findUserByIdController);
userRouter.delete("/delete/:id", userController.deleteUserController);
userRouter.get("/:id", userController.getByIdUserController);

export default userRouter;
