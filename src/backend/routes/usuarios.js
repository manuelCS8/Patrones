const express = require('express');
const router = express.Router();
const Usuario = require('../models/usuarios');
const { sendError, sendSuccess } = require('../utils/responseHelpers');

// GET /api/usuarios - Obtener todos los usuarios
router.get('/', async (req, res) => {
  try {
    const usuarios = await Usuario.obtenerTodos();
    res.json(usuarios);
  } catch (error) {
    console.error('Error obteniendo usuarios:', error);
    sendError(res, 500, 'Error interno del servidor', error.message);
  }
});

// POST /api/usuarios - Crear nuevo usuario
router.post('/', async (req, res) => {
  try {
    const { nombre, email, matricula, carrera } = req.body;
    
    if (!nombre || !email || !matricula || !carrera) {
      return sendError(res, 400, 'Todos los campos son obligatorios');
    }

    const UserFactory = require('../models/UserFactory');
    const nuevoUsuario = await UserFactory.create('usuario', { nombre, email, matricula, carrera });

    sendSuccess(res, { mensaje: 'Usuario creado exitosamente', usuario: nuevoUsuario }, 201);
  } catch (error) {
    if (error.code === '23505') {
      return sendError(res, 400, 'El email o matrícula ya están registrados');
    }
    sendError(res, 500, 'Error creando usuario', error.message);
  }
});

// GET /api/usuarios/:id - Obtener usuario por ID
router.get('/:id', async (req, res) => {
  try {
    const usuario = await Usuario.obtenerPorId(req.params.id);
    if (!usuario) {
      return sendError(res, 404, 'Usuario no encontrado');
    }
    res.json(usuario);
  } catch (error) {
    sendError(res, 500, 'Error obteniendo usuario', error.message);
  }
});

module.exports = router;
