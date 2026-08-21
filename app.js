import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDatabase from "./src/database/database.js";
import router from "./src/routes/index.js";

const app = express();

// TODO: trocar SEUDOMINIO / westjoinville-front pelos domínios reais do cliente
const allowedOrigins = [
  "https://www.SEUDOMINIO.com.br",
  "https://SEUDOMINIO.com.br",
  "https://westjoinville-front.vercel.app",
  "http://localhost:5173",
  "http://localhost:3000",
];

const corsOptions = {
  origin: (origin, callback) => {
    // permite requisições sem origin (ex: Postman, curl, Google crawler)
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS bloqueado para origin: ${origin}`));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "Cache-Control", "Pragma"],
};

// CORS deve ser o primeiro middleware — antes do banco e de qualquer outra coisa.
// O preflight OPTIONS precisa ser respondido imediatamente, sem passar pelo banco.
app.options("*", cors(corsOptions));
app.use(cors(corsOptions));

app.use(async (req, res, next) => {
  try {
    await connectDatabase();
    next();
  } catch (err) {
    res.status(500).json({ error: "Database connection failed" });
  }
});

app.use(express.json());
app.use(router);

export default app;
