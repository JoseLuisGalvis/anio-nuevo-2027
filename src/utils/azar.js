// Azar "con semilla": da números al azar, pero siempre los mismos.
// Así la ciudad queda igual cada vez que recargás.
export function crearAzar(semilla) {
  let s = semilla;
  return (min = 0, max = 1) => {
    s = (s * 16807) % 2147483647;
    return min + (s / 2147483647) * (max - min);
  };
}
