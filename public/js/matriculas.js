let vista = "activas";
let matriculas = [];

const zonaTabla = document.getElementById("zona-tabla");
const botonesVista = document.querySelectorAll("[data-vista]");

function crearFila(matricula) {
    const esActiva = matricula.estado === "activa";
    const estado = el("span", {
        className: "insignia " + (esActiva ? "insignia-ok" : "insignia-error"),
        textContent: esActiva ? "Activa" : "Cancelada"
    });
    let accion;
    if (esActiva) {
        accion = el("button", { type: "button", className: "boton boton-peligro", "data-accion": "cancelar", "data-id": String(matricula.id_matricula), textContent: "Cancelar matrícula" });
    } else if (matricula.estado_curso === "activo") {
        accion = el("button", { type: "button", className: "boton boton-primario", "data-accion": "reactivar", "data-id": String(matricula.id_matricula), textContent: "Volver a matricularme" });
    } else {
        accion = el("span", { textContent: "Curso no disponible" });
    }
    return [
        el("a", { href: "/cursos/" + matricula.id_curso, textContent: matricula.curso }),
        matricula.docente,
        matricula.aula,
        formatearFecha(matricula.fecha_inicio) + " – " + formatearFecha(matricula.fecha_fin),
        formatearFecha(matricula.fecha_matricula),
        estado,
        accion
    ];
}

function pintar() {
    const activas = matriculas.filter(m => m.estado === "activa");
    const canceladas = matriculas.filter(m => m.estado === "cancelada");

    document.getElementById("cuenta-activas").textContent = activas.length;
    document.getElementById("cuenta-historico").textContent = canceladas.length;
    botonesVista.forEach(boton => boton.setAttribute("aria-pressed", String(boton.dataset.vista === vista)));

    const lista = vista === "activas" ? activas : canceladas;
    if (lista.length === 0) {
        const mensaje = vista === "activas"
            ? "No tienes matrículas activas. Consulta el catálogo para matricularte."
            : "No tienes matrículas canceladas.";
        zonaTabla.replaceChildren(
            el("p", { className: "vacio" }, mensaje + " ", vista === "activas" ? el("a", { href: "/cursos", textContent: "Ver cursos" }) : null)
        );
        return;
    }
    const titulo = vista === "activas" ? "Matrículas activas" : "Matrículas canceladas";
    zonaTabla.replaceChildren(crearTabla(
        titulo,
        ["Curso", "Docente", "Aula", "Fechas", "Matriculado el", "Estado", "Acción"],
        lista.map(crearFila)
    ));
}

async function cargarMatriculas() {
    zonaTabla.setAttribute("aria-busy", "true");
    try {
        const respuesta = await llamarApi("/api/matriculas/mias");
        if (respuesta.estado === 401 || respuesta.estado === 403) {
            window.location.href = "/login?siguiente=" + encodeURIComponent("/matriculas");
            return;
        }
        if (!respuesta.ok) throw new Error("Estado " + respuesta.estado);
        matriculas = respuesta.datos;
        pintar();
    } catch (error) {
        console.error("Error al cargar las matrículas:", error);
        zonaTabla.replaceChildren(el("p", { className: "vacio", role: "alert", textContent: "No se han podido cargar tus matrículas." }));
    } finally {
        zonaTabla.setAttribute("aria-busy", "false");
    }
}

function iniciar() {
    botonesVista.forEach(boton => boton.addEventListener("click", () => {
        vista = boton.dataset.vista;
        pintar();
    }));
    zonaTabla.addEventListener("click", evento => {
        const boton = evento.target.closest("button[data-accion]");
        if (!boton) return;
        const matricula = matriculas.find(m => m.id_matricula === Number(boton.dataset.id));
        if (!matricula) return;
        if (boton.dataset.accion === "cancelar") {
            solicitarCancelacion(matricula, matricula.curso, cargarMatriculas);
        } else {
            solicitarMatricula({ id_curso: matricula.id_curso, nombre: matricula.curso }, cargarMatriculas);
        }
    });
    cargarMatriculas();
}

document.addEventListener("DOMContentLoaded", iniciar);
