const mysql = require('mysql2/promise');
require('dotenv').config();


const pool = mysql.createPool({
    host:     process.env.DB_HOST,
    user:     process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,   // máximo de conexiones simultáneas
    queueLimit: 0          // sin límite de requests en cola
});

module.exports = pool;