# ADR 003: Implementación del Patrón Strategy para Validación de Datos

## Estado
Aceptado

## Contexto
El sistema requiere validar diferentes tipos de datos (emails, matrículas, montos, nombres, etc.) con reglas específicas para cada tipo. Las validaciones deben ser:
- Reutilizables en diferentes partes del sistema
- Fáciles de agregar/modificar
- Testeables independientemente
- Consistentes en toda la aplicación

Validar directamente en cada componente lleva a:
- Duplicación de código
- Inconsistencias entre validaciones
- Difícil mantenimiento
- Difícil testing

## Decisión
Implementar el patrón Strategy para validación con las siguientes características:

1. **Clase Base Abstracta**: `ValidationStrategy` define interfaz común
2. **Estrategias Específicas**: Una clase por tipo de validación
3. **Context Pattern**: `ValidationContext` maneja colección de estrategias
4. **Singleton Service**: `ValidationService` provee acceso global

### Jerarquía de Estrategias
```
ValidationStrategy (base)
├── EmailValidationStrategy
├── MatriculaValidationStrategy
├── MontoValidationStrategy
├── NombreValidationStrategy
├── CarreraValidationStrategy
└── ReferenciaValidationStrategy
```

### Implementación
```javascript
// Uso directo
const strategy = new EmailValidationStrategy();
const isValid = strategy.validate('user@utt.edu.mx');

// Uso con contexto
const context = new ValidationContext();
const result = context.validate('email', 'user@utt.edu.mx');

// Uso con servicio singleton
const service = ValidationService.getInstance();
const validation = service.validateUsuario(usuario);
```

## Consecuencias

### Positivas
- ✅ **Reutilización**: Estrategias usables en cualquier parte del sistema
- ✅ **Extensibilidad**: Agregar nuevas validaciones sin modificar código existente
- ✅ **Testabilidad**: Cada estrategia es independiente y testeable
- ✅ **Mantenibilidad**: Cambios en validaciones aislados
- ✅ **Consistencia**: Una sola implementación por tipo de validación
- ✅ **Flexibilidad**: Validaciones parametrizables (ej: MontoValidationStrategy)

### Negativas
- ⚠️ **Proliferación de Clases**: Muchas clases pequeñas
- ⚠️ **Overhead**: Ligero overhead por la indirección

### Neutrales
- ℹ️ Requiere conocer qué estrategia usar para cada tipo
- ℹ️ ValidationContext centraliza el mapeo tipo → estrategia

## Estrategias Implementadas

### EmailValidationStrategy
- Valida formato de email con regex mejorado
- Detecta emails inválidos como puntos dobles, sin dominio, etc.

### MatriculaValidationStrategy
- Formato: YYYYNNN (ej: 2024001)
- Valida año (2023-2025)
- Valida secuencia (001-999)
- Reglas especiales para año 2023 (100-999)

### MontoValidationStrategy
- Valida rangos configurables (default: 1-50000)
- Rechaza montos negativos y zero
- Valida tipo numérico

### NombreValidationStrategy
- Longitud mínima 3 caracteres
- Solo letras y espacios
- Mínimo 2 palabras

### CarreraValidationStrategy
- Lista de carreras válidas de la UTT
- Normalización de mayúsculas/minúsculas

### ReferenciaValidationStrategy
- Formato: PAY-TIMESTAMP-RANDOM
- Genera referencias únicas
- Valida formato existente

## Alternativas Consideradas

1. **Funciones de Validación**
   - Pros: Más simple
   - Contras: Menos organizado, difícil de extender

2. **Validación en Modelos**
   - Pros: Acoplado al modelo
   - Contras: No reutilizable, difícil de testear

3. **Librería Externa (Joi, Yup)**
   - Pros: Funcionalidad completa
   - Contras: Dependencia externa, menos control

## Notas de Implementación

### Agregar Nueva Estrategia
```javascript
// 1. Crear estrategia
class NewValidationStrategy extends ValidationStrategy {
  validate(data) {
    // Lógica de validación
    return true/false;
  }
  
  getErrorMessage() {
    return 'Mensaje de error';
  }
}

// 2. Registrar en contexto
context.addStrategy('newtype', new NewValidationStrategy());
```

### Validación Compuesta
```javascript
const validation = service.validateUsuario({
  nombre: 'Juan Pérez',
  email: 'juan@utt.edu.mx',
  matricula: '2024001',
  carrera: 'Ingeniería en Software'
});

if (!validation.isValid) {
  console.log(validation.errors); // Array de errores
}
```

## Referencias
- GoF Design Patterns: Strategy Pattern
- Martin Fowler's Refactoring: Replace Conditional with Polymorphism
- Clean Code: Replace Conditional Logic with Strategy

