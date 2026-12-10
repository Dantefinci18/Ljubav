// Única fuente de la información para buscadores e IA.
// Todo sale de los datos de productos: el build genera con esto el <head> de cada
// página, sitemap.xml, llms.txt y .well-known/ard.json.
import { productos } from "../data/productos";
import { productosNavidad, ACLARACION_NAVIDAD } from "../data/productosNavidad";
import { productosDiaDelNinio } from "../data/productosDiaDelNinio";
import { NAVIDAD_ACTIVA } from "../data/temporada";

export const SITIO = "https://www.ljubav.com.ar";

const ORGANIZACION_ID = `${SITIO}/#organization`;
const IMAGEN_PORTADA = `${SITIO}/imagenes/Cabecera.webp`;

// El título queda fijo todo el año: Google tarda días en actualizarlo y un título de
// temporada quedaría desfasado. Solo la descripción cambia con la Navidad.
const TITULO_HOME = "Ljubav | Pastelería Artesanal en Núñez, Tortas y Regalos";

const HOME = NAVIDAD_ACTIVA
  ? {
      titulo: TITULO_HOME,
      descripcion: "Pastelería artesanal en Núñez. Regalos dulces de Navidad: pan dulce, alfajores, budín de miel y cookies listos para regalar. Tortas y boxes por WhatsApp.",
    }
  : {
      titulo: TITULO_HOME,
      descripcion: "Pastelería artesanal en Núñez. Tortas de cumpleaños, desayunos, boxes de regalo y mesas dulces para eventos. Pedidos por WhatsApp con retiro en el local.",
    };

const NEGOCIO = {
  "@context": "https://schema.org",
  "@type": "Bakery",
  "@id": ORGANIZACION_ID,
  name: "Ljubav",
  description: "Pastelería artesanal de autor en Núñez, Buenos Aires. Tortas para cumpleaños, boxes de regalo y mesas dulces elaborados con recetas propias e ingredientes frescos.",
  url: SITIO,
  logo: { "@type": "ImageObject", url: `${SITIO}/imagenes/titulo_ljubav.webp`, width: 445, height: 301 },
  image: IMAGEN_PORTADA,
  telephone: "+5491121772084",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Arcos 3805",
    addressLocality: "Núñez",
    postalCode: "C1429",
    addressRegion: "Ciudad Autónoma de Buenos Aires",
    addressCountry: "AR",
  },
  geo: { "@type": "GeoCoordinates", latitude: -34.5456563, longitude: -58.4663074 },
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "08:30", closes: "19:30" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "09:30", closes: "19:30" },
  ],
  priceRange: "$$",
  servesCuisine: "Pastelería artesanal",
  sameAs: ["https://www.instagram.com/ljubav.pasticceria"],
  hasMap: "https://www.google.com/maps/place/Ljubav+Caffe/@-34.5456563,-58.4688823,17z",
};

export function secciones() {
  return [
    NAVIDAD_ACTIVA && {
      id: "navidad",
      prefijo: "navidad-con-ljubav",
      nombre: "Navidad con Ljubav",
      resumen: "Regalos dulces de Navidad: pastelería artesanal para regalar o compartir en la mesa dulce navideña, lista para regalar con tag para dedicatoria personalizada.",
      notas: ACLARACION_NAVIDAD,
      disponibilidad: "https://schema.org/PreOrder",
      productos: productosNavidad,
    },
    {
      id: "productos",
      prefijo: "nuestra-pasteleria",
      nombre: "Nuestra pastelería",
      resumen: "Tortas y boxes artesanales hechos a pedido con 48 hs de anticipación.",
      disponibilidad: "https://schema.org/InStock",
      productos,
    },
  ].filter(Boolean);
}

