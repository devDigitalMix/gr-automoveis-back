/**
 * Cria (ou reseta a senha de) um usuário administrador direto no MongoDB.
 *
 * Roda localmente, sem passar por HTTP — então não depende do servidor estar no ar,
 * nem de CORS, nem do deploy na Vercel. Usa a mesma DATABASE_URL do .env e o mesmo
 * hash bcrypt que o /auth/login espera, então o usuário criado aqui loga normalmente.
 *
 *   node scripts/create-admin.js
 *   node scripts/create-admin.js "Administrador" adm@westmotos.com.br SenhaForte123
 *   node scripts/create-admin.js "Administrador" adm@westmotos.com.br SenhaNova123 --force
 *
 * --force  reseta a senha caso o e-mail já exista.
 */
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";
import User from "../src/models/User.js";

const args = process.argv.slice(2);
const force = args.includes("--force");
const positional = args.filter((a) => !a.startsWith("--"));

async function ask(question, { silent = false } = {}) {
  const rl = readline.createInterface({ input: stdin, output: stdout });
  if (silent) {
    // Esconde a digitação da senha
    rl.output.write = ((write) =>
      function (chunk, ...rest) {
        if (rl.stdoutMuted && !/\n/.test(chunk)) return true;
        return write.call(this, chunk, ...rest);
      })(rl.output.write);
    rl.stdoutMuted = true;
  }
  const answer = await rl.question(question);
  if (silent) stdout.write("\n");
  rl.close();
  return answer.trim();
}

async function main() {
  const uri = process.env.DATABASE_URL;

  if (!uri) {
    console.error("✖ DATABASE_URL não encontrada. Confira o .env na raiz do back.");
    process.exit(1);
  }

  // mongodb+srv://user:pass@cluster.mongodb.net/NOME_DO_BANCO?params
  // Sem NOME_DO_BANCO na URI, o Mongoose usa o banco 'test'.
  const dbInUri = uri.split("/")[3]?.split("?")[0];
  if (!dbInUri) {
    console.warn(
      "⚠  A DATABASE_URL não especifica um banco — o Mongoose vai usar 'test'.\n" +
        "   Se isso não for intencional, acrescente o nome antes do '?':\n" +
        "   ...mongodb.net/westmotos?appName=Cluster0\n",
    );
  }

  const name = positional[0] || (await ask("Nome: "));
  const email = (positional[1] || (await ask("E-mail: "))).toLowerCase();
  const password = positional[2] || (await ask("Senha: ", { silent: true }));

  if (!name || !email || !password) {
    console.error("✖ Nome, e-mail e senha são obrigatórios.");
    process.exit(1);
  }
  if (password.length < 6) {
    console.error("✖ A senha precisa ter pelo menos 6 caracteres.");
    process.exit(1);
  }

  console.log(`\n→ Conectando em ${uri.replace(/:\/\/[^@]+@/, "://***:***@")}`);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
  console.log(`✔ Conectado — banco: ${mongoose.connection.name}`);

  const existing = await User.findOne({ email });

  if (existing && !force) {
    console.error(
      `\n✖ Já existe um usuário com o e-mail ${email}.\n` +
        `  Para resetar a senha dele, rode de novo com --force.`,
    );
    await mongoose.disconnect();
    process.exit(1);
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  if (existing) {
    existing.name = name;
    existing.password = hashedPassword;
    await existing.save();
    console.log(`\n✔ Senha do usuário ${email} atualizada.`);
  } else {
    const user = await User.create({ name, email, password: hashedPassword });
    console.log(`\n✔ Admin criado — id ${user._id}`);
  }

  const total = await User.countDocuments();
  console.log(`  Total de usuários no banco: ${total}`);
  console.log(`\n  Agora é só logar em /adm com ${email}\n`);

  await mongoose.disconnect();
}

main().catch(async (e) => {
  console.error("\n✖ Falhou:", e.message);
  if (/ETIMEDOUT|ENOTFOUND|Server selection/i.test(e.message)) {
    console.error(
      "\n  Isso costuma ser o IP allowlist do Atlas. Em Network Access,\n" +
        "  libere o seu IP atual (ou 0.0.0.0/0 enquanto estiver desenvolvendo).",
    );
  }
  if (/authentication failed|bad auth/i.test(e.message)) {
    console.error("\n  Usuário ou senha do banco errados na DATABASE_URL.");
  }
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
