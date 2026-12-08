import { Producto } from "./Producto";

export class ProductoNavidad extends Producto{
    constructor(id,nombre,precio,rutaImagen,descripcion,descripcionExtra,aclaracion,metaDescription){
        super(id,nombre,precio,rutaImagen,descripcion,null,aclaracion,metaDescription);
        this.descripcionExtra = descripcionExtra;
    }
}
