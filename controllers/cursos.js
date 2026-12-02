import { matchedData } from "express-validator";
import { actualizarCurso, crearCurso, eliminarCurso, obtenerCurso, obtenerCursos } from "../models/cursos.js";
import { ErrorNegocio, responderError } from "../utils/errores.js";

function esAdmin(req) {
    return Boolean(req.session && req.session.usuario && req.session.usuario.rol === "admin");
}

function leerId(req) {
    return matchedData(req, { locations: ["params"] }).id;
}

function leerDatos(req) {
    const datos = matchedData(req, { locations: ["body"], includeOptionals: true });
    return {
        nombre: datos.nombre,
        descripcion: datos.descripcion || null,
        id_docente: datos.id_docente,
        id_aula: datos.id_aula,
        fecha_inicio: datos.fecha_inicio,
        fecha_fin: datos.fecha_fin,
        horario: datos.horario || null,
        plazas: datos.plazas,
        imagen: datos.imagen || null,
        estado: datos.estado || "activo"
    };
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
