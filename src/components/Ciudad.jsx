import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, Object3D } from "three";
import { CONFIG } from "../config/escena";
import { director } from "../config/director";
import { crearAzar } from "../utils/azar";
import { fragmentCiudad, vertexCiudad } from "../shaders/ciudad";

// Devuelve la lista de edificios: posición y tamaño de cada uno
function planificarCiudad({ cantidad, ancho, centroX, alturaMax }) {
  const azar = crearAzar(2027);

  return Array.from({ length: cantidad }, (_, i) => {
    const x = (i / cantidad - 0.5) * ancho + azar(-4, 4);
    const centro = Math.exp(-(((x - centroX) / 95) ** 2)); // 1 en el centro, baja hacia los costados
    const alto = 6 + alturaMax * (0.16 + 0.84 * centro) * azar(0.3, 1);
    return {
      x,
      z: azar(-310, -235),
      ancho: azar(9, 18),
      alto,
      fondo: azar(8, 15),
    };
  });
}

export default function Ciudad() {
  const malla = useRef(null);
  const { ciudad } = CONFIG;
  const edificios = useMemo(() => planificarCiudad(ciudad), [ciudad]);

  // Uniforms: los datos que le mandamos de JavaScript al shader
  const uniforms = useMemo(
    () => ({
      uPared: { value: new Color(ciudad.pared) },
      uVentana: { value: new Color(ciudad.ventana) },
      uEncendidas: { value: ciudad.encendidas },
      uTiempo: { value: 0 },
      uCamaraZ: { value: CONFIG.camara.posicion[2] },
      uHazTan: { value: -2 },
      uHazFuerza: { value: 0 },
    }),
    [ciudad],
  );

  // Ubicamos cada copia una sola vez, antes de que se vea la pantalla
  useLayoutEffect(() => {
    const molde = new Object3D();
    edificios.forEach((e, i) => {
      molde.position.set(e.x, e.alto / 2, e.z);
      molde.scale.set(e.ancho, e.alto, e.fondo);
      molde.updateMatrix();
      malla.current.setMatrixAt(i, molde.matrix);
    });
    malla.current.instanceMatrix.needsUpdate = true;
    malla.current.computeBoundingSphere();
  }, [edificios]);

  useFrame((_, delta) => {
    const u = malla.current.material.uniforms;
    u.uTiempo.value += delta;
    u.uHazTan.value = director.hazTan;
    u.uHazFuerza.value = director.hazFuerza;
  });

  return (
    <instancedMesh ref={malla} args={[null, null, edificios.length]}>
      <boxGeometry />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={vertexCiudad}
        fragmentShader={fragmentCiudad}
      />
    </instancedMesh>
  );
}
