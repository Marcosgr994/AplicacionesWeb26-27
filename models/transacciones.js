import pool from "../config/db.js";

export async function enTransaccion(trabajo) {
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
