/**
 * Pruebas unitarias para PagoService
 * Integra todos los patrones implementados
 */

const PagoService = require('../../services/PagoService');
const {
  ValidationError,
  NotFoundError,
  PaymentProviderError
} = require('../../errors/AppError');

// Mock de las dependencias
jest.mock('../../patterns/PagoBuilder');
jest.mock('../../patterns/PaymentAdapter');
jest.mock('../../patterns/ValidationStrategy');
jest.mock('../../patterns/UsuarioDAO');

const { PagoBuilder } = require('../../patterns/PagoBuilder');
const { ValidationService } = require('../../patterns/ValidationStrategy');
const { DAOFactory } = require('../../patterns/UsuarioDAO');

describe('PagoService', () => {
  let pagoService;
  let mockDatabase;
  let mockPagoDAO;
  let mockUsuarioDAO;
  let mockValidationService;
  let mockPaymentService;
  let mockPagoBuilder;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock de la base de datos
    mockDatabase = { query: jest.fn() };
    
    // Mock de los DAOs
    mockPagoDAO = {
      create: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
      update: jest.fn(),
      updateEstado: jest.fn(),
      getPagosPorUsuario: jest.fn(),
      getEstadisticas: jest.fn()
    };
    
    mockUsuarioDAO = {
      findById: jest.fn(),
      getEstadisticas: jest.fn()
    };
    
    // Mock de ValidationService
    mockValidationService = {
      validatePago: jest.fn()
    };
    
    // Mock de PaymentService
    mockPaymentService = {
      processPayment: jest.fn(),
      cancelPayment: jest.fn(),
      getAvailableProviders: jest.fn().mockReturnValue(['paypal', 'stripe'])
    };
    
    // Mock de PagoBuilder
    mockPagoBuilder = {
      crearPagoInscripcion: jest.fn().mockReturnThis(),
      crearPagoColegiatura: jest.fn().mockReturnThis(),
      crearPagoPersonalizado: jest.fn().mockReturnThis(),
      build: jest.fn()
    };
    
    // Configurar mocks estáticos
    ValidationService.getInstance = jest.fn().mockReturnValue(mockValidationService);
    DAOFactory.createPagoDAO = jest.fn().mockReturnValue(mockPagoDAO);
    DAOFactory.createUsuarioDAO = jest.fn().mockReturnValue(mockUsuarioDAO);
    PagoBuilder.mockImplementation(() => mockPagoBuilder);
    
    // Crear instancia del servicio
    pagoService = new PagoService(mockDatabase);
    pagoService.paymentService = mockPaymentService;
  });

  describe('constructor', () => {
    it('debería inicializar correctamente', () => {
      expect(pagoService.database).toBe(mockDatabase);
      expect(pagoService.pagoDAO).toBe(mockPagoDAO);
      expect(pagoService.usuarioDAO).toBe(mockUsuarioDAO);
      expect(pagoService.validationService).toBe(mockValidationService);
      expect(pagoService.pagoBuilder).toBe(mockPagoBuilder);
    });
  });

  describe('crearPago', () => {
    const pagoData = {
      usuario_id: 1,
      concepto: 'Inscripción Semestral',
      monto: 1500.50
    };

    it('debería crear pago exitosamente', async () => {
      const mockUsuario = { id: 1, nombre: 'Ana García' };
      const mockPagoCreado = { id: 1, ...pagoData };

      mockValidationService.validatePago.mockReturnValue({ isValid: true, errors: [] });
      mockUsuarioDAO.findById.mockResolvedValue(mockUsuario);
      mockPagoBuilder.build.mockReturnValue(pagoData);
      mockPagoDAO.create.mockResolvedValue(mockPagoCreado);

      const result = await pagoService.crearPago(pagoData);

      expect(mockValidationService.validatePago).toHaveBeenCalledWith(pagoData);
      expect(mockUsuarioDAO.findById).toHaveBeenCalledWith(1);
      expect(mockPagoBuilder.crearPagoPersonalizado).toHaveBeenCalledWith(1, 'Inscripción Semestral', 1500.50);
      expect(mockPagoDAO.create).toHaveBeenCalledWith(pagoData);
      expect(result).toEqual({
        success: true,
        pago: mockPagoCreado,
        message: 'Pago creado exitosamente'
      });
    });

    it('debería crear pago de inscripción', async () => {
      const mockUsuario = { id: 1, nombre: 'Ana García' };
      const mockPagoCreado = { id: 1, usuario_id: 1, concepto: 'Inscripción Semestre 2024-1' };

      mockValidationService.validatePago.mockReturnValue({ isValid: true, errors: [] });
      mockUsuarioDAO.findById.mockResolvedValue(mockUsuario);
      mockPagoBuilder.build.mockReturnValue({ usuario_id: 1, concepto: 'Inscripción Semestre 2024-1' });
      mockPagoDAO.create.mockResolvedValue(mockPagoCreado);

      const result = await pagoService.crearPago(pagoData, 'inscripcion');

      expect(mockPagoBuilder.crearPagoInscripcion).toHaveBeenCalledWith(1, 1500.50, '2024-1');
      expect(result.success).toBe(true);
    });

    it('debería crear pago de colegiatura', async () => {
      const mockUsuario = { id: 1, nombre: 'Ana García' };
      const mockPagoCreado = { id: 1, usuario_id: 1, concepto: 'Colegiatura Enero' };

      mockValidationService.validatePago.mockReturnValue({ isValid: true, errors: [] });
      mockUsuarioDAO.findById.mockResolvedValue(mockUsuario);
      mockPagoBuilder.build.mockReturnValue({ usuario_id: 1, concepto: 'Colegiatura Enero' });
      mockPagoDAO.create.mockResolvedValue(mockPagoCreado);

      const result = await pagoService.crearPago(pagoData, 'colegiatura');

      expect(mockPagoBuilder.crearPagoColegiatura).toHaveBeenCalledWith(1, 1500.50, 'Enero');
      expect(result.success).toBe(true);
    });

    it('debería fallar por datos inválidos', async () => {
      mockValidationService.validatePago.mockReturnValue({
        isValid: false,
        errors: ['Monto inválido']
      });

      await expect(pagoService.crearPago(pagoData)).rejects.toThrow(ValidationError);
      await expect(pagoService.crearPago(pagoData)).rejects.toThrow('Datos inválidos: Monto inválido');
    });

    it('debería fallar si usuario no existe', async () => {
      mockValidationService.validatePago.mockReturnValue({ isValid: true, errors: [] });
      mockUsuarioDAO.findById.mockResolvedValue(null);

      await expect(pagoService.crearPago(pagoData)).rejects.toThrow(NotFoundError);
      await expect(pagoService.crearPago(pagoData)).rejects.toThrow('Usuario no encontrado');
    });
  });

  describe('procesarPago', () => {
    const mockPago = {
      id: 1,
      usuario_id: 1,
      concepto: 'Inscripción Semestral',
      monto: 1500.50,
      estado: 'pendiente',
      referencia: 'PAY-1234567890123-ABCDE'
    };

    it('debería procesar pago exitosamente', async () => {
      const mockTransaccion = {
        success: true,
        transactionId: 'paypal_123',
        status: 'completed'
      };
      const mockPagoActualizado = { ...mockPago, estado: 'completado' };

      mockPagoDAO.findById.mockResolvedValue(mockPago);
      mockPaymentService.processPayment.mockResolvedValue(mockTransaccion);
      mockPagoDAO.updateEstado.mockResolvedValue(mockPagoActualizado);
      mockPagoDAO.update.mockResolvedValue(mockPagoActualizado);
      mockPagoDAO.findById.mockResolvedValueOnce(mockPago).mockResolvedValueOnce(mockPagoActualizado);

      const result = await pagoService.procesarPago(1, 'paypal');

      expect(mockPagoDAO.findById).toHaveBeenCalledWith(1);
      expect(mockPaymentService.processPayment).toHaveBeenCalledWith('paypal', 1500.50, 'PAY-1234567890123-ABCDE');
      expect(mockPagoDAO.updateEstado).toHaveBeenCalledWith(1, 'completado');
      expect(result).toEqual({
        success: true,
        pago: mockPagoActualizado,
        transaccion: mockTransaccion,
        message: 'Pago procesado exitosamente'
      });
    });

    it('debería fallar si pago no existe', async () => {
      mockPagoDAO.findById.mockResolvedValue(null);

      await expect(pagoService.procesarPago(999, 'paypal')).rejects.toThrow(NotFoundError);
      await expect(pagoService.procesarPago(999, 'paypal')).rejects.toThrow('Pago no encontrado');
    });

    it('debería fallar si pago ya fue procesado', async () => {
      const pagoProcesado = { ...mockPago, estado: 'completado' };
      mockPagoDAO.findById.mockResolvedValue(pagoProcesado);

      await expect(pagoService.procesarPago(1, 'paypal')).rejects.toThrow(ValidationError);
      await expect(pagoService.procesarPago(1, 'paypal')).rejects.toThrow('El pago ya ha sido procesado');
    });

    it('debería marcar como cancelado si falla el procesamiento', async () => {
      const mockTransaccion = {
        success: false,
        error: 'Payment failed'
      };
      const mockPagoCancelado = { ...mockPago, estado: 'cancelado' };

      mockPagoDAO.findById.mockResolvedValue(mockPago);
      mockPaymentService.processPayment.mockResolvedValue(mockTransaccion);
      mockPagoDAO.updateEstado.mockResolvedValue(mockPagoCancelado);
      mockPagoDAO.findById.mockResolvedValueOnce(mockPago).mockResolvedValueOnce(mockPagoCancelado);

      await expect(pagoService.procesarPago(1, 'paypal')).rejects.toThrow(PaymentProviderError);
      expect(mockPagoDAO.updateEstado).toHaveBeenCalledWith(1, 'cancelado');
    });
  });

  describe('obtenerPagos', () => {
    it('debería obtener pagos exitosamente', async () => {
      const mockPagos = [
        { id: 1, concepto: 'Inscripción' },
        { id: 2, concepto: 'Colegiatura' }
      ];
      const filtros = { estado: 'pendiente' };

      mockPagoDAO.findAll.mockResolvedValue(mockPagos);

      const result = await pagoService.obtenerPagos(filtros);

      expect(mockPagoDAO.findAll).toHaveBeenCalledWith(filtros);
      expect(result).toEqual({
        success: true,
        pagos: mockPagos,
        total: 2
      });
    });

    it('debería propagar errores de base de datos', async () => {
      mockPagoDAO.findAll.mockRejectedValue(new Error('Database error'));

      await expect(pagoService.obtenerPagos()).rejects.toThrow('Database error');
    });
  });

  describe('obtenerPagosPorUsuario', () => {
    it('debería obtener pagos por usuario exitosamente', async () => {
      const mockUsuario = { id: 1, nombre: 'Ana García' };
      const mockPagos = [{ id: 1, usuario_id: 1, concepto: 'Inscripción' }];

      mockUsuarioDAO.findById.mockResolvedValue(mockUsuario);
      mockPagoDAO.getPagosPorUsuario.mockResolvedValue(mockPagos);

      const result = await pagoService.obtenerPagosPorUsuario(1);

      expect(mockUsuarioDAO.findById).toHaveBeenCalledWith(1);
      expect(mockPagoDAO.getPagosPorUsuario).toHaveBeenCalledWith(1);
      expect(result).toEqual({
        success: true,
        usuario: mockUsuario,
        pagos: mockPagos,
        total: 1
      });
    });

    it('debería fallar si usuario no existe', async () => {
      mockUsuarioDAO.findById.mockResolvedValue(null);

      await expect(pagoService.obtenerPagosPorUsuario(999)).rejects.toThrow(NotFoundError);
      await expect(pagoService.obtenerPagosPorUsuario(999)).rejects.toThrow('Usuario no encontrado');
    });
  });

  describe('actualizarEstadoPago', () => {
    it('debería actualizar estado exitosamente', async () => {
      const mockPago = { id: 1, estado: 'pendiente' };
      const mockPagoActualizado = { id: 1, estado: 'completado' };

      mockPagoDAO.findById.mockResolvedValue(mockPago);
      mockPagoDAO.updateEstado.mockResolvedValue(mockPagoActualizado);

      const result = await pagoService.actualizarEstadoPago(1, 'completado');

      expect(mockPagoDAO.findById).toHaveBeenCalledWith(1);
      expect(mockPagoDAO.updateEstado).toHaveBeenCalledWith(1, 'completado');
      expect(result).toEqual({
        success: true,
        pago: mockPagoActualizado,
        message: 'Estado actualizado exitosamente'
      });
    });

    it('debería fallar si pago no existe', async () => {
      mockPagoDAO.findById.mockResolvedValue(null);

      await expect(pagoService.actualizarEstadoPago(999, 'completado')).rejects.toThrow(NotFoundError);
      await expect(pagoService.actualizarEstadoPago(999, 'completado')).rejects.toThrow('Pago no encontrado');
    });
  });

  describe('obtenerEstadisticas', () => {
    it('debería obtener estadísticas exitosamente', async () => {
      const mockStatsPagos = {
        total_pagos: 100,
        pagos_completados: 80,
        monto_total_completado: 150000
      };
      const mockStatsUsuarios = {
        total_usuarios: 50,
        total_carreras: 10
      };

      mockPagoDAO.getEstadisticas.mockResolvedValue(mockStatsPagos);
      mockUsuarioDAO.getEstadisticas.mockResolvedValue(mockStatsUsuarios);

      const result = await pagoService.obtenerEstadisticas();

      expect(result).toEqual({
        success: true,
        estadisticas: {
          pagos: mockStatsPagos,
          usuarios: mockStatsUsuarios,
          proveedoresDisponibles: ['paypal', 'stripe']
        }
      });
    });
  });

  describe('cancelarPago', () => {
    const mockPago = {
      id: 1,
      estado: 'pendiente',
      metadata: JSON.stringify({
        transactionId: 'paypal_123'
      })
    };

    it('debería cancelar pago exitosamente', async () => {
      const mockCancelacion = { success: true };
      const mockPagoCancelado = { ...mockPago, estado: 'cancelado' };

      mockPagoDAO.findById.mockResolvedValue(mockPago);
      mockPaymentService.cancelPayment.mockResolvedValue(mockCancelacion);
      mockPagoDAO.updateEstado.mockResolvedValue(mockPagoCancelado);
      mockPagoDAO.findById.mockResolvedValueOnce(mockPago).mockResolvedValueOnce(mockPagoCancelado);

      const result = await pagoService.cancelarPago(1, 'paypal');

      expect(mockPaymentService.cancelPayment).toHaveBeenCalledWith('paypal', 'paypal_123');
      expect(mockPagoDAO.updateEstado).toHaveBeenCalledWith(1, 'cancelado');
      expect(result).toEqual({
        success: true,
        pago: mockPagoCancelado,
        cancelacionProveedor: mockCancelacion,
        message: 'Pago cancelado exitosamente'
      });
    });

    it('debería fallar si pago no existe', async () => {
      mockPagoDAO.findById.mockResolvedValue(null);

      await expect(pagoService.cancelarPago(999, 'paypal')).rejects.toThrow(NotFoundError);
      await expect(pagoService.cancelarPago(999, 'paypal')).rejects.toThrow('Pago no encontrado');
    });

    it('debería fallar si pago ya está cancelado', async () => {
      const pagoCancelado = { ...mockPago, estado: 'cancelado' };
      mockPagoDAO.findById.mockResolvedValue(pagoCancelado);

      await expect(pagoService.cancelarPago(1, 'paypal')).rejects.toThrow(ValidationError);
      await expect(pagoService.cancelarPago(1, 'paypal')).rejects.toThrow('El pago ya está cancelado');
    });

    it('debería continuar con cancelación local aunque falle en proveedor', async () => {
      const mockPagoCancelado = { ...mockPago, estado: 'cancelado' };

      mockPagoDAO.findById.mockResolvedValue(mockPago);
      mockPaymentService.cancelPayment.mockRejectedValue(new Error('Provider error'));
      mockPagoDAO.updateEstado.mockResolvedValue(mockPagoCancelado);
      mockPagoDAO.findById.mockResolvedValueOnce(mockPago).mockResolvedValueOnce(mockPagoCancelado);

      const result = await pagoService.cancelarPago(1, 'paypal');

      expect(mockPagoDAO.updateEstado).toHaveBeenCalledWith(1, 'cancelado');
      expect(result.success).toBe(true);
      expect(result.warning).toBe('Cancelación en proveedor falló: Provider error');
    });
  });
});
