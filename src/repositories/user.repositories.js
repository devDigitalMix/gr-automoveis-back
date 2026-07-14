import User from "../models/User.js";

async function getAllUsersRepository() {
  return User.find().sort({ _id: -1 });
}

async function createUserRepository(data) {
  return User.create(data);
}

async function updateUserRepository(id, data) {
  return User.findByIdAndUpdate(id, data, { new: true });
}

async function deleteUserRepository(id) {
  return User.findByIdAndDelete(id);
}

async function findByEmailUserRepository(email) {
  return User.findOne({ email: email });
}

async function findByIdUserRepository(id) {
  return User.findById(id);
}

export default {
  getAllUsersRepository,
  createUserRepository,
  updateUserRepository,
  deleteUserRepository,
  findByEmailUserRepository,
  findByIdUserRepository,
};
