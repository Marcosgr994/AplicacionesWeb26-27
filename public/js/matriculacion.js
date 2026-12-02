const ROL_ACTUAL = document.body.dataset.rol || "";

function irALoginDesdeAqui() {
    window.location.href = "/login?siguiente=" + encodeURIComponent(window.location.pathname);
}

async function cargarMisMatriculas() {
    const mapa = new Map();
    if (ROL_ACTUAL !== "alumno") return mapa;
    const respuesta = await llamarApi("/api/matriculas/mias");
    if (respuesta.ok) {
        respuesta.datos.forEach(matricula => mapa.set(matricula.id_curso, matricula));
    }
    return mapa;
}

async function solicitarMatricula(curso, alCambiar) {
    const aceptado = await confirmar("Confirmar matrícula", "¿Quieres matricularte en «" + curso.nombre + "»?", "Matricularme");
    if (!aceptado) return;
    try {
        const respuesta = await llamarApi("/api/matriculas", "POST", { id_curso: curso.id_curso });
        if (respuesta.estado === 401) {
            irALoginDesdeAqui();
            return;
        }
        if (!respuesta.ok) {
            mostrarAviso("error", (respuesta.datos && respuesta.datos.error) || "No se pudo registrar la matrícula.");
        } else if (respuesta.datos.reactivada) {
            mostrarAviso("exito", "Tu matrícula en «" + curso.nombre + "» se ha reactivado.");
        } else {
            mostrarAviso("exito", "Te has matriculado en «" + curso.nombre + "».");
        }
    } catch (error) {
        console.error("Error al matricular:", error);
        mostrarAviso("error", "No se pudo contactar con el servidor.");
    }
    await alCambiar();
}

async function solicitarCancelacion(matricula, nombreCurso, alCambiar) {
    const aceptado = await confirmar("Cancelar matrícula", "¿Seguro que quieres cancelar la matrícula en «" + nombreCurso + "»?", "Cancelar matrícula");
    if (!aceptado) return;
    try {
        const respuesta = await llamarApi("/api/matriculas/" + matricula.id_matricula + "/cancelar", "PATCH");
        if (respuesta.estado === 401) {
            irALoginDesdeAqui();
            return;
        }
        if (!respuesta.ok) {
            mostrarAviso("error", (respuesta.datos && respuesta.datos.error) || "No se pudo cancelar la matrícula.");
        } else {
            mostrarAviso("exito", "La matrícula en «" + nombreCurso + "» se ha cancelado.");
        }
    } catch (error) {
        console.error("Error al cancelar:", error);
        mostrarAviso("error", "No se pudo contactar con el servidor.");
    }
    await alCambiar();
}

function crearAccionMatricula(curso, matriculas, alCambiar) {
    if (ROL_ACTUAL === "admin") return null;
    if (ROL_ACTUAL === "") {
        return el("a", {
            className: "boton boton-secundario",
            href: "/login?siguiente=" + encodeURIComponent(window.location.pathname),
            textContent: "Inicia sesión para matricularte"
        });
    }
    const matricula = matriculas.get(curso.id_curso);
    if (matricula && matricula.estado === "activa") {
        const cancelar = el("button", { type: "button", className: "boton boton-peligro", textContent: "Cancelar matrícula" });
        cancelar.addEventListener("click", () => solicitarCancelacion(matricula, curso.nombre, alCambiar));
        return el("span", { className: "acciones-fila" },
            el("span", { className: "insignia insignia-ok", textContent: "Matriculado" }),
            cancelar
        );
    }
    if (curso.plazas_libres === 0) {
        return el("button", { type: "button", className: "boton boton-primario", disabled: true, textContent: "Completo" });
    }
    const texto = matricula ? "Volver a matricularme" : "Matricularme";
    const boton = el("button", { type: "button", className: "boton boton-primario", textContent: texto });
    boton.addEventListener("click", () => solicitarMatricula(curso, alCambiar));
    return boton;
}
