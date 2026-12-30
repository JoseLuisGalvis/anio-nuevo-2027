import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { PlaneGeometry, Vector3 } from "three";
import { Water } from "three/addons/objects/Water.js";
import { CONFIG } from "../config/escena";
import { crearTexturaOlas } from "../utils/texturaOlas";

export default function Agua() {
  const ref = useRef(null);
  const { color, distorsion, tamanoOla } = CONFIG.agua;

  // useMemo: el agua se construye una sola vez, no en cada render
  const agua = useMemo(() => {
    const w = new Water(new PlaneGeometry(1000, 1000), {
      textureWidth: 1024,
      textureHeight: 1024,
      waterNormals: crearTexturaOlas(),
      sunDirection: new Vector3(0, 1, 0),
      sunColor: "#000000", // es de noche: sin sol
      waterColor: color,
      distortionScale: distorsion,
      fog: true,
    });
    w.material.uniforms.size.value = tamanoOla;
    return w;
  }, [color, distorsion, tamanoOla]);

  // useFrame corre en cada cuadro. delta = segundos desde el anterior
  useFrame((_, delta) => {
    ref.current.material.uniforms.time.value += delta * CONFIG.agua.velocidad;
  });

  return <primitive ref={ref} object={agua} rotation-x={-Math.PI / 2} />;
}
