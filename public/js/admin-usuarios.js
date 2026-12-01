async function cargarUsuarios() {
    const zona = document.getElementById("listado-usuarios");
    try {
        const respuesta = await llamarApi("/api/usuarios");
        if (respuesta.estado === 401 || respuesta.estado === 403) {
            window.location.href = "/login";
            return;
        }
        if (!respuesta.ok) throw new Error("Estado " + respuesta.estado);
        const filas = respuesta.datos.map(usuario => [
            usuario.nombre,
            usuario.email,
            usuario.rol === "admin" ? "Administrador" : "Alumno",
            formatearFecha(usuario.fecha_registro.replace(" ", "T")),
            el("span", {
                className: "insignia " + (usuario.activo ? "insignia-ok" : "insignia-error"),
                textContent: usuario.activo ? "Activo" : "Inactivo"
            })
        ]);
        zona.replaceChildren(crearTabla("Usuarios registrados", ["Nombre", "Correo", "Rol", "Registro", "Estado"], filas));
    } catch (error) {
        console.error("Error al cargar los usuarios:", error);
        zona.replaceChildren(el("p", { className: "vacio", role: "alert", textContent: "No se han podido cargar los usuarios." }));
    } finally {
        zona.setAttribute("aria-busy", "false");
    }
}

document.addEventListener("DOMContentLoaded", cargarUsuarios);
