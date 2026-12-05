import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import authRouter from "./auth";
import incidenciasRouter from "./incidencias";
import { requiereRol, requiereSesion } from "./acceso";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

app.get("/api/salud", (_req, res) => {
  res.json({ estado: "ok" });
});

app.use("/api/auth", authRouter);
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