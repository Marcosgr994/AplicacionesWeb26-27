const A11Y = window.AW_ACCESIBILIDAD;
const formulario = document.getElementById("form-preferencias");
const estado = document.getElementById("estado-preferencias");

function marcar(preferencias) {
    Object.keys(preferencias).forEach(nombre => {
        const opcion = formulario.querySelector('input[name="' + nombre + '"][value="' + preferencias[nombre] + '"]');
        if (opcion) opcion.checked = true;
    });
}

function leerFormulario() {
    const datos = new FormData(formulario);
    const preferencias = {};
    Object.keys(A11Y.porDefecto).forEach(nombre => {
        preferencias[nombre] = datos.get(nombre) || A11Y.porDefecto[nombre];
    });
    return preferencias;
}

function avisar(texto) {
    estado.textContent = texto;
}

formulario.addEventListener("change", () => {
    const preferencias = leerFormulario();
    A11Y.aplicar(preferencias);
    avisar(A11Y.guardar(preferencias)
        ? "Preferencias guardadas en este navegador."
        : "Los cambios se aplican, pero tu navegador no permite guardarlos.");
});

formulario.addEventListener("reset", evento => {
    evento.preventDefault();
    A11Y.borrar();
    marcar(A11Y.porDefecto);
    A11Y.aplicar(A11Y.porDefecto);
    avisar("Preferencias restablecidas.");
});

marcar(A11Y.leer());
