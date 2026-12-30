import { useLayoutEffect, useMemo, useRef } from "react";
import { Color, Object3D } from "three";

// Muchas esferitas de luz de una sola vez.
// intensidad > 1 hace que el bloom las agarre y brillen.
export default function Focos({ lista, color, intensidad = 1 }) {
  const malla = useRef(null);
  const tono = useMemo(
    () => new Color(color).multiplyScalar(intensidad),
    [color, intensidad],
  );

  useLayoutEffect(() => {
    const molde = new Object3D();
    lista.forEach((foco, i) => {
      molde.position.fromArray(foco.p);
      molde.scale.setScalar(foco.radio);
      molde.updateMatrix();
      malla.current.setMatrixAt(i, molde.matrix);
    });
    malla.current.instanceMatrix.needsUpdate = true;
    malla.current.computeBoundingSphere();
  }, [lista]);

  return (
    <instancedMesh ref={malla} args={[null, null, lista.length]}>
      <sphereGeometry args={[1, 10, 8]} />
      <meshBasicMaterial color={tono} toneMapped={false} fog={false} />
    </instancedMesh>
  );
}
