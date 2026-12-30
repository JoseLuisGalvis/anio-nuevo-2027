import { useLayoutEffect, useRef } from "react";
import { Object3D, Vector3 } from "three";

// Dibuja muchas barras rectas de una sola vez.
// Cada barra va del punto a al punto b. children = el material.
export default function Barras({ lista, children }) {
  const malla = useRef(null);

  useLayoutEffect(() => {
    const molde = new Object3D();
    const a = new Vector3();
    const b = new Vector3();

    lista.forEach((barra, i) => {
      a.fromArray(barra.a);
      b.fromArray(barra.b);
      molde.position.copy(a).lerp(b, 0.5); // el centro, a mitad de camino
      molde.lookAt(b); // la giramos para que apunte a b
      molde.scale.set(barra.grosor, barra.grosor, a.distanceTo(b));
      molde.updateMatrix();
      malla.current.setMatrixAt(i, molde.matrix);
    });
    malla.current.instanceMatrix.needsUpdate = true;
    malla.current.computeBoundingSphere();
  }, [lista]);

  return (
    <instancedMesh ref={malla} args={[null, null, lista.length]}>
      <boxGeometry />
      {children}
    </instancedMesh>
  );
}
