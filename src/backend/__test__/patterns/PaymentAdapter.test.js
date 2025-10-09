/**
 * Pruebas unitarias para PaymentAdapter Pattern
 * Cobertura completa del patrón Adapter
 */

// Mock para evitar ejecución durante importación
jest.mock('../../patterns/PaymentAdapter', () => {
  const originalModule = jest.requireActual('../../patterns/PaymentAdapter');
  return originalModule;
});

const {
  PaymentProcessor,
  PayPalPaymentSystem,
  StripePaymentSystem,
  PayPalAdapter,
  StripeAdapter,
  PaymentAdapterFactory,
  PaymentService
} = require('../../patterns/PaymentAdapter');

describe('PaymentAdapter Pattern', () => {
  
  describe('PaymentProcessor (Interfaz Base)', () => {
    it('debería ser una clase abstracta', () => {
      const processor = new PaymentProcessor();
      
      expect(() => processor.processPayment()).toThrow('Método processPayment debe ser implementado');
      expect(() => processor.cancelPayment()).toThrow('Método cancelPayment debe ser implementado');
      expect(() => processor.getPaymentStatus()).toThrow('Método getPaymentStatus debe ser implementado');
    });
  });

  describe('PayPalPaymentSystem', () => {
    let paypalSystem;

    beforeEach(() => {
      paypalSystem = new PayPalPaymentSystem('test_key', 'test_secret');
    });

    it('debería inicializar correctamente', () => {
      expect(paypalSystem.apiKey).toBe('test_key');
      expect(paypalSystem.secret).toBe('test_secret');
      expect(paypalSystem.baseUrl).toBe('https://api.paypal.com/v1');
    });

    it('debería crear pago correctamente', async () => {
      const result = await paypalSystem.createPayment(100, 'MXN', 'Test payment');
      
      expect(result).toMatchObject({
        id: expect.stringMatching(/^paypal_\d+$/),
        status: 'created',
        amount: 100,
        currency: 'MXN',
        description: 'Test payment',
        links: expect.any(Array)
      });
      expect(result.links[0]).toMatchObject({
        rel: 'approval_url',
        href: 'https://paypal.com/approve'
      });
    });

    it('debería ejecutar pago correctamente', async () => {
      const paymentId = 'paypal_123456';
      const result = await paypalSystem.executePayment(paymentId);
      
      expect(result).toMatchObject({
        id: paymentId,
        status: 'completed',
        executed_at: expect.any(Date)
      });
    });

    it('debería cancelar pago correctamente', async () => {
      const paymentId = 'paypal_123456';
      const result = await paypalSystem.voidPayment(paymentId);
      
      expect(result).toMatchObject({
        id: paymentId,
        status: 'voided',
        voided_at: expect.any(Date)
      });
    });
  });

  describe('StripePaymentSystem', () => {
    let stripeSystem;

    beforeEach(() => {
      stripeSystem = new StripePaymentSystem('test_key');
    });

    it('debería inicializar correctamente', () => {
      expect(stripeSystem.apiKey).toBe('test_key');
      expect(stripeSystem.baseUrl).toBe('https://api.stripe.com/v1');
    });

    it('debería cargar pago correctamente', async () => {
      const result = await stripeSystem.charge(100, 'MXN', 'Test payment', 'tok_visa');
      
      expect(result).toMatchObject({
        id: expect.stringMatching(/^ch_\d+$/),
        amount: 10000, // 100 * 100 centavos
        currency: 'MXN',
        description: 'Test payment',
        status: 'succeeded',
        created: expect.any(Number)
      });
    });

    it('debería reembolsar pago correctamente', async () => {
      const chargeId = 'ch_123456';
      const result = await stripeSystem.refund(chargeId, 5000);
      
      expect(result).toMatchObject({
        id: expect.stringMatching(/^re_\d+$/),
        charge: chargeId,
        amount: 5000,
        status: 'succeeded',
        created: expect.any(Number)
      });
    });

    it('debería consultar pago correctamente', async () => {
      const chargeId = 'ch_123456';
      const result = await stripeSystem.retrieve(chargeId);
      
      expect(result).toMatchObject({
        id: chargeId,
        status: 'succeeded',
        amount: 100000,
        currency: 'mxn'
      });
    });
  });

  describe('PayPalAdapter', () => {
    let paypalAdapter;
    let mockPayPalSystem;

    beforeEach(() => {
      mockPayPalSystem = {
        createPayment: jest.fn(),
        executePayment: jest.fn()
      };
      paypalAdapter = new PayPalAdapter(mockPayPalSystem);
    });

    it('debería procesar pago exitosamente', async () => {
      const mockPayment = {
        id: 'paypal_123',
        status: 'created'
      };
      const mockExecution = {
        id: 'paypal_123',
        status: 'completed',
        executed_at: new Date()
      };

      mockPayPalSystem.createPayment.mockResolvedValue(mockPayment);
      mockPayPalSystem.executePayment.mockResolvedValue(mockExecution);

      const result = await paypalAdapter.processPayment(100, 'REF-123', 'MXN');

      expect(result).toMatchObject({
        success: true,
        transactionId: 'paypal_123',
        reference: 'REF-123',
        amount: 100,
        currency: 'MXN',
        status: 'completed',
        provider: 'paypal'
      });
      expect(mockPayPalSystem.createPayment).toHaveBeenCalledWith(100, 'MXN', 'Pago UTT - REF-123');
      expect(mockPayPalSystem.executePayment).toHaveBeenCalledWith('paypal_123');
    });

    it('debería manejar error en procesamiento', async () => {
      mockPayPalSystem.createPayment.mockRejectedValue(new Error('Payment failed'));

      const result = await paypalAdapter.processPayment(100, 'REF-123', 'MXN');

      expect(result).toMatchObject({
        success: false,
        error: 'Payment failed',
        provider: 'paypal'
      });
    });

    it('debería cancelar pago exitosamente', async () => {
      const mockVoid = {
        id: 'paypal_123',
        status: 'voided',
        voided_at: new Date()
      };

      mockPayPalSystem.voidPayment = jest.fn().mockResolvedValue(mockVoid);

      const result = await paypalAdapter.cancelPayment('paypal_123');

      expect(result).toMatchObject({
        success: true,
        transactionId: 'paypal_123',
        status: 'cancelled',
        provider: 'paypal'
      });
    });

    it('debería obtener estado de pago', async () => {
      const result = await paypalAdapter.getPaymentStatus('paypal_123');

      expect(result).toMatchObject({
        success: true,
        transactionId: 'paypal_123',
        status: 'completed',
        provider: 'paypal'
      });
    });
  });

  describe('StripeAdapter', () => {
    let stripeAdapter;
    let mockStripeSystem;

    beforeEach(() => {
      mockStripeSystem = {
        charge: jest.fn(),
        refund: jest.fn(),
        retrieve: jest.fn()
      };
      stripeAdapter = new StripeAdapter(mockStripeSystem);
    });

    it('debería procesar pago exitosamente', async () => {
      const mockCharge = {
        id: 'ch_123',
        amount: 10000,
        currency: 'MXN',
        status: 'succeeded'
      };

      mockStripeSystem.charge.mockResolvedValue(mockCharge);

      const result = await stripeAdapter.processPayment(100, 'REF-123', 'MXN');

      expect(result).toMatchObject({
        success: true,
        transactionId: 'ch_123',
        reference: 'REF-123',
        amount: 100, // Convertido de centavos
        currency: 'MXN',
        status: 'succeeded',
        provider: 'stripe'
      });
      expect(mockStripeSystem.charge).toHaveBeenCalledWith(100, 'MXN', 'Pago UTT - REF-123', 'tok_visa');
    });

    it('debería manejar error en procesamiento', async () => {
      mockStripeSystem.charge.mockRejectedValue(new Error('Charge failed'));

      const result = await stripeAdapter.processPayment(100, 'REF-123', 'MXN');

      expect(result).toMatchObject({
        success: false,
        error: 'Charge failed',
        provider: 'stripe'
      });
    });

    it('debería cancelar pago exitosamente', async () => {
      const mockRefund = {
        id: 're_123',
        charge: 'ch_123',
        status: 'succeeded'
      };

      mockStripeSystem.refund.mockResolvedValue(mockRefund);

      const result = await stripeAdapter.cancelPayment('ch_123');

      expect(result).toMatchObject({
        success: true,
        transactionId: 'ch_123',
        status: 'refunded',
        provider: 'stripe'
      });
    });

    it('debería obtener estado de pago exitosamente', async () => {
      const mockCharge = {
        id: 'ch_123',
        status: 'succeeded',
        amount: 10000,
        currency: 'mxn'
      };

      mockStripeSystem.retrieve.mockResolvedValue(mockCharge);

      const result = await stripeAdapter.getPaymentStatus('ch_123');

      expect(result).toMatchObject({
        success: true,
        transactionId: 'ch_123',
        status: 'succeeded',
        provider: 'stripe'
      });
    });
  });

  describe('PaymentAdapterFactory', () => {
    it('debería crear adaptador PayPal correctamente', () => {
      const adapter = PaymentAdapterFactory.createAdapter('paypal', {
        apiKey: 'test_key',
        secret: 'test_secret'
      });

      expect(adapter).toBeInstanceOf(PayPalAdapter);
    });

    it('debería crear adaptador Stripe correctamente', () => {
      const adapter = PaymentAdapterFactory.createAdapter('stripe', {
        apiKey: 'test_key'
      });

      expect(adapter).toBeInstanceOf(StripeAdapter);
    });

    it('debería lanzar error para tipo no soportado', () => {
      expect(() => {
        PaymentAdapterFactory.createAdapter('invalid', {});
      }).toThrow('Tipo de adaptador no soportado: invalid');
    });
  });

  describe('PaymentService', () => {
    let paymentService;
    let mockAdapter;

    beforeEach(() => {
      paymentService = new PaymentService();
      mockAdapter = {
        processPayment: jest.fn(),
        cancelPayment: jest.fn(),
        getPaymentStatus: jest.fn()
      };
    });

    it('debería registrar adaptador correctamente', () => {
      paymentService.registerAdapter('test', mockAdapter);
      expect(paymentService.adapters.get('test')).toBe(mockAdapter);
    });

    it('debería procesar pago con adaptador registrado', async () => {
      const mockResult = {
        success: true,
        transactionId: 'test_123'
      };
      mockAdapter.processPayment.mockResolvedValue(mockResult);

      paymentService.registerAdapter('test', mockAdapter);
      const result = await paymentService.processPayment('test', 100, 'REF-123', 'MXN');

      expect(result).toBe(mockResult);
      expect(mockAdapter.processPayment).toHaveBeenCalledWith(100, 'REF-123', 'MXN');
    });

    it('debería lanzar error para proveedor no registrado', async () => {
      await expect(
        paymentService.processPayment('invalid', 100, 'REF-123', 'MXN')
      ).rejects.toThrow('Proveedor de pago no registrado: invalid');
    });

    it('debería cancelar pago correctamente', async () => {
      const mockResult = { success: true };
      mockAdapter.cancelPayment.mockResolvedValue(mockResult);

      paymentService.registerAdapter('test', mockAdapter);
      const result = await paymentService.cancelPayment('test', 'REF-123');

      expect(result).toBe(mockResult);
      expect(mockAdapter.cancelPayment).toHaveBeenCalledWith('REF-123');
    });

    it('debería obtener estado de pago correctamente', async () => {
      const mockResult = { success: true, status: 'completed' };
      mockAdapter.getPaymentStatus.mockResolvedValue(mockResult);

      paymentService.registerAdapter('test', mockAdapter);
      const result = await paymentService.getPaymentStatus('test', 'REF-123');

      expect(result).toBe(mockResult);
      expect(mockAdapter.getPaymentStatus).toHaveBeenCalledWith('REF-123');
    });

    it('debería listar proveedores disponibles', () => {
      paymentService.registerAdapter('provider1', mockAdapter);
      paymentService.registerAdapter('provider2', mockAdapter);

      const providers = paymentService.getAvailableProviders();
      expect(providers).toEqual(['provider1', 'provider2']);
    });
  });
});