// Pasa una descripción a una sola línea. Los cortes " \n" (línea partida en el código)
// son un espacio; los saltos reales (listas) se separan con punto.
export const textoPlano = (texto) =>
  (texto ?? "")
    .replace(/ \n/g, " ")
    .split("\n")
    .map((linea) => linea.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .map((linea, i, lineas) => (i < lineas.length - 1 && !/[.:;,!?]$/.test(linea) ? `${linea}.` : linea))
    .join(" ");

const precio = (producto) => `$${producto._precio.toLocaleString("es-AR")}`;

// Un producto que aparece en varias secciones tiene una sola URL oficial.
export function urlCanonica(producto, prefijo) {
  const prefijoOficial = productos.includes(producto) ? "nuestra-pasteleria" : prefijo;
  return `${SITIO}/${prefijoOficial}/${producto.id}`;
}

export function rutas() {
  const lista = [{ path: "/", canonical: `${SITIO}/` }];
  for (const seccion of secciones()) {
    for (const producto of seccion.productos) {
      const path = `/${seccion.prefijo}/${producto.id}`;
      lista.push({ path, producto, seccion, canonical: urlCanonica(producto, seccion.prefijo) });
    }
  }
  return lista;
}

export function rutaPorPath(path) {
  return rutas().find((r) => r.path === path);
}

// Secciones de temporada. Cuando están apagadas (no aparecen en secciones()), sus
// páginas no se generan y quien entre a una dirección vieja va al inicio, o a la
// página clásica si el producto también está en Nuestra pastelería.
const TEMPORADAS = [
  { prefijo: "navidad-con-ljubav", productos: productosNavidad },
  { prefijo: "especial-dia-del-ninio", productos: productosDiaDelNinio },
];

const temporadasApagadas = () => {
  const activas = new Set(secciones().map((s) => s.prefijo));
  return TEMPORADAS.filter((t) => !activas.has(t.prefijo));
};

// A dónde mandar una dirección que no es una página activa (la usa la app al navegar).
export function destinoRedireccion(path) {
  const [, prefijo, id] = path.split("/");
  const temporada = temporadasApagadas().find((t) => t.prefijo === prefijo);
  const producto = temporada?.productos.find((p) => p.id === id);
  return producto && productos.includes(producto) ? `/nuestra-pasteleria/${id}` : "/";
}

// Direcciones del sitio viejo (/vistas_de_productos/box_ljubav.html) que Google sigue
// rastreando. Sin redirección, Cloudflare devuelve el inicio y Google las toma como
// copias duplicadas. Sus links relativos generaban rutas anidadas
// (productos/productos/...), por eso se cubren varios niveles. 301 porque es permanente.
const PRODUCTOS_SITIO_VIEJO = ["box_lingotes", "box_ljubav", "brownie", "torta_cumple", "vasca", "vasca_key_lime"];

function redireccionesSitioViejo() {
  const lineas = [];
  for (const viejo of PRODUCTOS_SITIO_VIEJO) {
    const destino = `/nuestra-pasteleria/${viejo.replace(/_/g, "-")}`;
    for (const carpeta of ["", "productos/", "productos/productos/"]) {
      for (const extension of ["", ".html"]) {
        lineas.push(`/vistas_de_productos/${carpeta}${viejo}${extension} ${destino} 301`);
      }
    }
  }
  lineas.push("/vistas_de_productos/* / 301");
  return lineas;
}

// Archivo _redirects de Cloudflare con lo mismo, para quien entra directo o desde Google.
// 302 (temporal) y no 301: el navegador recuerda los 301 para siempre y el año que
// viene, cuando vuelva la temporada, seguiría mandando a la gente al inicio.
export function generarRedirects() {
  const lineas = [...redireccionesSitioViejo()];
  for (const t of temporadasApagadas()) {
    for (const p of t.productos.filter((p) => productos.includes(p))) {
      lineas.push(`/${t.prefijo}/${p.id} /nuestra-pasteleria/${p.id} 302`);
    }
    lineas.push(`/${t.prefijo}/* / 302`);
  }
  return lineas.length ? lineas.join("\n") + "\n" : "";
}

function productoJsonLd(producto, seccion, canonical) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: producto.nombre,
    description: textoPlano(producto.descripcion),
    image: `${SITIO}${producto.rutaImagen}`,
    url: canonical,
    // En la página de producto el Bakery no está en el JSON-LD, así que un @id solo no
    // le da nombre: Google pide brand.name escrito acá.
    brand: { "@type": "Brand", name: "Ljubav" },
    offers: {
      "@type": "Offer",
      price: producto._precio,
      priceCurrency: "ARS",
      availability: seccion.disponibilidad,
      url: canonical,
      seller: { "@type": "Organization", "@id": ORGANIZACION_ID, name: "Ljubav" },
      // Ljubav no hace envíos: el cliente retira o manda su propio Cabify/Uber, que para
      // Google es retiro (no hay costo ni plazo de envío propio que declarar).
      shippingDetails: {
        "@type": "OfferShippingDetails",
        doesNotShip: true,
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "AR" },
      },
      // Pastelería hecha a pedido: no hay devoluciones. Si un producto sale mal se
      // compensa con otro, pero eso es atención al cliente, no política de devolución.
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "AR",
        returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
      },
    },
  };
}

