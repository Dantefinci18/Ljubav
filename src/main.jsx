import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App";
import "./fonts.css";
import "./styles.css";

if ("scrollRestoration" in window.history) {
  window.history.scrollRestoration = "manual";
}

const contenedor = document.getElementById("root");
const app = (
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);

// Si el build ya dejó el HTML de la página, React lo reutiliza (hidratación).
if (contenedor.firstElementChild) {
  ReactDOM.hydrateRoot(contenedor, app);
} else {
  ReactDOM.createRoot(contenedor).render(app);
}
