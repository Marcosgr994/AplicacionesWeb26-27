const dialogo = document.getElementById("dialogo-curso");
const formulario = document.getElementById("form-curso");
const zonaListado = document.getElementById("listado-admin");

let cursos = [];
let docentes = [];
let aulas = [];
let imagenes = [];
let idEditando = null;

function irALogin() {
    window.location.href = "/login?siguiente=" + encodeURIComponent("/admin/cursos");
}

async function cargarReferencias() {
    const [respDocentes, respAulas, respImagenes] = await Promise.all([
        llamarApi("/api/docentes"),
        llamarApi("/api/aulas"),
        llamarApi("/api/imagenes/cursos")
    ]);
    if (respImagenes.estado === 401 || respImagenes.estado === 403) {
        irALogin();
        return false;
    }
    if (!respDocentes.ok || !respAulas.ok || !respImagenes.ok) throw new Error("No se pudieron cargar los datos de apoyo");
    docentes = respDocentes.datos;
    aulas = respAulas.datos;
    imagenes = respImagenes.datos;
    return true;
}

function rellenarSelect(select, opciones, marcador) {
    select.replaceChildren(
        el("option", { value: "", textContent: marcador }),
        ...opciones.map(([valor, texto]) => el("option", { value: String(valor), textContent: texto }))
    );
}

function prepararSelects(curso) {
    rellenarSelect(
        formulario.elements.id_docente,
        docentes
            .filter(d => d.activo || (curso && curso.id_docente === d.id_docente))
            .map(d => [d.id_docente, d.nombre + " (" + d.especialidad + ")"]),
        "Selecciona un docente"
    );
    rellenarSelect(
        formulario.elements.id_aula,
        aulas
            .filter(a => a.estado === "activa" || (curso && curso.id_aula === a.id_aula))
            .map(a => [a.id_aula, a.nombre + " (" + a.edificio + ", " + a.capacidad + " plazas)"]),
        "Selecciona un aula"
    );
    const rutas = [...imagenes];
    if (curso && curso.imagen && !rutas.includes(curso.imagen)) rutas.push(curso.imagen);
    rellenarSelect(formulario.elements.imagen, rutas.map(ruta => [ruta, ruta]), "Sin imagen");
}

function abrirFormulario(curso) {
    idEditando = curso ? curso.id_curso : null;
    limpiarErrores(formulario);
    formulario.reset();
    prepararSelects(curso);
    document.getElementById("titulo-dialogo").textContent = curso ? "Editar curso" : "Nuevo curso";
    if (curso) {
        formulario.elements.nombre.value = curso.nombre;
        formulario.elements.descripcion.value = curso.descripcion || "";
        formulario.elements.id_docente.value = String(curso.id_docente);
        formulario.elements.id_aula.value = String(curso.id_aula);
        formulario.elements.fecha_inicio.value = curso.fecha_inicio;
        formulario.elements.fecha_fin.value = curso.fecha_fin;
        formulario.elements.horario.value = curso.horario || "";
        formulario.elements.plazas.value = curso.plazas;
        formulario.elements.imagen.value = curso.imagen || "";
        formulario.elements.estado.value = curso.estado;
    }
    dialogo.showModal();
    formulario.elements.nombre.focus();
}

function leerFormulario() {
    const campos = formulario.elements;
    return {
        nombre: campos.nombre.value.trim(),
        descripcion: campos.descripcion.value.trim(),
        id_docente: campos.id_docente.value,
        id_aula: campos.id_aula.value,
        fecha_inicio: campos.fecha_inicio.value,
        fecha_fin: campos.fecha_fin.value,
        horario: campos.horario.value.trim(),
        plazas: campos.plazas.value.trim(),
        imagen: campos.imagen.value,
        estado: campos.estado.value
    };
}

function validarCursoCliente(valores) {
    const errores = {};
    if (!valores.nombre) errores.nombre = "El nombre es obligatorio";
    else if (valores.nombre.length > 100) errores.nombre = "El nombre no puede superar los 100 caracteres";
    if (valores.descripcion.length > 2000) errores.descripcion = "La descripción no puede superar los 2000 caracteres";
    if (!valores.id_docente) errores.id_docente = "Selecciona un docente";
    if (!valores.id_aula) errores.id_aula = "Selecciona un aula";
    if (!valores.fecha_inicio) errores.fecha_inicio = "Indica la fecha de inicio";
    if (!valores.fecha_fin) errores.fecha_fin = "Indica la fecha de fin";
    if (valores.fecha_inicio && valores.fecha_fin && valores.fecha_fin < valores.fecha_inicio) {
        errores.fecha_fin = "La fecha de fin no puede ser anterior a la de inicio";
    }
    if (valores.horario.length > 100) errores.horario = "El horario no puede superar los 100 caracteres";
    if (!/^[1-9]\d*$/.test(valores.plazas)) errores.plazas = "Las plazas deben ser un número entero positivo";
    else if (Number(valores.plazas) > 1000) errores.plazas = "Las plazas no pueden superar 1000";
    return errores;
}