// Menú del negocio, una sección por cada sección del sitio. Va dentro del Bakery como
// hasMenu: ni ItemList suelto (Google lo toma como carrusel) ni Product (Google pide
// el marcado de producto solo en la página de cada producto, no en listados).
function menu() {
  return {
    "@type": "Menu",
    name: "Pastelería Ljubav",
    hasMenuSection: secciones().map((seccion) => ({
      "@type": "MenuSection",
      "@id": `${SITIO}/#${seccion.id}`,
      name: seccion.nombre,
      description: seccion.resumen,
      hasMenuItem: seccion.productos.map((producto) => ({
        "@type": "MenuItem",
        name: producto.nombre,
        image: `${SITIO}${producto.rutaImagen}`,
        url: urlCanonica(producto, seccion.prefijo),
        offers: {
          "@type": "Offer",
          price: producto._precio,
          priceCurrency: "ARS",
          availability: seccion.disponibilidad,
        },
      })),
    })),
  };
}

export function headDeRuta(ruta) {
  if (!ruta.producto) {
    return {
      titulo: HOME.titulo,
      descripcion: HOME.descripcion,
      canonical: ruta.canonical,
      imagen: IMAGEN_PORTADA,
      jsonLd: [
        { ...NEGOCIO, hasMenu: menu() },
        {
          "@context": "https://schema.org",
          "@type": "WebPage",
          "@id": `${SITIO}/#webpage`,
          url: SITIO,
          name: HOME.titulo,
          description: HOME.descripcion,
          inLanguage: "es-AR",
          publisher: { "@id": ORGANIZACION_ID },
          about: { "@id": ORGANIZACION_ID },
        },
      ],
    };
  }

  const { producto, seccion, canonical } = ruta;
  return {
    titulo: `${producto.nombre} · Ljubav`,
    descripcion: textoPlano(producto.metaDescription),
    canonical,
    imagen: `${SITIO}${producto.rutaImagen}`,
    jsonLd: [
      productoJsonLd(producto, seccion, canonical),
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITIO}/` },
          { "@type": "ListItem", position: 2, name: seccion.nombre, item: `${SITIO}/#${seccion.id}` },
          { "@type": "ListItem", position: 3, name: producto.nombre, item: canonical },
        ],
      },
    ],
  };
}

const escaparHtml = (texto) =>
  String(texto).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const jsonSeguro = (objeto) => JSON.stringify(objeto, null, 2).replace(/</g, "\\u003c");

