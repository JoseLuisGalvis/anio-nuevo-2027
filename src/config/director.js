// El "director" de la escena: un objeto común con el estado de la función.
// GSAP cambia estos números y los componentes 3D los leen en cada cuadro.
// No usamos useState a propósito: volvería a renderizar React 60 veces por segundo.
export const director = {
  haz: 0, // recorrido: 0 = izquierda, 1 = derecha
  hazFuerza: 0, // 0 = apagado, 1 = a pleno
  hazTan: -2, // dirección del haz vista desde la cámara (la calcula Haz.jsx)

  cartel: 0, // recorrido: 0 = afuera, 1 = en su lugar
  cartelLuz: 0, // brillo general del cartel
  llenado1: 0, // luz de "Feliz Año Nuevo": 0 = vacío, 1 = hasta el borde
  llenado2: 0, // luz de "2027"

  fiesta: 0, // 1 = salen cohetes sin parar
  pedidos: [], // salvas y chorros que Fuegos.jsx tiene que disparar
};
