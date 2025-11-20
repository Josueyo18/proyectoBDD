const bcrypt = require("bcrypt");
const jwt = require('jsonwebtoken');
require('dotenv').config();
const {
  insertarDatos,
  buscarUsuarioPorNombre,
  iniciarSesion,
  obtenerUsuarios,
  obtenerUsuarioPorId,
  editarUsuario,
  desactivarUsuario,
} = require("../models/usuarios");

// Controlador para el REGISTRO de un nuevo usuario
const registerUser = async (req, res) => {
  const { user, pass, rol } = req.body;

  try {
    // 1. VALIDACIÓN: Buscar si el usuario ya existe
    const usuarioExistente = await buscarUsuarioPorNombre(user);
    if (usuarioExistente) {
      return res
        .status(409)
        .json({ message: "El nombre de usuario ya está registrado." });
    }

    // 2. SEGURIDAD: Hashear la contraseña
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(pass, saltRounds);

    // 3. LLAMADA AL MODELO: Insertar en DB
    const userData = { user, pass: hashedPassword, rol, estado: 1 };
    const id = await insertarDatos(userData);

    // 4. RESPUESTA DE ÉXITO
    res.status(201).json({
      message: "Usuario creado con éxito",
      id: id,
    });
  } catch (error) {
    console.error("Error en registerUser:", error);
    res.status(500).json({
      message: "Error interno del servidor al registrar usuario.",
      details: error.message,
    });
  }
};

// Controlador para el INICIO DE SESIÓN

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';

const loginUser = async (req, res) => {
  const { user, pass } = req.body; // Contraseña en texto plano

  try {
    // 1. Obtener el usuario y el hash de la DB
    const usuario = await iniciarSesion(user);

    // 2. VERIFICACIÓN 1: Usuario NO existe
    if (!usuario) {
      return res.status(401).json({ message: "Credenciales inválidas." });
    }

    // 3. VERIFICACIÓN 2: Comparar la contraseña en texto plano con el hash
    const passwordMatch = await bcrypt.compare(pass, usuario.pass);

    if (!passwordMatch) {
      return res.status(401).json({ message: "Credenciales inválidas." });
    }

    if(!usuario.estado){
      return res.status(401).json({ message: "La cuenta no esta activada." });
    }

    // 4. ÉXITO: Usuario autenticado
    const token = jwt.sign(
      {
        id: usuario.id,
        rol: usuario.rol,
      },
      JWT_SECRET,
      { expiresIn: "1h" } // El token expira en 1 hora
    );

    // Devolver el token, el rol y el mensaje de éxito
    return res.status(200).json({
      message: "Inicio de sesión exitoso.",
      token: token, // 👈 Nuevo: El token de sesión
      rol: usuario.rol, // 👈 Nuevo: El rol para la redirección
    });

    
  } catch (error) {
    console.error("Error durante el login:", error);
    return res.status(500).json({ message: "Error interno del servidor." });
  }
};

// Controlador para OBTENER todos los usuarios
const getAllUsers = async (req, res) => {
  try {
    const usuarios = await obtenerUsuarios();
    
    res.status(200).json({
      message: "Usuarios obtenidos exitosamente",
      data: usuarios
    });
  } catch (error) {
    console.error("Error en getAllUsers:", error);
    res.status(500).json({
      message: "Error interno del servidor al obtener usuarios.",
      details: error.message
    });
  }
};

// Controlador para OBTENER un usuario por ID
const getUserById = async (req, res) => {
  const { id } = req.params;

  try {
    const usuario = await obtenerUsuarioPorId(id);

    if (!usuario) {
      return res.status(404).json({
        message: "Usuario no encontrado."
      });
    }

    res.status(200).json({
      message: "Usuario obtenido exitosamente",
      data: usuario
    });
  } catch (error) {
    console.error("Error en getUserById:", error);
    res.status(500).json({
      message: "Error interno del servidor.",
      details: error.message
    });
  }
};

// Controlador para EDITAR un usuario
const updateUser = async (req, res) => {
  const { id } = req.params;
  const { user, rol } = req.body;

  try {
    // 1. VALIDACIÓN
    if (!user || !rol) {
      return res.status(400).json({
        message: "El usuario y rol son requeridos."
      });
    }

    // 2. Verificar que el usuario existe
    const usuarioExistente = await obtenerUsuarioPorId(id);
    if (!usuarioExistente) {
      return res.status(404).json({
        message: "Usuario no encontrado."
      });
    }

    // 3. RESTRICCIÓN: Si el usuario autenticado es "Docente", solo puede editar estudiantes
    if (req.user.rol === 'Docente' && usuarioExistente.rol !== 'Estudiante') {
      return res.status(403).json({
        message: "Los docentes solo pueden editar usuarios con rol de Estudiante."
      });
    }

    // 4. LLAMADA AL MODELO: Actualizar en DB
    const usuarioData = { user, rol };
    await editarUsuario(id, usuarioData);

    // 5. RESPUESTA DE ÉXITO
    res.status(200).json({
      message: "Usuario actualizado con éxito"
    });
  } catch (error) {
    console.error("Error en updateUser:", error);
    res.status(500).json({
      message: "Error interno del servidor al actualizar usuario.",
      details: error.message
    });
  }
};

// Controlador para DESACTIVAR/ACTIVAR un usuario (toggle)
const deactivateUser = async (req, res) => {
  const { id } = req.params;

  try {
    // 1. Verificar que el usuario existe
    const usuarioExistente = await obtenerUsuarioPorId(id);
    if (!usuarioExistente) {
      return res.status(404).json({
        message: "Usuario no encontrado."
      });
    }

    // 2. RESTRICCIÓN: Si el usuario autenticado es "Docente", solo puede desactivar estudiantes
    if (req.user.rol === 'Docente' && usuarioExistente.rol !== 'Estudiante') {
      return res.status(403).json({
        message: "Los docentes solo pueden desactivar usuarios con rol de Estudiante."
      });
    }

    // 3. LLAMADA AL MODELO: Toggle del estado en DB
    await desactivarUsuario(id);

    // 4. Determinar mensaje según el estado actual
    const mensajeAccion = usuarioExistente.estado === 1 ? "desactivado" : "activado";

    // 5. RESPUESTA DE ÉXITO
    res.status(200).json({
      message: `Usuario ${mensajeAccion} con éxito`
    });
  } catch (error) {
    console.error("Error en deactivateUser:", error);
    res.status(500).json({
      message: "Error interno del servidor al cambiar estado del usuario.",
      details: error.message
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getAllUsers,
  getUserById,
  updateUser,
  deactivateUser,
};
