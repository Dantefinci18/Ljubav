// Entrada usada solo durante el build para generar el HTML de cada página.
import React from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import App from "./App";
import plantillaLlms from "./seo/llms-plantilla.md?raw";
import { generarArd, generarLlms, generarRedirects, generarSitemap, headDeRuta, renderHead, rutas } from "./seo/seo";

export function render(url) {
  return renderToString(
    <React.StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </React.StrictMode>
  );
}

export { generarArd, generarRedirects, generarSitemap, headDeRuta, renderHead, rutas };
export const generarLlmsTxt = () => generarLlms(plantillaLlms);
