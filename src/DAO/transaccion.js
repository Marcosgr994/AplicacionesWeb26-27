const util = require('util');

function transaccion(pool, trabajo, callback) {
    pool.getConnection((err, conn) => {
        if (err) {
            callback(err, null);
            return;
        }

        const consultar = util.promisify(conn.query).bind(conn);

        conn.beginTransaction(err => {
            if (err) {
                conn.release();
                callback(err, null);
                return;
            }

            trabajo(consultar)
                .then(resultado => {
                    conn.commit(err => {
                        if (err) {
                            conn.rollback(() => {
                                conn.release();
                                callback(err, null);
                            });
                            return;
                        }
                        conn.release();
                        callback(null, resultado);
                    });
                })
                .catch(error => {
                    conn.rollback(() => {
                        conn.release();
                        callback(error, null);
                    });
                });
        });
    });
}

module.exports = transaccion;
