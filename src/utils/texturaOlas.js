import {
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  RepeatWrapping,
} from "three";

// Fabrica un "mapa de normales": una imagen donde cada píxel
// dice hacia dónde se inclina la superficie del agua en ese punto.
export function crearTexturaOlas(lado = 256) {
  // Sumamos ondas chicas en varias direcciones.
  // Frecuencias enteras = la textura se repite sin que se note la unión.
  const ondas = Array.from({ length: 36 }, () => {
    const fx = Math.round(Math.random() * 28 - 14);
    const fy = Math.round(Math.random() * 28 - 14);
    return {
      fx,
      fy,
      fase: Math.random() * Math.PI * 2,
      fuerza: 1 / (2 + Math.hypot(fx, fy)),
    };
  });

  const datos = new Uint8Array(lado * lado * 4);

  for (let y = 0; y < lado; y++) {
    for (let x = 0; x < lado; x++) {
      let dx = 0;
      let dy = 0;
      for (const o of ondas) {
        const c =
          Math.cos(((x * o.fx + y * o.fy) / lado) * Math.PI * 2 + o.fase) *
          o.fuerza;
        dx += c * o.fx;
        dy += c * o.fy;
      }
      const nx = -dx * 0.12;
      const ny = -dy * 0.12;
      const largo = Math.hypot(nx, ny, 1);
      const i = (y * lado + x) * 4;
      datos[i] = ((nx / largo) * 0.5 + 0.5) * 255;
      datos[i + 1] = ((ny / largo) * 0.5 + 0.5) * 255;
      datos[i + 2] = ((1 / largo) * 0.5 + 0.5) * 255;
      datos[i + 3] = 255;
    }
  }

  const textura = new DataTexture(datos, lado, lado);
  textura.wrapS = textura.wrapT = RepeatWrapping;
  textura.magFilter = LinearFilter;
  textura.minFilter = LinearMipmapLinearFilter;
  textura.generateMipmaps = true;
  textura.needsUpdate = true;
  return textura;
}
