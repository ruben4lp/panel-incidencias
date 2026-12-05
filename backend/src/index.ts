import "dotenv/config";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";
import authRouter from "./auth";
import incidenciasRouter from "./incidencias";
import { requiereRol, requiereSesion } from "./acceso";

const app = express();
const PORT = 3000;

app.use(helmet());
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

// Máximo 10 peticiones de registro o login cada 15 minutos por IP
const limiteAuth = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Demasiados intentos, inténtalo más tarde" },
});

app.get("/api/salud", (_req, res) => {
  res.json({ estado: "ok" });
});

app.use("/api/auth", limiteAuth, authRouter);
app.use("/api/incidencias", incidenciasRouter);

// Ruta de prueba: cualquier usuario con sesión
app.get("/api/yo", requiereSesion, (_req, res) => {
  res.json({ usuario: res.locals.usuario });
});

// Ruta de prueba: solo admin
app.get("/api/admin/prueba", requiereSesion, requiereRol("admin"), (_req, res) => {
  res.json({ mensaje: "Bienvenido, admin" });
});

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});