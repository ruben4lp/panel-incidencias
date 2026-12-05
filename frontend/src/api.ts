export type Rol = "usuario" | "tecnico" | "admin";
export type Estado = "abierta" | "en_curso" | "cerrada";

export interface Usuario {
  id: number;
  rol: Rol;
}

export interface Incidencia {
  id: number;
  titulo: string;
  descripcion: string;
  estado: Estado;
  creador_id: number;
  tecnico_id: number | null;
  creado_en: string;
}

async function peticion<T>(url: string, opciones: RequestInit = {}): Promise<T> {
  const respuesta = await fetch(url, {
    ...opciones,
    headers: { "Content-Type": "application/json" },
  });

  const datos = await respuesta.json().catch(() => ({}));

  if (!respuesta.ok) {
    throw new Error(datos.error ?? "Ha ocurrido un error");
  }
  return datos as T;
}

export function registrar(email: string, password: string) {
  return peticion<{ mensaje: string }>("/api/auth/registro", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function iniciarSesion(email: string, password: string) {
  return peticion<{ mensaje: string }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function cerrarSesion() {
  return peticion<{ mensaje: string }>("/api/auth/logout", { method: "POST" });
}

export async function obtenerUsuario(): Promise<Usuario | null> {
  try {
    const datos = await peticion<{ usuario: Usuario }>("/api/yo");
    return datos.usuario;
  } catch {
    return null;
  }
}

export function listarIncidencias() {
  return peticion<Incidencia[]>("/api/incidencias");
}

export function crearIncidencia(titulo: string, descripcion: string) {
  return peticion<{ id: number }>("/api/incidencias", {
    method: "POST",
    body: JSON.stringify({ titulo, descripcion }),
  });
}

export function cambiarEstado(id: number, estado: Estado) {
  return peticion<{ mensaje: string }>(`/api/incidencias/${id}/estado`, {
    method: "PATCH",
    body: JSON.stringify({ estado }),
  });
}