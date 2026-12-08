import { ProductoNavidad } from "../models/ProductoNavidad";
import { productos } from "./productos";

const descripcionExtra = (horas) => `Ideal para regalar o compartir en la mesa dulce navideña.
Pedidos durante todo diciembre con ${horas}hs de anticipación.`

export const ACLARACION_NAVIDAD = `
Para retirar del 21 al 24/12, encargá hasta el sábado 19/12.
Para retirar del 28 al 31/12, encargá hasta el sábado 26/12.
Reservas abonando el total. También podés enviar un servicio de transporte a retirarlo (como Uber o Cabify). \
Para reservar solicitamos el 50% de seña.`

const DESCRIPCION_PAN_DULCE = `En su interior: chocolate, nueces, almendras, avellanas y cascaritas de naranja.
Rico, húmedo, esponjoso y súper suave.
En su exterior: una delicada caja con visor, lazo y tag con dedicatoria personalizada.
500g de puro amor.`

const METADESCRIPCION_PAN_DULCE = `Pan dulce artesanal con chocolate, nueces, almendras, avellanas y cascaritas de naranja. \
En caja con visor y dedicatoria personalizada. Ideal para regalar en Navidad. Retiro en Núñez, pedidos por WhatsApp.`

const DESCRIPCION_CAJA_ALFAJORES = `3 sableé de vainilla y dulce de leche
3 sableé de chocolate
3 sableé de maní
4cm de diámetro. Se entregan en caja tipo fosforera con visor y tag para dedicatoria.`

const METADESCRIPCION_CAJA_ALFAJORES = `Caja de mini alfajores sableé de vainilla, chocolate y maní con tag para dedicatoria. \
Un regalo navideño artesanal. Retiro en Núñez, pedidos por WhatsApp.`

const DESCRIPCION_VASCA_ZAPALLO = `Tarta cremosa de queso con zapallo especiado con canela, clavo de olor y jengibre. Decorada con chantilly.
SIN HARINAS.
16cm de diámetro - 4 porciones.
Presentada en caja con tag para dedicatoria.`

const METADESCRIPCION_VASCA_ZAPALLO = `Vasca de zapallo especiado sin harinas, con canela, clavo de olor y jengibre, decorada con chantilly. \
Ideal para la mesa dulce navideña. Retiro en Núñez, pedidos por WhatsApp.`

const DESCRIPCION_BUDIN_MIEL = `Inspirado en el Leicaj, le dimos una vuelta de rosca y creamos este budín especiado con mucho sabor a miel y nueces.
6x21 cm - 400g.
Se presenta envuelto en papel celofán, papel kraft con dedicatoria personalizada y moño de hilo sisal.`

const METADESCRIPCION_BUDIN_MIEL = `Budín de miel y nueces especiado, envuelto para regalar con dedicatoria personalizada. \
Pastelería navideña artesanal en Núñez. Pedidos por WhatsApp.`

const DESCRIPCION_COOKIES = `Si probaste nuestras cookies esta propuesta te va a encantar.
1 cookie red velvet
1 cookie de vainilla y chocolate 70%
1 cookie de jengibre y avena
Presentadas en bolsita con lazo.`

const METADESCRIPCION_COOKIES = `Bolsita navideña con cookies artesanales: red velvet, vainilla y chocolate 70%, jengibre y avena. \
Ideal para regalar. Retiro en Núñez, pedidos por WhatsApp.`

const vasca = productos.find(p => p.id === "vasca");

export const productosNavidad = [
    new ProductoNavidad("pan-dulce","Pan dulce",37000,"/imagenes/pan_dulce.webp",DESCRIPCION_PAN_DULCE,descripcionExtra(48),ACLARACION_NAVIDAD,METADESCRIPCION_PAN_DULCE),
    new ProductoNavidad("caja-de-alfajores","Caja de alfajores",17000,"/imagenes/caja_alfajores.webp",DESCRIPCION_CAJA_ALFAJORES,descripcionExtra(24),ACLARACION_NAVIDAD,METADESCRIPCION_CAJA_ALFAJORES),
    new ProductoNavidad("vasca-de-zapallo-especiado","Vasca de zapallo especiado",35000,"/imagenes/vasca_zapallo.webp",DESCRIPCION_VASCA_ZAPALLO,descripcionExtra(48),ACLARACION_NAVIDAD,METADESCRIPCION_VASCA_ZAPALLO),
    new ProductoNavidad("budin-de-miel","Budín de miel",15000,"/imagenes/budin_miel.webp",DESCRIPCION_BUDIN_MIEL,descripcionExtra(48),ACLARACION_NAVIDAD,METADESCRIPCION_BUDIN_MIEL),
    new ProductoNavidad("cookies-navidad","Cookies",15000,"/imagenes/cookies_navidad.webp",DESCRIPCION_COOKIES,descripcionExtra(24),ACLARACION_NAVIDAD,METADESCRIPCION_COOKIES),
    vasca
]
