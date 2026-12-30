export const vertexCalzada = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const fragmentCalzada = /* glsl */ `
  uniform float uTiempo;
  uniform vec2 uMedidas;   // ancho y largo de la calzada
  varying vec2 vUv;

  float azar(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  void main() {
    float x = (vUv.x - 0.5) * uMedidas.x;  // 0 = centro de la calzada
    float s = vUv.y * uMedidas.y;          // distancia recorrida

    // 1) Asfalto con manchas de luz de los faroles, una cada 20
    float ds = mod(s, 20.0) - 10.0;
    float borde = 7.0 - abs(x);
    float farol = exp(-ds * ds / 45.0 - borde * borde / 38.0);
    vec3 color = vec3(0.045, 0.026, 0.010) + vec3(0.85, 0.42, 0.11) * farol * 0.55;

    // 2) Líneas pintadas: doble en el centro, cortadas entre carriles
    float px = fwidth(x);
    float ancho = uMedidas.x / 4.0;
    float centro = 1.0 - smoothstep(0.07, 0.07 + px, abs(abs(x) - 0.22));
    float corte = 1.0 - smoothstep(0.07, 0.07 + px, abs(abs(x) - ancho));
    corte *= step(0.5, fract(s / 8.0));
    color += vec3(0.55, 0.36, 0.10) * centro * 0.6 + vec3(0.5) * corte * 0.5;

    // 3) Autos: cuatro carriles. Los de la izquierda vienen, los otros van
    float carril = floor(x / ancho);
    float sentido = carril < 0.0 ? -1.0 : 1.0;
    float velocidad = 13.0 + 5.0 * azar(vec2(carril, 2.0));
    float tramo = 34.0;                    // un auto posible cada 34
    float fila = (s - sentido * velocidad * uTiempo) / tramo + carril * 0.37;
    float numero = floor(fila);
    float hayAuto = step(0.28, azar(vec2(numero, carril + 9.0)));
    float lugar = 0.3 + 0.4 * azar(vec2(numero, carril + 4.0));

    float d = (fract(fila) - lugar) * tramo * sentido;  // + adelante, - atrás
    float xc = x - (carril + 0.5) * ancho;              // desde el centro del carril

    float faros = exp(-pow((abs(xc) - 0.62) / 0.24, 2.0));
    float punto = exp(-pow(d / 0.55, 2.0));
    float estela = exp(min(d, 0.0) / 3.5) * step(d, 0.0);
    float haz = exp(-max(d, 0.0) / 5.0) * step(0.0, d) * exp(-xc * xc / 1.3);

    vec3 blanco = vec3(1.0, 0.86, 0.62);
    vec3 rojo = vec3(1.0, 0.07, 0.03);
    vec3 luz = sentido < 0.0
      ? blanco * (faros * (punto * 6.0 + estela * 0.7) + haz * 0.5)
      : rojo * faros * (punto * 5.0 + estela * 1.1) + blanco * haz * 0.18;

    color += luz * hayAuto;
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;
