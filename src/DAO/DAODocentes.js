class DAODocentes {

    constructor(pool) {
        this.pool = pool;
    }

    getDocentes(opciones, callback) {
        const { incluirContacto, incluirInactivos } = opciones;
        const filtro = incluirInactivos ? "" : " WHERE activo = 1";
        const sqlDocentes = `
            SELECT id_docente, nombre, email, especialidad, telefono, foto, activo
            FROM docentes ${filtro}
            ORDER BY nombre
        `;
        const filtroCursos = incluirInactivos ? "" : " WHERE estado = 'activo'";
        const sqlCursos = `SELECT id_curso, id_docente, nombre, estado FROM cursos ${filtroCursos} ORDER BY nombre`;

        this.pool.query(sqlDocentes, (err, docentes) => {
            if (err) {
                console.error("Error en la consulta SELECT docentes:", err);
                callback(err, null);
                return;
            }

            this.pool.query(sqlCursos, (err, cursos) => {
                if (err) {
                    console.error("Error en la consulta SELECT cursos de docentes:", err);
                    callback(err, null);
                    return;
                }

                const resultado = docentes.map(fila => {
                    const docente = {
                        id_docente: fila.id_docente,
                        nombre: fila.nombre,
                        especialidad: fila.especialidad,
                        foto: fila.foto,
                        activo: Boolean(fila.activo),
                        cursos: cursos.filter(curso => curso.id_docente === fila.id_docente)
                    };
                    if (incluirContacto) {
                        docente.email = fila.email;
                        docente.telefono = fila.telefono;
                    }
                    return docente;
                });
                callback(null, resultado);
            });
        });
    }
}

module.exports = DAODocentes;
