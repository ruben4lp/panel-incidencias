import { useEffect, useState } from "react";
import { obtenerUsuario } from "./api";
import type { Usuario } from "./api";
import Acceso from "./Acceso";
import Panel from "./Panel";

export default function App() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);

  // Al abrir la web, comprueba si ya hay una sesión iniciada
  useEffect(() => {
    let activo = true;
    obtenerUsuario().then((u) => {
      if (activo) {
        setUsuario(u);
        setCargando(false);
      }
    });
    return () => {
      activo = false;
    };
  }, []);

  async function alAcceder() {
    setUsuario(await obtenerUsuario());
  }

  if (cargando) {
    return <p className="cargando">Cargando...</p>;
  }

  if (!usuario) {
    return <Acceso alAcceder={alAcceder} />;
  }

  return <Panel usuario={usuario} alSalir={() => setUsuario(null)} />;
}