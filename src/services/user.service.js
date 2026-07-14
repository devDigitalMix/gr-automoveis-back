import userRepositories from "../repositories/user.repositories.js";
import bcrypt from "bcrypt";

async function getAllUsersService() {
  const users = await userRepositories.getAllUsersRepository();
  return users;
}

async function createUserService(data) {
  if (!data.name || !data.email || !data.password)
    throw new Error("Preencha todos os campos necessários");
  if (data.password) data.password = await bcrypt.hash(data.password, 10);
  const user = await userRepositories.findByEmailUserRepository(data.email);
  if (user) throw new Error("Usuário já existe");

  const newUser = await userRepositories.createUserRepository(data);
  if (newUser) return newUser;
}

async function getByIdUserService(id) {
  const user = await userRepositories.findByIdUserRepository(id);
  if (!user) throw new Error("Usuário não encontrado");
  return user;
}

async function updateUserService(id, data) {
  if (!data.name && !data.email & !data.password)
    throw new Error("Envie pelo menos um campo");
  const user = await userRepositories.findByIdUserRepository(id);
  if (!user) throw new Error("Usuário não encontrado");

  if (data.password && !(await bcrypt.compare(data.password, user.password))) {
    data.password = await bcrypt.hash(data.password, 10);
  }
  const userATT = await userRepositories.updateUserRepository(id, data);
  return userATT;
}

async function deleteUserService(id) {
  const user = await userRepositories.findByIdUserRepository(id);
  if (!user) throw new Error("Usuário não encontrado");
  await userRepositories.deleteUserRepository(id);
  return;
}

async function findUserByIdService(userIdParam, userIdLogged) {
  const idParam = userIdParam || userIdLogged;

  if (!idParam)
    throw new Error("Send an id in the parameters to search for the user");

  const user = await userRepositories.findByIdUserRepository(idParam);

  if (!user) throw new Error("User not found");

  return user;
}

export default {
  getAllUsersService,
  createUserService,
  updateUserService,
  deleteUserService,
  getByIdUserService,
  findUserByIdService,
};
