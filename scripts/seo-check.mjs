// Revisa que el sitio generado esté bien armado para Google y las IA.
//
//   npm run seo:check                       -> compila y revisa dist/ (local)
//   npm run seo:check -- https://test.url   -> compila y revisa ese ambiente publicado
//
// Sale con código 1 si encuentra errores, así se puede usar antes de mergear.
import fs from "node:fs/promises";
import path from "node:path";
import { esAmbienteDePrueba, descripcionAmbiente } from "./entorno.mjs";

const SITIO = "https://www.ljubav.com.ar";
const dist = path.join(process.cwd(), "dist");
const base = process.argv[2]?.replace(/\/$/, "");
const remoto = Boolean(base);

let errores = 0;
let avisos = 0;
const error = (donde, msg) => { errores++; console.log(`  ✗ ${donde}: ${msg}`); };
const aviso = (donde, msg) => { avisos++; console.log(`  ⚠ ${donde}: ${msg}`); };
const ok = (msg) => console.log(`  ✓ ${msg}`);

const existe = (archivo) => fs.access(archivo).then(() => true, () => false);

async function leer(ruta) {
  if (!remoto) {
    const archivo = path.join(dist, ruta === "/" ? "index.html" : ruta.endsWith(".txt") || ruta.includes(".well-known") || ruta.endsWith(".xml") ? ruta : `${ruta}.html`);
    return (await existe(archivo)) ? fs.readFile(archivo, "utf8") : null;
  }
  const res = await fetch(base + ruta, { headers: { "User-Agent": "seo-check" } });
  return res.ok ? { texto: await res.text(), headers: res.headers } : null;
}

const texto = (r) => (r && typeof r === "object" ? r.texto : r);

// Rutas generadas: index.html y cada ruta.html de dist/
async function rutasGeneradas() {
  const rutas = ["/"];
  async function recorrer(dir) {
    for (const entrada of await fs.readdir(dir, { withFileTypes: true })) {
      const completo = path.join(dir, entrada.name);
      if (entrada.isDirectory()) {
        if (!["assets", "imagenes", "fonts", ".well-known"].includes(entrada.name)) await recorrer(completo);
      } else if (entrada.name.endsWith(".html") && completo !== path.join(dist, "index.html") && entrada.name !== "index.html") {
        rutas.push("/" + path.relative(dist, completo).replace(/\.html$/, "").split(path.sep).join("/"));
      }
    }
  }
  await recorrer(dist);
  return rutas;
}

const primero = (html, regex) => html.match(regex)?.[1];
const decodificar = (s) => s?.replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

async function revisarPagina(ruta, titulos) {
  const respuesta = await leer(ruta);
  const html = texto(respuesta);
  if (!html) return error(ruta, "no se pudo leer la página");

  const titulo = decodificar(primero(html, /<title>([^<]*)<\/title>/));
  const descripcion = decodificar(primero(html, /<meta name="description" content="([^"]*)"/));
  const canonical = primero(html, /<link rel="canonical" href="([^"]*)"/);
  const robots = primero(html, /<meta name="robots" content="([^"]*)"/) ?? "";
  const cabeceraRobots = respuesta?.headers?.get?.("x-robots-tag") ?? "";
  const h1 = html.match(/<h1[\s>]/g)?.length ?? 0;
  const prerenderizada = /<div id="root">\s*<(?!\/div|!--)/.test(html);

  if (!titulo) error(ruta, "falta <title>");
  else if (titulo.length > 70) aviso(ruta, `título largo (${titulo.length} caracteres, Google corta ~60-70)`);
  if (!descripcion) error(ruta, "falta meta description");
  else if (descripcion.length < 50 || descripcion.length > 170) aviso(ruta, `descripción de ${descripcion.length} caracteres (ideal 50-160)`);
  if (!canonical) error(ruta, "falta canonical");
  else if (!canonical.startsWith(`${SITIO}/`)) error(ruta, `canonical no apunta a ${SITIO}: ${canonical}`);
  if (h1 === 0) error(ruta, "no tiene <h1>");
  if (h1 > 1) aviso(ruta, `tiene ${h1} <h1>`);
  if (!prerenderizada) error(ruta, "el contenido no está en el HTML (div#root vacío): no se prerenderizó");

  const noindex = /noindex/i.test(robots) || /noindex/i.test(cabeceraRobots);
  if (!remoto && noindex && !esAmbienteDePrueba) error(ruta, "tiene noindex: Google no la va a mostrar");
  if (!remoto && !noindex && esAmbienteDePrueba) error(ruta, "falta noindex: este ambiente de prueba podría aparecer en Google");

  // Datos estructurados
  const bloques = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  if (bloques.length === 0) error(ruta, "no tiene datos estructurados (JSON-LD)");
  const tipos = [];
  for (const bloque of bloques) {
    try {
      const datos = JSON.parse(bloque);
      tipos.push(datos["@type"]);
      if (datos["@type"] === "Product") {
        if (!datos.name) error(ruta, "Product sin name");
        if (!datos.image) error(ruta, "Product sin image");
        if (!datos.offers?.price || !datos.offers?.priceCurrency) error(ruta, "Product sin precio (offers.price / priceCurrency)");
        if (datos.image?.startsWith(SITIO) && !(await existe(path.join(dist, datos.image.slice(SITIO.length))))) {
          error(ruta, `la imagen del producto no existe: ${datos.image}`);
        }
      }
    } catch (e) {
      error(ruta, `JSON-LD inválido: ${e.message}`);
    }
  }
  if (ruta !== "/" && !tipos.includes("Product")) error(ruta, "página de producto sin Product en los datos estructurados");
  if (tipos.includes("ItemList")) error(ruta, "ItemList suelto: Google lo toma como carrusel y marca error (usar hasMenu dentro del Bakery)");
  if (ruta === "/" && bloques.some((b) => /"@type":\s*"Product"/.test(b))) error(ruta, "tiene Product en el inicio: Google les pide offers y los quiere solo en la página de cada producto");

  // Las dos copias de cada página (ruta.html y ruta/index.html) tienen que ser iguales
  if (!remoto && ruta !== "/") {
    const copia = path.join(dist, ruta.slice(1), "index.html");
    if (!(await existe(copia)) || (await fs.readFile(copia, "utf8")) !== html) aviso(ruta, "ruta/index.html no coincide con ruta.html");
  }

  if (titulo && canonical) {
    const otro = titulos.get(titulo);
    if (otro && otro !== canonical) aviso(ruta, `título repetido con otra página: "${titulo}"`);
    titulos.set(titulo, canonical);
  }

  return { ruta, canonical, noindex, tipos };
}

