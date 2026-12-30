import { useState } from "react";
import { director } from "../config/director";
import { alternarSonido } from "../utils/sonido";

export default function Controles({ alRepetir }) {
  const [sonido, setSonido] = useState(false);

  return (
    <footer className="controles">
      <p>Tocá el cielo para lanzar fuegos</p>
      <button
        type="button"
        onClick={() => director.pedidos.push({ cohetes: 24, chorros: 7 })}
      >
        Gran final
      </button>
      <button
        type="button"
        aria-pressed={sonido}
        onClick={() => setSonido(alternarSonido())}
      >
        {sonido ? "Silenciar" : "Activar sonido"}
      </button>
      <button type="button" onClick={alRepetir}>
        Repetir
      </button>
    </footer>
  );
}
