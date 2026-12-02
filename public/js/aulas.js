async function iniciar() {
    const zona = document.getElementById("zona-aulas");
    try {
        const respuesta = await llamarApi("/api/aulas");
        if (!respuesta.ok) throw new Error("Estado " + respuesta.estado);
        const filas = respuesta.datos.map(aula => [
            el("span", {}, aula.nombre, aula.estado === "activa" ? null : [" ", el("span", { className: "insignia insignia-error", textContent: "Inactiva" })]),
            aula.edificio,
            aula.planta === null || aula.planta === "" ? "—" : aula.planta,
            String(aula.capacidad),
            aula.equipamiento || "—",
            aula.cursos.length === 0
                ? "Sin cursos asignados"
                : el("ul", { className: "lista-cursos" }, aula.cursos.map(curso =>
                    el("li", {}, el("a", { href: "/cursos/" + curso.id_curso, textContent: curso.nombre }))
                ))
        ]);
        zona.replaceChildren(crearTabla("Listado de aulas", ["Aula", "Edificio", "Planta", "Capacidad", "Equipamiento", "Cursos asignados"], filas));
    } catch (error) {
        console.error("Error al cargar las aulas:", error);
        zona.replaceChildren(el("p", { className: "vacio", role: "alert", textContent: "No se han podido cargar las aulas." }));
    } finally {
        zona.setAttribute("aria-busy", "false");
    }
}

document.addEventListener("DOMContentLoaded", iniciar);
