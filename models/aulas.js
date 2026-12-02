import pool from "../config/db.js";

export async function obtenerAulas({ incluirInactivas }) {
    const filtro = incluirInactivas ? "" : " WHERE estado = 'activa'";
    const aulas = await pool.query(
        "SELECT id_aula, nombre, edificio, planta, capacidad, equipamiento, estado FROM aulas" + filtro + " ORDER BY nombre"
    );
    const filtroCursos = incluirInactivas ? "" : " WHERE estado = 'activo'";
    const cursos = await pool.query("SELECT id_curso, id_aula, nombre, estado FROM cursos" + filtroCursos + " ORDER BY nombre");

    return aulas.map(fila => ({
        id_aula: Number(fila.id_aula),
        nombre: fila.nombre,
        edificio: fila.edificio,
        planta: fila.planta,
        capacidad: Number(fila.capacidad),
        equipamiento: fila.equipamiento,
        estado: fila.estado,
        cursos: cursos
            .filter(curso => Number(curso.id_aula) === Number(fila.id_aula))
            .map(curso => ({ id_curso: Number(curso.id_curso), nombre: curso.nombre, estado: curso.estado }))
    }));
}
