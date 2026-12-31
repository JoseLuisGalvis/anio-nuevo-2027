// Todo lo que vas a querer ajustar vive acá
export const CONFIG = {
  linea1: "Feliz Año Nuevo",
  linea2: "2027",
  duracionHaz: 5, // segundos
  duracionCartel: 3.2,
  duracionLlenado: 2.6,
  colores: {
    noche: "#02040b",
    niebla: "#07122a",
  },
  camara: {
    posicion: [0, 30, 30], // alta, casi a la altura de los cables
    mira: [0, 39, -70],
    fov: 50,
    // En el celular parado: gira hacia el puente y abre el ángulo
    vertical: { mira: [-25, 50, -70], fov: 75 },
  },
  agua: {
    color: "#01060f",
    distorsion: 2.2, // cuánto se deforma el reflejo
    tamanoOla: 1.5, // más alto = olas más chicas
    velocidad: 0.5,
  },
  ciudad: {
    cantidad: 250,
    ancho: 800,
    centroX: 75, // dónde está el centro, con las torres altas
    alturaMax: 66,
    pared: "#0a1630",
    ventana: "#ffc23d",
    encendidas: 0.36, // 0 = apagón, 1 = todas prendidas
  },
  bloom: {
    umbral: 0.9, // solo brilla lo que supera este valor
    fuerza: 0.9,
    radio: 0.65,
  },
  haz: {
    color: "#bcd4ff",
    potencia: 5, // cuánto ilumina el puente al pasar
  },
  cartel: {
    ancho: 0.42, // parte de la pantalla que ocupa
    altoMax: 0.44,
    centroX: 0.34, // 0 = centro exacto. Un poco a la derecha esquiva la torre
    centroY: 0.52, // 0 = mitad de la pantalla, 1 = borde superior
    vertical: { ancho: 0.94, centroX: 0, centroY: 0.64 },
    colorTexto: "#e8d3b0",
    colorAnio: "#f0a02a",
    colorBorde1: "#2b62ff", // borde de "Feliz Año Nuevo"
    colorBorde2: "#ff3a1c", // borde de "2027"
  },
  fuegos: {
    maximo: 130000, // puntos de luz a la vez
    brillo: 3,
    chispas: 200, // por cada estallido
    tamano: 1.6, // extensión de la explosión
    pausaMin: 0.12, // segundos entre cohete y cohete
    pausaMax: 0.5,
    cadaSalva: 11, // cada tantos segundos, una gran salva con chorros
    colores: [
      "#ffb43c",
      "#ff4a30",
      "#4f9dff",
      "#fff0cf",
      "#59f0a8",
      "#ff5fb0",
      "#a978ff",
    ],
  },
  puente: {
    posicion: [14.3, 0, 20.7],
    giro: 0.576, // en radianes: 33 grados hacia la izquierda
    torres: [-50, 80, 210, 340], // distancia de cada torre
    altoTorre: 60,
    altoCalzada: 14,
    medioAncho: 7, // del centro de la calzada al borde
    acero: "#8d93a3",
    viga: "#a8321c",
    foco: "#ffd9a0",
  },
};
