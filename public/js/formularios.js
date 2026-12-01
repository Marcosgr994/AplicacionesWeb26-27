const EXPRESION_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function limpiarErrores(formulario) {
    formulario.querySelectorAll(".error-campo").forEach(parrafo => {
        parrafo.textContent = "";
        parrafo.hidden = true;
    });
    formulario.querySelectorAll("[aria-invalid]").forEach(campo => campo.removeAttribute("aria-invalid"));
    const mensaje = formulario.querySelector("#mensaje-formulario");
    if (mensaje) {
        mensaje.textContent = "";
        mensaje.hidden = true;
    }
}

function mostrarErrores(formulario, errores, mensajeGeneral) {
    let primero = null;
    for (const [nombre, texto] of Object.entries(errores || {})) {
        const parrafo = formulario.querySelector("#error-" + nombre);
        const campo = formulario.elements[nombre];
        if (!parrafo || !campo) continue;
        parrafo.textContent = texto;
        parrafo.hidden = false;
        campo.setAttribute("aria-invalid", "true");
        if (!primero) primero = campo;
    }
    const mensaje = formulario.querySelector("#mensaje-formulario");
    if (mensaje && mensajeGeneral) {
        mensaje.textContent = mensajeGeneral;
        mensaje.hidden = false;
    }
    if (primero) primero.focus();
}

function esEmailValido(valor) {
    return valor.length <= 150 && EXPRESION_EMAIL.test(valor);
}
