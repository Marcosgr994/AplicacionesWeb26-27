import { matchedData } from "express-validator";
import {
    cancelarMatricula,
    listarMatriculasDeUsuario,
    listarTodasLasMatriculas,
    matricular,
    obtenerMatricula
} from "../models/matriculas.js";
import { responderError } from "../utils/errores.js";

export async function crear(req, res) {
    try {
        const { id_curso: idCurso } = matchedData(req, { locations: ["body"] });
        const { idMatricula, reactivada } = await matricular(req.session.usuario.id_usuario, idCurso);
        const matricula = await obtenerMatricula(idMatricula);
        res.status(reactivada ? 200 : 201).json({ ...matricula, reactivada });
    } catch (error) {
        responderError(res, error, "No se pudo registrar la matrícula");
    }
}

export async function listarPropias(req, res) {
    try {
        res.json(await listarMatriculasDeUsuario(req.session.usuario.id_usuario));
    } catch (error) {
        responderError(res, error, "No se pudieron obtener las matrículas");
    }
}

export async function listarTodas(req, res) {
    try {
        const { estado } = matchedData(req, { locations: ["query"] });
        res.json(await listarTodasLasMatriculas(estado));
    } catch (error) {
        responderError(res, error, "No se pudieron obtener las matrículas");
    }
}

export async function cancelar(req, res) {
    try {
        const { id } = matchedData(req, { locations: ["params"] });
        await cancelarMatricula(id, req.session.usuario);
        res.json(await obtenerMatricula(id));
    } catch (error) {
        responderError(res, error, "No se pudo cancelar la matrícula");
    }
}
