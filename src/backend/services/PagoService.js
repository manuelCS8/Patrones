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
    try {
      const { PaymentAdapterFactory } = require('../patterns/PaymentAdapter');
      
      const paypalKey = process.env.PAYPAL_API_KEY;
      const paypalSecret = process.env.PAYPAL_SECRET;
      if (paypalKey && paypalSecret) {
        const paypalAdapter = PaymentAdapterFactory.createAdapter('paypal', {
          apiKey: paypalKey,
          secret: paypalSecret
        });
        this.paymentService.registerAdapter('paypal', paypalAdapter);
      } else {
        console.warn('PayPal credentials not configured. Set PAYPAL_API_KEY and PAYPAL_SECRET.');
      }
      
      const stripeKey = process.env.STRIPE_API_KEY;
      if (stripeKey) {
        const stripeAdapter = PaymentAdapterFactory.createAdapter('stripe', {
          apiKey: stripeKey
        });
        this.paymentService.registerAdapter('stripe', stripeAdapter);
      } else {
        console.warn('Stripe credentials not configured. Set STRIPE_API_KEY.');
      }
      
    } catch (error) {
      console.warn('No se pudieron configurar los proveedores de pago:', error.message);
    }
  }

  // Crear pago usando Builder Pattern
  async crearPago(data, tipo = 'personalizado') {
    try {
      // Validar datos básicos
      const validation = this.validationService.validatePago(data);
      if (!validation.isValid) {
        throw new Error(`Datos inválidos: ${validation.errors.join(', ')}`);
      }

      // Verificar que el usuario existe
      const usuario = await this.usuarioDAO.findById(data.usuario_id);
      if (!usuario) {
        throw new Error('Usuario no encontrado');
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
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Procesar pago usando Adapter Pattern
  async procesarPago(pagoId, proveedor = 'paypal') {
    try {
      // Obtener pago de la base de datos
      const pago = await this.pagoDAO.findById(pagoId);
      if (!pago) {
        throw new Error('Pago no encontrado');
      }

      if (pago.estado !== 'pendiente') {
        throw new Error('El pago ya ha sido procesado');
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
        
        return {
          success: false,
          error: resultado.error,
          pago: await this.pagoDAO.findById(pagoId)
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Obtener pagos con filtros
  async obtenerPagos(filtros = {}) {
    try {
      const pagos = await this.pagoDAO.findAll(filtros);
      return {
        success: true,
        pagos: pagos,
        total: pagos.length
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Obtener pagos por usuario
  async obtenerPagosPorUsuario(usuarioId) {
    try {
      // Verificar que el usuario existe
      const usuario = await this.usuarioDAO.findById(usuarioId);
      if (!usuario) {
        throw new Error('Usuario no encontrado');
      }

      const pagos = await this.pagoDAO.getPagosPorUsuario(usuarioId);
      
      return {
        success: true,
        usuario: usuario,
        pagos: pagos,
        total: pagos.length
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Actualizar estado de pago
  async actualizarEstadoPago(pagoId, nuevoEstado) {
    try {
      const pago = await this.pagoDAO.findById(pagoId);
      if (!pago) {
        throw new Error('Pago no encontrado');
      }

      const pagoActualizado = await this.pagoDAO.updateEstado(pagoId, nuevoEstado);
      
      return {
        success: true,
        pago: pagoActualizado,
        message: 'Estado actualizado exitosamente'
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Obtener estadísticas
  async obtenerEstadisticas() {
    try {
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
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Cancelar pago
  async cancelarPago(pagoId, proveedor = 'paypal') {
    try {
      const pago = await this.pagoDAO.findById(pagoId);
      if (!pago) {
        throw new Error('Pago no encontrado');
      }

      if (pago.estado === 'cancelado') {
        throw new Error('El pago ya está cancelado');
      }

      // Intentar cancelar en el proveedor
      let resultadoCancelacion = { success: true };
      
      try {
        if (pago.metadata) {
          const metadata = JSON.parse(pago.metadata);
          if (metadata.transactionId) {
            resultadoCancelacion = await this.paymentService.cancelPayment(
              proveedor,
              metadata.transactionId
            );
          }
        }
      } catch (error) {
        console.warn('Error cancelando en proveedor:', error.message);
        // Continuar con la cancelación local aunque falle en el proveedor
      }

      // Actualizar estado local
      await this.pagoDAO.updateEstado(pagoId, 'cancelado');
      
      return {
        success: true,
        pago: await this.pagoDAO.findById(pagoId),
        cancelacionProveedor: resultadoCancelacion,
        message: 'Pago cancelado exitosamente'
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
}

module.exports = PagoService;