async function guardar(evento) {
    evento.preventDefault();
    limpiarErrores(formulario);
    const valores = leerFormulario();
    const errores = validarCursoCliente(valores);
    if (Object.keys(errores).length > 0) {
        mostrarErrores(formulario, errores, "Revisa los campos marcados");
        return;
    }
    const boton = formulario.querySelector("button[type='submit']");
    boton.disabled = true;
    try {
        const edicion = idEditando !== null;
        const respuesta = await llamarApi(edicion ? "/api/cursos/" + idEditando : "/api/cursos", edicion ? "PUT" : "POST", valores);
        if (respuesta.estado === 401 || respuesta.estado === 403) {
            irALogin();
            return;
        }
        if (!respuesta.ok) {
            const datos = respuesta.datos || {};
            mostrarErrores(formulario, datos.errores, datos.error || "No se pudo guardar el curso");
            return;
        }
        dialogo.close();
        mostrarAviso("exito", edicion ? "Curso actualizado correctamente." : "Curso creado correctamente.");
        await cargarCursos();
    } catch (error) {
        console.error("Error al guardar el curso:", error);
        mostrarErrores(formulario, {}, "No se pudo contactar con el servidor");
    } finally {
        boton.disabled = false;
    }
}

async function eliminar(curso) {
    const confirmado = await confirmar(
        "Eliminar curso",
        "¿Seguro que quieres eliminar «" + curso.nombre + "»? Esta acción no se puede deshacer.",
        "Eliminar"
    );
    if (!confirmado) return;
    try {
        const respuesta = await llamarApi("/api/cursos/" + curso.id_curso, "DELETE");
        if (respuesta.estado === 401 || respuesta.estado === 403) {
            irALogin();
            return;
        }
        if (!respuesta.ok) {
            mostrarAviso("error", (respuesta.datos && respuesta.datos.error) || "No se pudo eliminar el curso.");
            return;
        }
        mostrarAviso("exito", "Curso eliminado correctamente.");
        await cargarCursos();
    } catch (error) {
        console.error("Error al eliminar el curso:", error);
        mostrarAviso("error", "No se pudo contactar con el servidor.");
    }
}

function pintarTabla() {
    if (cursos.length === 0) {
        zonaListado.replaceChildren(el("p", { className: "vacio", textContent: "Todavía no hay cursos. Crea el primero con «Nuevo curso»." }));
        return;
    }
    const filas = cursos.map(curso => [
        curso.nombre,
        curso.docente,
        curso.aula,
        formatearFecha(curso.fecha_inicio) + " – " + formatearFecha(curso.fecha_fin),
        curso.matriculados + " / " + curso.plazas,
        el("span", {
            className: "insignia " + (curso.estado === "activo" ? "insignia-ok" : "insignia-aviso"),
            textContent: curso.estado === "activo" ? "Activo" : "Inactivo"
        }),
        el("div", { className: "acciones-fila" },
            el("button", { type: "button", className: "boton boton-secundario", "data-accion": "editar", "data-id": String(curso.id_curso), textContent: "Editar" }),
            el("button", { type: "button", className: "boton boton-peligro", "data-accion": "eliminar", "data-id": String(curso.id_curso), textContent: "Eliminar" })
        )
    ]);
    zonaListado.replaceChildren(
        crearTabla("Cursos del centro", ["Curso", "Docente", "Aula", "Fechas", "Matriculados", "Estado", "Acciones"], filas)
    );
}

async function cargarCursos() {
    zonaListado.setAttribute("aria-busy", "true");
    try {
        const respuesta = await llamarApi("/api/cursos");
        if (!respuesta.ok) throw new Error("Estado " + respuesta.estado);
        cursos = respuesta.datos;
        pintarTabla();
    } catch (error) {
        console.error("Error al cargar los cursos:", error);
        zonaListado.replaceChildren(el("p", { className: "vacio", role: "alert", textContent: "No se han podido cargar los cursos." }));
    } finally {
        zonaListado.setAttribute("aria-busy", "false");
    }
}

async function iniciar() {
    try {
        if (!(await cargarReferencias())) return;
    } catch (error) {
        console.error(error);
        zonaListado.replaceChildren(el("p", { className: "vacio", role: "alert", textContent: "No se han podido cargar los datos de apoyo." }));
        return;
    }
    document.getElementById("boton-nuevo").addEventListener("click", () => abrirFormulario(null));
    document.getElementById("boton-cancelar").addEventListener("click", () => dialogo.close());
    formulario.addEventListener("submit", guardar);
    zonaListado.addEventListener("click", evento => {
        const boton = evento.target.closest("button[data-accion]");
        if (!boton) return;
        const curso = cursos.find(c => c.id_curso === Number(boton.dataset.id));
        if (!curso) return;
        if (boton.dataset.accion === "editar") abrirFormulario(curso);
        if (boton.dataset.accion === "eliminar") eliminar(curso);
    });
    cargarCursos();
}

document.addEventListener("DOMContentLoaded", iniciar);
