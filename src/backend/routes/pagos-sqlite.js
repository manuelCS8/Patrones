const express = require('express');
const router = express.Router();
const Pago = require('../models/pagos-sqlite');
const { sendError, sendSuccess } = require('../utils/responseHelpers');
const { ESTADOS_VALIDOS } = require('../utils/constants');

// GET /api/pagos - Obtener todos los pagos
router.get('/', async (req, res) => {
  try {
    const pagos = await Pago.obtenerTodos();
    res.json(pagos);
  } catch (error) {
    console.error('Error obteniendo pagos:', error);
    sendError(res, 500, 'Error interno del servidor', error.message);
  }
});

// POST /api/pagos - Crear nuevo pago
router.post('/', async (req, res) => {
  try {
    const { usuario_id, concepto, monto } = req.body;
    
    if (!usuario_id || !concepto || !monto) {
      return sendError(res, 400, 'Todos los campos son obligatorios');
    }

    const nuevoPago = await Pago.crear(usuario_id, concepto, monto);

    sendSuccess(res, { mensaje: 'Pago creado exitosamente', pago: nuevoPago }, 201);
  } catch (error) {
    if (error.message.includes('no existe')) {
      return sendError(res, 400, 'El usuario especificado no existe');
    }
    sendError(res, 500, 'Error creando pago', error.message);
  }
});

// GET /api/pagos/:id - Obtener pago por ID
router.get('/:id', async (req, res) => {
  try {
    const pago = await Pago.obtenerPorId(req.params.id);
    if (!pago) {
      return sendError(res, 404, 'Pago no encontrado');
    }
    res.json(pago);
  } catch (error) {
    sendError(res, 500, 'Error obteniendo pago', error.message);
  }
});

// PUT /api/pagos/:id/estado - Actualizar estado de pago
router.put('/:id/estado', async (req, res) => {
  try {
    const { estado } = req.body;
    const { id } = req.params;
    
    if (!estado || !ESTADOS_VALIDOS.includes(estado)) {
      return sendError(res, 400, `Estado debe ser: ${ESTADOS_VALIDOS.join(', ')}`);
    }

    const pagoActualizado = await Pago.actualizarEstado(id, estado);
    
    if (!pagoActualizado) {
      return sendError(res, 404, 'Pago no encontrado');
    }

    sendSuccess(res, { mensaje: 'Estado actualizado exitosamente', pago: pagoActualizado });
  } catch (error) {
    sendError(res, 500, 'Error actualizando estado', error.message);
  }
});

// GET /api/pagos/usuario/:usuarioId - Pagos por usuario
router.get('/usuario/:usuarioId', async (req, res) => {
  try {
    const pagos = await Pago.obtenerPorUsuario(req.params.usuarioId);
    res.json(pagos);
  } catch (error) {
    sendError(res, 500, 'Error obteniendo pagos del usuario', error.message);
  }
});

module.exports = router;
