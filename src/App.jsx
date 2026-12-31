import { useRef } from "react";
import gsap from "gsap";
import { RoughEase } from "gsap/EasePack";
import { useGSAP } from "@gsap/react";
import { CONFIG } from "./config/escena";
import { director } from "./config/director";
import Controles from "./components/Controles";
import Escena from "./components/Escena";
import Firma from "./components/Firma";
import "./App.css";

gsap.registerPlugin(useGSAP, RoughEase);

export default function App() {
  const app = useRef(null);
  const guion = useRef(null); // guardamos la línea de tiempo para poder repetirla
  const ultimoCohete = useRef(0);

  useGSAP(
    () => {
      // La línea de tiempo: el guion de la función, una escena detrás de otra
      const funcion = gsap.timeline();
      guion.current = funcion;

      funcion
        .set(".controles", { autoAlpha: 0 })
        .fromTo(
          ".escena",
          { opacity: 0 },
          { opacity: 1, duration: 2, ease: "power2.out" },
        )
        .addLabel("haz")
        .fromTo(
          director,
          { haz: 0 },
          { haz: 1, duration: CONFIG.duracionHaz, ease: "sine.inOut" },
          "haz",
        )
        .fromTo(
          director,
          { hazFuerza: 0 },
          { hazFuerza: 1, duration: 0.5 },
          "haz",
        )
        .to(
          director,
          { hazFuerza: 0, duration: 0.5 },
          `haz+=${CONFIG.duracionHaz - 0.5}`,
        )

        // El cartel entra con las letras apagadas y la luz parpadeando
        .addLabel("cartel", `haz+=${CONFIG.duracionHaz}`)
        .fromTo(
          director,
          { cartel: 0 },
          { cartel: 1, duration: CONFIG.duracionCartel, ease: "power3.out" },
          "cartel",
        )
        .fromTo(
          director,
          { cartelLuz: 0.4 },
          {
            cartelLuz: 0.85,
            duration: CONFIG.duracionCartel,
            ease: "rough({ strength: 2, points: 24 })",
          },
          "cartel",
        )

        // Al llegar a su lugar, las letras se llenan de abajo hacia arriba
        .addLabel("fiesta", `cartel+=${CONFIG.duracionCartel}`)
        .fromTo(
          director,
          { llenado1: 0 },
          { llenado1: 1, duration: CONFIG.duracionLlenado, ease: "sine.inOut" },
          "fiesta",
        )
        .fromTo(
          director,
          { llenado2: 0 },
          {
            llenado2: 1,
            duration: CONFIG.duracionLlenado * 0.6,
            ease: "sine.inOut",
          },
          "fiesta+=1.8",
        )
        .to(
          director,
          { cartelLuz: 1.25, duration: 0.25, yoyo: true, repeat: 1 },
          "final",
        )

        // El cartel llegó: ¡empezó el año! Y con las letras llenas, la gran salva
        .set(director, { fiesta: 1 }, "fiesta")
        .call(() => director.pedidos.push({ cohetes: 5 }), null, "fiesta")
        .call(
          () => director.pedidos.push({ cohetes: 16, chorros: 5 }),
          null,
          "final",
        )
        .to(".controles", { autoAlpha: 1, duration: 1 }, "final+=0.5");
    },
    { scope: app },
  );

  // Clic o arrastre: un cohete hacia ese punto, como mucho uno cada 140 milisegundos
  const lanzarCohete = (e) => {
    const arrastrando = e.type === "pointermove";
    if (!director.fiesta || (arrastrando && e.buttons === 0)) return;
    if (arrastrando && e.timeStamp - ultimoCohete.current < 140) return;
    ultimoCohete.current = e.timeStamp;

    // De píxeles a coordenadas de -1 a 1, con el 0 en el centro
    const x = (e.clientX / window.innerWidth) * 2 - 1;
    const y = 1 - (e.clientY / window.innerHeight) * 2;
    director.pedidos.push({ punto: [x, y] });
  };

  return (
    <main ref={app} className="app">
      <h1 className="solo-lectores">Feliz Año Nuevo 2027</h1>
      <div
        className="escena"
        onPointerDown={lanzarCohete}
        onPointerMove={lanzarCohete}
      >
        <Escena />
      </div>
      <div className="pie">
        <Controles alRepetir={() => guion.current.restart()} />
        <Firma />
      </div>
    </main>
  );
}
