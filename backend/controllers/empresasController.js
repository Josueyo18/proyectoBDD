const {
  crearEmpresa,
  obtenerEmpresas,
  obtenerEmpresaPorId,
  editarEmpresa,
  toggleEmpresaEstado,
} = require('../models/empresas');

// Crear empresa
const createEmpresa = async (req, res) => {
  const { nombre, razon_social, identificacion, detalle } = req.body;

  try {
    if (!nombre || !razon_social || !identificacion) {
      return res.status(400).json({ message: 'Los campos nombre, razon_social e identificacion son requeridos.' });
    }

    const id = await crearEmpresa({ nombre, razon_social, identificacion, detalle, estado: 1 });
    res.status(201).json({ message: 'Empresa creada con éxito', id });
  } catch (error) {
    console.error('Error en createEmpresa:', error);
    res.status(500).json({ message: 'Error interno al crear empresa', details: error.message });
  }
};

// Obtener todas las empresas
const getEmpresas = async (req, res) => {
  try {
    const empresas = await obtenerEmpresas();
    res.status(200).json({ message: 'Empresas obtenidas', data: empresas });
  } catch (error) {
    console.error('Error en getEmpresas:', error);
    res.status(500).json({ message: 'Error interno al obtener empresas', details: error.message });
  }
};

// Obtener empresa por id
const getEmpresaById = async (req, res) => {
  const { id } = req.params;
  try {
    const emp = await obtenerEmpresaPorId(id);
    if (!emp) return res.status(404).json({ message: 'Empresa no encontrada' });
    res.status(200).json({ message: 'Empresa obtenida', data: emp });
  } catch (error) {
    console.error('Error en getEmpresaById:', error);
    res.status(500).json({ message: 'Error interno', details: error.message });
  }
};

// Editar empresa
const updateEmpresa = async (req, res) => {
  const { id } = req.params;
  const { nombre, razon_social, identificacion, detalle } = req.body;
  try {
    if (!nombre || !razon_social || !identificacion) {
      return res.status(400).json({ message: 'Los campos nombre, razon_social e identificacion son requeridos.' });
    }

    const existente = await obtenerEmpresaPorId(id);
    if (!existente) return res.status(404).json({ message: 'Empresa no encontrada.' });

    await editarEmpresa(id, { nombre, razon_social, identificacion, detalle });
    res.status(200).json({ message: 'Empresa actualizada con éxito' });
  } catch (error) {
    console.error('Error en updateEmpresa:', error);
    res.status(500).json({ message: 'Error interno al actualizar empresa', details: error.message });
  }
};

// Toggle estado
const toggleEmpresa = async (req, res) => {
  const { id } = req.params;
  try {
    const existente = await obtenerEmpresaPorId(id);
    if (!existente) return res.status(404).json({ message: 'Empresa no encontrada.' });

    await toggleEmpresaEstado(id);
    const mensaje = existente.estado === 1 ? 'Empresa desactivada' : 'Empresa activada';
    res.status(200).json({ message: mensaje });
  } catch (error) {
    console.error('Error en toggleEmpresa:', error);
    res.status(500).json({ message: 'Error interno al alternar estado', details: error.message });
  }
};

module.exports = {
  createEmpresa,
  getEmpresas,
  getEmpresaById,
  updateEmpresa,
  toggleEmpresa,
};
