import pool from "../config/db.js";

export async function obtenerDocentes({ incluirContacto, incluirInactivos }) {
    const filtro = incluirInactivos ? "" : " WHERE activo = 1";
    const docentes = await pool.query(
        "SELECT id_docente, nombre, email, especialidad, telefono, foto, activo FROM docentes" + filtro + " ORDER BY nombre"
    );
    const filtroCursos = incluirInactivos ? "" : " WHERE estado = 'activo'";
    const cursos = await pool.query("SELECT id_curso, id_docente, nombre, estado FROM cursos" + filtroCursos + " ORDER BY nombre");

    return docentes.map(fila => {
        const docente = {
            id_docente: Number(fila.id_docente),
            nombre: fila.nombre,
            especialidad: fila.especialidad,
            foto: fila.foto,
            activo: Boolean(Number(fila.activo)),
            cursos: cursos
                .filter(curso => Number(curso.id_docente) === Number(fila.id_docente))
                .map(curso => ({ id_curso: Number(curso.id_curso), nombre: curso.nombre, estado: curso.estado }))
        };
        if (incluirContacto) {
            docente.email = fila.email;
            docente.telefono = fila.telefono;
        }
        return docente;
    });
}
