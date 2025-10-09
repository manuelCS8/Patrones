# ADR 001: Implementación del Patrón Builder para Construcción de Pagos

## Estado
Aceptado

## Contexto
El sistema requiere crear objetos de pago complejos con múltiples campos opcionales y validaciones. Los pagos pueden ser de diferentes tipos (inscripción, colegiatura, personalizado) con configuraciones y metadata variables. La construcción directa mediante constructores se vuelve confusa y propensa a errores.

## Decisión
Implementar el patrón Builder con las siguientes características:

1. **Fluent Interface**: Métodos que retornan `this` para encadenar llamadas
2. **Validación Gradual**: Validar cada campo al momento de configurarlo
3. **Métodos Especializados**: `crearPagoInscripcion()`, `crearPagoColegiatura()`
4. **Director Pattern**: `PagoBuilderDirector` para construcciones complejas predefinidas
5. **Inmutabilidad**: El método `build()` retorna una copia del objeto

### Implementación
```javascript
const pago = new PagoBuilder()
  .setUsuario(1)
  .setConcepto('Inscripción')
  .setMonto(2000)
  .setEstado('pendiente')
  .setMetadata({ tipo: 'inscripcion', semestre: '2024-1' })
  .build();
```

## Consecuencias

### Positivas
- ✅ **Legibilidad**: Código más expresivo y fácil de entender
- ✅ **Validación Temprana**: Errores detectados antes de construir el objeto
- ✅ **Flexibilidad**: Fácil agregar nuevos campos o configuraciones
- ✅ **Reutilización**: Director permite reutilizar construcciones complejas
- ✅ **Testing**: Fácil crear objetos de prueba con diferentes configuraciones

### Negativas
- ⚠️ **Complejidad Adicional**: Más código que un constructor simple
- ⚠️ **Overhead**: Ligero overhead de memoria por el objeto builder intermedio

### Neutrales
- ℹ️ Requiere aprender la API del builder
- ℹ️ El director es opcional, puede usarse el builder directamente

## Alternativas Consideradas

1. **Constructor con Objeto de Configuración**
   - Pros: Más simple
   - Contras: No valida gradualmente, menos expresivo

2. **Factory Methods**
   - Pros: Más simple para casos predefinidos
   - Contras: Menos flexible para casos personalizados

3. **Múltiples Constructores**
   - Pros: Estándar en algunos lenguajes
   - Contras: JavaScript no soporta sobrecarga de constructores

## Referencias
- GoF Design Patterns: Builder Pattern
- Joshua Bloch's Effective Java: Item 2 - Consider a builder when faced with many constructor parameters

