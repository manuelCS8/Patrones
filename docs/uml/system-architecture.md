# Arquitectura del Sistema - Vista General

## Diagrama de Componentes

```mermaid
graph TB
    subgraph "Capa de Presentación"
        Frontend[React Frontend]
    end

    subgraph "Capa de API"
        API[Express API]
        Routes[Routes]
    end

    subgraph "Capa de Servicios"
        PagoService[PagoService]
        ValidationService[ValidationService - Singleton]
    end

    subgraph "Capa de Patrones"
        Builder[PagoBuilder Pattern]
        Adapter[PaymentAdapter Pattern]
        Strategy[ValidationStrategy Pattern]
        DAO[DAO Pattern]
    end

    subgraph "Capa de Datos"
        Database[(SQLite/PostgreSQL)]
    end

    subgraph "Sistemas Externos"
        PayPal[PayPal API]
        Stripe[Stripe API]
    end

    Frontend --> API
    API --> Routes
    Routes --> PagoService
    PagoService --> Builder
    PagoService --> Adapter
    PagoService --> DAO
    DAO --> Strategy
    DAO --> Database
    Adapter --> PayPal
    Adapter --> Stripe
```

## Flujo de Procesamiento de Pago

```mermaid
sequenceDiagram
    participant Client as Cliente
    participant API as API REST
    participant Service as PagoService
    participant Builder as PagoBuilder
    participant Validator as ValidationStrategy
    participant DAO as PagoDAO
    participant Adapter as PaymentAdapter
    participant DB as Database
    participant External as Sistema Externo

    Client->>API: POST /api/pagos
    API->>Service: crearPago(data)
    Service->>Builder: new PagoBuilder()
    Service->>Builder: setUsuario(id)
    Service->>Builder: setConcepto(concepto)
    Service->>Builder: setMonto(monto)
    Service->>Builder: build()
    Builder->>Validator: validate(data)
    Validator-->>Builder: validation result
    Builder-->>Service: pago object
    Service->>DAO: create(pago)
    DAO->>DB: INSERT INTO pagos
    DB-->>DAO: pago creado
    DAO-->>Service: pago persistido
    Service->>Adapter: processPayment(pago)
    Adapter->>External: API call
    External-->>Adapter: payment response
    Adapter-->>Service: resultado
    Service->>DAO: updateEstado(id, 'completado')
    DAO->>DB: UPDATE pagos
    Service-->>API: pago procesado
    API-->>Client: 200 OK
```

## Relación entre Patrones

### Builder + Strategy
El **PagoBuilder** utiliza **ValidationStrategy** para validar cada campo antes de construir el objeto final.

```javascript
// Builder valida usando Strategy
builder.setMonto(monto)
  .setConcepto(concepto)
  .build(); // Internamente valida con Strategy
```

### Service + Adapter
El **PagoService** utiliza **PaymentAdapter** para procesar pagos con diferentes proveedores.

```javascript
// Service usa Adapter
const adapter = this.paymentAdapters.get(provider);
await adapter.processPayment(amount, reference);
```

### DAO + Strategy
El **DAO** utiliza **ValidationStrategy** para validar datos antes de persistirlos.

```javascript
// DAO valida antes de crear
const validation = this.validationService.validateUsuario(data);
if (!validation.isValid) {
  throw new Error(validation.errors.join(', '));
}
```

### Service + Builder + DAO
El **PagoService** orquesta el **Builder** para crear objetos y el **DAO** para persistirlos.

```javascript
// Service coordina Builder y DAO
const pago = builder.setUsuario(id).setMonto(monto).build();
const pagoPersistido = await this.pagoDAO.create(pago);
```

## Patrones Adicionales Identificados

### Factory Pattern
- **DAOFactory**: Crea instancias de DAOs
- **PaymentAdapterFactory**: Crea adaptadores de pago
- **UserFactory**: Crea usuarios y pagos (patrón existente)

### Singleton Pattern
- **ValidationService**: Una única instancia global
- Asegura consistencia en validaciones

### Observer Pattern (Existente)
- Sistema de notificaciones para cambios de estado
- No modificado en esta implementación

## Decisiones de Arquitectura

1. **Separación en Capas**: Separar presentación, lógica y datos
2. **Inyección de Dependencias**: DAOs reciben database en constructor
3. **Validación Centralizada**: ValidationService como singleton
4. **Abstracción de Pagos**: Adapter para múltiples proveedores
5. **Construcción Fluida**: Builder para objetos complejos

## Beneficios de la Arquitectura

- ✅ **Mantenibilidad**: Código organizado y fácil de entender
- ✅ **Testabilidad**: Cada componente puede probarse independientemente
- ✅ **Extensibilidad**: Fácil agregar nuevos proveedores y validaciones
- ✅ **Reutilización**: Patrones pueden usarse en diferentes contextos
- ✅ **Escalabilidad**: Arquitectura preparada para crecer

