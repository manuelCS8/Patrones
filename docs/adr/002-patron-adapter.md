# ADR 002: Implementación del Patrón Adapter para Integración de Pasarelas de Pago

## Estado
Aceptado

## Contexto
El sistema necesita integrarse con múltiples proveedores de pago externos (PayPal, Stripe, etc.), cada uno con su propia API y métodos específicos. Sin una capa de abstracción, el código de negocio se acoplaría directamente a las APIs externas, dificultando:
- Cambio de proveedores
- Pruebas unitarias
- Agregar nuevos proveedores
- Mantenimiento del código

## Decisión
Implementar el patrón Adapter con las siguientes características:

1. **Interfaz Común**: `PaymentProcessor` define métodos estándar
2. **Adaptadores Específicos**: `PayPalAdapter`, `StripeAdapter` adaptan cada API
3. **Factory Pattern**: `PaymentAdapterFactory` crea adaptadores según el proveedor
4. **Service Layer**: `PaymentService` maneja múltiples proveedores

### Estructura
```
PaymentProcessor (interfaz)
├── PayPalAdapter → PayPalPaymentSystem
├── StripeAdapter → StripePaymentSystem
└── [Futuros adaptadores]
```

### Implementación
```javascript
// Crear adaptador con factory
const adapter = PaymentAdapterFactory.createAdapter('paypal', config);

// Usar adaptador
await adapter.processPayment(100, 'REF-123', 'MXN');
await adapter.cancelPayment('REF-123');
const status = await adapter.getPaymentStatus('REF-123');
```

## Consecuencias

### Positivas
- ✅ **Desacoplamiento**: Lógica de negocio independiente de proveedores
- ✅ **Extensibilidad**: Agregar nuevos proveedores sin modificar código existente
- ✅ **Testabilidad**: Fácil crear mocks de adaptadores
- ✅ **Mantenibilidad**: Cambios en APIs externas solo afectan al adaptador
- ✅ **Flexibilidad**: Cambiar de proveedor en tiempo de ejecución
- ✅ **Consistencia**: Interfaz uniforme para todos los proveedores

### Negativas
- ⚠️ **Complejidad**: Capa adicional de abstracción
- ⚠️ **Overhead**: Ligero overhead por la capa de adaptación
- ⚠️ **Funcionalidad Específica**: Características únicas de proveedores pueden perderse

### Neutrales
- ℹ️ Requiere mantener adaptadores actualizados con cambios de APIs
- ℹ️ Cada adaptador debe mapearse a la interfaz común

## Alternativas Consideradas

1. **Integración Directa**
   - Pros: Más simple, acceso a todas las características
   - Contras: Alto acoplamiento, difícil de mantener y testear

2. **Strategy Pattern**
   - Pros: Similar al Adapter
   - Contras: Menos semántico para este caso de uso

3. **Wrapper Classes**
   - Pros: Más simple que Adapter completo
   - Contras: No proporciona interfaz común consistente

## Notas de Implementación

### Proveedores Soportados
- **PayPal**: Simulación de API con métodos `createPayment`, `executePayment`, `voidPayment`
- **Stripe**: Simulación de API con métodos `charge`, `refund`, `retrieve`

### Agregar Nuevo Proveedor
```javascript
// 1. Crear sistema externo
class NewProviderSystem { ... }

// 2. Crear adaptador
class NewProviderAdapter extends PaymentProcessor { ... }

// 3. Registrar en factory
PaymentAdapterFactory.createAdapter('newprovider', config);
```

## Referencias
- GoF Design Patterns: Adapter Pattern
- Martin Fowler's Patterns of Enterprise Application Architecture: Gateway Pattern

