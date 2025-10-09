# Diagrama UML - Patrón Strategy

## ValidationStrategy Pattern

El patrón Strategy define una familia de algoritmos, encapsula cada uno y los hace intercambiables.

```mermaid
classDiagram
    class ValidationStrategy {
        <<abstract>>
        +validate(data) boolean
        +getErrorMessage() string
    }

    class EmailValidationStrategy {
        +validate(email) boolean
        +getErrorMessage() string
    }

    class MatriculaValidationStrategy {
        +validate(matricula) boolean
        +getErrorMessage() string
        +validateYear(matricula) boolean
        +validateSequence(matricula) boolean
    }

    class MontoValidationStrategy {
        -minAmount: number
        -maxAmount: number
        +constructor(minAmount, maxAmount)
        +validate(monto) boolean
        +getErrorMessage() string
    }

    class NombreValidationStrategy {
        +validate(nombre) boolean
        +getErrorMessage() string
    }

    class CarreraValidationStrategy {
        -carrerasValidas: Array
        +validate(carrera) boolean
        +getErrorMessage() string
        +getValidCarreras() Array
    }

    class ReferenciaValidationStrategy {
        +validate(referencia) boolean
        +getErrorMessage() string
        +generateReference() string
    }

    class ValidationContext {
        -strategies: Map
        +constructor()
        +addStrategy(type, strategy)
        +validate(type, data) Object
        +validateUsuario(usuario) Object
        +validatePago(pago) Object
    }

    class ValidationService {
        <<singleton>>
        -static instance: ValidationService
        -context: ValidationContext
        +static getInstance() ValidationService
        +validate(type, data) Object
        +validateUsuario(usuario) Object
        +validatePago(pago) Object
    }

    ValidationStrategy <|-- EmailValidationStrategy
    ValidationStrategy <|-- MatriculaValidationStrategy
    ValidationStrategy <|-- MontoValidationStrategy
    ValidationStrategy <|-- NombreValidationStrategy
    ValidationStrategy <|-- CarreraValidationStrategy
    ValidationStrategy <|-- ReferenciaValidationStrategy
    ValidationContext --> ValidationStrategy : usa
    ValidationService --> ValidationContext : usa
```

## Ventajas del Patrón

1. **Flexibilidad**: Fácil agregar nuevas validaciones
2. **Reutilización**: Estrategias pueden usarse en diferentes contextos
3. **Separación de Responsabilidades**: Cada estrategia maneja su propia lógica
4. **Testing**: Fácil probar cada estrategia individualmente

## Ejemplo de Uso

```javascript
// Validar con estrategia específica
const emailStrategy = new EmailValidationStrategy();
const isValid = emailStrategy.validate('user@utt.edu.mx');

// Usar el contexto
const context = new ValidationContext();
context.addStrategy('email', new EmailValidationStrategy());
const result = context.validate('email', 'user@utt.edu.mx');

// Usar el servicio singleton
const service = ValidationService.getInstance();
const validation = service.validateUsuario({
  nombre: 'Juan Pérez',
  email: 'juan@utt.edu.mx',
  matricula: '2024001',
  carrera: 'Ingeniería en Software'
});

if (!validation.isValid) {
  console.log(validation.errors);
}
```

## Estrategias Implementadas

- **EmailValidationStrategy**: Valida formato de email
- **MatriculaValidationStrategy**: Valida formato y año de matrícula UTT
- **MontoValidationStrategy**: Valida rangos de montos
- **NombreValidationStrategy**: Valida formato de nombres
- **CarreraValidationStrategy**: Valida carreras existentes
- **ReferenciaValidationStrategy**: Valida y genera referencias de pago

## Casos de Uso

- Validación de formularios de registro
- Validación de datos de pago
- Generación de referencias únicas
- Validación de reglas de negocio específicas

