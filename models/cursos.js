import pool from "../config/db.js";
import { ErrorNegocio } from "../utils/errores.js";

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
        id_curso: Number(fila.id_curso),
        id_docente: Number(fila.id_docente),
        id_aula: Number(fila.id_aula),
        plazas,
        matriculados,
        plazas_libres: Math.max(plazas - matriculados, 0)
    };
}

export async function obtenerCursos({ soloActivos = false } = {}) {
    const filtro = soloActivos ? " WHERE c.estado = 'activo'" : "";
    const filas = await pool.query(SQL_CURSOS + filtro + " ORDER BY c.nombre");
    return filas.map(aCurso);
}

export async function obtenerCurso(idCurso) {
    const filas = await pool.query(SQL_CURSOS + " WHERE c.id_curso = ?", [idCurso]);
    return filas.length ? aCurso(filas[0]) : null;
}

async function comprobarRelaciones(conexion, datos, actual) {
    const errores = {};

    const docentes = await conexion.query("SELECT activo FROM docentes WHERE id_docente = ?", [datos.id_docente]);
    if (docentes.length === 0) {
        errores.id_docente = "El docente seleccionado no existe";
    } else if (!Number(docentes[0].activo) && (!actual || actual.id_docente !== datos.id_docente)) {
        errores.id_docente = "El docente seleccionado no está activo";
    }

    const aulas = await conexion.query("SELECT capacidad, estado FROM aulas WHERE id_aula = ?", [datos.id_aula]);
    if (aulas.length === 0) {
        errores.id_aula = "El aula seleccionada no existe";
    } else {
        if (aulas[0].estado !== "activa" && (!actual || actual.id_aula !== datos.id_aula)) {
            errores.id_aula = "El aula seleccionada no está activa";
        }
        if (!errores.id_aula && datos.plazas > Number(aulas[0].capacidad)) {
            errores.plazas = "Las plazas no pueden superar la capacidad del aula (" + Number(aulas[0].capacidad) + ")";
        }
    }

    if (Object.keys(errores).length > 0) {
        throw new ErrorNegocio(400, "Datos no válidos", errores);
    }
}

async function enTransaccion(trabajo) {
    const conexion = await pool.getConnection();
    try {
        await conexion.beginTransaction();
        const resultado = await trabajo(conexion);
        await conexion.commit();
        return resultado;
    } catch (error) {
        try {
            await conexion.rollback();
        } catch (errorRollback) {
            console.error("Error al deshacer la transacción:", errorRollback.message);
        }
        throw error;
    } finally {
        conexion.release();
    }
}

export async function crearCurso(datos) {
    const idCurso = await enTransaccion(async conexion => {
        await comprobarRelaciones(conexion, datos, null);
        const resultado = await conexion.query(
            `INSERT INTO cursos (id_docente, id_aula, nombre, descripcion, fecha_inicio, fecha_fin, horario, plazas, imagen, estado)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [datos.id_docente, datos.id_aula, datos.nombre, datos.descripcion, datos.fecha_inicio,
             datos.fecha_fin, datos.horario, datos.plazas, datos.imagen, datos.estado]
        );
        return Number(resultado.insertId);
    });
    return obtenerCurso(idCurso);
}

export async function actualizarCurso(idCurso, datos) {
    await enTransaccion(async conexion => {
        const existentes = await conexion.query(
            "SELECT id_docente, id_aula FROM cursos WHERE id_curso = ? FOR UPDATE",
            [idCurso]
        );
        if (existentes.length === 0) {
            throw new ErrorNegocio(404, "El curso no existe");
        }
        const actual = {
            id_docente: Number(existentes[0].id_docente),
            id_aula: Number(existentes[0].id_aula)
        };
        await comprobarRelaciones(conexion, datos, actual);

        const ocupadas = await conexion.query(
            "SELECT COUNT(*) AS total FROM matriculas WHERE id_curso = ? AND estado = 'activa'",
            [idCurso]
        );
        const matriculados = Number(ocupadas[0].total);
        if (datos.plazas < matriculados) {
            throw new ErrorNegocio(409, "Datos no válidos", {
                plazas: "Hay " + matriculados + " matrículas activas; las plazas no pueden ser menos"
            });
        }

        await conexion.query(
            `UPDATE cursos SET id_docente = ?, id_aula = ?, nombre = ?, descripcion = ?, fecha_inicio = ?,
                    fecha_fin = ?, horario = ?, plazas = ?, imagen = ?, estado = ?
             WHERE id_curso = ?`,
            [datos.id_docente, datos.id_aula, datos.nombre, datos.descripcion, datos.fecha_inicio,
             datos.fecha_fin, datos.horario, datos.plazas, datos.imagen, datos.estado, idCurso]
        );
    });
    return obtenerCurso(idCurso);
}

export async function eliminarCurso(idCurso) {
    await enTransaccion(async conexion => {
        const existentes = await conexion.query("SELECT id_curso FROM cursos WHERE id_curso = ? FOR UPDATE", [idCurso]);
        if (existentes.length === 0) {
            throw new ErrorNegocio(404, "El curso no existe");
        }
        const relacionadas = await conexion.query(
            "SELECT COUNT(*) AS total FROM matriculas WHERE id_curso = ?",
            [idCurso]
        );
        if (Number(relacionadas[0].total) > 0) {
            throw new ErrorNegocio(
                409,
                "No se puede eliminar un curso con matrículas asociadas. Puedes marcarlo como inactivo en su lugar"
            );
        }
        await conexion.query("DELETE FROM cursos WHERE id_curso = ?", [idCurso]);
    });
}
