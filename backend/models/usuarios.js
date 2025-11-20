const poolSql = require('../db/conexion.js');
const pool = poolSql.pool;

async function insertarDatos(datos){
    try{
        const sql = 'INSERT INTO users (user, pass, rol, estado) VALUES (?, ?, ?, ?)';
        const values = [datos.user, datos.pass, datos.rol, 0]; 
        
        const [resultado] = await pool.execute(sql, values);
        
        return resultado.insertId; 
    }
    catch(er){
        throw new Error("Error en la inserción de DB: " + er.message); 
    }
}

async function buscarUsuarioPorNombre(user){
    try{

        const sql = 'SELECT id, user FROM users WHERE user = ? LIMIT 1';
        const [rows] = await pool.execute(sql, [user]);

        return (rows && rows.length > 0) ? rows[0] : null;

    }
    catch(er){
        throw new Error("Error en la consulta de DB: " + er.message); 
    }
}

async function iniciarSesion(user) {
    try{
        // Traer sólo un registro
        const sql = 'SELECT * FROM users WHERE user = ? LIMIT 1';
        const [rows] = await pool.execute(sql, [user]);
        return (rows && rows.length > 0) ? rows[0] : null;
    }
    catch(er){
        // Propagar error para que el controlador pueda manejarlo
        throw new Error("Error en la consulta de inicio de sesión: " + er.message);
    }
}

async function obtenerUsuarios() {
    try {
        const sql = 'SELECT id, user, rol, estado FROM users';
        const [rows] = await pool.execute(sql);
        
        return rows;
    } catch (er) {
        throw new Error("Error en la consulta de usuarios en DB: " + er.message);
    }
}

async function obtenerUsuarioPorId(id) {
    try {
        const sql = 'SELECT * FROM users WHERE id = ? LIMIT 1';
        const [rows] = await pool.execute(sql, [id]);
        
        return (rows && rows.length > 0) ? rows[0] : null;
    } catch (er) {
        throw new Error("Error en la consulta de usuario en DB: " + er.message);
    }
}

async function editarUsuario(id, datos) {
    try {
        const sql = 'UPDATE users SET user = ?, rol = ? WHERE id = ?';
        const values = [datos.user, datos.rol, id];
        
        const [resultado] = await pool.execute(sql, values);
        
        return resultado.affectedRows > 0;
    } catch (er) {
        throw new Error("Error en la edición de usuario en DB: " + er.message);
    }
}

async function desactivarUsuario(id) {
    try {
        // Obtener el estado actual
        const usuarioActual = await obtenerUsuarioPorId(id);
        if (!usuarioActual) {
            throw new Error("Usuario no encontrado");
        }
        
        // Toggle: si está activo (1), desactivar (0); si está inactivo (0), activar (1)
        const nuevoEstado = usuarioActual.estado === 1 ? 0 : 1;
        
        const sql = 'UPDATE users SET estado = ? WHERE id = ?';
        const [resultado] = await pool.execute(sql, [nuevoEstado, id]);
        
        return resultado.affectedRows > 0;
    } catch (er) {
        throw new Error("Error al alternar estado de usuario en DB: " + er.message);
    }
}

module.exports = {
    insertarDatos,
    buscarUsuarioPorNombre,
    iniciarSesion,
    obtenerUsuarios,
    obtenerUsuarioPorId,
    editarUsuario,
    desactivarUsuario
};