import { notFound } from "next/navigation";

// Cualquier ruta inexistente dentro de un idioma muestra la página 404 con el diseño del sitio.
export default function CatchAll() {
  notFound();
}
