export const vertexHaz = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const fragmentHaz = /* glsl */ `
  uniform float uFuerza;
  uniform float uTiempo;
  uniform vec3 uColor;
  varying vec2 vUv;

  float azar(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  // Ruido suave: mezcla valores al azar entre puntos vecinos
  float ruido(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(azar(i), azar(i + vec2(1.0, 0.0)), f.x),
               mix(azar(i + vec2(0.0, 1.0)), azar(i + vec2(1.0, 1.0)), f.x), f.y);
  }

  void main() {
    float y = vUv.y;
    float x = vUv.x - 0.5 - (y * 0.10);        // levemente inclinado

    // Angosto abajo, ancho arriba: un halo suave y un núcleo intenso
    float ancho = mix(0.018, 0.17, y);
    float halo = exp(-pow(x / ancho, 2.0));
    float nucleo = exp(-pow(x / (ancho * 0.28), 2.0));

    // El polvo del aire hace visible la luz
    float polvo = 0.65 + 0.55 * ruido(vec2(vUv.x * 9.0, y * 6.0 - uTiempo * 0.25));

    float caida = pow(1.0 - y, 1.3) * smoothstep(0.0, 0.012, y);
    float luz = (halo * 0.34 + nucleo * 0.55) * polvo * caida;

    // Destello donde nace, al ras del agua
    vec2 b = vec2(vUv.x - 0.5, (y - 0.02) * 1.6);
    luz += 2.2 * exp(-dot(b, b) * 1800.0);

    gl_FragColor = vec4(uColor * luz * uFuerza, 1.0);
    #include <colorspace_fragment>
  }
`;
