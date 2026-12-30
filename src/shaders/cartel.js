export const vertexCartel = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const fragmentCartel = /* glsl */ `
  uniform sampler2D uCara;
  uniform sampler2D uFocos;
  uniform float uTiempo;
  uniform float uLuz;       // brillo general
  uniform vec2 uLlenado;    // x = renglón 1, y = renglón 2 (0 a 1)
  uniform vec2 uMedidas;    // ancho y alto del dibujo
  uniform vec3 uArco;       // radio, ápice 1, ápice 2
  varying vec2 vUv;

  void main() {
    vec4 cara = texture2D(uCara, vUv);
    vec3 focos = texture2D(uFocos, vUv).rgb;

    // 1) ¿A qué altura de su letra está este punto? Siguiendo el arco
    vec2 p = vec2(vUv.x * uMedidas.x - uMedidas.x * 0.5, (1.0 - vUv.y) * uMedidas.y);
    float h1 = length(p - vec2(0.0, uArco.y + uArco.x)) - uArco.x;
    float h2 = length(p - vec2(0.0, uArco.z + uArco.x)) - uArco.x;
    float esAnio = step(h1, -34.0);
    float altura = mix(h1 / 150.0, h2 / 262.0, esAnio);  // 0 = base, 1 = borde superior

    // 2) Encendido si está por debajo del nivel de luz
    float nivel = mix(uLlenado.x, uLlenado.y, esAnio) * 1.16 - 0.08;
    float lleno = 1.0 - smoothstep(nivel - 0.03, nivel + 0.03, altura);
    float filo = exp(-pow((altura - nivel) / 0.05, 2.0)) * step(0.001, nivel) * step(nivel, 1.05);

    // La cara de la letra es clara; el borde y los hierros son rojizos
    float esCara = smoothstep(0.26, 0.34, cara.g / max(cara.r, 0.001));

    vec3 color = cara.rgb * mix(1.0, mix(0.07, 0.95, lleno), esCara);
    color *= uLuz;

    // 3) Focos que corren: en cada momento uno de los tres grupos brilla más
    float turno = mod(floor(uTiempo * 5.0), 3.0);
    vec3 grupo = vec3(turno == 0.0, turno == 1.0, turno == 2.0) * 0.7 + 0.4;
    float foco = dot(focos, grupo) * lleno * uLuz;
    color += foco * (cara.rgb * 1.1 + vec3(0.30, 0.22, 0.10));

    // 4) La línea de luz que va subiendo
    color += esCara * cara.a * filo * vec3(2.2, 1.6, 0.8);

    gl_FragColor = vec4(color, cara.a);
    #include <colorspace_fragment>
  }
`;
