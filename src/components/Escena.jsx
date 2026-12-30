import { Canvas } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import { CONFIG } from "../config/escena";
import Agua from "./Agua";
import Cartel from "./Cartel";
import Ciudad from "./Ciudad";
import Costa from "./Costa";
import Fuegos from "./Fuegos";
import Haz from "./Haz";
import Puente from "./Puente";

export default function Escena() {
  const { colores, camara, bloom } = CONFIG;

  return (
    <Canvas
      dpr={[1, 1.6]}
      camera={{ position: camara.posicion, fov: camara.fov }}
      onCreated={({ camera }) => camera.lookAt(...camara.mira)}
    >
      <color attach="background" args={[colores.noche]} />
      <fog attach="fog" args={[colores.niebla, 150, 900]} />

      <Stars
        radius={450}
        depth={60}
        count={3000}
        factor={13}
        fade
        speed={0.5}
      />

      {/* Luz de luna: muy baja, azul, apenas para que se lea el acero */}
      <hemisphereLight args={["#5b7bc0", "#0a1020", 0.5]} />

      <Ciudad />
      <Costa />
      <Haz />
      <Fuegos />
      <Cartel />
      <Puente />
      <Agua />

      {/* Efectos sobre la imagen ya dibujada, como en una sala de edición */}
      <EffectComposer multisampling={4}>
        <Bloom
          mipmapBlur
          luminanceThreshold={bloom.umbral}
          intensity={bloom.fuerza}
          radius={bloom.radio}
        />
        <Vignette offset={0.25} darkness={0.6} />
      </EffectComposer>
    </Canvas>
  );
}
