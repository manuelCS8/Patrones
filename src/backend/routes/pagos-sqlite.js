const express = require('express');
const router = express.Router();
const Pago = require('../models/pagos-sqlite');

// GET /api/pagos - Obtener todos los pagos
router.get('/', async (req, res) => {
  try {
    const pagos = await Pago.obtenerTodos();
    res.json(pagos);
  } catch (error) {
    console.error('Error obteniendo pagos:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      detalles: process.env.NODE_ENV === 'development' ? error.message : undefined 
    });
  }
});

// POST /api/pagos - Crear nuevo pago
router.post('/', async (req, res) => {
  try {
    const { usuario_id, concepto, monto } = req.body;
    
    // Validaciones básicas
    if (!usuario_id || !concepto || !monto) {
      return res.status(400).json({ error: 'Todos los campos son obligatorios' });
    }

    const nuevoPago = await Pago.crear(usuario_id, concepto, monto);

    res.status(201).json({
      mensaje: 'Pago creado exitosamente',
      pago: nuevoPago
    });
  } catch (error) {
    if (error.message.includes('no existe')) {
      return res.status(400).json({ 
        error: 'El usuario especificado no existe' 
      });
    }
    res.status(500).json({ 
      error: 'Error creando pago',
      detalles: process.env.NODE_ENV === 'development' ? error.message : undefined 
    });
  }
});

// GET /api/pagos/:id - Obtener pago por ID
router.get('/:id', async (req, res) => {
  try {
    const pago = await Pago.obtenerPorId(req.params.id);
    if (!pago) {
      return res.status(404).json({ error: 'Pago no encontrado' });
    }
    res.json(pago);
  } catch (error) {
    res.status(500).json({ 
      error: 'Error obteniendo pago',
      detalles: process.env.NODE_ENV === 'development' ? error.message : undefined 
    });
  }
});

// PUT /api/pagos/:id/estado - Actualizar estado de pago
router.put('/:id/estado', async (req, res) => {
  try {
    const { estado } = req.body;
    const { id } = req.params;
    
    if (!estado || !['pendiente', 'completado', 'cancelado'].includes(estado)) {
      return res.status(400).json({ 
        error: 'Estado debe ser: pendiente, completado o cancelado' 
      });
    }

    const pagoActualizado = await Pago.actualizarEstado(id, estado);
    
    if (!pagoActualizado) {
      return res.status(404).json({ error: 'Pago no encontrado' });
    }

    res.json({
      mensaje: 'Estado actualizado exitosamente',
      pago: pagoActualizado
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'Error actualizando estado',
      detalles: process.env.NODE_ENV === 'development' ? error.message : undefined 
    });
  }
});

// GET /api/pagos/usuario/:usuarioId - Pagos por usuario
router.get('/usuario/:usuarioId', async (req, res) => {
  try {
    const pagos = await Pago.obtenerPorUsuario(req.params.usuarioId);
    res.json(pagos);
  } catch (error) {
    res.status(500).json({ 
      error: 'Error obteniendo pagos del usuario',
      detalles: process.env.NODE_ENV === 'development' ? error.message : undefined 
    });
  }
});

module.exports = router;
