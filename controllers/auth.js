import { promisify } from "node:util";
import { actualizarClave, buscarPorEmail, crearAlumno } from "../models/usuarios.js";
import { HASH_SIN_USUARIO, estaCifrada, generarHash, verificarClave } from "../utils/seguridad.js";
import { validarLogin, validarRegistro } from "../utils/validaciones.js";

export const NOMBRE_COOKIE = "aw.sid";
const MENSAJE_CREDENCIALES = "Correo o contraseña incorrectos";

export async function registro(req, res) {
    const { datos, errores } = validarRegistro(req.body || {});
    if (Object.keys(errores).length > 0) {
        return res.status(400).json({ error: "Revisa los datos del formulario", errores });
    }
    try {
        if (await buscarPorEmail(datos.email)) {
            return res.status(409).json({
                error: "Ya existe una cuenta con ese correo electrónico",
                errores: { email: "Ya existe una cuenta con ese correo electrónico" }
            });
        }
        const hash = await generarHash(datos.password);
        const idUsuario = await crearAlumno({ nombre: datos.nombre, email: datos.email, hash });
        res.status(201).json({ id_usuario: idUsuario, mensaje: "Cuenta creada correctamente" });
    } catch (error) {
        if (error.errno === 1062 || error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                error: "Ya existe una cuenta con ese correo electrónico",
                errores: { email: "Ya existe una cuenta con ese correo electrónico" }
            });
        }
        console.error("Error en el registro:", error.message);
        res.status(500).json({ error: "No se pudo completar el registro" });
    }
}

export async function login(req, res) {
    const { datos, errores } = validarLogin(req.body || {});
    if (Object.keys(errores).length > 0) {
        return res.status(400).json({ error: "Revisa los datos del formulario", errores });
    }
    try {
        const usuario = await buscarPorEmail(datos.email);
        const correcta = await verificarClave(datos.password, usuario ? usuario.password : HASH_SIN_USUARIO);
        if (!usuario || !correcta) {
            return res.status(401).json({ error: MENSAJE_CREDENCIALES });
        }
        if (!usuario.activo) {
            return res.status(403).json({ error: "La cuenta está desactivada. Contacta con el centro de formación" });
        }
        if (!estaCifrada(usuario.password)) {
            await actualizarClave(usuario.id_usuario, await generarHash(datos.password));
        }
        await promisify(req.session.regenerate.bind(req.session))();
        req.session.usuario = {
            id_usuario: usuario.id_usuario,
            nombre: usuario.nombre,
            email: usuario.email,
            rol: usuario.rol
        };
        res.json({ usuario: req.session.usuario });
    } catch (error) {
        console.error("Error en el inicio de sesión:", error.message);
        res.status(500).json({ error: "No se pudo iniciar la sesión" });
    }
}

export async function logout(req, res) {
    try {
        if (req.session) {
            await promisify(req.session.destroy.bind(req.session))();
        }
        res.clearCookie(NOMBRE_COOKIE);
        res.json({ mensaje: "Sesión cerrada" });
    } catch (error) {
        console.error("Error al cerrar la sesión:", error.message);
        res.status(500).json({ error: "No se pudo cerrar la sesión" });
    }
}

export function sesion(req, res) {
    res.json({ usuario: req.session && req.session.usuario ? req.session.usuario : null });
}
