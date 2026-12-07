const CLAVE = "homeScroll";

export function guardarScrollHome(){
    try { sessionStorage.setItem(CLAVE, String(window.scrollY)); } catch { /* sin storage */ }
}

export function tomarScrollHome(){
    try {
        const valor = sessionStorage.getItem(CLAVE);
        sessionStorage.removeItem(CLAVE);
        return valor === null ? null : Number(valor);
    } catch {
        return null;
    }
}
