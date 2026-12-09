class DAOUsuario {

    constructor(pool) {
        this.pool = pool;
    }

    getUserByCorreo(email, callback) {
        const sql = `
            SELECT id_usuario, nombre, email, password, rol, activo
            FROM usuarios
            WHERE email = ?
        `;
        this.pool.query(sql, [email], (err, result) => {
            if (err) {
                console.error("Error en la consulta SELECT usuario:", err);
                callback(err, null);
                return;
            }
            callback(null, result.length > 0 ? result[0] : null);
        });
    }

    addUsuario(usuario, callback) {
        const sql = `
            INSERT INTO usuarios (nombre, email, password, rol, activo)
            VALUES (?, ?, ?, 'alumno', 1)
        `;
        this.pool.query(sql, [usuario.nombre, usuario.email, usuario.hash], (err, result) => {
            if (err) {
                console.error("Error en la consulta INSERT usuario:", err);
                callback(err, null);
                return;
            }
            callback(null, result.insertId);
        });
    }

    updatePassword(idUsuario, hash, callback) {
        const sql = `UPDATE usuarios SET password = ? WHERE id_usuario = ?`;
        this.pool.query(sql, [hash, idUsuario], err => {
            if (err) {
                console.error("Error en la consulta UPDATE password:", err);
            }
            if (callback) callback(err);
        });
    }

    getAllUsuarios(callback) {
        const sql = `
            SELECT id_usuario, nombre, email, rol, CAST(fecha_registro AS CHAR) AS fecha_registro, activo
            FROM usuarios
            ORDER BY nombre
        `;
        this.pool.query(sql, (err, result) => {
            if (err) {
                console.error("Error en la consulta SELECT usuarios:", err);
                callback(err, null);
                return;
            }
            callback(null, result);
        });
    }
}

module.exports = DAOUsuario;
