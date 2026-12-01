import pool from "../config/db.js";

function aUsuario(fila) {
    return { ...fila, id_usuario: Number(fila.id_usuario), activo: Boolean(Number(fila.activo)) };
}

export async function buscarPorEmail(email) {
    const filas = await pool.query(
        "SELECT id_usuario, nombre, email, password, rol, activo FROM usuarios WHERE email = ?",
        [email]
    );
    return filas.length ? aUsuario(filas[0]) : null;
}

export async function crearAlumno({ nombre, email, hash }) {
    const resultado = await pool.query(
        "INSERT INTO usuarios (nombre, email, password, rol, activo) VALUES (?, ?, ?, 'alumno', 1)",
        [nombre, email, hash]
    );
    return Number(resultado.insertId);
}

export async function actualizarClave(idUsuario, hash) {
    await pool.query("UPDATE usuarios SET password = ? WHERE id_usuario = ?", [hash, idUsuario]);
}

export async function listarUsuarios() {
    const filas = await pool.query(
        `SELECT id_usuario, nombre, email, rol, CAST(fecha_registro AS CHAR) AS fecha_registro, activo
         FROM usuarios ORDER BY nombre`
    );
    return filas.map(aUsuario);
}
