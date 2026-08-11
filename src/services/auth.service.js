import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import "dotenv/config";
import userRepositories from "../repositories/user.repositories.js";

function generateToken(id) {
  return jwt.sign({ id: id }, process.env.SECRET_JWT, { expiresIn: 175000 });
}

// TODO: temporário — remover depois. Cria o admin padrão se não existir.
// const seedAdminService = async () => {
//   const email = "joao.binelo@digitalmix.tech";
//   const existing = await userRepositories.findByEmailUserRepository(email);
//   if (existing) return { created: false };

//   const hashedPassword = await bcrypt.hash("Fv020385#", 10);
//   await userRepositories.createUserRepository({
//     name: "João Binelo",
//     email,
//     password: hashedPassword,
//   });
//   return { created: true };
// };

const loginService = async ({ email, password }) => {
  const user = await userRepositories.findByEmailUserRepository(email);

  if (!user) throw new Error("Wrong password or email");
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) throw new Error("Invalid password");

  const token = generateToken(user.id);

  return token;
};

export default { loginService, generateToken };
