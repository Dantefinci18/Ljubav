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

// Google Tag Manager de la clienta (mide los anuncios de Google Ads). Solo en
// producción, para que las visitas de prueba no ensucien las métricas. Es el
// fragmento oficial: además de cargar gtm.js envía el evento "gtm.js", que es el
// que dispara las etiquetas de "Todas las páginas".
const GTM_ID = "GTM-WFRZVJWG";
const gtmHead = `<!-- Google Tag Manager -->
    <script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
    new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
    j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
    'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
    })(window,document,'script','dataLayer','${GTM_ID}');</script>
    <!-- End Google Tag Manager -->`;
const gtmBody = `<!-- Google Tag Manager (noscript) -->
    <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}"
    height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
    <!-- End Google Tag Manager (noscript) -->`;
if (!noIndexar) {
  plantilla = plantilla
    .replace(/(<meta charset="UTF-8" \/>)/, `$1\n    ${gtmHead}`)
    .replace(/(<body>)/, `$1\n    ${gtmBody}`);
  if (!plantilla.includes(GTM_ID + "');")) throw new Error("No se pudo insertar Google Tag Manager en la plantilla");
}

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
