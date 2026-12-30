import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Vector2 } from "three";
import { fragmentCalzada, vertexCalzada } from "../shaders/calzada";

export default function Calzada({ ancho, largo, centro, altura }) {
  const material = useRef(null);

  const uniforms = useMemo(
    () => ({
      uTiempo: { value: 0 },
      uMedidas: { value: new Vector2(ancho, largo) },
    }),
    [ancho, largo],
  );

  useFrame((_, delta) => {
    material.current.uniforms.uTiempo.value += delta;
  });

  return (
    <group position={[0, altura, -centro]}>
      {/* La losa */}
      <mesh>
        <boxGeometry args={[ancho, 0.6, largo]} />
        <meshStandardMaterial color="#1a1d26" />
      </mesh>

      {/* El asfalto, apoyado justo encima */}
      <mesh position-y={0.32} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[ancho, largo]} />
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={vertexCalzada}
          fragmentShader={fragmentCalzada}
        />
      </mesh>
    </group>
  );
}