console.log(`\nRevisando ${remoto ? base : `dist/ (ambiente de ${descripcionAmbiente})`}\n`);

if (!(await existe(path.join(dist, "index.html")))) {
  console.log("  ✗ No existe dist/. Corré npm run build primero.");
  process.exit(1);
}

console.log("Páginas:");
const titulos = new Map();
const resultados = [];
for (const ruta of await rutasGeneradas()) {
  const antes = errores + avisos;
  const r = await revisarPagina(ruta, titulos);
  if (r) resultados.push(r);
  if (errores + avisos === antes) ok(`${ruta}  [${r?.tipos.join(", ")}]`);
}

const conNoindex = resultados.filter((r) => r.noindex).length;
if (remoto) {
  console.log(`\n  ℹ noindex en ${conNoindex} de ${resultados.length} páginas` +
    (conNoindex === resultados.length ? " (correcto para test)" : conNoindex === 0 ? " (correcto solo si es main)" : " (¡revisar: debería ser todo o nada!)"));
}

console.log("\nArchivos para buscadores e IA:");

const llms = texto(await leer("/llms.txt"));
if (!llms) error("llms.txt", "no existe");
else if (llms.includes("{{")) error("llms.txt", "quedaron marcas {{...}} sin reemplazar");
else ok(`llms.txt (${llms.split("\n").length} líneas)`);

const ard = texto(await leer("/.well-known/ard.json"));
if (!ard) error("ard.json", "no existe");
else {
  const erroresAntes = errores;
  try {
    const manifiesto = JSON.parse(ard);
    const idValido = /^urn:air:[a-zA-Z0-9.-]+(:[a-zA-Z0-9._-]+)+$/;
    if (!Array.isArray(manifiesto.entries) || manifiesto.entries.length === 0) error("ard.json", "sin entries");
    for (const e of manifiesto.entries ?? []) {
      if (!e.identifier || !idValido.test(e.identifier)) error("ard.json", `identifier inválido: ${e.identifier}`);
      if (!e.displayName || !e.type) error("ard.json", `${e.identifier}: falta displayName o type`);
      if (("url" in e) === ("data" in e)) error("ard.json", `${e.identifier}: tiene que tener url o data (uno solo)`);
    }
    if (errores === erroresAntes) ok(`ard.json (${manifiesto.entries.length} entradas)`);
  } catch (e) {
    error("ard.json", `JSON inválido: ${e.message}`);
  }
}

if (!remoto) {
  const sitemap = texto(await leer("/sitemap.xml"));
  const robots = texto(await leer("/robots.txt"));
  if (esAmbienteDePrueba) {
    if (sitemap) error("sitemap.xml", "un ambiente de prueba no debería publicar sitemap");
    else ok("ambiente de prueba: sin sitemap (correcto)");
  } else if (!sitemap) {
    error("sitemap.xml", "no existe");
  } else {
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    for (const loc of locs) {
      const r = resultados.find((x) => `${SITIO}${x.ruta}` === loc || (x.ruta === "/" && loc === `${SITIO}/`));
      if (!r) error("sitemap.xml", `URL sin página generada: ${loc}`);
    }
    for (const r of resultados) {
      const propia = r.ruta === "/" ? `${SITIO}/` : `${SITIO}${r.ruta}`;
      if (r.canonical === propia && !locs.includes(propia)) aviso("sitemap.xml", `falta ${propia}`);
    }
    ok(`sitemap.xml (${locs.length} URLs)`);
    if (!robots?.includes("Sitemap:")) aviso("robots.txt", "no referencia el sitemap");
    else ok("robots.txt referencia el sitemap");
  }
  if (await existe(path.join(dist, "_headers"))) ok("_headers de Cloudflare presente");
  else aviso("_headers", "no existe (la copia en pages.dev podría indexarse)");
}

console.log(`\n${errores ? "✗" : "✓"} ${errores} errores, ${avisos} avisos\n`);
process.exit(errores ? 1 : 0);
