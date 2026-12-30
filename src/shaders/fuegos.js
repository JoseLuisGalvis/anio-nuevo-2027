export const vertexFuegos = /* glsl */ `
  uniform float uTiempo;
  uniform float uPixeles;   // mitad del alto de la pantalla, en píxeles
  attribute vec3 aImpulso;
  attribute vec3 aTono;
  attribute vec2 aTiempo;   // nacimiento, vida
  attribute vec4 aFisica;   // freno, gravedad, tamaño, tipo
  varying vec3 vColor;
  varying float vTipo;

  void main() {
    float t = uTiempo - aTiempo.x;
    float edad = t / aTiempo.y;     // 0 = recién nace, 1 = se apaga
    vTipo = aFisica.w;

    // Todavía no nació o ya se apagó: lo mandamos fuera de la pantalla
    if (edad < 0.0 || edad > 1.0) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 0.0;
      vColor = vec3(0.0);
      return;
    }

    // Movimiento con freno del aire y gravedad, en una sola fórmula
    float k = aFisica.x;
    float avance = (1.0 - exp(-k * t)) / k;
    vec3 p = position + aImpulso * avance;
    p.y -= aFisica.y * (t - avance) / k;

    // Nace blanco, toma su color y se va apagando
    float brillo = pow(1.0 - edad, 1.4);
    float caliente = 1.0 - smoothstep(0.0, 0.22, edad);
    float fuerza = max(aTono.r, max(aTono.g, aTono.b));
    vColor = mix(aTono, vec3(fuerza), caliente * 0.75 * step(vTipo, 1.5)) * brillo;

    // Tipo 1: titila
    if (vTipo > 0.5 && vTipo < 1.5) {
      vColor *= 0.6 + 0.8 * step(0.5, fract(sin(floor(uTiempo * 24.0) + aImpulso.x * 12.9) * 437.5));
    }
    vColor *= smoothstep(-1.0, 1.0, p.y); // nada brilla bajo el agua

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = max(1.5, aFisica.z * uPixeles * projectionMatrix[1][1] / -mv.z);
  }
`;

export const fragmentFuegos = /* glsl */ `
  varying vec3 vColor;
  varying float vTipo;

  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0; // 0 = centro, 1 = borde
    float forma = vTipo > 1.5
      ? pow(max(0.0, 1.0 - d), 2.5)              // fogonazo: muy difuso
      : 1.0 - smoothstep(0.2, 1.0, d);           // chispa
    gl_FragColor = vec4(vColor * forma, 1.0);
    #include <colorspace_fragment>
  }
`;
