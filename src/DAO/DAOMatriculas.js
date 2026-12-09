const transaccion = require('./transaccion');
const ErrorNegocio = require('./ErrorNegocio');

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

class DAOMatriculas {

    constructor(pool) {
        this.pool = pool;
    }

    getMatriculaById(idMatricula, callback) {
        this.pool.query(SQL_MATRICULAS + " WHERE m.id_matricula = ?", [idMatricula], (err, filas) => {
            if (err) {
                console.error("Error en la consulta SELECT matrícula:", err);
                callback(err, null);
                return;
            }
            callback(null, filas.length > 0 ? filas[0] : null);
        });
    }

    getMatriculasByUsuario(idUsuario, callback) {
        const sql = SQL_MATRICULAS + " WHERE m.id_usuario = ? ORDER BY m.fecha_matricula DESC, m.id_matricula DESC";
        this.pool.query(sql, [idUsuario], (err, filas) => {
            if (err) {
                console.error("Error en la consulta SELECT matrículas del usuario:", err);
                callback(err, null);
                return;
            }
            callback(null, filas);
        });
    }

    getIdsCursosMatriculados(idUsuario, callback) {
        const sql = "SELECT id_curso FROM matriculas WHERE id_usuario = ? AND estado = 'activa'";
        this.pool.query(sql, [idUsuario], (err, filas) => {
            if (err) {
                console.error("Error en la consulta SELECT cursos matriculados:", err);
                callback(err, null);
                return;
            }
            callback(null, filas.map(fila => fila.id_curso));
        });
    }

    getAllMatriculas(estado, callback) {
        const filtro = estado ? " WHERE m.estado = ?" : "";
        const sql = SQL_MATRICULAS + filtro + " ORDER BY m.fecha_matricula DESC, m.id_matricula DESC";
        this.pool.query(sql, estado ? [estado] : [], (err, filas) => {
            if (err) {
                console.error("Error en la consulta SELECT matrículas:", err);
                callback(err, null);
                return;
            }
            callback(null, filas);
        });
    }

    matricular(idUsuario, idCurso, callback) {
        transaccion(this.pool, async consultar => {
            const usuarios = await consultar("SELECT rol, activo FROM usuarios WHERE id_usuario = ?", [idUsuario]);
            if (usuarios.length === 0 || usuarios[0].rol !== "alumno" || !usuarios[0].activo) {
                throw new ErrorNegocio(403, "Tu cuenta no puede realizar matrículas");
            }

            const cursos = await consultar("SELECT plazas, estado FROM cursos WHERE id_curso = ? FOR UPDATE", [idCurso]);
            if (cursos.length === 0) {
                throw new ErrorNegocio(404, "El curso no existe");
            }
            if (cursos[0].estado !== "activo") {
                throw new ErrorNegocio(409, "El curso no admite matrículas porque no está activo");
            }

            const existentes = await consultar(
                "SELECT id_matricula, estado FROM matriculas WHERE id_usuario = ? AND id_curso = ? FOR UPDATE",
                [idUsuario, idCurso]
            );
            if (existentes.length > 0 && existentes[0].estado === "activa") {
                throw new ErrorNegocio(409, "Ya tienes una matrícula activa en este curso");
            }

            const ocupadas = await consultar(
                "SELECT COUNT(*) AS total FROM matriculas WHERE id_curso = ? AND estado = 'activa'",
                [idCurso]
            );
            if (Number(ocupadas[0].total) >= Number(cursos[0].plazas)) {
                throw new ErrorNegocio(409, "No quedan plazas disponibles en este curso");
            }

            if (existentes.length > 0) {
                await consultar(
                    "UPDATE matriculas SET estado = 'activa', fecha_matricula = NOW() WHERE id_matricula = ? AND estado = 'cancelada'",
                    [existentes[0].id_matricula]
                );
                return { idMatricula: existentes[0].id_matricula, reactivada: true };
            }

            const resultado = await consultar(
                "INSERT INTO matriculas (id_usuario, id_curso, estado) VALUES (?, ?, 'activa')",
                [idUsuario, idCurso]
            );
            return { idMatricula: resultado.insertId, reactivada: false };
        }, callback);
    }

    cancelarMatricula(idMatricula, usuario, callback) {
        transaccion(this.pool, async consultar => {
            const filas = await consultar(
                "SELECT id_usuario, estado FROM matriculas WHERE id_matricula = ? FOR UPDATE",
                [idMatricula]
            );
            if (filas.length === 0) {
                throw new ErrorNegocio(404, "La matrícula no existe");
            }
            if (usuario.rol !== "admin" && filas[0].id_usuario !== usuario.id) {
                throw new ErrorNegocio(403, "Solo puedes cancelar tus propias matrículas");
            }
            if (filas[0].estado === "cancelada") {
                throw new ErrorNegocio(409, "La matrícula ya está cancelada");
            }
            await consultar("UPDATE matriculas SET estado = 'cancelada' WHERE id_matricula = ?", [idMatricula]);
        }, err => callback(err));
    }
}

module.exports = DAOMatriculas;
