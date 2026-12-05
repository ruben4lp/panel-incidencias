import { Router } from "express";
import argon2 from "argon2";
import jwt from "jsonwebtoken";
import { z } from "zod";
import db from "./db";

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error("Falta JWT_SECRET en el archivo .env");
}

const router = Router();

// Hash de relleno para que el login tarde lo mismo exista o no el email
const hashRelleno = argon2.hash("relleno-para-igualar-tiempos");

const registroSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(10).max(128),
});

const loginSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(1).max(128),
});

router.post("/registro", async (req, res) => {
  const datos = registroSchema.safeParse(req.body);
  if (!datos.success) {
    res.status(400).json({ error: "Datos no válidos" });
    return;
  }

  const email = datos.data.email.toLowerCase();

  const existe = db.prepare("SELECT id FROM usuarios WHERE email = ?").get(email);
  if (existe) {
    res.status(409).json({ error: "No se pudo completar el registro" });
    return;
  }

  const hash = await argon2.hash(datos.data.password);
  db.prepare("INSERT INTO usuarios (email, password_hash) VALUES (?, ?)").run(email, hash);

  res.status(201).json({ mensaje: "Usuario creado" });
});

router.post("/login", async (req, res) => {
  const datos = loginSchema.safeParse(req.body);
  if (!datos.success) {
    res.status(400).json({ error: "Datos no válidos" });
    return;
  }

  const email = datos.data.email.toLowerCase();

  const usuario = db
    .prepare("SELECT id, password_hash, rol FROM usuarios WHERE email = ?")
    .get(email) as { id: number; password_hash: string; rol: string } | undefined;

  const hash = usuario ? usuario.password_hash : await hashRelleno;
  const valido = await argon2.verify(hash, datos.data.password);

  if (!usuario || !valido) {
    res.status(401).json({ error: "Credenciales incorrectas" });
    return;
  }

  const token = jwt.sign({ sub: String(usuario.id), rol: usuario.rol }, JWT_SECRET, {
    algorithm: "HS256",
    expiresIn: "1h",
  });

  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 1000,
  });

  res.json({ mensaje: "Sesión iniciada" });
});
router.post("/logout", (_req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
  });
  res.json({ mensaje: "Sesión cerrada" });
});
export default router;