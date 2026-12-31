import { MathUtils, Vector3 } from "three";

const direccion = new Vector3();

// ¿Qué tan vertical es la pantalla? 0 = apaisada, 1 = celular parado.
// Los valores intermedios (tablets) dan un punto medio, sin saltos.
export function cuantoVertical(aspecto) {
  return MathUtils.clamp((1.35 - aspecto) / 0.75, 0, 1);
}

// Hasta dónde se ve hacia cada lado, según hacia dónde mira la cámara.
// Multiplicando por una distancia, da la posición en el mundo.
export function bordesVisibles(camera, aspecto) {
  camera.getWorldDirection(direccion);
  const giro = Math.atan2(direccion.x, -direccion.z);
  const inclinacion = Math.asin(direccion.y);
  const mitadAlto = MathUtils.degToRad(camera.fov / 2);
  const mitadAncho = Math.atan(Math.tan(mitadAlto) * aspecto);
  return {
    izquierda: Math.tan(giro - mitadAncho),
    derecha: Math.tan(giro + mitadAncho),
    arriba: Math.tan(inclinacion + mitadAlto),
  };
}
