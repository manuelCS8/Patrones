/**
 * Adapter Pattern - Patrón Estructural
 * Permite que interfaces incompatibles trabajen juntas
 * Útil para integrar diferentes sistemas de pago
 */

// Interfaz objetivo (lo que espera nuestro sistema)
class PaymentProcessor {
  constructor() {
    this.amount = 0;
    this.reference = '';
    this.currency = 'MXN';
  }

  async processPayment(amount, reference, currency = 'MXN') {
    throw new Error('Método processPayment debe ser implementado');
  }

  async cancelPayment(reference) {
    throw new Error('Método cancelPayment debe ser implementado');
  }

  async getPaymentStatus(reference) {
    throw new Error('Método getPaymentStatus debe ser implementado');
  }
}

// Sistema de pago externo 1: PayPal (simulado)
/* eslint-disable no-console */
class PayPalPaymentSystem {
  constructor(apiKey, secret) {
    this.apiKey = apiKey;
    this.secret = secret;
    this.baseUrl = 'https://api.paypal.com/v1';
  }

  async createPayment(amount, currency, description) {
    // Simulación de llamada a PayPal
    console.log(`PayPal: Creando pago de ${amount} ${currency} - ${description}`);
    
    return {
      id: `paypal_${Date.now()}`,
      status: 'created',
      amount: amount,
      currency: currency,
      description: description,
      links: [
        { rel: 'approval_url', href: 'https://paypal.com/approve' }
      ]
    };
  }

  async executePayment(paymentId) {
    console.log(`PayPal: Ejecutando pago ${paymentId}`);
    return {
      id: paymentId,
      status: 'completed',
      executed_at: new Date()
    };
  }

  async voidPayment(paymentId) {
    console.log(`PayPal: Cancelando pago ${paymentId}`);
    return {
      id: paymentId,
      status: 'voided',
      voided_at: new Date()
    };
  }
}

// Sistema de pago externo 2: Stripe (simulado)
class StripePaymentSystem {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.baseUrl = 'https://api.stripe.com/v1';
  }

  async charge(amount, currency, description, source) {
    // Simulación de llamada a Stripe
    console.log(`Stripe: Cargando ${amount} ${currency} - ${description}`);
    
    return {
      id: `ch_${Date.now()}`,
      amount: amount * 100, // Stripe usa centavos
      currency: currency,
      description: description,
      status: 'succeeded',
      created: Math.floor(Date.now() / 1000)
    };
  }

  async refund(chargeId, amount = null) {
    console.log(`Stripe: Reembolsando ${chargeId}`);
    return {
      id: `re_${Date.now()}`,
      charge: chargeId,
      amount: amount,
      status: 'succeeded',
      created: Math.floor(Date.now() / 1000)
    };
  }

  async retrieve(chargeId) {
    console.log(`Stripe: Consultando ${chargeId}`);
    return {
      id: chargeId,
      status: 'succeeded',
      amount: 100000, // 1000 MXN en centavos
      currency: 'mxn'
    };
  }
}

/* eslint-enable no-console */

// Adaptador para PayPal
class PayPalAdapter extends PaymentProcessor {
  constructor(paypalSystem) {
    super();
    this.paypal = paypalSystem;
  }

  async processPayment(amount, reference, currency = 'MXN') {
    try {
      const payment = await this.paypal.createPayment(
        amount, 
        currency, 
        `Pago UTT - ${reference}`
      );
      
      // Simular ejecución automática para el demo
      const result = await this.paypal.executePayment(payment.id);
      
      return {
        success: true,
        transactionId: payment.id,
        reference: reference,
        amount: amount,
        currency: currency,
        status: 'completed',
        provider: 'paypal',
        data: result
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        provider: 'paypal'
      };
    }
  }

  async cancelPayment(reference) {
    try {
      const result = await this.paypal.voidPayment(reference);
      return {
        success: true,
        transactionId: reference,
        status: 'cancelled',
        provider: 'paypal',
        data: result
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        provider: 'paypal'
      };
    }
  }

  async getPaymentStatus(reference) {
    // PayPal no tiene un método directo, simulamos
    return {
      success: true,
      transactionId: reference,
      status: 'completed',
      provider: 'paypal'
    };
  }
}

// Adaptador para Stripe
class StripeAdapter extends PaymentProcessor {
  constructor(stripeSystem) {
    super();
    this.stripe = stripeSystem;
  }

  async processPayment(amount, reference, currency = 'MXN') {
    try {
      const charge = await this.stripe.charge(
        amount,
        currency,
        `Pago UTT - ${reference}`,
        'tok_visa' // Token simulado
      );
      
      return {
        success: true,
        transactionId: charge.id,
        reference: reference,
        amount: charge.amount / 100, // Convertir de centavos
        currency: currency,
        status: charge.status,
        provider: 'stripe',
        data: charge
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        provider: 'stripe'
      };
    }
  }

  async cancelPayment(reference) {
    try {
      const refund = await this.stripe.refund(reference);
      return {
        success: true,
        transactionId: reference,
        status: 'refunded',
        provider: 'stripe',
        data: refund
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        provider: 'stripe'
      };
    }
  }

  async getPaymentStatus(reference) {
    try {
      const charge = await this.stripe.retrieve(reference);
      return {
        success: true,
        transactionId: reference,
        status: charge.status,
        provider: 'stripe',
        data: charge
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        provider: 'stripe'
      };
    }
  }
}

// Factory para crear adaptadores
class PaymentAdapterFactory {
  static createAdapter(type, config) {
    switch (type.toLowerCase()) {
    case 'paypal':
      const paypalSystem = new PayPalPaymentSystem(config.apiKey, config.secret);
      return new PayPalAdapter(paypalSystem);
      
    case 'stripe':
      const stripeSystem = new StripePaymentSystem(config.apiKey);
      return new StripeAdapter(stripeSystem);
      
    default:
      throw new Error(`Tipo de adaptador no soportado: ${type}`);
    }
  }
}

// Servicio de pagos que usa los adaptadores
class PaymentService {
  constructor() {
    this.adapters = new Map();
  }

  registerAdapter(name, adapter) {
    this.adapters.set(name, adapter);
  }

  async processPayment(provider, amount, reference, currency = 'MXN') {
    const adapter = this.adapters.get(provider);
    if (!adapter) {
      throw new Error(`Proveedor de pago no registrado: ${provider}`);
    }
    
    return await adapter.processPayment(amount, reference, currency);
  }

  async cancelPayment(provider, reference) {
    const adapter = this.adapters.get(provider);
    if (!adapter) {
      throw new Error(`Proveedor de pago no registrado: ${provider}`);
    }
    
    return await adapter.cancelPayment(reference);
  }

  async getPaymentStatus(provider, reference) {
    const adapter = this.adapters.get(provider);
    if (!adapter) {
      throw new Error(`Proveedor de pago no registrado: ${provider}`);
    }
    
    return await adapter.getPaymentStatus(reference);
  }

  getAvailableProviders() {
    return Array.from(this.adapters.keys());
  }
}

module.exports = {
  PaymentProcessor,
  PayPalPaymentSystem,
  StripePaymentSystem,
  PayPalAdapter,
  StripeAdapter,
  PaymentAdapterFactory,
  PaymentService
};
