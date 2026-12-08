// Decide si el build es de un ambiente de prueba (lo usan prerender y seo-check).
// Es prueba:
// - en Cloudflare Pages, cuando la rama compilada no es la de producción (main), o
// - si se fuerza con NOINDEX=true.
const ramaProduccion = process.env.RAMA_PRODUCCION || "main";

export const esPruebaEnCloudflare =
  process.env.CF_PAGES === "1" && process.env.CF_PAGES_BRANCH !== ramaProduccion;

export const esAmbienteDePrueba = process.env.NOINDEX === "true" || esPruebaEnCloudflare;

export const descripcionAmbiente = esPruebaEnCloudflare
  ? `prueba (rama ${process.env.CF_PAGES_BRANCH})`
  : esAmbienteDePrueba
    ? "prueba (NOINDEX=true)"
    : "producción";
