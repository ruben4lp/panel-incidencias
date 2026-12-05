import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import db from "./db";

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error("Falta JWT_SECRET en el archivo .env");
}

export type Rol = "usuario" | "tecnico" | "admin";

export interface UsuarioSesion {
  id: number;
  rol: Rol;
}

// Comprueba que hay una sesión válida y guarda el usuario en res.locals
export function requiereSesion(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.token;
  if (typeof token !== "string") {
    res.status(401).json({ error: "No has iniciado sesión" });
    return;
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET as string, {
      algorithms: ["HS256"],
    });

    if (typeof payload === "string" || typeof payload.sub !== "string") {
      res.status(401).json({ error: "Sesión no válida" });
      return;
    }

    // El rol se lee de la base de datos, no del token,
    // así un cambio de rol o un usuario borrado se nota al instante
    const usuario = db
      .prepare("SELECT id, rol FROM usuarios WHERE id = ?")
      .get(Number(payload.sub)) as UsuarioSesion | undefined;

    if (!usuario) {
      res.status(401).json({ error: "Sesión no válida" });
      return;
    }

    res.locals.usuario = usuario;
    next();
  } catch {
    res.status(401).json({ error: "Sesión no válida" });
  }
}

// Comprueba que el usuario tiene uno de los roles permitidos
export function requiereRol(...rolesPermitidos: Rol[]) {
  return (_req: Request, res: Response, next: NextFunction) => {
    const usuario = res.locals.usuario as UsuarioSesion | undefined;
    if (!usuario || !rolesPermitidos.includes(usuario.rol)) {
      res.status(403).json({ error: "No tienes permiso para esto" });
      return;
    }
    next();
  };
}