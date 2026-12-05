function crearTarjetaCurso(curso, matriculas, alCambiar) {
    const libres = curso.plazas_libres;
    const imagen = crearImagenCurso(curso, "tarjeta-imagen");

    return el("article", { className: "tarjeta", "aria-labelledby": "curso-" + curso.id_curso },
        el("div", { className: "tarjeta-media" },
            el("span", { className: "tarjeta-sin-imagen", "aria-hidden": "true", textContent: curso.nombre.charAt(0).toUpperCase() }),
            imagen,
            el("span", { className: "insignia " + claseInsigniaPlazas(libres), textContent: textoPlazas(libres) })
        ),
        el("div", { className: "tarjeta-cuerpo" },
            el("h2", { id: "curso-" + curso.id_curso, textContent: curso.nombre }),
            el("p", { className: "tarjeta-descripcion", textContent: curso.descripcion || "Sin descripción" }),
            el("dl", { className: "datos" },
                el("dt", { textContent: "Docente" }), el("dd", { textContent: curso.docente }),
                el("dt", { textContent: "Aula" }), el("dd", { textContent: curso.aula }),
                el("dt", { textContent: "Fechas" }), el("dd", { textContent: formatearFecha(curso.fecha_inicio) + " – " + formatearFecha(curso.fecha_fin) }),
                el("dt", { textContent: "Horario" }), el("dd", { textContent: curso.horario || "Por determinar" })
            ),
            el("progress", {
                max: curso.plazas,
                value: curso.matriculados,
                "aria-label": "Plazas ocupadas de " + curso.plazas
            })
        ),
        el("div", { className: "tarjeta-pie" },
            el("a", { className: "boton boton-secundario", href: "/cursos/" + curso.id_curso, textContent: "Ver detalle" }),
            crearAccionMatricula(curso, matriculas, alCambiar)
        )
    );
}
