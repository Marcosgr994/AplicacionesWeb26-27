async function llamarApi(url, metodo = "GET", cuerpo) {
    const opciones = {
        method: metodo,
        headers: { Accept: "application/json" },
        credentials: "same-origin"
    };
    if (cuerpo !== undefined) {
        opciones.headers["Content-Type"] = "application/json";
        opciones.body = JSON.stringify(cuerpo);
    }
    const respuesta = await fetch(url, opciones);
    let datos = null;
    if (respuesta.status !== 204) {
        try {
            datos = await respuesta.json();
        } catch (error) {
            datos = null;
        }
    }
    return { ok: respuesta.ok, estado: respuesta.status, datos };
}

document.addEventListener("click", async evento => {
    const boton = evento.target.closest("[data-accion='cerrar-sesion']");
    if (!boton) return;
    boton.disabled = true;
    try {
        await llamarApi("/api/auth/logout", "POST");
    } catch (error) {
        console.error("Error al cerrar la sesión:", error);
    } finally {
        window.location.href = "/";
    }
});

document.addEventListener("click", evento => {
    const boton = evento.target.closest(".menu-boton");
    const cabecera = document.querySelector("header");
    if (boton) {
        const abierto = cabecera.dataset.abierto !== "true";
        cabecera.dataset.abierto = String(abierto);
        boton.setAttribute("aria-expanded", String(abierto));
    } else if (cabecera && cabecera.dataset.abierto === "true" && !evento.target.closest("nav")) {
        cabecera.dataset.abierto = "false";
        cabecera.querySelector(".menu-boton").setAttribute("aria-expanded", "false");
    }
});
