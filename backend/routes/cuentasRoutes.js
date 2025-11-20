const express = require('express');
const router = express.Router();
const cuentasController = require('../controllers/cuentasController');
const { verificarAuth } = require('../middleware/auth');

// Definición de las rutas del recurso 'cuentas'

// POST /api/cuentas - Crear una nueva cuenta
router.post('/', verificarAuth, cuentasController.createCuenta);

// GET /api/cuentas - Obtener todas las cuentas
router.get('/', verificarAuth, cuentasController.getCuentas);

// GET /api/cuentas/:id - Obtener una cuenta por ID
router.get('/:id', verificarAuth, cuentasController.getCuentaById);

// PUT /api/cuentas/:id - Editar una cuenta
router.put('/:id', verificarAuth, cuentasController.updateCuenta);

// DELETE /api/cuentas/:id - Desactivar una cuenta
router.delete('/:id', verificarAuth, cuentasController.deactivateCuenta);

module.exports = router;