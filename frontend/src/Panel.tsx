import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  cambiarEstado,
  cerrarSesion,
  crearIncidencia,
  listarIncidencias,
} from "./api";
import type { Estado, Incidencia, Usuario } from "./api";

interface Props {
  usuario: Usuario;
  alSalir: () => void;
}

const ETIQUETAS: Record<Estado, string> = {
  abierta: "Abierta",
  en_curso: "En curso",
  cerrada: "Cerrada",
};

export default function Panel({ usuario, alSalir }: Props) {
  const [incidencias, setIncidencias] = useState<Incidencia[]>([]);
  const [version, setVersion] = useState(0);
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [error, setError] = useState("");

  const puedeGestionar = usuario.rol === "tecnico" || usuario.rol === "admin";

  // Carga la lista al abrir el panel y cada vez que cambia "version"
  useEffect(() => {
    let activo = true;
    listarIncidencias()
      .then((datos) => {
        if (activo) setIncidencias(datos);
      })
      .catch((err) => {
        if (activo) setError(err instanceof Error ? err.message : "Error al cargar");
      });
    return () => {
      activo = false;
    };
  }, [version]);

  async function crear(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await crearIncidencia(titulo, descripcion);
      setTitulo("");
      setDescripcion("");
      setVersion((v) => v + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al crear");
    }
  }

  async function actualizarEstado(id: number, estado: Estado) {
    setError("");
    try {
      await cambiarEstado(id, estado);
      setVersion((v) => v + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al actualizar");
    }
  }

  async function salir() {
    await cerrarSesion().catch(() => undefined);
    alSalir();
  }

  return (
    <main className="panel">
      <header>
        <h1>Panel de incidencias</h1>
        <p>
          Rol: <strong>{usuario.rol}</strong>{" "}
          <button type="button" className="enlace" onClick={salir}>
            Cerrar sesión
          </button>
        </p>
      </header>

      <section>
        <h2>Nueva incidencia</h2>
        <form onSubmit={crear}>
          <label>
            Título
            <input
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              required
              minLength={3}
              maxLength={120}
            />
          </label>
          <label>
            Descripción
            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              required
              minLength={5}
              maxLength={2000}
              rows={4}
            />
          </label>
          <button type="submit">Crear incidencia</button>
        </form>
      </section>

      {error && <p className="error" role="alert">{error}</p>}

      <section>
        <h2>{puedeGestionar ? "Todas las incidencias" : "Mis incidencias"}</h2>
        {incidencias.length === 0 ? (
          <p>No hay incidencias todavía.</p>
        ) : (
          <ul className="lista">
            {incidencias.map((i) => (
              <li key={i.id}>
                <h3>{i.titulo}</h3>
                <p>{i.descripcion}</p>
                <p className="meta">
                  #{i.id} · {new Date(i.creado_en + "Z").toLocaleString("es-ES")}
                </p>
                {puedeGestionar ? (
                  <select
                    value={i.estado}
                    onChange={(e) => actualizarEstado(i.id, e.target.value as Estado)}
                  >
                    {(Object.keys(ETIQUETAS) as Estado[]).map((estado) => (
                      <option key={estado} value={estado}>
                        {ETIQUETAS[estado]}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className={`estado ${i.estado}`}>{ETIQUETAS[i.estado]}</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}