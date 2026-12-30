import { crearAzar } from "../utils/azar";
import Focos from "./Focos";

const azar = crearAzar(77);

// Farolas de la costanera, a lo largo de la orilla
const farolas = Array.from({ length: 130 }, (_, i) => ({
  p: [-390 + i * 6 + azar(-1.5, 1.5), azar(2.5, 4), -224 + azar(-2, 2)],
  radio: azar(0.35, 0.7),
}));

// Algunas luces frías y rojas: carteles, muelles, barcos
const frias = Array.from({ length: 16 }, () => ({
  p: [azar(-200, 260), azar(2, 6), -223],
  radio: azar(0.4, 0.8),
}));
const rojas = Array.from({ length: 12 }, () => ({
  p: [azar(-200, 260), azar(2, 5), -222],
  radio: azar(0.4, 0.7),
}));

export default function Costa() {
  return (
    <>
      {/* La tierra firme donde se apoya la ciudad */}
      <mesh position={[0, 0.8, -275]}>
        <boxGeometry args={[1000, 1.6, 100]} />
        <meshBasicMaterial color="#060a14" />
      </mesh>
      <Focos lista={farolas} color="#ff9a3c" intensidad={3} />
      <Focos lista={frias} color="#7fd4ff" intensidad={2.5} />
      <Focos lista={rojas} color="#ff4030" intensidad={3} />
    </>
  );
}
