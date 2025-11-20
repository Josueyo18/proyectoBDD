const express = require('express');
const router = express.Router();
const empresasController = require('../controllers/empresasController');
const { verificarAuth } = require('../middleware/auth');

// Todos los endpoints protegidos (admins y docentes pueden usar)
router.post('/', verificarAuth, empresasController.createEmpresa);
router.get('/', verificarAuth, empresasController.getEmpresas);
router.get('/:id', verificarAuth, empresasController.getEmpresaById);
router.put('/:id', verificarAuth, empresasController.updateEmpresa);
router.delete('/:id', verificarAuth, empresasController.toggleEmpresa);

module.exports = router;
