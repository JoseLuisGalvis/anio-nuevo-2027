import logo from "../assets/logoTFSFooter.webp";

// Logo de TFS, abajo a la derecha. Abre la página en otra pestaña
export default function Firma() {
  return (
    <a
      className="firma"
      href="https://www.tfs.com.ar"
      target="_blank"
      rel="noopener"
      aria-label="TechFuture Software, abrir la página en otra pestaña"
    >
      <img src={logo} alt="" />
    </a>
  );
}
