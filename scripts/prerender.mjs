// Genera, después de `vite build`, el HTML completo de cada página y los archivos
// para buscadores e IA (sitemap.xml, llms.txt, .well-known/ard.json).
import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { esAmbienteDePrueba, descripcionAmbiente } from "./entorno.mjs";

const raiz = process.cwd();
const dist = path.join(raiz, "dist");
const distSsr = path.join(raiz, "dist-ssr");

// Ambientes de prueba: noindex en todas las páginas y sin sitemap (ver entorno.mjs).
const noIndexar = esAmbienteDePrueba;
const metaNoIndex = '<meta name="robots" content="noindex, nofollow" />';

const servidor = await import(pathToFileURL(path.join(distSsr, "entry-server.js")).href);
let plantilla = await fs.readFile(path.join(dist, "index.html"), "utf8");
if (noIndexar) plantilla = plantilla.replace("</head>", `  ${metaNoIndex}\n  </head>`);

if (!plantilla.includes("<!--app-html-->") || !/<!--seo:inicio-->[\s\S]*<!--seo:fin-->/.test(plantilla)) {
  throw new Error("index.html no tiene las marcas <!--app-html--> y <!--seo:inicio-->/<!--seo:fin-->");
}

async function escribir(relativo, contenido) {
  const destino = path.join(dist, relativo);
  await fs.mkdir(path.dirname(destino), { recursive: true });
  await fs.writeFile(destino, contenido);
  console.log(`  ${relativo}`);
}

console.log("Páginas:");
for (const ruta of servidor.rutas()) {
  const head = servidor.renderHead(servidor.headDeRuta(ruta));
  const html = plantilla
    .replace(/<!--seo:inicio-->[\s\S]*<!--seo:fin-->/, () => head)
    .replace("<!--app-html-->", () => servidor.render(ruta.path));
  if (ruta.path === "/") {
    await escribir("index.html", html);
  } else {
    // Dos copias para que funcione en cualquier hosting:
    // /ruta -> ruta.html (URLs limpias) y /ruta/ -> ruta/index.html (carpetas).
    await escribir(`${ruta.path.slice(1)}.html`, html);
    await escribir(`${ruta.path.slice(1)}/index.html`, html);
  }
}

console.log("Archivos para buscadores e IA:");
const hoy = new Date().toISOString().slice(0, 10);
if (noIndexar) {
  // Sin Disallow: Google tiene que poder entrar para leer el noindex.
  await escribir("robots.txt", "User-agent: *\nAllow: /\n");
  console.log(`  (ambiente de ${descripcionAmbiente}: páginas con noindex y sin sitemap)`);
} else {
  await escribir("sitemap.xml", servidor.generarSitemap(hoy));
}
await escribir("llms.txt", servidor.generarLlmsTxt());
await escribir(".well-known/ard.json", servidor.generarArd());

// Temporadas apagadas: sus direcciones viejas redirigen en vez de mostrar el producto.
const redirecciones = servidor.generarRedirects();
if (redirecciones) await escribir("_redirects", redirecciones);

await fs.rm(distSsr, { recursive: true, force: true });
