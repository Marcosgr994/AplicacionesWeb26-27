import pool from "../config/db.js";

export async function obtenerDocentes() {
    const filas = await pool.query(
        "SELECT id_docente, nombre, especialidad, foto, activo FROM docentes ORDER BY nombre"
    );
    return filas.map(fila => ({
        ...fila,
        id_docente: Number(fila.id_docente),
        activo: Boolean(Number(fila.activo))
    }));
}
