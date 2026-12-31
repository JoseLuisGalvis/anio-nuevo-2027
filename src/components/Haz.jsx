import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, Color, MathUtils } from "three";
import { CONFIG } from "../config/escena";
import { director } from "../config/director";
import { bordesVisibles } from "../utils/pantalla";
import { fragmentHaz, vertexHaz } from "../shaders/haz";

const Z_HAZ = -216; // justo delante de la costa
const ALTO = 260;

export default function Haz() {
  const plano = useRef(null);
  const luz = useRef(null);
  const objetivo = useRef(null);
  const { color, potencia } = CONFIG.haz;

  const uniforms = useMemo(
    () => ({
      uFuerza: { value: 0 },
      uTiempo: { value: 0 },
      uColor: { value: new Color(color) },
    }),
    [color],
  );

  // Una spotLight apunta siempre a su "target": le damos el nuestro
  useLayoutEffect(() => {
    luz.current.target = objetivo.current;
  }, []);

  useFrame(({ size, camera }, delta) => {
    // ¿Hasta dónde se ve hacia los costados? Depende de la forma de la pantalla
    const { izquierda, derecha } = bordesVisibles(
      camera,
      size.width / size.height,
    );
    director.hazTan = MathUtils.lerp(
      izquierda - 0.2,
      derecha + 0.2,
      director.haz,
    );

    // 1) El rayo visible
    plano.current.position.x = director.hazTan * (camera.position.z - Z_HAZ);
    plano.current.visible = director.hazFuerza > 0.001;
    const u = plano.current.material.uniforms;
    u.uFuerza.value = director.hazFuerza;
    u.uTiempo.value += delta;

    // 2) La luz real, que barre el puente en la misma dirección
    objetivo.current.position.set(
      director.hazTan * 110,
      30,
      camera.position.z - 110,
    );
    luz.current.intensity = director.hazFuerza * potencia;
  });

  return (
    <>
      <mesh ref={plano} position={[0, ALTO / 2, Z_HAZ]} visible={false}>
        <planeGeometry args={[ALTO, ALTO]} />
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={vertexHaz}
          fragmentShader={fragmentHaz}
          blending={AdditiveBlending}
          transparent
          depthWrite={false}
        />
      </mesh>

      <object3D ref={objetivo} />
      <spotLight
        ref={luz}
        position={[0, 42, 40]}
        color={color}
        intensity={0}
        angle={0.2}
        penumbra={1}
        decay={0}
      />
    </>
  );
}
