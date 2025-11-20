const mysql = require("mysql2/promise");

// Crear pool usando la API de promesas
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'root',
    database: 'proyectoenci',
    waitForConnections: true, // Esperar si todas las conexiones están en uso
    connectionLimit: 10,       // Máximo 10 conexiones simultáneas
    queueLimit: 0              // Límite de la cola de solicitudes
});


module.exports.pool = pool;