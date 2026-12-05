let cursos = [];
let matriculas = new Map();
let texto = "";

const listado = document.getElementById("listado-cursos");
const contador = document.getElementById("contador-cursos");
const pila = document.getElementById("hero-pila");

function cursosActivos() {
    const buscado = normalizar(texto.trim());
    return cursos
        .filter(curso => curso.estado === "activo")
        .filter(curso => !buscado || normalizar(curso.nombre + " " + (curso.descripcion || "")).includes(buscado))
        .sort((a, b) => a.fecha_inicio.localeCompare(b.fecha_inicio));
}

function pintarPila() {
    const conImagen = cursos.filter(curso => curso.estado === "activo" && curso.imagen).slice(0, 3);
    pila.replaceChildren(...conImagen.map(curso => {
        const ruta = curso.imagen.startsWith("/") ? curso.imagen : "/" + curso.imagen;
        const imagen = el("img", { src: ruta, alt: "" });
        imagen.addEventListener("error", () => imagen.remove());
        return imagen;
    }));
    pila.hidden = conImagen.length === 0;
}

function pintar() {
    const visibles = cursosActivos();
    if (visibles.length === 0) {
        listado.replaceChildren(el("p", { className: "vacio", textContent: texto ? "Ningún curso coincide con tu búsqueda." : "Todavía no hay cursos disponibles." }));
    } else {
        listado.replaceChildren(...visibles.map(curso => crearTarjetaCurso(curso, matriculas, refrescar)));
    }
    contador.textContent = visibles.length === 1 ? "1 curso disponible" : visibles.length + " cursos disponibles";
}

async function pedirCursos() {
    const respuesta = await fetch("/api/cursos", { headers: { Accept: "application/json" } });
    if (!respuesta.ok) throw new Error("El servidor respondió con el estado " + respuesta.status);
    return respuesta.json();
}

function pintarError() {
    contador.textContent = "";
    listado.replaceChildren(
        el("div", { className: "vacio", role: "alert" },
            el("p", { textContent: "No se han podido cargar los cursos. Comprueba que el servidor y MariaDB están en marcha." }),
            el("p", {}, el("button", { type: "button", className: "boton boton-primario", "data-accion": "reintentar", textContent: "Reintentar" }))
        )
    );
}

async function refrescar() {
    try {
        [cursos, matriculas] = await Promise.all([pedirCursos(), cargarMisMatriculas()]);
        pintar();
    } catch (error) {
        console.error("Error al actualizar los cursos:", error);
        pintarError();
    }
}

async function cargar() {
    listado.setAttribute("aria-busy", "true");
    listado.replaceChildren(el("p", { className: "vacio", textContent: "Cargando cursos…" }));
    try {
        [cursos, matriculas] = await Promise.all([pedirCursos(), cargarMisMatriculas()]);
        pintarPila();
        pintar();
    } catch (error) {
        console.error("Error al cargar los cursos:", error);
        pintarError();
    } finally {
        listado.setAttribute("aria-busy", "false");
    }
}

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("buscar-inicio").addEventListener("input", evento => {
        texto = evento.target.value;
        pintar();
    });
    listado.addEventListener("click", evento => {
        if (evento.target.closest("button[data-accion='reintentar']")) cargar();
    });
    cargar();
});
