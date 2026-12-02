const zonaDetalle = document.getElementById("detalle-curso");
const idCursoPagina = Number(document.querySelector("main").dataset.id);
let matriculasDetalle = new Map();

function pintarDetalle(curso) {
    const libres = curso.plazas_libres;
    document.title = "Plataforma de Formación - " + curso.nombre;
    zonaDetalle.replaceChildren(
        el("article", { className: "detalle-curso" },
            crearImagenCurso(curso, "detalle-imagen"),
            el("div", { className: "detalle-cuerpo" },
                el("h1", { textContent: curso.nombre }),
                el("p", { textContent: curso.descripcion || "Sin descripción" }),
                el("dl", { className: "datos" },
                    el("dt", { textContent: "Docente" }), el("dd", { textContent: curso.docente }),
                    el("dt", { textContent: "Aula" }), el("dd", { textContent: curso.aula }),
                    el("dt", { textContent: "Fechas" }), el("dd", { textContent: formatearFecha(curso.fecha_inicio) + " – " + formatearFecha(curso.fecha_fin) }),
                    el("dt", { textContent: "Horario" }), el("dd", { textContent: curso.horario || "Por determinar" }),
                    el("dt", { textContent: "Plazas" }), el("dd", { textContent: curso.matriculados + " ocupadas de " + curso.plazas }),
                    el("dt", { textContent: "Estado" }), el("dd", { textContent: curso.estado === "activo" ? "Abierto a matrícula" : "Inactivo" })
                ),
                el("p", {}, el("span", { className: "insignia " + claseInsigniaPlazas(libres), textContent: textoPlazas(libres) })),
                el("progress", { max: curso.plazas, value: curso.matriculados, "aria-label": "Plazas ocupadas de " + curso.plazas }),
                el("div", { className: "tarjeta-pie" },
                    el("a", { className: "boton boton-secundario", href: "/cursos", textContent: "Volver al catálogo" }),
                    curso.estado === "activo" ? crearAccionMatricula(curso, matriculasDetalle, cargarDetalle) : null
                )
            )
        )
    );
}

async function cargarDetalle() {
    zonaDetalle.setAttribute("aria-busy", "true");
    try {
        const [respuesta, matriculas] = await Promise.all([llamarApi("/api/cursos/" + idCursoPagina), cargarMisMatriculas()]);
        matriculasDetalle = matriculas;
        if (respuesta.estado === 404 || respuesta.estado === 400) {
            zonaDetalle.replaceChildren(el("p", { className: "vacio", role: "alert", textContent: "El curso no existe o no está disponible." }));
            return;
        }
        if (!respuesta.ok) throw new Error("Estado " + respuesta.estado);
        pintarDetalle(respuesta.datos);
    } catch (error) {
        console.error("Error al cargar el curso:", error);
        zonaDetalle.replaceChildren(el("p", { className: "vacio", role: "alert", textContent: "No se ha podido cargar el curso." }));
    } finally {
        zonaDetalle.setAttribute("aria-busy", "false");
    }
}

document.addEventListener("DOMContentLoaded", cargarDetalle);
