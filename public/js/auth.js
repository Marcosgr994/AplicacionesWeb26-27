function destinoSeguro() {
    const destino = new URLSearchParams(window.location.search).get("siguiente");
    return destino && destino.startsWith("/") && !destino.startsWith("//") ? destino : "/";
}

function validarLoginCliente(valores) {
    const errores = {};
    if (!valores.email) errores.email = "El correo electrónico es obligatorio";
    else if (!esEmailValido(valores.email)) errores.email = "El correo electrónico no tiene un formato válido";
    if (!valores.password) errores.password = "La contraseña es obligatoria";
    return errores;
}

function validarRegistroCliente(valores) {
    const errores = {};
    if (!valores.nombre) errores.nombre = "El nombre es obligatorio";
    else if (valores.nombre.length < 2 || valores.nombre.length > 100) errores.nombre = "El nombre debe tener entre 2 y 100 caracteres";

    if (!valores.email) errores.email = "El correo electrónico es obligatorio";
    else if (!esEmailValido(valores.email)) errores.email = "El correo electrónico no tiene un formato válido";

    const clave = valores.password;
    if (!clave) errores.password = "La contraseña es obligatoria";
    else if (clave.length < 8 || clave.length > 72 || !/[A-Za-z]/.test(clave) || !/\d/.test(clave)) {
        errores.password = "La contraseña debe tener entre 8 y 72 caracteres, con al menos una letra y un número";
    }

    if (!valores.confirmacion) errores.confirmacion = "Repite la contraseña";
    else if (valores.confirmacion !== clave) errores.confirmacion = "Las contraseñas no coinciden";
    return errores;
}

async function enviarFormulario(formulario, valores, errores, url, alExito) {
    limpiarErrores(formulario);
    if (Object.keys(errores).length > 0) {
        mostrarErrores(formulario, errores, "Revisa los campos marcados");
        return;
    }
    const boton = formulario.querySelector("button[type='submit']");
    boton.disabled = true;
    try {
        const respuesta = await llamarApi(url, "POST", valores);
        if (respuesta.ok) {
            alExito(respuesta.datos);
            return;
        }
        const datos = respuesta.datos || {};
        mostrarErrores(formulario, datos.errores, datos.error || "No se pudo completar la operación");
    } catch (error) {
        console.error("Error de red:", error);
        mostrarErrores(formulario, {}, "No se pudo contactar con el servidor");
    } finally {
        boton.disabled = false;
    }
}

function iniciar() {
    const formLogin = document.getElementById("form-login");
    const formRegistro = document.getElementById("form-registro");

    if (new URLSearchParams(window.location.search).get("registrado") === "1" && formLogin) {
        mostrarAviso("exito", "Cuenta creada correctamente. Ya puedes iniciar sesión.");
    }

    if (formLogin) {
        formLogin.addEventListener("submit", evento => {
            evento.preventDefault();
            const valores = {
                email: formLogin.elements.email.value.trim(),
                password: formLogin.elements.password.value
            };
            enviarFormulario(formLogin, valores, validarLoginCliente(valores), "/api/auth/login", () => {
                window.location.href = destinoSeguro();
            });
        });
    }

    if (formRegistro) {
        formRegistro.addEventListener("submit", evento => {
            evento.preventDefault();
            const valores = {
                nombre: formRegistro.elements.nombre.value.trim(),
                email: formRegistro.elements.email.value.trim(),
                password: formRegistro.elements.password.value,
                confirmacion: formRegistro.elements.confirmacion.value
            };
            enviarFormulario(formRegistro, valores, validarRegistroCliente(valores), "/api/auth/registro", () => {
                window.location.href = "/login?registrado=1";
            });
        });
    }
}

document.addEventListener("DOMContentLoaded", iniciar);
