import { Router } from "express";
import { z } from "zod";
import db from "./db";
import { requiereRol, requiereSesion } from "./acceso";
import type { UsuarioSesion } from "./acceso";

const router = Router();

// Todas las rutas de este archivo exigen sesión
router.use(requiereSesion);

const crearSchema = z.object({
  titulo: z.string().trim().min(3).max(120),
  descripcion: z.string().trim().min(5).max(2000),
});

const estadoSchema = z.object({
  estado: z.enum(["abierta", "en_curso", "cerrada"]),
});

interface Incidencia {
  id: number;
  titulo: string;
  descripcion: string;
  estado: string;
  creador_id: number;
  tecnico_id: number | null;
  creado_en: string;
}

function idValido(valor: string): number | null {
  const n = Number(valor);
  return Number.isInteger(n) && n > 0 ? n : null;
}

// Crear una incidencia (cualquier usuario con sesión)
router.post("/", (req, res) => {
  const datos = crearSchema.safeParse(req.body);
  if (!datos.success) {
    res.status(400).json({ error: "Datos no válidos" });
    return;
  }

  const usuario = res.locals.usuario as UsuarioSesion;
  const resultado = db
    .prepare("INSERT INTO incidencias (titulo, descripcion, creador_id) VALUES (?, ?, ?)")
    .run(datos.data.titulo, datos.data.descripcion, usuario.id);

  res.status(201).json({ id: resultado.lastInsertRowid });
});

// Listar incidencias: el usuario solo ve las suyas; técnico y admin ven todas
router.get("/", (_req, res) => {
  const usuario = res.locals.usuario as UsuarioSesion;

  const incidencias =
    usuario.rol === "usuario"
      ? db.prepare("SELECT * FROM incidencias WHERE creador_id = ? ORDER BY id DESC").all(usuario.id)
      : db.prepare("SELECT * FROM incidencias ORDER BY id DESC").all();

  res.json(incidencias);
});

// Ver una incidencia concreta
router.get("/:id", (req, res) => {
  const id = idValido(String(req.params.id));
  if (id === null) {
    res.status(400).json({ error: "Identificador no válido" });
    return;
  }

  const usuario = res.locals.usuario as UsuarioSesion;
  const incidencia = db
    .prepare("SELECT * FROM incidencias WHERE id = ?")
    .get(id) as Incidencia | undefined;

  // Si no existe, o es de otro usuario, la respuesta es la misma
  if (!incidencia || (usuario.rol === "usuario" && incidencia.creador_id !== usuario.id)) {
    res.status(404).json({ error: "Incidencia no encontrada" });
    return;
  }

  res.json(incidencia);
});

// Cambiar el estado (solo técnico y admin)
router.patch("/:id/estado", requiereRol("tecnico", "admin"), (req, res) => {
  const id = idValido(String(req.params.id));
  const datos = estadoSchema.safeParse(req.body);
  if (id === null || !datos.success) {
    res.status(400).json({ error: "Datos no válidos" });
    return;
  }

  const usuario = res.locals.usuario as UsuarioSesion;
  const resultado = db
    .prepare("UPDATE incidencias SET estado = ?, tecnico_id = COALESCE(tecnico_id, ?) WHERE id = ?")
    .run(datos.data.estado, usuario.id, id);

  if (resultado.changes === 0) {
    res.status(404).json({ error: "Incidencia no encontrada" });
    return;
  }

  res.json({ mensaje: "Estado actualizado" });
});

export default router;