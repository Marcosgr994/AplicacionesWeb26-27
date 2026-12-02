export const EXPRESION_FECHA = /^\d{4}-\d{2}-\d{2}$/;
export const EXPRESION_IMAGEN = /^img\/cursos\/[A-Za-z0-9_-]+\.(png|jpe?g|webp|gif)$/;
export const EXPRESION_CLAVE = /^(?=.*[A-Za-z])(?=.*\d).{8,72}$/;
export const REQUISITOS_CLAVE = "La contraseña debe tener entre 8 y 72 caracteres, con al menos una letra y un número";

export function esFechaValida(valor) {
    if (typeof valor !== "string" || !EXPRESION_FECHA.test(valor)) return false;
    const fecha = new Date(valor + "T00:00:00Z");
    return !Number.isNaN(fecha.getTime()) && fecha.toISOString().slice(0, 10) === valor;
}
