const express = require('express');
const cors = require('cors'); // Necesario para peticiones desde el frontend
const userRoutes = require('./routes/userRoutes.js'); // Importar el Router modular
const cuentasRoutes = require('./routes/cuentasRoutes.js'); // Importar rutas de cuentas
const empresasRoutes = require('./routes/empresasRoutes.js'); // Rutas para empresas

const app = express();
const PORT = 3000;

// MIDDLEWARES GLOBALES
// Permite que Express lea solicitudes con cuerpo JSON (esencial para POST)
app.use(express.json()); 
// Habilita CORS para permitir peticiones del frontend (ej. desde registro.html)
app.use(cors()); 

// MONTAJE DE RUTAS
// Todas las rutas definidas en userRoutes comenzarán con /api/usuarios
app.use('/api/usuarios', userRoutes); 
// Todas las rutas definidas en cuentasRoutes comenzarán con /api/cuentas
app.use('/api/cuentas', cuentasRoutes);
// Rutas para empresas
app.use('/api/empresas', empresasRoutes);

// Ruta de prueba simple (opcional)
app.get('/', (req, res) => {
    res.send('Servidor Express corriendo. API disponible en /api/usuarios y /api/cuentas');
});


// INICIO DEL SERVIDOR
app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});