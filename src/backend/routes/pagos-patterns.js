/**
 * Rutas que implementan los patrones de diseño
 * Integra Builder, Adapter, Strategy y DAO patterns
 */

const express = require('express');
const router = express.Router();
const { query } = require('../config/database-sqlite');
const PagoService = require('../services/PagoService');
const { AppError } = require('../errors/AppError');

// Inicializar servicio de pagos
const pagoService = new PagoService({ query });

/**
 * Maps thrown errors to appropriate HTTP status codes.
 * AppError subclasses carry their own statusCode; unknown errors default to 500.
 */
function handleRouteError(error, res) {
  const statusCode = error instanceof AppError ? error.statusCode : 500;
  const isServerError = statusCode >= 500;

  if (isServerError) {
    console.error('Error del servidor:', error);
  }

  const body = {
    success: false,
    error: isServerError ? 'Error interno del servidor' : error.message
  };

  if (isServerError) {
    body.detalles = error.message;
  }

  if (error.errors) {
    body.errores = error.errors;
  }

  if (error.warning) {
    body.warning = error.warning;
  }

  res.status(statusCode).json(body);
}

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
    
    res.json({
      success: true,
      data: resultado.pagos,
      total: resultado.total,
      filtros: filtros
    });
  } catch (error) {
    handleRouteError(error, res);
  }
});

// POST /api/pagos-patterns - Crear pago usando Builder Pattern
router.post('/', async (req, res) => {
  try {
    const { tipo = 'personalizado', ...data } = req.body;
    
    const resultado = await pagoService.crearPago(data, tipo);
    
    res.status(201).json({
      success: true,
      message: resultado.message,
      data: resultado.pago
    });
  } catch (error) {
    handleRouteError(error, res);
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
    
    res.status(201).json({
      success: true,
      message: 'Pago de inscripción creado exitosamente',
      data: resultado.pago
    });
  } catch (error) {
    handleRouteError(error, res);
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
    
    res.status(201).json({
      success: true,
      message: 'Pago de colegiatura creado exitosamente',
      data: resultado.pago
    });
  } catch (error) {
    handleRouteError(error, res);
  }
});

// POST /api/pagos-patterns/:id/procesar - Procesar pago usando Adapter Pattern
router.post('/:id/procesar', async (req, res) => {
  try {
    const { id } = req.params;
    const { proveedor = 'paypal' } = req.body;
    
    const resultado = await pagoService.procesarPago(parseInt(id), proveedor);
    
    res.json({
      success: true,
      message: resultado.message,
      data: resultado.pago,
      transaccion: resultado.transaccion
    });
  } catch (error) {
    handleRouteError(error, res);
  }
});

// GET /api/pagos-patterns/:id - Obtener pago por ID usando DAO
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const pago = await pagoService.pagoDAO.findById(parseInt(id));
    
    if (!pago) {
      return res.status(404).json({
        success: false,
        error: 'Pago no encontrado'
      });
    }

    res.json({
      success: true,
      data: pago
    });
  } catch (error) {
    handleRouteError(error, res);
  }
});

// PUT /api/pagos-patterns/:id/estado - Actualizar estado usando DAO
router.put('/:id/estado', async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;
    
    const resultado = await pagoService.actualizarEstadoPago(parseInt(id), estado);
    
    res.json({
      success: true,
      message: resultado.message,
      data: resultado.pago
    });
  } catch (error) {
    handleRouteError(error, res);
  }
});

// DELETE /api/pagos-patterns/:id/cancelar - Cancelar pago
router.delete('/:id/cancelar', async (req, res) => {
  try {
    const { id } = req.params;
    const { proveedor = 'paypal' } = req.body;
    
    const resultado = await pagoService.cancelarPago(parseInt(id), proveedor);
    
    const response = {
      success: true,
      message: resultado.message,
      data: resultado.pago
    };

    if (resultado.warning) {
      response.warning = resultado.warning;
    }

    res.json(response);
  } catch (error) {
    handleRouteError(error, res);
  }
});

// GET /api/pagos-patterns/usuario/:usuarioId - Pagos por usuario usando DAO
router.get('/usuario/:usuarioId', async (req, res) => {
  try {
    const { usuarioId } = req.params;
    
    const resultado = await pagoService.obtenerPagosPorUsuario(parseInt(usuarioId));
    
    res.json({
      success: true,
      data: {
        usuario: resultado.usuario,
        pagos: resultado.pagos,
        total: resultado.total
      }
    });
  } catch (error) {
    handleRouteError(error, res);
  }
});

// GET /api/pagos-patterns/estadisticas - Obtener estadísticas
router.get('/estadisticas', async (req, res) => {
  try {
    const resultado = await pagoService.obtenerEstadisticas();
    
    res.json({
      success: true,
      data: resultado.estadisticas
    });
  } catch (error) {
    handleRouteError(error, res);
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
    handleRouteError(error, res);
  }
});

module.exports = router;