// <head> completo de una ruta, usado por el build.
export function renderHead(head) {
  const t = escaparHtml(head.titulo);
  const d = escaparHtml(head.descripcion);
  return [
    `<title>${t}</title>`,
    `<meta name="description" content="${d}" />`,
    `<link rel="canonical" href="${escaparHtml(head.canonical)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:url" content="${escaparHtml(head.canonical)}" />`,
    `<meta property="og:title" content="${t}" />`,
    `<meta property="og:description" content="${d}" />`,
    `<meta property="og:image" content="${escaparHtml(head.imagen)}" />`,
    `<meta property="og:locale" content="es_AR" />`,
    `<meta property="og:site_name" content="Ljubav" />`,
    ...head.jsonLd.map((objeto) => `<script type="application/ld+json">\n${jsonSeguro(objeto)}\n</script>`),
  ].join("\n    ");
}

// Actualiza el <head> al navegar dentro del sitio (sin recargar).
export function aplicarHead(head) {
  document.title = head.titulo;
  const poner = (selector, atributo, valor) => document.querySelector(selector)?.setAttribute(atributo, valor);
  poner('meta[name="description"]', "content", head.descripcion);
  poner('link[rel="canonical"]', "href", head.canonical);
  poner('meta[property="og:url"]', "content", head.canonical);
  poner('meta[property="og:title"]', "content", head.titulo);
  poner('meta[property="og:description"]', "content", head.descripcion);
  poner('meta[property="og:image"]', "content", head.imagen);
}

export function generarSitemap(fecha) {
  const urls = rutas()
    .filter((r) => r.canonical === `${SITIO}${r.path}`)
    .map((r) => `  <url><loc>${r.canonical}</loc><lastmod>${fecha}</lastmod></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}

export function generarLlms(plantilla) {
  const bloques = secciones().map((seccion) => {
    const lineas = seccion.productos.map(
      (p) => `- **[${p.nombre}](${urlCanonica(p, seccion.prefijo)})** — desde ${precio(p)} ARS — ${textoPlano(p.descripcion)}`
    );
    const notas = seccion.notas
      ? "\n\n" + seccion.notas.trim().split("\n").map((l) => `- ${l.trim()}`).join("\n")
      : "";
    return `### ${seccion.nombre}\n\n${seccion.resumen}\n\n${lineas.join("\n")}${notas}`;
  });

  const paginas = [
    `- [Inicio](${SITIO}/) — Presentación de la pastelería y acceso al resto del sitio.`,
    ...secciones().map((s) => `- [${s.nombre}](${SITIO}/#${s.id}) — ${s.resumen}`),
    `- [Sobre mí](${SITIO}/#historia) — Historia y filosofía de Ljubav.`,
    `- [Contacto](${SITIO}/#contacto) — Dirección, horarios e Instagram.`,
  ];

  return plantilla.replace("{{PRODUCTOS}}", bloques.join("\n\n")).replace("{{PAGINAS}}", paginas.join("\n"));
}

export function generarArd() {
  const consultas = [
    "pastelería artesanal en Núñez",
    "dónde encargar una torta vasca en Buenos Aires",
    "cómo hacer un pedido en Ljubav",
  ];
  if (NAVIDAD_ACTIVA) consultas.push("regalos dulces de Navidad en Núñez");

  return JSON.stringify(
    {
      specVersion: "0.91",
      entries: [
        {
          identifier: "urn:air:ljubav.com.ar:info:llms",
          displayName: "Ljubav - Información para agentes de IA",
          type: "text/markdown",
          url: `${SITIO}/llms.txt`,
          description: "Información oficial de Ljubav, pastelería artesanal en Núñez (Buenos Aires): productos, precios, pedidos, horarios y retiro en Arcos 3805.",
          representativeQueries: consultas,
        },
        {
          identifier: "urn:air:ljubav.com.ar:web:home",
          displayName: "Ljubav - Sitio web",
          type: "text/html",
          url: `${SITIO}/`,
          description: HOME.descripcion,
          representativeQueries: ["catálogo de tortas Ljubav", "contacto de Ljubav pastelería", "pastelería para regalar en Núñez"],
        },
      ],
    },
    null,
    2
  ) + "\n";
}
