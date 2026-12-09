const transaccion = require('./transaccion');
const ErrorNegocio = require('./ErrorNegocio');

const SQL_CURSOS = `
    SELECT c.id_curso, c.id_docente, c.id_aula, c.nombre, c.descripcion,
           CAST(c.fecha_inicio AS CHAR) AS fecha_inicio,
           CAST(c.fecha_fin AS CHAR) AS fecha_fin,
           c.horario, c.plazas, c.imagen, c.estado,
           d.nombre AS docente,
           a.nombre AS aula,
           (SELECT COUNT(*) FROM matriculas m
             WHERE m.id_curso = c.id_curso AND m.estado = 'activa') AS matriculados
    FROM cursos c
    INNER JOIN docentes d ON d.id_docente = c.id_docente
    INNER JOIN aulas a ON a.id_aula = c.id_aula`;

function aCurso(fila) {
    const plazas = Number(fila.plazas);
    const matriculados = Number(fila.matriculados);
    return {
        ...fila,
        plazas,
        matriculados,
        plazas_libres: Math.max(plazas - matriculados, 0)
    };
}

async function comprobarRelaciones(consultar, datos, actual) {
    const errores = {};

    const docentes = await consultar("SELECT activo FROM docentes WHERE id_docente = ?", [datos.id_docente]);
    if (docentes.length === 0) {
        errores.id_docente = "El docente seleccionado no existe";
    } else if (!docentes[0].activo && (!actual || actual.id_docente !== datos.id_docente)) {
        errores.id_docente = "El docente seleccionado no está activo";
    }

    const aulas = await consultar("SELECT capacidad, estado FROM aulas WHERE id_aula = ?", [datos.id_aula]);
    if (aulas.length === 0) {
        errores.id_aula = "El aula seleccionada no existe";
    } else {
        if (aulas[0].estado !== "activa" && (!actual || actual.id_aula !== datos.id_aula)) {
            errores.id_aula = "El aula seleccionada no está activa";
        }
        if (!errores.id_aula && datos.plazas > aulas[0].capacidad) {
            errores.plazas = "Las plazas no pueden superar la capacidad del aula (" + aulas[0].capacidad + ")";
        }
    }

    if (Object.keys(errores).length > 0) {
        throw new ErrorNegocio(400, "Datos no válidos", errores);
    }
}

class DAOCursos {

    constructor(pool) {
        this.pool = pool;
    }

    getAllCursos(callback) {
        this.pool.query(SQL_CURSOS + " ORDER BY c.nombre", (err, filas) => {
            if (err) {
                console.error("Error en la consulta SELECT cursos:", err);
                callback(err, null);
                return;
            }
            callback(null, filas.map(aCurso));
        });
    }

    getCursosActivos(callback) {
        this.pool.query(SQL_CURSOS + " WHERE c.estado = 'activo' ORDER BY c.nombre", (err, filas) => {
            if (err) {
                console.error("Error en la consulta SELECT cursos activos:", err);
                callback(err, null);
                return;
            }
            callback(null, filas.map(aCurso));
        });
    }

    getCursoById(idCurso, callback) {
        this.pool.query(SQL_CURSOS + " WHERE c.id_curso = ?", [idCurso], (err, filas) => {
            if (err) {
                console.error("Error en la consulta SELECT curso:", err);
                callback(err, null);
                return;
            }
            callback(null, filas.length > 0 ? aCurso(filas[0]) : null);
        });
    }

    addCurso(datos, callback) {
        transaccion(this.pool, async consultar => {
            await comprobarRelaciones(consultar, datos, null);
            const resultado = await consultar(
                `INSERT INTO cursos (id_docente, id_aula, nombre, descripcion, fecha_inicio, fecha_fin, horario, plazas, imagen, estado)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [datos.id_docente, datos.id_aula, datos.nombre, datos.descripcion, datos.fecha_inicio,
                 datos.fecha_fin, datos.horario, datos.plazas, datos.imagen, datos.estado]
            );
            return resultado.insertId;
        }, (err, idCurso) => {
            if (err) {
                callback(err, null);
                return;
            }
            this.getCursoById(idCurso, callback);
        });
    }

    updateCurso(idCurso, datos, callback) {
        transaccion(this.pool, async consultar => {
            const existentes = await consultar(
                "SELECT id_docente, id_aula FROM cursos WHERE id_curso = ? FOR UPDATE",
                [idCurso]
            );
            if (existentes.length === 0) {
                throw new ErrorNegocio(404, "El curso no existe");
            }
            await comprobarRelaciones(consultar, datos, existentes[0]);

            const ocupadas = await consultar(
                "SELECT COUNT(*) AS total FROM matriculas WHERE id_curso = ? AND estado = 'activa'",
                [idCurso]
            );
            const matriculados = Number(ocupadas[0].total);
            if (datos.plazas < matriculados) {
                throw new ErrorNegocio(409, "Datos no válidos", {
                    plazas: "Hay " + matriculados + " matrículas activas; las plazas no pueden ser menos"
                });
            }

            await consultar(
                `UPDATE cursos SET id_docente = ?, id_aula = ?, nombre = ?, descripcion = ?, fecha_inicio = ?,
                        fecha_fin = ?, horario = ?, plazas = ?, imagen = ?, estado = ?
                 WHERE id_curso = ?`,
                [datos.id_docente, datos.id_aula, datos.nombre, datos.descripcion, datos.fecha_inicio,
                 datos.fecha_fin, datos.horario, datos.plazas, datos.imagen, datos.estado, idCurso]
            );
        }, err => {
            if (err) {
                callback(err, null);
                return;
            }
            this.getCursoById(idCurso, callback);
        });
    }

    deleteCurso(idCurso, callback) {
        transaccion(this.pool, async consultar => {
            const existentes = await consultar("SELECT id_curso FROM cursos WHERE id_curso = ? FOR UPDATE", [idCurso]);
            if (existentes.length === 0) {
                throw new ErrorNegocio(404, "El curso no existe");
            }
            const relacionadas = await consultar("SELECT COUNT(*) AS total FROM matriculas WHERE id_curso = ?", [idCurso]);
            if (Number(relacionadas[0].total) > 0) {
                throw new ErrorNegocio(
                    409,
                    "No se puede eliminar un curso con matrículas asociadas. Puedes marcarlo como inactivo en su lugar"
                );
            }
            await consultar("DELETE FROM cursos WHERE id_curso = ?", [idCurso]);
        }, err => callback(err));
    }
}

module.exports = DAOCursos;
