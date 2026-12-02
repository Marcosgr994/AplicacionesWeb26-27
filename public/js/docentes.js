function iniciales(nombre) {
    return nombre.split(" ").filter(Boolean).slice(0, 2).map(parte => parte[0].toUpperCase()).join("");
}

function crearFoto(docente) {
    const marcador = el("span", { className: "foto-docente foto-marcador", "aria-hidden": "true", textContent: iniciales(docente.nombre) });
    if (!docente.foto) return marcador;
    const ruta = docente.foto.startsWith("/") ? docente.foto : "/" + docente.foto;
    const imagen = el("img", { className: "foto-docente", src: ruta, alt: "Fotografía de " + docente.nombre, loading: "lazy" });
    imagen.addEventListener("error", () => imagen.replaceWith(marcador));
    return imagen;
}

function crearTarjetaDocente(docente) {
    const cursos = docente.cursos.length === 0
        ? el("p", { className: "tarjeta-descripcion", textContent: "Sin cursos asignados" })
        : el("ul", { className: "lista-cursos" }, docente.cursos.map(curso =>
            el("li", {}, el("a", { href: "/cursos/" + curso.id_curso, textContent: curso.nombre }),
                curso.estado === "activo" ? null : el("span", { className: "insignia insignia-aviso", textContent: "Inactivo" }))
        ));
    const contacto = docente.email
        ? [
            el("dt", { textContent: "Correo" }), el("dd", {}, el("a", { href: "mailto:" + docente.email, textContent: docente.email })),
            el("dt", { textContent: "Teléfono" }), el("dd", { textContent: docente.telefono || "—" })
        ]
        : [];

    return el("article", { className: "tarjeta tarjeta-docente", "aria-labelledby": "docente-" + docente.id_docente },
        el("div", { className: "tarjeta-cuerpo" },
            el("div", { className: "cabecera-docente" },
                crearFoto(docente),
                el("div", {},
                    el("h2", { id: "docente-" + docente.id_docente, textContent: docente.nombre }),
                    el("p", { className: "especialidad", textContent: docente.especialidad }),
                    docente.activo ? null : el("span", { className: "insignia insignia-error", textContent: "Inactivo" })
                )
            ),
            el("dl", { className: "datos" }, contacto),
            el("h3", { textContent: "Cursos" }),
            cursos
        )
    );
}

async function iniciar() {
    const zona = document.getElementById("zona-docentes");
    try {
        const respuesta = await llamarApi("/api/docentes");
        if (!respuesta.ok) throw new Error("Estado " + respuesta.estado);
        if (document.body.dataset.rol === "") {
            zona.before(el("p", { className: "formulario-ayuda" }, el("a", { href: "/login?siguiente=%2Fdocentes", textContent: "Inicia sesión" }), " para ver los datos de contacto."));
        }
        zona.replaceChildren(...respuesta.datos.map(crearTarjetaDocente));
    } catch (error) {
        console.error("Error al cargar los docentes:", error);
        zona.replaceChildren(el("p", { className: "vacio", role: "alert", textContent: "No se han podido cargar los docentes." }));
    } finally {
        zona.setAttribute("aria-busy", "false");
    }
}

document.addEventListener("DOMContentLoaded", iniciar);
