import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, MathUtils, Vector3 } from "three";
import { CONFIG } from "../config/escena";
import { director } from "../config/director";
import { crearPirotecnia } from "../utils/pirotecnia";
import { bordesVisibles } from "../utils/pantalla";
import { sonarEstallido } from "../utils/sonido";
import { fragmentFuegos, vertexFuegos } from "../shaders/fuegos";

const Z = -205; // sobre el agua, delante de la ciudad
const azar = MathUtils.randFloat;
const rayo = new Vector3();

// Convierte un punto de la pantalla (-1 a 1) en un lugar del cielo:
// tiramos un rayo desde la cámara y vemos dónde cruza el plano de los fuegos
function puntoEnElCielo([px, py], camera) {
  rayo.set(px, py, 0.5).unproject(camera).sub(camera.position);
  rayo.multiplyScalar((Z - camera.position.z) / rayo.z).add(camera.position);
  return { x: rayo.x, y: Math.max(35, rayo.y) };
}

export default function Fuegos() {
  const material = useRef(null);
  const luz = useRef(null);
  const estado = useRef({ proximo: 0, pendientes: [], estallidos: [] });
  const { fuegos } = CONFIG;

  const piro = useMemo(() => crearPirotecnia(fuegos), [fuegos]);
  const uniforms = useMemo(
    () => ({ uTiempo: { value: 0 }, uPixeles: { value: 400 } }),
    [],
  );

  useFrame(({ camera, size, gl }, delta) => {
    const e = estado.current;
    const u = material.current.uniforms;
    u.uTiempo.value += Math.min(delta, 0.1); // si cambiás de pestaña, no pega un salto
    u.uPixeles.value = (size.height * gl.getPixelRatio()) / 2;
    const ahora = u.uTiempo.value;

    // Los límites del cielo que se ve a esa distancia
    const lejos = camera.position.z - Z;
    const bordes = bordesVisibles(camera, size.width / size.height);
    const centro = ((bordes.izquierda + bordes.derecha) / 2) * lejos;
    const mitadAncho = ((bordes.derecha - bordes.izquierda) / 2) * lejos;
    const techo = camera.position.y + bordes.arriba * lejos * 0.88;
    const cohete = (fuerza, lugar) =>
      e.estallidos.push(
        piro.lanzar({
          x: centro + azar(-0.9, 0.9) * mitadAncho,
          y: azar(72, techo),
          z: Z + azar(-12, 12),
          ahora,
          fuerza,
          ...lugar,
        }),
      );

    // 1) Pedidos del director: clics, salvas y chorros
    for (const pedido of director.pedidos.splice(0)) {
      if (pedido.punto) cohete(1, puntoEnElCielo(pedido.punto, camera));
      for (let i = 0; i < (pedido.cohetes ?? 0); i++) {
        e.pendientes.push({
          cuando: ahora + i * azar(0.08, 0.2),
          fuerza: azar(0.85, 1.2),
        });
      }
      for (let i = 0; i < (pedido.chorros ?? 0); i++) {
        const parte = (i + 0.5) / pedido.chorros; // repartidos a lo ancho
        piro.chorro({
          x: centro + MathUtils.lerp(-0.35, 0.95, parte) * mitadAncho,
          z: Z,
          ahora,
        });
      }
    }
    e.pendientes = e.pendientes.filter((p) => {
      if (p.cuando > ahora) return true;
      cohete(p.fuerza);
      return false;
    });

    // 2) Mientras dure la fiesta, un cohete cada tanto
    if (director.fiesta && ahora > e.proximo) {
      cohete(azar(0.75, 1.1));
      e.proximo = ahora + azar(fuegos.pausaMin, fuegos.pausaMax);

      // Y cada tanto, una gran salva
      e.salva ??= ahora + fuegos.cadaSalva;
      if (ahora > e.salva) {
        director.pedidos.push({ cohetes: 14, chorros: 5 });
        e.salva = ahora + fuegos.cadaSalva;
      }
    }

    // 3) Cada estallido ilumina el puente un instante
    const l = luz.current;
    l.intensity *= Math.exp(-delta * 4);
    e.estallidos = e.estallidos.filter((b) => {
      if (b.cuando > ahora) return true;
      l.color.copy(b.color);
      l.position.set(b.x * 0.4, b.y, -40);
      l.intensity = 2.2 * b.fuerza;
      sonarEstallido({ lado: (b.x - centro) / mitadAncho, fuerza: b.fuerza });
      return false;
    });
  });

  return (
    <>
      <points geometry={piro.geometria} frustumCulled={false}>
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={vertexFuegos}
          fragmentShader={fragmentFuegos}
          blending={AdditiveBlending}
          transparent
          depthWrite={false}
        />
      </points>
      <pointLight ref={luz} intensity={0} decay={0} />
    </>
  );
}
