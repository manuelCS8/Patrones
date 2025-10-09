# Diagrama UML - Patrón Adapter

## PaymentAdapter Pattern

El patrón Adapter permite que interfaces incompatibles trabajen juntas, adaptando diferentes sistemas de pago a una interfaz común.

```mermaid
classDiagram
    class PaymentProcessor {
        <<interface>>
        +processPayment(amount, reference, currency) Promise
        +cancelPayment(reference) Promise
        +getPaymentStatus(reference) Promise
    }

    class PayPalPaymentSystem {
        -apiKey: string
        -secret: string
        +createPayment(amount, description) Object
        +executePayment(paymentId) Object
        +voidPayment(paymentId) Object
    }

    class StripePaymentSystem {
        -apiKey: string
        +charge(amount, description) Object
        +refund(chargeId) Object
        +retrieve(chargeId) Object
    }

    class PayPalAdapter {
        -paypalSystem: PayPalPaymentSystem
        +constructor(apiKey, secret)
        +processPayment(amount, reference, currency) Promise
        +cancelPayment(reference) Promise
        +getPaymentStatus(reference) Promise
    }

    class StripeAdapter {
        -stripeSystem: StripePaymentSystem
        +constructor(apiKey)
        +processPayment(amount, reference, currency) Promise
        +cancelPayment(reference) Promise
        +getPaymentStatus(reference) Promise
    }

    class PaymentAdapterFactory {
        <<static>>
        +createAdapter(provider, config) PaymentProcessor
    }

    class PaymentService {
        -adapters: Map
        +registerProvider(name, adapter)
        +processPayment(provider, amount, reference) Promise
        +cancelPayment(provider, reference) Promise
        +getStatus(provider, reference) Promise
    }

    PaymentProcessor <|.. PayPalAdapter : implements
    PaymentProcessor <|.. StripeAdapter : implements
    PayPalAdapter --> PayPalPaymentSystem : adapta
    StripeAdapter --> StripePaymentSystem : adapta
    PaymentAdapterFactory ..> PayPalAdapter : crea
    PaymentAdapterFactory ..> StripeAdapter : crea
    PaymentService --> PaymentProcessor : usa
```

## Ventajas del Patrón

1. **Desacoplamiento**: Separa la lógica de negocio de los proveedores externos
2. **Extensibilidad**: Fácil agregar nuevos proveedores de pago
3. **Testabilidad**: Permite crear mocks fácilmente
4. **Mantenibilidad**: Cambios en proveedores externos no afectan el código principal

## Ejemplo de Uso

```javascript
// Crear adaptadores manualmente
const paypalAdapter = new PayPalAdapter('apiKey', 'secret');
const stripeAdapter = new StripeAdapter('apiKey');

// Usar el factory
const adapter = PaymentAdapterFactory.createAdapter('paypal', {
  apiKey: 'key',
  secret: 'secret'
});

// Usar el servicio
const service = new PaymentService();
service.registerProvider('paypal', paypalAdapter);
service.registerProvider('stripe', stripeAdapter);

await service.processPayment('paypal', 100, 'REF-123');
```

## Casos de Uso

- Integración con múltiples pasarelas de pago
- Cambiar de proveedor sin modificar código de negocio
- Testing con proveedores mock
- Agregar nuevos proveedores sin afectar código existente

