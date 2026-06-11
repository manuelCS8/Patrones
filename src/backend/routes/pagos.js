const express = require('express');
const router = express.Router();
const Pago = require('../models/pagos');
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

    if (isNaN(monto) || parseFloat(monto) <= 0) {
      return sendError(res, 400, 'El monto debe ser un número positivo');
    }

    const UserFactory = require('../models/UserFactory');
    const nuevoPago = await UserFactory.create('pago', { usuario_id, concepto, monto: parseFloat(monto) });
    sendSuccess(res, { mensaje: 'Pago registrado exitosamente', pago: nuevoPago }, 201);
  } catch (error) {
    if (error.message === 'El usuario especificado no existe') {
      return sendError(res, 400, 'El usuario especificado no existe');
    }
    sendError(res, 500, 'Error registrando pago', error.message);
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

// GET /api/pagos/usuario/:usuario_id - Obtener pagos por usuario
router.get('/usuario/:usuario_id', async (req, res) => {
  try {
    const pagos = await Pago.obtenerPorUsuario(req.params.usuario_id);
    res.json(pagos);
  } catch (error) {
    sendError(res, 500, 'Error obteniendo pagos del usuario', error.message);
  }
});

// GET /api/pagos/estado/:estado - Obtener pagos por estado
router.get('/estado/:estado', async (req, res) => {
  try {
    const { estado } = req.params;
    
    if (!ESTADOS_VALIDOS.includes(estado)) {
      return sendError(res, 400, `Estado inválido. Estados válidos: ${ESTADOS_VALIDOS.join(', ')}`);
    }

    const pagos = await Pago.obtenerPorEstado(estado);
    res.json(pagos);
  } catch (error) {
    sendError(res, 500, 'Error obteniendo pagos por estado', error.message);
  }
});

// PUT /api/pagos/:id/estado - Actualizar estado de pago
router.put('/:id/estado', async (req, res) => {
  try {
    const { estado } = req.body;
    
    if (!estado) {
      return sendError(res, 400, 'El estado es obligatorio');
    }

    if (!ESTADOS_VALIDOS.includes(estado)) {
      return sendError(res, 400, `Estado inválido. Estados válidos: ${ESTADOS_VALIDOS.join(', ')}`);
    }

    const pagoActualizado = await Pago.actualizarEstado(req.params.id, estado);
    if (!pagoActualizado) {
      return sendError(res, 404, 'Pago no encontrado');
    }

    sendSuccess(res, { mensaje: 'Estado de pago actualizado exitosamente', pago: pagoActualizado });
  } catch (error) {
    sendError(res, 500, 'Error actualizando estado del pago', error.message);
  }
});

// GET /api/pagos/estadisticas/dashboard - Obtener estadísticas para dashboard
router.get('/estadisticas/dashboard', async (req, res) => {
  try {
    const estadisticas = await Pago.obtenerEstadisticas();
    res.json(estadisticas);
  } catch (error) {
    sendError(res, 500, 'Error obteniendo estadísticas', error.message);
  }
});

module.exports = router;
