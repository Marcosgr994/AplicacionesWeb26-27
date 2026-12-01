const EXPRESION_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const EXPRESION_FECHA = /^\d{4}-\d{2}-\d{2}$/;
const EXPRESION_IMAGEN = /^img\/cursos\/[A-Za-z0-9_-]+\.(png|jpe?g|webp|gif)$/;

export const REQUISITOS_CLAVE = "La contraseña debe tener entre 8 y 72 caracteres, con al menos una letra y un número";

function texto(valor) {
    return typeof valor === "string" ? valor.trim() : "";
}

export function esFechaValida(valor) {
    if (typeof valor !== "string" || !EXPRESION_FECHA.test(valor)) return false;
    const fecha = new Date(valor + "T00:00:00Z");
    return !Number.isNaN(fecha.getTime()) && fecha.toISOString().slice(0, 10) === valor;
}

export function esEnteroPositivo(valor) {
    if (typeof valor === "number") return Number.isInteger(valor) && valor > 0;
    return typeof valor === "string" && /^[1-9]\d*$/.test(valor.trim());
}

export function validarRegistro(cuerpo) {
    const errores = {};
    const nombre = texto(cuerpo.nombre);
    const email = texto(cuerpo.email).toLowerCase();
    const clave = typeof cuerpo.password === "string" ? cuerpo.password : "";
    const confirmacion = typeof cuerpo.confirmacion === "string" ? cuerpo.confirmacion : "";

    if (!nombre) errores.nombre = "El nombre es obligatorio";
    else if (nombre.length < 2 || nombre.length > 100) errores.nombre = "El nombre debe tener entre 2 y 100 caracteres";

    if (!email) errores.email = "El correo electrónico es obligatorio";
    else if (email.length > 150 || !EXPRESION_EMAIL.test(email)) errores.email = "El correo electrónico no tiene un formato válido";

    if (!clave) errores.password = "La contraseña es obligatoria";
    else if (clave.length < 8 || clave.length > 72 || !/[A-Za-z]/.test(clave) || !/\d/.test(clave)) errores.password = REQUISITOS_CLAVE;

    if (!confirmacion) errores.confirmacion = "Repite la contraseña";
    else if (confirmacion !== clave) errores.confirmacion = "Las contraseñas no coinciden";

    return { datos: { nombre, email, password: clave }, errores };
}

export function validarLogin(cuerpo) {
    const errores = {};
    const email = texto(cuerpo.email).toLowerCase();
    const clave = typeof cuerpo.password === "string" ? cuerpo.password : "";

    if (!email) errores.email = "El correo electrónico es obligatorio";
    else if (email.length > 150 || !EXPRESION_EMAIL.test(email)) errores.email = "El correo electrónico no tiene un formato válido";

    if (!clave) errores.password = "La contraseña es obligatoria";

    return { datos: { email, password: clave }, errores };
}

export function validarCurso(cuerpo) {
    const errores = {};
    const nombre = texto(cuerpo.nombre);
    const descripcion = texto(cuerpo.descripcion);
    const horario = texto(cuerpo.horario);
    const imagen = texto(cuerpo.imagen);
    const estado = cuerpo.estado === undefined || cuerpo.estado === "" ? "activo" : cuerpo.estado;

    if (!nombre) errores.nombre = "El nombre es obligatorio";
    else if (nombre.length > 100) errores.nombre = "El nombre no puede superar los 100 caracteres";

    if (descripcion.length > 2000) errores.descripcion = "La descripción no puede superar los 2000 caracteres";
    if (horario.length > 100) errores.horario = "El horario no puede superar los 100 caracteres";

    if (!esEnteroPositivo(cuerpo.id_docente)) errores.id_docente = "Selecciona un docente";
    if (!esEnteroPositivo(cuerpo.id_aula)) errores.id_aula = "Selecciona un aula";

    if (!esFechaValida(cuerpo.fecha_inicio)) errores.fecha_inicio = "Indica una fecha de inicio válida";
    if (!esFechaValida(cuerpo.fecha_fin)) errores.fecha_fin = "Indica una fecha de fin válida";
    if (!errores.fecha_inicio && !errores.fecha_fin && cuerpo.fecha_fin < cuerpo.fecha_inicio) {
        errores.fecha_fin = "La fecha de fin no puede ser anterior a la de inicio";
    }

    if (!esEnteroPositivo(cuerpo.plazas)) errores.plazas = "Las plazas deben ser un número entero positivo";
    else if (Number(cuerpo.plazas) > 1000) errores.plazas = "Las plazas no pueden superar 1000";

    if (imagen && !EXPRESION_IMAGEN.test(imagen)) errores.imagen = "La imagen debe ser una ruta relativa válida (img/cursos/archivo.png)";

    if (estado !== "activo" && estado !== "inactivo") errores.estado = "El estado debe ser activo o inactivo";

    return {
        datos: {
            nombre,
            descripcion: descripcion || null,
            id_docente: Number(cuerpo.id_docente),
            id_aula: Number(cuerpo.id_aula),
            fecha_inicio: cuerpo.fecha_inicio,
            fecha_fin: cuerpo.fecha_fin,
            horario: horario || null,
            plazas: Number(cuerpo.plazas),
            imagen: imagen || null,
            estado
        },
        errores
    };
}
