import { useState } from "react";
import type { FormEvent } from "react";
import { iniciarSesion, registrar } from "./api";

interface Props {
  alAcceder: () => void;
}

export default function Acceso({ alAcceder }: Props) {
  const [modo, setModo] = useState<"login" | "registro">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setError("");
    setCargando(true);

    try {
      if (modo === "registro") {
        await registrar(email, password);
      }
      await iniciarSesion(email, password);
      alAcceder();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ha ocurrido un error");
    } finally {
      setCargando(false);
    }
  }

  return (
    <main className="acceso">
      <h1>Panel de incidencias</h1>
      <h2>{modo === "login" ? "Iniciar sesión" : "Crear cuenta"}</h2>

      <form onSubmit={enviar}>
        <label>
          Correo electrónico
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
        </label>

        <label>
          Contraseña
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={modo === "registro" ? 10 : 1}
            autoComplete={modo === "registro" ? "new-password" : "current-password"}
          />
        </label>

        {modo === "registro" && <p className="ayuda">Mínimo 10 caracteres.</p>}
        {error && <p className="error" role="alert">{error}</p>}

        <button type="submit" disabled={cargando}>
          {cargando ? "Un momento..." : modo === "login" ? "Entrar" : "Registrarme"}
        </button>
      </form>

      <button
        type="button"
        className="enlace"
        onClick={() => {
          setModo(modo === "login" ? "registro" : "login");
          setError("");
        }}
      >
        {modo === "login" ? "¿No tienes cuenta? Regístrate" : "¿Ya tienes cuenta? Inicia sesión"}
      </button>
    </main>
  );
}