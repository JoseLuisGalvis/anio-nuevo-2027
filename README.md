# Feliz Año Nuevo 2027

Escena 3D interactiva de Año Nuevo que corre en el navegador. Un haz de luz recorre un puente y una ciudad nocturna, un cartel luminoso se llena de luz y el cielo estalla en fuegos artificiales.

**Demo:** https://anio-nuevo-2027-page.vercel.app

![Puente, ciudad y fuegos artificiales junto al cartel Feliz Año Nuevo 2027](public/portada.jpg)

## Qué se puede hacer

- Tocar el cielo para lanzar un cohete a ese punto.
- Arrastrar para lanzar una ráfaga.
- Disparar el gran final, activar el sonido o repetir la función.

## Cómo está hecho

No usa videos ni modelos 3D descargados: la escena se genera con código.

- **Ciudad:** 250 edificios en una sola orden de dibujo, con ventanas calculadas en un shader.
- **Puente:** torres, cables y vigas creados a partir de un plano de puntos.
- **Fuegos:** la placa de video calcula la posición de cada chispa, con hasta 130.000 puntos a la vez.
- **Cartel:** dibujado en un canvas 2D y encendido desde un shader.
- **Sonido:** sintetizado con la Web Audio API.
- **Secuencia:** coordinada con una línea de tiempo de GSAP.

## Tecnologías

React, Vite, Three.js, React Three Fiber, Drei, React Postprocessing, GSAP, GLSL y CSS.

## Instalación

Requiere Node.js 20.19 o posterior de la rama 20, o 22.12 en adelante.

```bash
git clone https://github.com/JoseLuisGalvis/anio-nuevo-2027.git
cd anio-nuevo-2027
npm install
npm run dev
```

Three.js está fijado en la versión 0.187.0 porque la librería de efectos todavía no admite la 0.188.

## Estructura

```
src/
  components/   Elementos de la escena y controles
  config/       Ajustes generales y estado de la animación
  shaders/      Programas GLSL
  utils/        Geometría, pirotecnia, texturas y sonido
```

Los textos, colores, tiempos y cantidades se cambian en `src/config/escena.js`.

## Autor

José Luis Galvis, estudiante de Desarrollo de Software en el IFTS N° 29, Buenos Aires.
GitHub: [JoseLuisGalvis](https://github.com/JoseLuisGalvis)

Desarrollado con Claude, de Anthropic, como guía.
