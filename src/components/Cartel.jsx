import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils, Vector2, Vector3 } from "three";
import { CONFIG } from "../config/escena";
import { director } from "../config/director";
import {
  ALTO,
  ANCHO,
  APICE_1,
  APICE_2,
  RADIO,
  dibujarCartel,
} from "../utils/dibujarCartel";
import { cuantoVertical } from "../utils/pantalla";
import { fragmentCartel, vertexCartel } from "../shaders/cartel";

const DISTANCIA = 150; // detrás de la primera torre, delante de la ciudad

function CartelListo({ texturas }) {
  const malla = useRef(null);
  const { cartel } = CONFIG;

  const uniforms = useMemo(
    () => ({
      uCara: { value: texturas.cara },
      uFocos: { value: texturas.focos },
      uTiempo: { value: 0 },
      uLuz: { value: 0 },
      uLlenado: { value: new Vector2() },
      uMedidas: { value: new Vector2(ANCHO, ALTO) },
      uArco: { value: new Vector3(RADIO, APICE_1, APICE_2) },
    }),
    [texturas],
  );

  useFrame(({ camera, size }, delta) => {
    const m = malla.current;
    m.visible = director.cartel > 0;
    if (!m.visible) return;

    const u = m.material.uniforms;
    u.uTiempo.value += delta;
    u.uLuz.value = director.cartelLuz;
    u.uLlenado.value.set(director.llenado1, director.llenado2);

    // Cuánto mide la pantalla a esa distancia
    const aspecto = size.width / size.height;
    const mitadAlto = Math.tan(MathUtils.degToRad(camera.fov / 2)) * DISTANCIA;
    const mitadAncho = mitadAlto * aspecto;

    // Mezclamos la ubicación apaisada con la vertical
    const v = cuantoVertical(aspecto);
    const mezcla = (dato) =>
      MathUtils.lerp(cartel[dato], cartel.vertical[dato], v);

    const w = Math.min(
      mitadAncho * 2 * mezcla("ancho"),
      mitadAlto * 2 * cartel.altoMax * (ANCHO / ALTO),
    );
    const h = (w * ALTO) / ANCHO;

    // De "afuera, a la izquierda" hasta su lugar
    const afuera = -mitadAncho - w / 2 - 4;
    const destino = mezcla("centroX") * mitadAncho;
    const t = u.uTiempo.value;
    m.position.set(
      MathUtils.lerp(afuera, destino, director.cartel),
      mezcla("centroY") * mitadAlto + Math.sin(t * 0.9) * 0.4,
      -DISTANCIA,
    );
    m.position.applyMatrix4(camera.matrixWorld); // de coordenadas de cámara a mundo
    m.quaternion.copy(camera.quaternion); // siempre de frente
    m.rotateZ((1 - director.cartel) * 0.12 + Math.sin(t * 0.7) * 0.004);
    m.scale.set(w, h, 1);
  });

  return (
    <mesh ref={malla} visible={false} renderOrder={1}>
      <planeGeometry />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={vertexCartel}
        fragmentShader={fragmentCartel}
        transparent
        premultipliedAlpha
        depthWrite={false}
      />
    </mesh>
  );
}

export default function Cartel() {
  const [texturas, setTexturas] = useState(null);

  // Dibujamos el cartel una vez, cuando la tipografía ya cargó
  useEffect(() => {
    let vigente = true;
    dibujarCartel({
      linea1: CONFIG.linea1,
      linea2: CONFIG.linea2,
      ...CONFIG.cartel,
    }).then((t) => {
      if (vigente) setTexturas(t);
    });
    return () => {
      vigente = false;
    };
  }, []);

  return texturas && <CartelListo texturas={texturas} />;
}
