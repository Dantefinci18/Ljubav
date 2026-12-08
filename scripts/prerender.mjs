// Genera, después de `vite build`, el HTML completo de cada página y los archivos
// para buscadores e IA (sitemap.xml, llms.txt, .well-known/ard.json).
import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const raiz = process.cwd();
const dist = path.join(raiz, "dist");
const distSsr = path.join(raiz, "dist-ssr");

// Ambientes de prueba: agrega noindex a todas las páginas y no publica el sitemap,
// para que Google no los muestre. Se activa solo:
// - en Cloudflare Pages, cuando la rama compilada no es la de producción (main), o
// - a mano con NOINDEX=true npm run build.
const ramaProduccion = process.env.RAMA_PRODUCCION || "main";
const esPruebaEnCloudflare = process.env.CF_PAGES === "1" && process.env.CF_PAGES_BRANCH !== ramaProduccion;
const noIndexar = process.env.NOINDEX === "true" || esPruebaEnCloudflare;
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
  console.log(`  (noindex activo${esPruebaEnCloudflare ? ` por la rama ${process.env.CF_PAGES_BRANCH}` : ""}: páginas con noindex y sin sitemap)`);
} else {
  await escribir("sitemap.xml", servidor.generarSitemap(hoy));
}
await escribir("llms.txt", servidor.generarLlmsTxt());
await escribir(".well-known/ard.json", servidor.generarArd());

await fs.rm(distSsr, { recursive: true, force: true });
