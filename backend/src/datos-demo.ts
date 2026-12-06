import argon2 from "argon2";
import db from "./db";

// Contraseña pública de las cuentas de demostración (se indica en el README)
const CLAVE_DEMO = "DemoClave2026!";

export async function cargarDatosDemo() {
  const { total } = db
    .prepare("SELECT COUNT(*) AS total FROM usuarios")
    .get() as { total: number };

  // Solo rellena la base de datos si está vacía
  if (total > 0) return;

  const hash = await argon2.hash(CLAVE_DEMO);

  const insertarUsuario = db.prepare(
    "INSERT INTO usuarios (email, password_hash, rol) VALUES (?, ?, ?)"
  );
  const usuario = insertarUsuario.run("usuario@demo.com", hash, "usuario").lastInsertRowid;
  const tecnico = insertarUsuario.run("tecnico@demo.com", hash, "tecnico").lastInsertRowid;
  insertarUsuario.run("admin@demo.com", hash, "admin");

  const insertarIncidencia = db.prepare(
    "INSERT INTO incidencias (titulo, descripcion, estado, creador_id, tecnico_id) VALUES (?, ?, ?, ?, ?)"
  );
  insertarIncidencia.run(
    "Router sin conexión",
    "El router de la oficina no da internet desde esta mañana.",
    "abierta",
    usuario,
    null
  );
  insertarIncidencia.run(
    "Impresora atascada",
    "La impresora de la planta 2 no coge papel y muestra un error de atasco.",
    "en_curso",
    usuario,
    tecnico
  );
  insertarIncidencia.run(
    "Cambio de monitor",
    "Solicito sustituir el monitor de mi puesto, tiene una línea vertical.",
    "cerrada",
    usuario,
    tecnico
  );

  console.log("Datos de demostración cargados");
}