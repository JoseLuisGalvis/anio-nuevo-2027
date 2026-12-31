import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils } from "three";
import { CONFIG } from "../config/escena";
import { cuantoVertical } from "../utils/pantalla";

// Reencuadra la escena cuando cambia la forma de la pantalla
export default function Camara() {
  const anterior = useRef(0);

  useFrame(({ camera, size }) => {
    const aspecto = size.width / size.height;
    if (aspecto === anterior.current) return; // nada cambió
    anterior.current = aspecto;

    const { mira, fov, vertical } = CONFIG.camara;
    const v = cuantoVertical(aspecto);
    camera.fov = MathUtils.lerp(fov, vertical.fov, v);
    camera.lookAt(
      ...mira.map((n, i) => MathUtils.lerp(n, vertical.mira[i], v)),
    );
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  });

  return null;
}
