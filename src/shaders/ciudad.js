// Se ejecuta una vez por vértice: ubica cada edificio
export const vertexCiudad = /* glsl */ `
  uniform float uCamaraZ;
  varying vec3 vPos;      // posición en la pared, en unidades reales
  varying vec3 vCara;     // hacia dónde mira la pared
  varying float vId;      // número distinto para cada edificio
  varying float vDir;     // en qué dirección se ve desde la cámara

  void main() {
    vec3 escala = vec3(length(instanceMatrix[0]), length(instanceMatrix[1]), length(instanceMatrix[2]));
    vPos = position * escala;
    vCara = normal;
    vId = float(gl_InstanceID);

    vec4 mundo = modelMatrix * instanceMatrix * vec4(position, 1.0);
    vDir = mundo.x / (uCamaraZ - mundo.z);
    gl_Position = projectionMatrix * viewMatrix * mundo;
  }
`;

// Se ejecuta una vez por píxel: pinta pared o ventana
export const fragmentCiudad = /* glsl */ `
  uniform vec3 uPared;
  uniform vec3 uVentana;
  uniform float uEncendidas;
  uniform float uTiempo;
  uniform float uHazTan;
  uniform float uHazFuerza;
  varying vec3 vPos;
  varying vec3 vCara;
  varying float vId;
  varying float vDir;

  // "Azar" en la placa de video: misma entrada, mismo resultado
  float azar(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  void main() {
    float id = floor(vId + 0.5);
    bool esFrente = abs(vCara.z) > 0.5;
    float esPared = 1.0 - step(0.5, abs(vCara.y)); // el techo no lleva ventanas

    vec3 color = uPared * (0.6 + 0.6 * azar(vec2(id, 3.7)));
    color *= esFrente ? 1.0 : 0.55;

    // El haz ilumina solo las paredes que están en su dirección
    float iluminado = exp(-pow((vDir - uHazTan) / 0.075, 2.0)) * uHazFuerza;
    color += vec3(0.16, 0.22, 0.34) * iluminado * (esFrente ? 1.0 : 0.5);

    // 1) Dividimos la pared en una cuadrícula
    vec2 grilla = vec2((esFrente ? vPos.x : vPos.z) / 2.0, vPos.y / 2.8);
    vec2 celda = floor(grilla);
    vec2 dentro = fract(grilla);

    // 2) En cada celda dibujamos un rectángulo de bordes suaves
    vec2 b = fwidth(grilla);
    vec2 r = smoothstep(vec2(0.25) - b, vec2(0.25) + b, dentro)
           * (1.0 - smoothstep(vec2(0.75) - b, vec2(0.75) + b, dentro));
    float ventana = r.x * r.y;

    // 3) Sorteamos si está encendida. Cada tanto alguna cambia
    float turno = floor(uTiempo * 0.04 + azar(celda + id) * 10.0);
    float sorteo = azar(celda * 1.7 + id * 13.1 + turno);
    float encendida = step(1.0 - uEncendidas, sorteo);
    float brillo = 0.45 + 0.55 * azar(celda + id * 7.3);

    color = mix(color, uVentana * brillo, ventana * encendida * esPared);
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;
