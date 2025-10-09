# Diagrama UML - Patrón Builder

## PagoBuilder Pattern

El patrón Builder permite construir objetos complejos paso a paso de manera fluida.

```mermaid
classDiagram
    class PagoBuilder {
        -pago: Object
        +constructor()
        +reset() PagoBuilder
        +setUsuario(usuarioId) PagoBuilder
        +setConcepto(concepto) PagoBuilder
        +setMonto(monto) PagoBuilder
        +setEstado(estado) PagoBuilder
        +setReferencia(referencia) PagoBuilder
        +setMetadata(metadata) PagoBuilder
        +crearPagoInscripcion(usuarioId, monto, semestre) PagoBuilder
        +crearPagoColegiatura(usuarioId, monto, mes) PagoBuilder
        +build() Object
    }

    class PagoBuilderDirector {
        -builder: PagoBuilder
        +constructor(builder)
        +construirPagoInscripcionCompleto(usuarioId, monto, semestre, descuentos) Object
    }

    class Pago {
        +id: number
        +usuario_id: number
        +concepto: string
        +monto: number
        +estado: string
        +referencia: string
        +metadata: Object
        +fecha_creacion: Date
    }

    PagoBuilderDirector --> PagoBuilder : usa
    PagoBuilder --> Pago : construye
```

## Ventajas del Patrón

1. **Fluent Interface**: Permite encadenar métodos para mayor legibilidad
2. **Validación Gradual**: Valida datos paso a paso antes de construir el objeto
3. **Inmutabilidad**: El método `build()` retorna una copia del objeto
4. **Director**: Permite pre-configurar construcciones complejas

## Ejemplo de Uso

```javascript
// Construcción fluida
const pago = new PagoBuilder()
  .setUsuario(1)
  .setConcepto('Inscripción')
  .setMonto(2000)
  .setEstado('pendiente')
  .build();

// Usando el director
const director = new PagoBuilderDirector();
const pagoCompleto = director.construirPagoInscripcionCompleto(
  1, 2000, '2024-1', [100, 50]
);
```

## Casos de Uso

- Crear pagos de inscripción con descuentos variables
- Crear pagos de colegiatura con diferentes configuraciones
- Construir pagos personalizados con metadata específica

