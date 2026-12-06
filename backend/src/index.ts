import "dotenv/config";
import path from "node:path";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";
import authRouter from "./auth";
import incidenciasRouter from "./incidencias";
import { cargarDatosDemo } from "./datos-demo";
import { requiereRol, requiereSesion } from "./acceso";

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const produccion = process.env.NODE_ENV === "production";

// Detrás del proxy del hosting, hace falta para ver la IP real de cada visitante
if (produccion) {
  app.set("trust proxy", 1);
}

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

// La web compilada (carpeta frontend/dist)
const carpetaWeb = path.join(__dirname, "../../frontend/dist");
app.use(express.static(carpetaWeb));

// Cualquier otra petición GET que no sea de la API devuelve la web
app.use((req, res, next) => {
  if (req.method !== "GET" || req.path.startsWith("/api")) {
    next();
    return;
  }
  res.sendFile(path.join(carpetaWeb, "index.html"));
});

async function iniciar() {
  // Solo en el hosting de demostración, donde la base de datos empieza vacía
  if (process.env.CARGAR_DEMO === "true") {
    await cargarDatosDemo();
  }

  app.listen(PORT, () => {
    console.log(`Servidor escuchando en http://localhost:${PORT}`);
  });
}

iniciar();