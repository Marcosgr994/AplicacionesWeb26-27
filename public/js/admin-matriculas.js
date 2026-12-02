let matriculas = [];

const zona = document.getElementById("listado-matriculas");
const filtro = document.getElementById("filtro-estado");
const contador = document.getElementById("contador-matriculas");

function crearFila(matricula) {
    const esActiva = matricula.estado === "activa";
    return [
        el("span", {}, matricula.alumno, el("br"), el("small", { textContent: matricula.email_alumno })),
        el("a", { href: "/cursos/" + matricula.id_curso, textContent: matricula.curso }),
        formatearFecha(matricula.fecha_matricula),
        el("span", {
            className: "insignia " + (esActiva ? "insignia-ok" : "insignia-error"),
            textContent: esActiva ? "Activa" : "Cancelada"
        }),
        esActiva
            ? el("button", { type: "button", className: "boton boton-peligro", "data-id": String(matricula.id_matricula), textContent: "Cancelar" })
            : el("span", { textContent: "—" })
    ];
}

function pintar() {
    const estado = filtro.value;
    const lista = estado ? matriculas.filter(m => m.estado === estado) : matriculas;
    contador.textContent = lista.length === 1 ? "1 matrícula" : lista.length + " matrículas";
    if (lista.length === 0) {
        zona.replaceChildren(el("p", { className: "vacio", textContent: "No hay matrículas que mostrar." }));
        return;
    }
    zona.replaceChildren(crearTabla(
        "Matrículas del centro",
        ["Alumno", "Curso", "Matriculado el", "Estado", "Acción"],
        lista.map(crearFila)
    ));
}

async function cargar() {
    zona.setAttribute("aria-busy", "true");
    try {
        const respuesta = await llamarApi("/api/matriculas");
        if (respuesta.estado === 401 || respuesta.estado === 403) {
            window.location.href = "/login?siguiente=" + encodeURIComponent("/admin/matriculas");
            return;
        }
        if (!respuesta.ok) throw new Error("Estado " + respuesta.estado);
        matriculas = respuesta.datos;
        pintar();
    } catch (error) {
        console.error("Error al cargar las matrículas:", error);
        zona.replaceChildren(el("p", { className: "vacio", role: "alert", textContent: "No se han podido cargar las matrículas." }));
    } finally {
        zona.setAttribute("aria-busy", "false");
    }
}

document.addEventListener("DOMContentLoaded", () => {
    filtro.addEventListener("change", pintar);
    zona.addEventListener("click", evento => {
        const boton = evento.target.closest("button[data-id]");
        if (!boton) return;
        const matricula = matriculas.find(m => m.id_matricula === Number(boton.dataset.id));
        if (matricula) solicitarCancelacion(matricula, matricula.curso + " (" + matricula.alumno + ")", cargar);
    });
    cargar();
});
