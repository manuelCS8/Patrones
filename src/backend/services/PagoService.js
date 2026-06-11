/**
 * Servicio de Pagos que integra los patrones implementados
 * - Builder Pattern para construir pagos
 * - Adapter Pattern para procesar pagos
 * - Strategy Pattern para validaciones
 * - DAO Pattern para acceso a datos
 */

const { PagoBuilder } = require('../patterns/PagoBuilder');
const { PaymentService } = require('../patterns/PaymentAdapter');
const { ValidationService } = require('../patterns/ValidationStrategy');
const { DAOFactory } = require('../patterns/UsuarioDAO');
const {
  ValidationError,
  NotFoundError,
  PaymentProviderError
} = require('../errors/AppError');

class PagoService {
  constructor(database) {
    this.database = database;
    this.pagoDAO = DAOFactory.createPagoDAO(database);
    this.usuarioDAO = DAOFactory.createUsuarioDAO(database);
    this.validationService = ValidationService.getInstance();
    this.paymentService = new PaymentService();
    this.pagoBuilder = new PagoBuilder();
    
    this.setupPaymentProviders();
  }

  setupPaymentProviders() {
    const { PaymentAdapterFactory } = require('../patterns/PaymentAdapter');
    
    // PayPal
    const paypalAdapter = PaymentAdapterFactory.createAdapter('paypal', {
      apiKey: 'demo_paypal_key',
      secret: 'demo_paypal_secret'
    });
    this.paymentService.registerAdapter('paypal', paypalAdapter);
    
    // Stripe
    const stripeAdapter = PaymentAdapterFactory.createAdapter('stripe', {
      apiKey: 'demo_stripe_key'
    });
    this.paymentService.registerAdapter('stripe', stripeAdapter);
  }

  // Crear pago usando Builder Pattern
  async crearPago(data, tipo = 'personalizado') {
    // Validar datos básicos
    const validation = this.validationService.validatePago(data);
    if (!validation.isValid) {
      throw new ValidationError(
        `Datos inválidos: ${validation.errors.join(', ')}`,
        validation.errors
      );
    }

    // Verificar que el usuario existe
    const usuario = await this.usuarioDAO.findById(data.usuario_id);
    if (!usuario) {
      throw new NotFoundError('Usuario');
    }

    // Usar Builder Pattern para construir el pago
    let pagoData;
    
    switch (tipo) {
    case 'inscripcion':
      pagoData = this.pagoBuilder
        .crearPagoInscripcion(data.usuario_id, data.monto, data.semestre || '2024-1')
        .build();
      break;
        
    case 'colegiatura':
      pagoData = this.pagoBuilder
        .crearPagoColegiatura(data.usuario_id, data.monto, data.mes || 'Enero')
        .build();
      break;
        
    default:
      pagoData = this.pagoBuilder
        .crearPagoPersonalizado(data.usuario_id, data.concepto, data.monto)
        .build();
    }

    // Guardar en base de datos usando DAO
    const pagoCreado = await this.pagoDAO.create(pagoData);
    
    return {
      success: true,
      pago: pagoCreado,
      message: 'Pago creado exitosamente'
    };
  }

  // Procesar pago usando Adapter Pattern
  async procesarPago(pagoId, proveedor = 'paypal') {
    // Obtener pago de la base de datos
    const pago = await this.pagoDAO.findById(pagoId);
    if (!pago) {
      throw new NotFoundError('Pago');
    }

    if (pago.estado !== 'pendiente') {
      throw new ValidationError('El pago ya ha sido procesado');
    }

    // Procesar pago usando el proveedor seleccionado
    const resultado = await this.paymentService.processPayment(
      proveedor,
      pago.monto,
      pago.referencia
    );

    if (resultado.success) {
      // Actualizar estado del pago
      await this.pagoDAO.updateEstado(pagoId, 'completado');
      
      // Actualizar metadata con información del proveedor
      await this.pagoDAO.update(pagoId, {
        metadata: JSON.stringify({
          proveedor: proveedor,
          transactionId: resultado.transactionId,
          procesadoEn: new Date().toISOString()
        })
      });

      return {
        success: true,
        pago: await this.pagoDAO.findById(pagoId),
        transaccion: resultado,
        message: 'Pago procesado exitosamente'
      };
    } else {
      // Marcar como cancelado si falla
      await this.pagoDAO.updateEstado(pagoId, 'cancelado');
      
      throw new PaymentProviderError(
        proveedor,
        resultado.error || 'El pago fue rechazado por el proveedor'
      );
    }
  }

  // Obtener pagos con filtros
  async obtenerPagos(filtros = {}) {
    const pagos = await this.pagoDAO.findAll(filtros);
    return {
      success: true,
      pagos: pagos,
      total: pagos.length
    };
  }

  // Obtener pagos por usuario
  async obtenerPagosPorUsuario(usuarioId) {
    // Verificar que el usuario existe
    const usuario = await this.usuarioDAO.findById(usuarioId);
    if (!usuario) {
      throw new NotFoundError('Usuario');
    }

    const pagos = await this.pagoDAO.getPagosPorUsuario(usuarioId);
    
    return {
      success: true,
      usuario: usuario,
      pagos: pagos,
      total: pagos.length
    };
  }

  // Actualizar estado de pago
  async actualizarEstadoPago(pagoId, nuevoEstado) {
    const pago = await this.pagoDAO.findById(pagoId);
    if (!pago) {
      throw new NotFoundError('Pago');
    }

    const pagoActualizado = await this.pagoDAO.updateEstado(pagoId, nuevoEstado);
    
    return {
      success: true,
      pago: pagoActualizado,
      message: 'Estado actualizado exitosamente'
    };
  }

  // Obtener estadísticas
  async obtenerEstadisticas() {
    const [estadisticasPagos, estadisticasUsuarios] = await Promise.all([
      this.pagoDAO.getEstadisticas(),
      this.usuarioDAO.getEstadisticas()
    ]);

    return {
      success: true,
      estadisticas: {
        pagos: estadisticasPagos,
        usuarios: estadisticasUsuarios,
        proveedoresDisponibles: this.paymentService.getAvailableProviders()
      }
    };
  }

  // Cancelar pago
  async cancelarPago(pagoId, proveedor = 'paypal') {
    const pago = await this.pagoDAO.findById(pagoId);
    if (!pago) {
      throw new NotFoundError('Pago');
    }

    if (pago.estado === 'cancelado') {
      throw new ValidationError('El pago ya está cancelado');
    }

    // Intentar cancelar en el proveedor
    let resultadoCancelacion = { success: true };
    let providerWarning = null;
    
    if (pago.metadata) {
      try {
        const metadata = JSON.parse(pago.metadata);
        if (metadata.transactionId) {
          resultadoCancelacion = await this.paymentService.cancelPayment(
            proveedor,
            metadata.transactionId
          );
        }
      } catch (error) {
        providerWarning = `Cancelación en proveedor falló: ${error.message}`;
      }
    }

    // Actualizar estado local
    await this.pagoDAO.updateEstado(pagoId, 'cancelado');
    
    const response = {
      success: true,
      pago: await this.pagoDAO.findById(pagoId),
      cancelacionProveedor: resultadoCancelacion,
      message: 'Pago cancelado exitosamente'
    };

    if (providerWarning) {
      response.warning = providerWarning;
    }

    return response;
  }
}

module.exports = PagoService;
