import { Router } from "express";
import argon2 from "argon2";
import { z } from "zod";
import db from "./db";

const router = Router();

const registroSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(10).max(128),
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

export default router;