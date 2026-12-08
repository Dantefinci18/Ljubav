import { Link } from "react-router-dom";
import '../estilos/product-card.css'
import { guardarScrollHome } from "../utils/scrollHome";

function ProductCard({ tag, producto }) {
  return (
    <Link className="product-card" to={`/${tag}/${producto.id}`} onClick={guardarScrollHome}>
      <img className="product-img" src={producto.rutaImagen} alt={producto.nombre} width={756} height={567} />

      <div className="product-body">
        <div className="product-name">
          {producto.nombre}
        </div>

        <div className="product-price">
          {producto.obtenerMensajeDelPrecio}
        </div>

        <div className={producto.descripcionExtra ? "product-desc texto-multilinea" : "product-desc"}>
          {producto.descripcion}
        </div>
      </div>
    </Link>
  );
}

export default ProductCard;