import pool from "../config/db.js";

export async function obtenerAulas() {
    const filas = await pool.query(
        "SELECT id_aula, nombre, edificio, planta, capacidad, equipamiento, estado FROM aulas ORDER BY nombre"
    );
    return filas.map(fila => ({
        ...fila,
        id_aula: Number(fila.id_aula),
        capacidad: Number(fila.capacidad)
    }));
}
