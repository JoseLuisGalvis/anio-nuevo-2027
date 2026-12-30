import { BufferAttribute, BufferGeometry, Color } from "three";

const alAzar = (a, b) => a + Math.random() * (b - a);
const elegir = (lista) => lista[Math.floor(Math.random() * lista.length)];

// Cada punto guarda su "partida de nacimiento": dónde, cuándo y con qué impulso nace.
// Con eso, la placa de video calcula sola dónde está en cada momento.
export function crearPirotecnia({ maximo, brillo, colores, chispas, tamano }) {
  const geometria = new BufferGeometry();
  const crear = (nombre, tamano) => {
    const atributo = new BufferAttribute(
      new Float32Array(maximo * tamano),
      tamano,
    );
    geometria.setAttribute(nombre, atributo);
    return atributo;
  };
  const origen = crear("position", 3);
  const impulso = crear("aImpulso", 3);
  const tono = crear("aTono", 3);
  const tiempo = crear("aTiempo", 2); // nacimiento, vida
  const fisica = crear("aFisica", 4); // freno, gravedad, tamaño, tipo
  tiempo.array.fill(-1000); // al principio, todos ya "se apagaron"

  const atributos = [origen, impulso, tono, tiempo, fisica];
  const paleta = colores.map((c) => new Color(c));
  const dorado = new Color("#ffa23a");
  let cursor = 0;

  // Escribe un grupo de puntos y avisa a la placa solo qué parte cambió
  function escribir(puntos) {
    if (cursor + puntos.length > maximo) cursor = 0; // al llenarse, pisa los más viejos
    puntos.forEach((p, i) => {
      const n = cursor + i;
      origen.setXYZ(n, ...p.origen);
      impulso.setXYZ(n, ...p.impulso);
      tono.setXYZ(n, p.color.r * p.luz, p.color.g * p.luz, p.color.b * p.luz);
      tiempo.setXY(n, p.nace, p.vida);
      fisica.setXYZW(n, p.freno, p.gravedad, p.tamano, p.tipo ?? 0);
    });
    for (const a of atributos) {
      a.addUpdateRange(cursor * a.itemSize, puntos.length * a.itemSize);
      a.needsUpdate = true;
    }
    cursor += puntos.length;
  }

  // Una chispa con estela: la misma chispa repetida, cada copia un poquito más tarde
  function conEstela(lista, chispa, copias, demora) {
    for (let i = 0; i < copias; i++) {
      const k = 1 - i / copias;
      lista.push({
        ...chispa,
        nace: chispa.nace + i * demora,
        luz: chispa.luz * k * k,
        tamano: chispa.tamano * (0.5 + 0.5 * k),
      });
    }
  }

  // Un cohete que sube hasta (x, y, z) y estalla. Devuelve cuándo y de qué color
  function lanzar({ x, y, z, ahora, fuerza = 1 }) {
    const puntos = [];
    const subida = alAzar(1.0, 1.4);
    const estalla = ahora + subida;
    const color = elegir(paleta);
    const otro = elegir(paleta);
    const tipo = elegir(["peonia", "peonia", "crisantemo", "sauce", "anillo"]);

    // 1) La subida: el impulso justo para llegar en ese tiempo
    const freno = 1.3;
    const salida = [x + alAzar(-14, 14), 1, z];
    const alcance = (1 - Math.exp(-freno * subida)) / freno;
    conEstela(
      puntos,
      {
        origen: salida,
        impulso: [(x - salida[0]) / alcance, (y - 1) / alcance, 0],
        color: dorado,
        luz: brillo * 0.8,
        nace: ahora,
        vida: subida,
        freno,
        gravedad: 0,
        tamano: 1.5,
        tipo: 1,
      },
      16,
      0.02,
    );

    // 2) El fogonazo que ilumina el cielo
    puntos.push({
      origen: [x, y, z],
      impulso: [0, 0, 0],
      color,
      luz: 0.55 * fuerza,
      nace: estalla,
      vida: 0.75,
      freno: 1,
      gravedad: 0,
      tamano: 150 * fuerza,
      tipo: 2,
    });

    // 3) El estallido
    const cantidad = tipo === "anillo" ? 90 : chispas;
    const v = alAzar(50, 68) * fuerza * tamano;
    const inclinacion = alAzar(-1, 1);
    for (let i = 0; i < cantidad; i++) {
      let dir;
      if (tipo === "anillo") {
        const a = (i / cantidad) * Math.PI * 2;
        dir = [
          Math.cos(a),
          Math.sin(a) * Math.cos(inclinacion),
          Math.sin(a) * Math.sin(inclinacion),
        ];
      } else {
        // dirección pareja en una esfera
        const h = alAzar(-1, 1);
        const a = alAzar(0, Math.PI * 2);
        const r = Math.sqrt(1 - h * h);
        dir = [r * Math.cos(a), h, r * Math.sin(a)];
      }
      const sauce = tipo === "sauce";
      const empuje =
        v *
        (tipo === "crisantemo" ? alAzar(0.3, 1.05) : alAzar(0.88, 1.02)) *
        (sauce ? 0.8 : 1);
      conEstela(
        puntos,
        {
          origen: [x, y, z],
          impulso: dir.map((d) => d * empuje),
          color: sauce
            ? dorado
            : tipo === "crisantemo" && i % 3 === 0
              ? otro
              : color,
          luz: brillo,
          nace: estalla,
          vida: sauce ? alAzar(2.8, 3.8) : alAzar(1.7, 2.7),
          freno: 1.6,
          gravedad: sauce ? 15 : 9,
          tamano: 1.6,
          tipo: tipo === "crisantemo" ? 1 : 0,
        },
        sauce ? 10 : 7,
        sauce ? 0.05 : 0.035,
      );
    }
    escribir(puntos);
    return { cuando: estalla, color, x, y, z, fuerza };
  }

  // Un chorro dorado que sale del agua durante unos segundos
  function chorro({ x, z, ahora, duracion = 5 }) {
    const puntos = [];
    for (let i = 0; i < 420; i++) {
      conEstela(
        puntos,
        {
          origen: [x, 1, z],
          impulso: [alAzar(-9, 9), alAzar(38, 62), alAzar(-6, 6)],
          color: dorado,
          luz: brillo * 0.6,
          nace: ahora + alAzar(0, duracion),
          vida: alAzar(0.9, 1.6),
          freno: 0.8,
          gravedad: 34,
          tamano: 1,
          tipo: 0,
        },
        3,
        0.03,
      );
    }
    escribir(puntos);
  }

  return { geometria, lanzar, chorro };
}
