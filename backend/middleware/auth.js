const jwt = require('jsonwebtoken');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret'; 

const verificarAuth = (req, res, next) => {
    // 1. Obtener el token del encabezado (Header)
    // El token se envía como: Authorization: Bearer <token_aqui>
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
        // 2. Si no hay token, acceso denegado (401 Unauthorized)
        return res.status(401).json({ message: 'Acceso denegado. No se proporcionó token.' });
    }

    try {
        // 3. Verificar y decodificar el token
        const decoded = jwt.verify(token, JWT_SECRET);
        
        // 4. Adjuntar los datos del usuario (id, rol) a la solicitud
        req.user = decoded; 
        
        // 5. Continuar con la ejecución de la ruta
        next(); 
    } catch (error) {
        // Si el token es inválido o expiró
        return res.status(401).json({ message: 'Token inválido o expirado.' });
    }
};

module.exports = {
    verificarAuth
};