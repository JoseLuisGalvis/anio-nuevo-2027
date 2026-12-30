// Sonido fabricado con código: no hay ningún archivo de audio.
// Un trueno es "ruido blanco" pasado por un filtro que deja solo lo grave.
let contexto = null;
let salida = null;
let ruido = null;
let encendido = false;

function preparar() {
  contexto = new AudioContext();
  salida = contexto.createGain();
  salida.gain.value = 0.5;
  // El compresor evita que se sature cuando explotan muchos juntos
  salida
    .connect(contexto.createDynamicsCompressor())
    .connect(contexto.destination);

  // Dos segundos de números al azar: eso es el ruido blanco
  ruido = contexto.createBuffer(
    1,
    contexto.sampleRate * 2,
    contexto.sampleRate,
  );
  const datos = ruido.getChannelData(0);
  for (let i = 0; i < datos.length; i++) datos[i] = Math.random() * 2 - 1;
}

function golpe({ cuando, duracion, tono, volumen, filtro, lado }) {
  const fuente = contexto.createBufferSource();
  fuente.buffer = ruido;

  const paso = contexto.createBiquadFilter();
  paso.type = filtro;
  paso.frequency.setValueAtTime(tono, cuando);
  paso.frequency.exponentialRampToValueAtTime(
    Math.max(40, tono * 0.18),
    cuando + duracion,
  );

  const nivel = contexto.createGain();
  nivel.gain.setValueAtTime(volumen, cuando);
  nivel.gain.exponentialRampToValueAtTime(0.0001, cuando + duracion);

  const paneo = contexto.createStereoPanner(); // -1 = izquierda, 1 = derecha
  paneo.pan.value = Math.max(-1, Math.min(1, lado));

  fuente.connect(paso).connect(nivel).connect(paneo).connect(salida);
  fuente.start(cuando, Math.random() * 0.5, duracion + 0.05);
}

// Los navegadores solo permiten sonido después de un clic: por eso va en un botón
export function alternarSonido() {
  if (!contexto) preparar();
  encendido = !encendido;
  if (encendido) contexto.resume();
  else contexto.suspend();
  return encendido;
}

export function sonarEstallido({ lado = 0, fuerza = 1 }) {
  if (!encendido) return;
  const cuando = contexto.currentTime + 0.2; // la luz llega antes que el trueno
  golpe({
    cuando,
    duracion: 1.4,
    tono: 600,
    volumen: 0.8 * fuerza,
    filtro: "lowpass",
    lado,
  });
  for (let i = 0; i < 6; i++) {
    // chisporroteo
    golpe({
      cuando: cuando + 0.35 + Math.random() * 0.8,
      duracion: 0.05,
      tono: 5200,
      volumen: 0.07,
      filtro: "highpass",
      lado,
    });
  }
}
