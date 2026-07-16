import userService from "../services/user.service.js";

async function getAllUsersController(req, res) {
  try {
    const users = await userService.getAllUsersService();
    return res.status(200).send(users);
  } catch (error) {
    return res.status(400).send(error.message);
  }
}

async function createUserController(req, res) {
  try {
    const user = await userService.createUserService(req.body);
    return res.status(201).send(user);
  } catch (error) {
    return res.status(400).send(error.message);
  }
}

// Cria o usuário administrador padrão (idempotente)
// async function seedAdmUserController(req, res) {
//   try {
//     const user = await userService.createUserService({
//       name: "Administrador",
//       email: "adm@grautomoveis.com.br",
//       password: "GRauto@2026",
//     });
//     const { password, ...safeUser } = user.toObject ? user.toObject() : user;
//     return res.status(201).send(safeUser);
//   } catch (error) {
//     if (error.message === "Usuário já existe") {
//       return res.status(200).send({ message: "Usuário adm já existe" });
//     }
//     return res.status(400).send(error.message);
//   }
// }

async function getByIdUserController(req, res) {
  try {
    const user = await userService.getByIdUserService(req.params.id);
    return res.status(200).send(user);
  } catch (error) {
    return res.status(400).send(error.message);
  }
}

async function updateUserController(req, res) {
  try {
    const user = await userService.updateUserService(req.params.id, req.body);
    return res.status(200).send(user);
  } catch (error) {
    return res.status(400).send(error.message);
  }
}

async function deleteUserController(req, res) {
  try {
    await userService.deleteUserService(req.params.id);
    return res.status(200).send({ message: "Usuário deletado com sucesso" });
  } catch (error) {
    return res.status(400).send(error.message);
  }
}

async function findUserByIdController(req, res) {
  try {
    const user = await userService.findUserByIdService(
      req.params.id,
      req.userId,
    );
    return res.send(user);
  } catch (e) {
    return res.status(400).send(e.message);
  }
}

export default {
  getAllUsersController,
  updateUserController,
  createUserController,
  seedAdmUserController,
  deleteUserController,
  getByIdUserController,
  findUserByIdController,
};
