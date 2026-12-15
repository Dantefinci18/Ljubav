import '../estilos/navidad.css'
import '../estilos/productos.css'
import { productosNavidad } from '../data/productosNavidad';
import ProductCard from './ProductCard';

function Navidad(){
    return(
        <section id="navidad">
            <div className="container">
                <div className="products-header">
                    <div className="section-tag">Navidad con Ljubav</div>
                    <h2 className="section-title">Pastelería para regalar y compartir</h2>
                    <h3 className="navidad-sub">Hacé tu pedido hasta el 19/12 para retirar del 21 al 24/12, o hasta el 26/12 para retirar del 28 al 31/12.</h3>
                </div>
                <div className="products-grid">
                {
                    productosNavidad.map(producto => (
                    <ProductCard key={producto.id} tag={"navidad-con-ljubav"} producto={producto}/>
                    ))
                }
                </div>
            </div>
        </section>
    );
}

export default Navidad;
