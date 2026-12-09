class DAOAulas {

    constructor(pool) {
        this.pool = pool;
    }

    getAulas(opciones, callback) {
        const { incluirInactivas } = opciones;
        const filtro = incluirInactivas ? "" : " WHERE estado = 'activa'";
        const sqlAulas = `
            SELECT id_aula, nombre, edificio, planta, capacidad, equipamiento, estado
            FROM aulas ${filtro}
            ORDER BY nombre
        `;
        const filtroCursos = incluirInactivas ? "" : " WHERE estado = 'activo'";
        const sqlCursos = `SELECT id_curso, id_aula, nombre, estado FROM cursos ${filtroCursos} ORDER BY nombre`;

        this.pool.query(sqlAulas, (err, aulas) => {
            if (err) {
                console.error("Error en la consulta SELECT aulas:", err);
                callback(err, null);
                return;
            }

            this.pool.query(sqlCursos, (err, cursos) => {
                if (err) {
                    console.error("Error en la consulta SELECT cursos de aulas:", err);
                    callback(err, null);
                    return;
                }

                const resultado = aulas.map(aula => ({
                    ...aula,
                    cursos: cursos.filter(curso => curso.id_aula === aula.id_aula)
                }));
                callback(null, resultado);
            });
        });
    }
}

module.exports = DAOAulas;
