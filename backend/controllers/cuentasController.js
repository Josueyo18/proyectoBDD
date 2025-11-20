const {
  crearCuenta,
  obtenerCuentas,
  obtenerCuentaPorId,
  editarCuenta,
  desactivarCuenta
} = require("../models/cuentas");

// Controlador para CREAR una nueva cuenta
const createCuenta = async (req, res) => {
  const { codigo, descripcion, tipo, naturaleza, situacion_financiera, id_empresa } = req.body;

  try {
    // 1. VALIDACIÓN
    if (!codigo || !descripcion || !tipo || !naturaleza || !situacion_financiera) {
      return res.status(400).json({
        message: "Los campos: código, descripción, tipo, naturaleza y situación financiera son requeridos."
      });
    }

  // 2. LLAMADA AL MODELO: Insertar en DB
  const cuentaData = { codigo, descripcion, tipo, naturaleza, situacion_financiera, id_empresa: id_empresa || null, estado: 1 };
    const id = await crearCuenta(cuentaData);

    // 3. RESPUESTA DE ÉXITO
    res.status(201).json({
      message: "Cuenta creada con éxito",
      id: id
    });
  } catch (error) {
    // Log full error to server console for debugging
    console.error("Error en createCuenta:", error);
    // NOTE: Returning the stack in the response is temporary for debugging purposes
    // Remove error.stack from responses in production to avoid leaking internals.
    res.status(500).json({
      message: "Error interno del servidor al crear cuenta.",
      details: error.message,
      stack: error.stack
    });
  }
};

// Controlador para OBTENER todas las cuentas
const getCuentas = async (req, res) => {
  try {
    const cuentas = await obtenerCuentas();
    
    res.status(200).json({
      message: "Cuentas obtenidas exitosamente",
      data: cuentas
    });
  } catch (error) {
    console.error("Error en getCuentas:", error);
    res.status(500).json({
      message: "Error interno del servidor al obtener cuentas.",
      details: error.message,
      stack: error.stack
    });
  }
};

// Controlador para OBTENER una cuenta por ID
const getCuentaById = async (req, res) => {
  const { id } = req.params;

  try {
    const cuenta = await obtenerCuentaPorId(id);

    if (!cuenta) {
      return res.status(404).json({
        message: "Cuenta no encontrada."
      });
    }

    res.status(200).json({
      message: "Cuenta obtenida exitosamente",
      data: cuenta
    });
  } catch (error) {
    console.error("Error en getCuentaById:", error);
    res.status(500).json({
      message: "Error interno del servidor.",
      details: error.message,
      stack: error.stack
    });
  }
};

// Controlador para EDITAR una cuenta
const updateCuenta = async (req, res) => {
  const { id } = req.params;
  const { codigo, descripcion, tipo, naturaleza, situacion_financiera, id_empresa } = req.body;

  try {
    // 1. VALIDACIÓN
    if (!codigo || !descripcion || !tipo || !naturaleza || !situacion_financiera) {
      return res.status(400).json({
        message: "Los campos: código, descripción, tipo, naturaleza y situación financiera son requeridos."
      });
    }

    // 2. Verificar que la cuenta existe
    const cuentaExistente = await obtenerCuentaPorId(id);
    if (!cuentaExistente) {
      return res.status(404).json({
        message: "Cuenta no encontrada."
      });
    }

  // 3. LLAMADA AL MODELO: Actualizar en DB
  const cuentaData = { codigo, descripcion, tipo, naturaleza, situacion_financiera, id_empresa: id_empresa || null };
  await editarCuenta(id, cuentaData);

    // 4. RESPUESTA DE ÉXITO
    res.status(200).json({
      message: "Cuenta actualizada con éxito"
    });
  } catch (error) {
    console.error("Error en updateCuenta:", error);
    res.status(500).json({
      message: "Error interno del servidor al actualizar cuenta.",
      details: error.message,
      stack: error.stack
    });
  }
};

// Controlador para DESACTIVAR una cuenta
const deactivateCuenta = async (req, res) => {
  const { id } = req.params;

  try {
    // 1. Verificar que la cuenta existe
    const cuentaExistente = await obtenerCuentaPorId(id);
    if (!cuentaExistente) {
      return res.status(404).json({
        message: "Cuenta no encontrada."
      });
    }

    // 2. LLAMADA AL MODELO: Alternar estado en DB
    await desactivarCuenta(id);

    const nuevoEstado = cuentaExistente.estado === 1 ? 0 : 1;
    const mensaje = nuevoEstado === 0 ? 'Cuenta desactivada con éxito' : 'Cuenta activada con éxito';

    // 3. RESPUESTA DE ÉXITO
    res.status(200).json({
      message: mensaje
    });
  } catch (error) {
    console.error("Error en deactivateCuenta:", error);
    res.status(500).json({
      message: "Error interno del servidor al desactivar cuenta.",
      details: error.message,
      stack: error.stack
    });
  }
};

module.exports = {
  createCuenta,
  getCuentas,
  getCuentaById,
  updateCuenta,
  deactivateCuenta
};
