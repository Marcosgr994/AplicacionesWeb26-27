function el(etiqueta, propiedades = {}, ...hijos) {
    const nodo = document.createElement(etiqueta);
    for (const [clave, valor] of Object.entries(propiedades)) {
        if (clave in nodo) {
            nodo[clave] = valor;
        } else {
            nodo.setAttribute(clave, valor);
        }
    }
    for (const hijo of hijos.flat()) {
        if (hijo === null || hijo === undefined || hijo === false) continue;
        nodo.append(hijo);
    }
    return nodo;
}

function normalizar(texto) {
    return texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

function formatearFecha(iso) {
    const limpia = iso.replace(" ", "T");
    const fecha = new Date(limpia.length === 10 ? limpia + "T00:00:00" : limpia);
    return fecha.toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
}

function mostrarAviso(tipo, texto) {
    let zona = document.getElementById("avisos");
    if (!zona) {
        zona = el("div", { id: "avisos", className: "avisos", role: "status", "aria-live": "polite" });
        document.querySelector("main").prepend(zona);
    }
    const aviso = el("div", { className: "aviso aviso-" + tipo },
        el("span", { textContent: texto }),
        el("button", { type: "button", className: "aviso-cerrar", "aria-label": "Cerrar aviso", textContent: "×" })
    );
    aviso.querySelector("button").addEventListener("click", () => aviso.remove());
    zona.replaceChildren(aviso);
    setTimeout(() => aviso.remove(), 7000);
}

function confirmar(titulo, mensaje, textoAceptar) {
    return new Promise(resolve => {
        const dialogo = el("dialog", { className: "modal", "aria-labelledby": "modal-titulo" },
            el("form", { method: "dialog" },
                el("h2", { id: "modal-titulo", textContent: titulo }),
                el("p", { textContent: mensaje }),
                el("div", { className: "modal-acciones" },
                    el("button", { type: "submit", value: "cancelar", className: "boton boton-secundario", textContent: "Cancelar" }),
                    el("button", { type: "submit", value: "ok", className: "boton boton-primario", textContent: textoAceptar || "Aceptar" })
                )
            )
        );
        dialogo.addEventListener("close", () => {
            const aceptado = dialogo.returnValue === "ok";
            dialogo.remove();
            resolve(aceptado);
        });
        document.body.append(dialogo);
        dialogo.showModal();
    });
}

function crearTabla(titulo, columnas, filas) {
    const cabecera = el("tr", {}, columnas.map(c => el("th", { scope: "col", textContent: c })));
    const cuerpo = filas.map(fila => el("tr", {}, fila.map((celda, i) =>
        el("td", { "data-etiqueta": columnas[i] }, celda)
    )));
    return el("div", { className: "tabla-responsive" },
        el("table", { className: "tabla" },
            el("caption", { className: "sr-only", textContent: titulo }),
            el("thead", {}, cabecera),
            el("tbody", {}, cuerpo)
        )
    );
}

function textoPlazas(libres) {
    if (libres === 0) return "Completo";
    return libres + (libres === 1 ? " plaza libre" : " plazas libres");
}

function claseInsigniaPlazas(libres) {
    return libres === 0 ? "insignia-error" : libres <= 3 ? "insignia-aviso" : "insignia-ok";
}

function crearImagenCurso(curso, clase) {
    if (!curso.imagen) return null;
    const ruta = curso.imagen.startsWith("/") ? curso.imagen : "/" + curso.imagen;
    const imagen = el("img", { className: clase, src: ruta, alt: "Imagen del curso " + curso.nombre, loading: "lazy" });
    imagen.addEventListener("error", () => imagen.remove());
    return imagen;
}
