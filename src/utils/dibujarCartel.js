import "@fontsource/alfa-slab-one";
import { CanvasTexture, SRGBColorSpace } from "three";

// Medidas del cartel, en píxeles del dibujo
export const ANCHO = 1600;
export const ALTO = 900;
export const RADIO = 1700; // cuanto más grande, más plano es el arco
export const APICE_1 = 262; // punto más alto de la base del renglón 1
export const APICE_2 = 622; // ídem, renglón 2

const FUENTE = '"Alfa Slab One", Rockwell, Georgia, serif';

function crearLienzo(w, h) {
  const lienzo = document.createElement("canvas");
  lienzo.width = w;
  lienzo.height = h;
  return [lienzo, lienzo.getContext("2d")];
}

// Un punto sobre un arco: ángulo 0 = arriba al centro
const enArco = (angulo, radio, cy) => [
  ANCHO / 2 + Math.sin(angulo) * radio,
  cy - Math.cos(angulo) * radio,
];

function dibujarEstructura(c) {
  const cy = 1905;
  const apertura = 0.435;
  const barra = (p, q, grosor, color) => {
    c.strokeStyle = color;
    c.lineWidth = grosor;
    c.beginPath();
    c.moveTo(...p);
    c.lineTo(...q);
    c.stroke();
  };

  c.lineCap = "round";
  for (const [radio, k] of [
    [1640, 1],
    [1590, 1],
    [1270, 0.86],
    [1215, 0.86],
  ]) {
    c.strokeStyle = "#7d3a20";
    c.lineWidth = 8;
    c.beginPath();
    c.arc(
      ANCHO / 2,
      cy,
      radio,
      -Math.PI / 2 - apertura * k,
      -Math.PI / 2 + apertura * k,
    );
    c.stroke();
  }

  const n = 24;
  const paso = (2 * apertura) / n;
  for (let i = 0; i <= n; i++) {
    const a = -apertura + paso * i;
    const b = a + paso;
    barra(enArco(a, 1640, cy), enArco(a * 0.86, 1215, cy), 5, "#5e2a17");
    if (i === n) break;
    barra(enArco(a, 1640, cy), enArco(b, 1590, cy), 4, "#6e321b");
    barra(enArco(a * 0.86, 1270, cy), enArco(b * 0.86, 1215, cy), 4, "#6e321b");
    if (i % 2 === 0) {
      barra(enArco(a, 1590, cy), enArco(b * 0.86, 1270, cy), 3.5, "#4a2112");
      barra(enArco(b, 1590, cy), enArco(a * 0.86, 1270, cy), 3.5, "#4a2112");
    }
  }
}

// Mosaico de focos en tres grupos: rojo, verde y azul.
// No son colores: son etiquetas para que el shader sepa a qué grupo pertenece cada foco.
function crearMosaico() {
  const g = 16;
  const [lienzo, c] = crearLienzo(g * 3, g * 3);
  const grupos = ["255,0,0", "0,255,0", "0,0,255"];
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const x = g * (i + 0.5);
      const y = g * (j + 0.5);
      const luz = c.createRadialGradient(x, y, 0, x, y, 8);
      const grupo = grupos[(i + j) % 3];
      luz.addColorStop(0, `rgba(${grupo},1)`);
      luz.addColorStop(0.5, `rgba(${grupo},0.9)`);
      luz.addColorStop(1, `rgba(${grupo},0)`);
      c.fillStyle = luz;
      c.fillRect(x - 8, y - 8, 16, 16);
    }
  }
  return lienzo;
}

// Ubica cada letra sobre el arco y llama a pintar(c, letra)
function recorrerLetras(c, texto, tamano, anchoMax, apice, pintar) {
  c.font = `${tamano}px ${FUENTE}`;
  const medir = () =>
    [...texto].map((l) => c.measureText(l).width + tamano * 0.035);
  let anchos = medir();
  let total = anchos.reduce((a, b) => a + b, 0);
  if (total > anchoMax) {
    // si no entra, achicamos la letra
    c.font = `${(tamano * anchoMax) / total}px ${FUENTE}`;
    anchos = medir();
    total = anchos.reduce((a, b) => a + b, 0);
  }
  c.textAlign = "center";
  c.textBaseline = "alphabetic";
  c.lineJoin = "round";

  let x = -total / 2;
  [...texto].forEach((letra, i) => {
    const angulo = (x + anchos[i] / 2) / RADIO;
    x += anchos[i];
    c.save();
    c.translate(...enArco(angulo, RADIO, apice + RADIO));
    c.rotate(angulo);
    pintar(c, letra);
    c.restore();
  });
}

export async function dibujarCartel({
  linea1,
  linea2,
  colorTexto,
  colorAnio,
  colorBorde1,
  colorBorde2,
}) {
  // Sin esto el canvas dibujaría con otra tipografía
  await document.fonts.load('100px "Alfa Slab One"', linea1 + linea2);

  const [lienzoCara, cara] = crearLienzo(ANCHO, ALTO);
  const [lienzoFocos, focos] = crearLienzo(ANCHO, ALTO);
  const mosaico = crearMosaico();

  dibujarEstructura(cara);
  focos.fillStyle = "#000";
  focos.fillRect(0, 0, ANCHO, ALTO);
  focos.globalCompositeOperation = "lighter";

  const renglones = [
    {
      texto: linea1,
      tamano: 190,
      max: 1400,
      apice: APICE_1,
      color: colorTexto,
      borde: colorBorde1,
      canto: "#08144a",
    },
    {
      texto: linea2,
      tamano: 330,
      max: 1000,
      apice: APICE_2,
      color: colorAnio,
      borde: colorBorde2,
      canto: "#5a1206",
    },
  ];

  for (const { texto, tamano, max, apice, color, borde, canto } of renglones) {
    const letras = (c, pintar) =>
      recorrerLetras(c, texto, tamano, max, apice, pintar);

    // 1) Canto: la misma letra repetida hacia abajo da el volumen
    letras(cara, (c, l) => {
      c.strokeStyle = canto;
      c.lineWidth = 20;
      for (let i = 18; i > 0; i -= 3) c.strokeText(l, i * 0.35, i);
    });
    // 2) Borde luminoso
    letras(cara, (c, l) => {
      c.shadowColor = borde;
      c.shadowBlur = 40;
      c.strokeStyle = borde;
      c.lineWidth = 19;
      c.strokeText(l, 0, 0);
    });
    // 3) Cara de la letra
    letras(cara, (c, l) => {
      c.fillStyle = color;
      c.fillText(l, 0, 0);
    });
    // 4) Focos recortados con la forma de la letra
    const [lienzoRecorte, recorte] = crearLienzo(ANCHO, ALTO);
    letras(recorte, (c, l) => {
      c.fillStyle = "#fff";
      c.fillText(l, 0, 0);
    });
    recorte.globalCompositeOperation = "source-in";
    recorte.fillStyle = recorte.createPattern(mosaico, "repeat");
    recorte.fillRect(0, 0, ANCHO, ALTO);
    focos.drawImage(lienzoRecorte, 0, 0);
  }

  const texturaCara = new CanvasTexture(lienzoCara);
  texturaCara.colorSpace = SRGBColorSpace;
  texturaCara.premultiplyAlpha = true;
  texturaCara.anisotropy = 4;
  const texturaFocos = new CanvasTexture(lienzoFocos);
  texturaFocos.anisotropy = 4;
  return { cara: texturaCara, focos: texturaFocos };
}
