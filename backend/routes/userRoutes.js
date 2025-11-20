const express = require('express');
const router = express.Router(); 
const userController = require('../controllers/userController'); // Importar la lógica de control
const { verificarAuth } = require('../middleware/auth');

// Definición de las rutas del recurso 'usuarios'

// POST /api/usuarios/registro
// Llama a la función que maneja la lógica de inserción y hashing
router.post('/registro', userController.registerUser); 

// POST /api/usuarios/login
// Llama a la función que maneja la lógica de verificación de contraseña
router.post('/login', userController.loginUser);

// GET /api/usuarios - Obtener todos los usuarios
router.get('/', verificarAuth, userController.getAllUsers);

// GET /api/usuarios/:id - Obtener un usuario por ID
router.get('/:id', verificarAuth, userController.getUserById);

// PUT /api/usuarios/:id - Editar un usuario
router.put('/:id', verificarAuth, userController.updateUser);

// DELETE /api/usuarios/:id - Desactivar un usuario
router.delete('/:id', verificarAuth, userController.deactivateUser);

module.exports = router;