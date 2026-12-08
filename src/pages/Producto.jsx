import { useEffect, useRef } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { productos } from "../data/productos";
import { productosDiaDelNinio } from "../data/productosDiaDelNinio";
import { productosNavidad } from "../data/productosNavidad";
import '../estilos/producto.css'
import WhatsAppButton from "../components/WhatsAppButton";
import { aplicarHead, headDeRuta, secciones, urlCanonica } from "../seo/seo";

function Producto({tag, backLink, tema}) {
  const { id } = useParams();
  const navigate = useNavigate();
  const prefijo = useLocation().pathname.split("/")[1];
  const visor = useRef(null);

  const producto = [...productos, ...productosDiaDelNinio, ...productosNavidad].find(
    p => p.id === id
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });

    const seccion = secciones().find(sec => sec.prefijo === prefijo) ?? secciones().at(-1);
    aplicarHead(headDeRuta({ producto, seccion, canonical: urlCanonica(producto, prefijo) }));
  }, [producto, prefijo]);

  const volver = (e) => {
    if (window.history.state?.idx > 0) {
      e.preventDefault();
      navigate(-1);
    }
  };

  const mensajeProducto = producto.tipo ? `${producto.tipo}: ${producto.nombre}\n`: `${producto.nombre}\n`;
  
  const mensaje = encodeURIComponent(
    "Hola Fiore, quiero encargar\n" + 
    mensajeProducto +
    "Fecha y hora de retiro:\n" +
    "Nombre:\n" +
    "Aclaraciones:"
  );

  return (
    <div className={tema ? `producto-hero producto-hero--${tema}` : "producto-hero"}>
      <div className="producto-grid">
        <div className="producto-img-wrap">
          <button
            type="button"
            className="producto-img-boton"
            onClick={() => visor.current?.showModal()}
            aria-label={`Ver imagen completa de ${producto.nombre}`}
          >
            <img src={producto.rutaImagen} alt={producto.nombre} />
            <span className="producto-img-lupa" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4M11 8v6M8 11h6"/></svg>
            </span>
          </button>
        </div>
        <dialog
          ref={visor}
          className="producto-visor"
          aria-label={`Imagen completa de ${producto.nombre}`}
          onClick={() => visor.current?.close()}
        >
          <button type="button" className="producto-visor-cerrar" aria-label="Cerrar">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
          </button>
          <img src={producto.rutaImagen} alt={producto.nombre} />
        </dialog>
        <div className="producto-info">
          <div className="producto-tag">
            {tag}
          </div>

          <h1 className="producto-nombre">
            {producto.nombre}
          </h1>

          <div className="producto-precio">
            {producto.obtenerMensajeDelPrecio}
          </div>

          <div className="producto-divider"/>
            <p className={producto.descripcionExtra ? "producto-desc texto-multilinea" : "producto-desc"}>
              {producto.descripcion}
            </p>
            {
              producto.descripcionExtra &&
                <p className="producto-desc texto-multilinea">{producto.descripcionExtra}</p>
            }
          <div className="producto-divider"></div>
            
            {
              producto.aclaracion && 
                <div className={producto.descripcionExtra ? "producto-aclaracion texto-multilinea" : "producto-aclaracion"}><strong>IMPORTANTE:</strong> {producto.aclaracion}</div>
            }

          <div className="producto-acciones">

          <a className="btn" href={`https://wa.me/5491121772084?text=${mensaje}`} target="_blank"> 
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" style={{width:"1.4em",height:"1.4em"}}><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M11.999 2C6.477 2 2 6.477 2 12c0 1.89.525 3.66 1.438 5.168L2.007 22l4.932-1.41A9.955 9.955 0 0012 22c5.522 0 10-4.478 10-10S17.521 2 11.999 2zm0 18a7.95 7.95 0 01-4.099-1.134l-.294-.174-3.048.87.866-3.141-.193-.307A7.943 7.943 0 014 12c0-4.411 3.589-8 8-8s8 3.589 8 8-3.589 8-8 8z"/></svg>
            Encargar Ahora 
          </a>

          <Link to={backLink} onClick={volver} className="btn-volver">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
            Volver
          </Link>
        </div>
      </div>
    </div>
    <WhatsAppButton/>
  </div>
  );
}


export default Producto;