import { Router } from "express";
import userController from "../controllers/user.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";

const userRouter = Router();

userRouter.post("/create", userController.createUserController);
// userRouter.get("/seed-adm", userController.seedAdmUserController);
userRouter.use(authMiddleware);
userRouter.get("/", userController.getAllUsersController);
userRouter.patch("/update/:id", userController.updateUserController);
userRouter.get("/findById/:id?", userController.findUserByIdController);
userRouter.delete("/delete/:id", userController.deleteUserController);
userRouter.get("/:id", userController.getByIdUserController);

export default userRouter;
