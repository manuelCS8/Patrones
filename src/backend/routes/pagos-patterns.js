/**
 * Rutas que implementan los patrones de diseño
 * Integra Builder, Adapter, Strategy y DAO patterns
 */

const express = require('express');
const router = express.Router();
const { query } = require('../config/database-sqlite');
const PagoService = require('../services/PagoService');

// Inicializar servicio de pagos
const pagoService = new PagoService({ query });

// GET /api/pagos-patterns - Obtener todos los pagos usando DAO
router.get('/', async (req, res) => {
  try {
    const { estado, usuario_id, fecha_desde, fecha_hasta, limit, offset } = req.query;
    
    const filtros = {};
    if (estado) filtros.estado = estado;
    if (usuario_id) filtros.usuario_id = parseInt(usuario_id);
    if (fecha_desde) filtros.fecha_desde = fecha_desde;
    if (fecha_hasta) filtros.fecha_hasta = fecha_hasta;
    if (limit) filtros.limit = parseInt(limit);
    if (offset) filtros.offset = parseInt(offset);

    const resultado = await pagoService.obtenerPagos(filtros);
    
    if (resultado.success) {
      res.json({
        success: true,
        data: resultado.pagos,
        total: resultado.total,
        filtros: filtros
      });
    } else {
      res.status(400).json({
        success: false,
        error: resultado.error
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      detalles: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// POST /api/pagos-patterns - Crear pago usando Builder Pattern
router.post('/', async (req, res) => {
  try {
    const { tipo = 'personalizado', ...data } = req.body;
    
    const resultado = await pagoService.crearPago(data, tipo);
    
    if (resultado.success) {
      res.status(201).json({
        success: true,
        message: resultado.message,
        data: resultado.pago
      });
    } else {
      res.status(400).json({
        success: false,
        error: resultado.error
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      detalles: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// POST /api/pagos-patterns/inscripcion - Crear pago de inscripción
router.post('/inscripcion', async (req, res) => {
  try {
    const { usuario_id, monto, semestre } = req.body;
    
    const resultado = await pagoService.crearPago({
      usuario_id,
      monto,
      semestre
    }, 'inscripcion');
    
    if (resultado.success) {
      res.status(201).json({
        success: true,
        message: 'Pago de inscripción creado exitosamente',
        data: resultado.pago
      });
    } else {
      res.status(400).json({
        success: false,
        error: resultado.error
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      detalles: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// POST /api/pagos-patterns/colegiatura - Crear pago de colegiatura
router.post('/colegiatura', async (req, res) => {
  try {
    const { usuario_id, monto, mes } = req.body;
    
    const resultado = await pagoService.crearPago({
      usuario_id,
      monto,
      mes
    }, 'colegiatura');
    
    if (resultado.success) {
      res.status(201).json({
        success: true,
        message: 'Pago de colegiatura creado exitosamente',
        data: resultado.pago
      });
    } else {
      res.status(400).json({
        success: false,
        error: resultado.error
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      detalles: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// POST /api/pagos-patterns/:id/procesar - Procesar pago usando Adapter Pattern
router.post('/:id/procesar', async (req, res) => {
  try {
    const { id } = req.params;
    const { proveedor = 'paypal' } = req.body;
    
    const resultado = await pagoService.procesarPago(parseInt(id), proveedor);
    
    if (resultado.success) {
      res.json({
        success: true,
        message: resultado.message,
        data: resultado.pago,
        transaccion: resultado.transaccion
      });
    } else {
      res.status(400).json({
        success: false,
        error: resultado.error,
        data: resultado.pago || null
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      detalles: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// GET /api/pagos-patterns/:id - Obtener pago por ID usando DAO
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const pago = await pagoService.pagoDAO.findById(parseInt(id));
    
    if (pago) {
      res.json({
        success: true,
        data: pago
      });
    } else {
      res.status(404).json({
        success: false,
        error: 'Pago no encontrado'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      detalles: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// PUT /api/pagos-patterns/:id/estado - Actualizar estado usando DAO
router.put('/:id/estado', async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;
    
    const resultado = await pagoService.actualizarEstadoPago(parseInt(id), estado);
    
    if (resultado.success) {
      res.json({
        success: true,
        message: resultado.message,
        data: resultado.pago
      });
    } else {
      res.status(400).json({
        success: false,
        error: resultado.error
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      detalles: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// DELETE /api/pagos-patterns/:id/cancelar - Cancelar pago
router.delete('/:id/cancelar', async (req, res) => {
  try {
    const { id } = req.params;
    const { proveedor = 'paypal' } = req.body;
    
    const resultado = await pagoService.cancelarPago(parseInt(id), proveedor);
    
    if (resultado.success) {
      res.json({
        success: true,
        message: resultado.message,
        data: resultado.pago
      });
    } else {
      res.status(400).json({
        success: false,
        error: resultado.error
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      detalles: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// GET /api/pagos-patterns/usuario/:usuarioId - Pagos por usuario usando DAO
router.get('/usuario/:usuarioId', async (req, res) => {
  try {
    const { usuarioId } = req.params;
    
    const resultado = await pagoService.obtenerPagosPorUsuario(parseInt(usuarioId));
    
    if (resultado.success) {
      res.json({
        success: true,
        data: {
          usuario: resultado.usuario,
          pagos: resultado.pagos,
          total: resultado.total
        }
      });
    } else {
      res.status(400).json({
        success: false,
        error: resultado.error
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      detalles: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// GET /api/pagos-patterns/estadisticas - Obtener estadísticas
router.get('/estadisticas', async (req, res) => {
  try {
    const resultado = await pagoService.obtenerEstadisticas();
    
    if (resultado.success) {
      res.json({
        success: true,
        data: resultado.estadisticas
      });
    } else {
      res.status(500).json({
        success: false,
        error: resultado.error
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      detalles: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// GET /api/pagos-patterns/proveedores - Obtener proveedores disponibles
router.get('/proveedores', async (req, res) => {
  try {
    const proveedores = pagoService.paymentService.getAvailableProviders();
    
    res.json({
      success: true,
      data: {
        proveedores: proveedores,
        total: proveedores.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      detalles: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;
