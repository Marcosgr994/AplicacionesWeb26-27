import { actualizarCurso, crearCurso, eliminarCurso, obtenerCurso, obtenerCursos } from "../models/cursos.js";
import { ErrorNegocio, responderError } from "../utils/errores.js";
import { esEnteroPositivo, validarCurso } from "../utils/validaciones.js";

function esAdmin(req) {
    return Boolean(req.session && req.session.usuario && req.session.usuario.rol === "admin");
}

function leerId(req) {
    if (!esEnteroPositivo(req.params.id)) {
        throw new ErrorNegocio(400, "El identificador del curso no es válido");
    }
    return Number(req.params.id);
}

function leerDatos(req) {
    const { datos, errores } = validarCurso(req.body || {});
    if (Object.keys(errores).length > 0) {
        throw new ErrorNegocio(400, "Revisa los datos del formulario", errores);
    }
    return datos;
}

export async function listar(req, res) {
    try {
        res.json(await obtenerCursos({ soloActivos: !esAdmin(req) }));
    } catch (error) {
        responderError(res, error, "No se pudieron obtener los cursos");
    }
}

export async function detalle(req, res) {
    try {
        const curso = await obtenerCurso(leerId(req));
        if (!curso || (curso.estado !== "activo" && !esAdmin(req))) {
            throw new ErrorNegocio(404, "El curso no existe");
        }
        res.json(curso);
    } catch (error) {
        responderError(res, error, "No se pudo obtener el curso");
    }
}

export async function crear(req, res) {
    try {
        const curso = await crearCurso(leerDatos(req));
        res.status(201).json(curso);
    } catch (error) {
        responderError(res, error, "No se pudo crear el curso");
    }
}

export async function actualizar(req, res) {
    try {
        const id = leerId(req);
        const curso = await actualizarCurso(id, leerDatos(req));
        res.json(curso);
    } catch (error) {
        responderError(res, error, "No se pudo actualizar el curso");
    }
}

export async function eliminar(req, res) {
    try {
        await eliminarCurso(leerId(req));
        res.status(204).end();
    } catch (error) {
        if (error.errno === 1451 || error.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json({ error: "No se puede eliminar un curso con matrículas asociadas" });
        }
        responderError(res, error, "No se pudo eliminar el curso");
    }
}
