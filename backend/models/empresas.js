const poolSql = require('../db/conexion.js');
const pool = poolSql.pool;

async function crearEmpresa(datos) {
    try {
        const sql = 'INSERT INTO empresas (nombre, razon_social, identificacion, detalle, estado) VALUES (?, ?, ?, ?, ?)';
        const values = [datos.nombre, datos.razon_social, datos.identificacion, datos.detalle, datos.estado || 1];
        const [resultado] = await pool.execute(sql, values);
        return resultado.insertId;
    } catch (er) {
        throw new Error('Error en la creación de empresa en DB: ' + er.message);
    }
}

async function obtenerEmpresas() {
    try {
        const sql = 'SELECT id, nombre, razon_social, identificacion, detalle, estado FROM empresas';
        const [rows] = await pool.execute(sql);
        return rows;
    } catch (er) {
        throw new Error('Error en la consulta de empresas en DB: ' + er.message);
    }
}

async function obtenerEmpresaPorId(id) {
    try {
        const sql = 'SELECT id, nombre, razon_social, identificacion, detalle, estado FROM empresas WHERE id = ? LIMIT 1';
        const [rows] = await pool.execute(sql, [id]);
        return (rows && rows.length > 0) ? rows[0] : null;
    } catch (er) {
        throw new Error('Error en la consulta de empresa en DB: ' + er.message);
    }
}

async function editarEmpresa(id, datos) {
    try {
        const sql = 'UPDATE empresas SET nombre = ?, razon_social = ?, identificacion = ?, detalle = ? WHERE id = ?';
        const values = [datos.nombre, datos.razon_social, datos.identificacion, datos.detalle, id];
        const [resultado] = await pool.execute(sql, values);
        return resultado.affectedRows > 0;
    } catch (er) {
        throw new Error('Error en la edición de empresa en DB: ' + er.message);
    }
}

async function toggleEmpresaEstado(id) {
    try {
        const sqlGet = 'SELECT estado FROM empresas WHERE id = ? LIMIT 1';
        const [rows] = await pool.execute(sqlGet, [id]);
        if (!rows || rows.length === 0) throw new Error('Empresa no encontrada');
        const actual = rows[0].estado;
        const nuevo = actual === 1 ? 0 : 1;
        const sql = 'UPDATE empresas SET estado = ? WHERE id = ?';
        const [resultado] = await pool.execute(sql, [nuevo, id]);
        return resultado.affectedRows > 0;
    } catch (er) {
        throw new Error('Error al alternar estado de empresa en DB: ' + er.message);
    }
}

module.exports = {
    crearEmpresa,
    obtenerEmpresas,
    obtenerEmpresaPorId,
    editarEmpresa,
    toggleEmpresaEstado
};
