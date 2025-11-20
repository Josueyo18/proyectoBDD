const poolSql = require('../db/conexion.js');
const pool = poolSql.pool;

async function crearCuenta(datos) {
    try {
        const sql = 'INSERT INTO cuentas (codigo, descripcion, tipo, naturaleza, situacion_financiera, id_empresa, estado) VALUES (?, ?, ?, ?, ?, ?, ?)';
        const values = [
            datos.codigo,
            datos.descripcion,
            datos.tipo,
            datos.naturaleza,
            datos.situacion_financiera,
            datos.id_empresa || null,
            datos.estado || 1
        ];
        
        const [resultado] = await pool.execute(sql, values);
        
        return resultado.insertId;
    } catch (er) {
        throw new Error("Error en la creación de cuenta en DB: " + er.message);
    }
}

async function obtenerCuentas() {
    try {
        // Incluir información básica de la empresa asociada (si existe)
        const sql = `SELECT cuentas.*, empresas.id AS empresa_id, empresas.nombre AS empresa_nombre
                     FROM cuentas
                     LEFT JOIN empresas ON cuentas.id_empresa = empresas.id`;
        const [rows] = await pool.execute(sql);
        
        return rows;
    } catch (er) {
        throw new Error("Error en la consulta de cuentas en DB: " + er.message);
    }
}

async function obtenerCuentaPorId(id) {
    try {
        const sql = `SELECT cuentas.*, empresas.id AS empresa_id, empresas.nombre AS empresa_nombre
                     FROM cuentas
                     LEFT JOIN empresas ON cuentas.id_empresa = empresas.id
                     WHERE cuentas.id = ? LIMIT 1`;
        const [rows] = await pool.execute(sql, [id]);
        
        return (rows && rows.length > 0) ? rows[0] : null;
    } catch (er) {
        throw new Error("Error en la consulta de cuenta en DB: " + er.message);
    }
}

async function editarCuenta(id, datos) {
    try {
        const sql = 'UPDATE cuentas SET codigo = ?, descripcion = ?, tipo = ?, naturaleza = ?, situacion_financiera = ?, id_empresa = ? WHERE id = ?';
        const values = [datos.codigo, datos.descripcion, datos.tipo, datos.naturaleza, datos.situacion_financiera, datos.id_empresa || null, id];
        
        const [resultado] = await pool.execute(sql, values);
        
        return resultado.affectedRows > 0;
    } catch (er) {
        throw new Error("Error en la edición de cuenta en DB: " + er.message);
    }
}

async function desactivarCuenta(id) {
    try {
        // Obtener estado actual
        const [rows] = await pool.execute('SELECT estado FROM cuentas WHERE id = ? LIMIT 1', [id]);
        if (!rows || rows.length === 0) {
            throw new Error('Cuenta no encontrada');
        }
        const actual = rows[0].estado;
        const nuevo = actual === 1 ? 0 : 1;
        const sql = 'UPDATE cuentas SET estado = ? WHERE id = ?';
        const [resultado] = await pool.execute(sql, [nuevo, id]);

        return resultado.affectedRows > 0;
    } catch (er) {
        throw new Error("Error en la desactivación de cuenta en DB: " + er.message);
    }
}

module.exports = {
    crearCuenta,
    obtenerCuentas,
    obtenerCuentaPorId,
    editarCuenta,
    desactivarCuenta
};