import authService from "../services/auth.service.js";

const loginController = async (req, res) => {
  const { email, password } = req.body;

  try {
    const token = await authService.loginService({ email, password });
    return res.send(token);
  } catch (e) {
    return res.status(401).send(e.message);
  }
};

// TODO: temporário — remover depois
// const seedAdminController = async (req, res) => {
//   try {
//     const result = await authService.seedAdminService();
//     return res.send(result);
//   } catch (e) {
//     return res.status(500).send(e.message);
//   }
// };

export default { loginController };
