require('dotenv').config();
const mysql = require('mysql');

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    port: Number(process.env.DB_PORT) || 3306,
    database: process.env.DB_NAME || 'aw_practica',
    connectionLimit: 5
});

module.exports = pool;
