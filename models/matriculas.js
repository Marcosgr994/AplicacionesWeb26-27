import pool from "../config/db.js";
import { ErrorNegocio } from "../utils/errores.js";
import { enTransaccion } from "./transacciones.js";

const SQL_MATRICULAS = `
    SELECT m.id_matricula, m.id_usuario, m.id_curso,
           CAST(m.fecha_matricula AS CHAR) AS fecha_matricula, m.estado,
           u.nombre AS alumno, u.email AS email_alumno,
           c.nombre AS curso, c.estado AS estado_curso, c.imagen,
           CAST(c.fecha_inicio AS CHAR) AS fecha_inicio,
           CAST(c.fecha_fin AS CHAR) AS fecha_fin,
           d.nombre AS docente, a.nombre AS aula
    FROM matriculas m
    INNER JOIN usuarios u ON u.id_usuario = m.id_usuario
    INNER JOIN cursos c ON c.id_curso = m.id_curso
    INNER JOIN docentes d ON d.id_docente = c.id_docente
    INNER JOIN aulas a ON a.id_aula = c.id_aula`;

function aMatricula(fila) {
    return {
        ...fila,
        id_matricula: Number(fila.id_matricula),
        id_usuario: Number(fila.id_usuario),
        id_curso: Number(fila.id_curso)
    };
}

export async function obtenerMatricula(idMatricula) {
    const filas = await pool.query(SQL_MATRICULAS + " WHERE m.id_matricula = ?", [idMatricula]);
    return filas.length ? aMatricula(filas[0]) : null;
}

export async function listarMatriculasDeUsuario(idUsuario) {
    const filas = await pool.query(
        SQL_MATRICULAS + " WHERE m.id_usuario = ? ORDER BY m.fecha_matricula DESC, m.id_matricula DESC",
        [idUsuario]
    );
    return filas.map(aMatricula);
}

export async function listarTodasLasMatriculas(estado) {
    const filtro = estado ? " WHERE m.estado = ?" : "";
    const filas = await pool.query(
        SQL_MATRICULAS + filtro + " ORDER BY m.fecha_matricula DESC, m.id_matricula DESC",
        estado ? [estado] : []
    );
    return filas.map(aMatricula);
}

export async function matricular(idUsuario, idCurso) {
    return enTransaccion(async conexion => {
        const usuarios = await conexion.query("SELECT rol, activo FROM usuarios WHERE id_usuario = ?", [idUsuario]);
        if (usuarios.length === 0 || usuarios[0].rol !== "alumno" || !Number(usuarios[0].activo)) {
            throw new ErrorNegocio(403, "Tu cuenta no puede realizar matrículas");
        }

        const cursos = await conexion.query("SELECT plazas, estado FROM cursos WHERE id_curso = ? FOR UPDATE", [idCurso]);
        if (cursos.length === 0) {
            throw new ErrorNegocio(404, "El curso no existe");
        }
        if (cursos[0].estado !== "activo") {
            throw new ErrorNegocio(409, "El curso no admite matrículas porque no está activo");
        }

        const existentes = await conexion.query(
            "SELECT id_matricula, estado FROM matriculas WHERE id_usuario = ? AND id_curso = ? FOR UPDATE",
            [idUsuario, idCurso]
        );
        if (existentes.length > 0 && existentes[0].estado === "activa") {
            throw new ErrorNegocio(409, "Ya tienes una matrícula activa en este curso");
        }

        const ocupadas = await conexion.query(
            "SELECT COUNT(*) AS total FROM matriculas WHERE id_curso = ? AND estado = 'activa'",
            [idCurso]
        );
        if (Number(ocupadas[0].total) >= Number(cursos[0].plazas)) {
            throw new ErrorNegocio(409, "No quedan plazas disponibles en este curso");
        }

        if (existentes.length > 0) {
            const idExistente = Number(existentes[0].id_matricula);
            await conexion.query(
                "UPDATE matriculas SET estado = 'activa', fecha_matricula = NOW() WHERE id_matricula = ? AND estado = 'cancelada'",
                [idExistente]
            );
            return { idMatricula: idExistente, reactivada: true };
        }

        const resultado = await conexion.query(
            "INSERT INTO matriculas (id_usuario, id_curso, estado) VALUES (?, ?, 'activa')",
            [idUsuario, idCurso]
        );
        return { idMatricula: Number(resultado.insertId), reactivada: false };
    });
}

export async function cancelarMatricula(idMatricula, usuario) {
    await enTransaccion(async conexion => {
        const filas = await conexion.query(
            "SELECT id_usuario, estado FROM matriculas WHERE id_matricula = ? FOR UPDATE",
            [idMatricula]
        );
        if (filas.length === 0) {
            throw new ErrorNegocio(404, "La matrícula no existe");
        }
        if (usuario.rol !== "admin" && Number(filas[0].id_usuario) !== usuario.id_usuario) {
            throw new ErrorNegocio(403, "Solo puedes cancelar tus propias matrículas");
        }
        if (filas[0].estado === "cancelada") {
            throw new ErrorNegocio(409, "La matrícula ya está cancelada");
        }
        await conexion.query("UPDATE matriculas SET estado = 'cancelada' WHERE id_matricula = ?", [idMatricula]);
    });
}
