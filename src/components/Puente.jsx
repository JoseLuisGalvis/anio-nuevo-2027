import { useMemo } from "react";
import { CONFIG } from "../config/escena";
import { planoPuente } from "../utils/planoPuente";
import Barras from "./Barras";
import Calzada from "./Calzada";
import Focos from "./Focos";

export default function Puente() {
  const { puente } = CONFIG;
  const plano = useMemo(() => planoPuente(puente), [puente]);
  const y = puente.altoCalzada;

  return (
    <group position={puente.posicion} rotation-y={puente.giro}>
      <Barras lista={plano.acero}>
        <meshStandardMaterial
          color={puente.acero}
          roughness={0.6}
          metalness={0.2}
        />
      </Barras>

      <Barras lista={plano.vigas}>
        <meshStandardMaterial
          color={puente.viga}
          emissive={puente.viga}
          emissiveIntensity={0.25}
        />
      </Barras>

      <Focos lista={plano.focos} color={puente.foco} intensidad={2.5} />

      <Calzada
        ancho={puente.medioAncho * 2}
        largo={plano.largo}
        centro={plano.centro}
        altura={y}
      />

      {/* Luz cálida que sube desde la calzada y baña las torres */}
      {puente.torres.slice(1).map((s) => (
        <pointLight
          key={s}
          position={[0, y + 6, -s + 9]}
          color="#ffb45a"
          intensity={900}
          distance={70}
        />
      ))}
    </group>
  );
}
