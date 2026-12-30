// Provisorio: solo para ver el reflejo. En el paso 3 lo reemplaza la ciudad.
const luces = [
  { x: -34, alto: 9, color: "#ffc04a" },
  { x: -18, alto: 15, color: "#ffb02e" },
  { x: 0, alto: 22, color: "#ffd27a" },
  { x: 17, alto: 13, color: "#ff5a2e" },
  { x: 33, alto: 18, color: "#4aa3ff" },
];

export default function LucesPrueba() {
  return luces.map(({ x, alto, color }) => (
    <mesh key={x} position={[x, alto / 2, -60]}>
      <boxGeometry args={[3, alto, 1]} />
      <meshBasicMaterial color={color} fog={false} />
    </mesh>
  ));
}
