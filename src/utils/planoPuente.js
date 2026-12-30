// El "plano" del puente: no dibuja nada, solo calcula.
// barras: pares de puntos (a, b) con un grosor. Focos: puntos de luz.
// Ejes: x = ancho del puente, y = altura, -z = hacia la otra orilla.
export function planoPuente({ torres, altoTorre, altoCalzada, medioAncho }) {
  const acero = [];
  const vigas = [];
  const focos = [];
  const barra = (lista, a, b, grosor) => lista.push({ a, b, grosor });

  const lado = medioAncho + 2; // los cables y las patas van por afuera de la calzada
  const inicio = torres[0];
  const fin = torres.at(-1);

  // --- Torres: dos patas unidas con cruces en X ---
  for (const s of torres) {
    for (const x of [-lado, lado]) {
      barra(acero, [x, 0, -s], [x, altoTorre, -s], 2.4);
      barra(acero, [x, -1, -s], [x, 3, -s], 7); // base en el agua
    }
    const pisos = [
      3,
      altoCalzada - 5,
      altoCalzada + 9,
      altoCalzada + 27,
      altoTorre - 1,
    ];
    pisos.forEach((y, i) => {
      barra(acero, [-lado, y, -s], [lado, y, -s], 1.3);
      const arriba = pisos[i + 1];
      if (arriba && i !== 1) {
        // el piso 1 queda libre: por ahí pasan los autos
        barra(acero, [-lado, y, -s], [lado, arriba, -s], 1.1);
        barra(acero, [lado, y, -s], [-lado, arriba, -s], 1.1);
      }
    });
  }

  // --- Cables: una parábola entre torre y torre ---
  const alturaCable = (s) => {
    const i = Math.max(
      0,
      torres.findLastIndex((t) => t <= s),
    );
    const a = torres[Math.min(i, torres.length - 2)];
    const b = torres[Math.min(i, torres.length - 2) + 1];
    const t = ((s - a) / (b - a)) * 2 - 1; // -1 en una torre, 0 en el medio, 1 en la otra
    const minimo = altoCalzada + 4;
    return minimo + (altoTorre - minimo) * t * t;
  };

  const paso = 5;
  for (const x of [-lado, lado]) {
    for (let s = inicio; s < fin; s += paso) {
      const y = alturaCable(s);
      barra(acero, [x, y, -s], [x, alturaCable(s + paso), -s - paso], 0.6);
      barra(acero, [x, altoCalzada, -s], [x, y, -s], 0.12); // tensor vertical
      focos.push({ p: [x, y + 0.7, -s], radio: 0.3 + Math.max(0, s) * 0.0016 });
    }
  }

  // --- Vigas rojas debajo de la calzada, en zigzag ---
  for (const x of [-medioAncho - 0.6, medioAncho + 0.6]) {
    for (let s = inicio; s < fin; s += 10) {
      const alto = altoCalzada - 0.6;
      const bajo = altoCalzada - 5;
      barra(vigas, [x, alto, -s], [x, alto, -s - 10], 0.8);
      barra(vigas, [x, bajo, -s], [x, bajo, -s - 10], 0.8);
      barra(vigas, [x, alto, -s], [x, bajo, -s - 5], 0.45);
      barra(vigas, [x, bajo, -s - 5], [x, alto, -s - 10], 0.45);
      barra(vigas, [x, alto, -s], [x, bajo, -s], 0.45);
    }
  }

  return {
    acero,
    vigas,
    focos,
    largo: fin - inicio,
    centro: (fin + inicio) / 2,
  };
}
