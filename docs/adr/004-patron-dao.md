# ADR 004: Implementación del Patrón DAO para Abstracción de Datos

## Estado
Aceptado

## Contexto
El sistema necesita persistir datos de usuarios y pagos. La lógica de acceso a datos debe estar separada de la lógica de negocio para:
- Facilitar cambios de base de datos (PostgreSQL → SQLite)
- Permitir testing sin base de datos real
- Centralizar consultas y operaciones CRUD
- Mantener lógica de negocio independiente de detalles de persistencia

Sin esta separación:
- Lógica de BD se mezcla con lógica de negocio
- Difícil testear sin BD real
- Cambios en BD requieren modificar múltiples archivos
- Duplicación de consultas SQL

## Decisión
Implementar el patrón DAO (Data Access Object) con las siguientes características:

1. **Clase Base Abstracta**: `BaseDAO` define operaciones CRUD comunes
2. **DAOs Específicos**: `UsuarioDAO`, `PagoDAO` implementan lógica específica
3. **Factory Pattern**: `DAOFactory` crea instancias de DAOs
4. **Validación Integrada**: DAOs usan `ValidationService` antes de persistir
5. **Métodos de Dominio**: Cada DAO incluye métodos específicos del negocio

### Jerarquía de DAOs
```
BaseDAO (abstracto)
├── UsuarioDAO
│   ├── Métodos CRUD
│   └── Métodos específicos (findByEmail, findByMatricula, etc.)
└── PagoDAO
    ├── Métodos CRUD
    └── Métodos específicos (updateEstado, getPagosPorUsuario, etc.)
```

### Implementación
```javascript
// Crear con factory
const usuarioDAO = DAOFactory.createUsuarioDAO(database);
const pagoDAO = DAOFactory.createPagoDAO(database);

// Operaciones CRUD
const usuario = await usuarioDAO.create(data);
const usuarioEncontrado = await usuarioDAO.findById(1);
const usuarios = await usuarioDAO.findAll({ carrera: 'Ingeniería' });
const actualizado = await usuarioDAO.update(1, { nombre: 'Nuevo Nombre' });
await usuarioDAO.delete(1);

// Métodos específicos
const porEmail = await usuarioDAO.findByEmail('user@utt.edu.mx');
const estadisticas = await usuarioDAO.getEstadisticas();
```

## Consecuencias

### Positivas
- ✅ **Separación de Responsabilidades**: Lógica de BD vs lógica de negocio
- ✅ **Abstracción**: Oculta detalles de implementación de BD
- ✅ **Reutilización**: DAOs usables desde múltiples servicios
- ✅ **Testabilidad**: Fácil crear mocks para pruebas
- ✅ **Mantenibilidad**: Cambios en BD localizados en DAOs
- ✅ **Flexibilidad**: Fácil cambiar de BD sin afectar negocio
- ✅ **Validación Centralizada**: Integración con ValidationService

### Negativas
- ⚠️ **Complejidad Adicional**: Capa extra de abstracción
- ⚠️ **Overhead**: Ligero overhead por la capa DAO
- ⚠️ **Anemia del Modelo**: Modelos pueden volverse "anémicos" (solo datos)

### Neutrales
- ℹ️ Requiere mantener consistencia entre DAOs y esquema de BD
- ℹ️ Cada DAO debe implementar todos los métodos de BaseDAO

## Métodos Implementados

### BaseDAO (Abstracto)
- `create(data)`: Crear registro
- `findById(id)`: Buscar por ID
- `findAll(options)`: Listar con filtros
- `update(id, data)`: Actualizar registro
- `delete(id)`: Eliminar registro

### UsuarioDAO
**CRUD + Métodos específicos:**
- `findByEmail(email)`: Buscar por email
- `findByMatricula(matricula)`: Buscar por matrícula
- `findByCarrera(carrera)`: Listar por carrera
- `getEstadisticas()`: Estadísticas de usuarios
- `getUsuariosPorCarrera()`: Conteo por carrera

**Validaciones:**
- Valida datos antes de crear
- Detecta emails/matrículas duplicadas
- Valida datos en actualizaciones

### PagoDAO
**CRUD + Métodos específicos:**
- `updateEstado(id, estado)`: Actualizar estado de pago
- `getPagosPorUsuario(usuarioId)`: Pagos de un usuario
- `getEstadisticas()`: Estadísticas de pagos (total, completados, etc.)

**Características:**
- Joins automáticos con tabla usuarios
- Filtros avanzados (estado, fecha, usuario)
- Validación de estados válidos

## Alternativas Consideradas

1. **ORM (Sequelize, TypeORM)**
   - Pros: Más funcionalidad, migraciones automáticas
   - Contras: Dependencia pesada, curva de aprendizaje, overhead

2. **Query Builder (Knex.js)**
   - Pros: Más flexible que ORM, menos boilerplate
   - Contras: Aún dependencia externa, menos control

3. **Modelo Active Record**
   - Pros: Modelo contiene lógica de persistencia
   - Contras: Viola SRP, difícil testear

4. **Repository Pattern**
   - Pros: Similar a DAO, más orientado a DDD
   - Contras: Más complejo para este caso de uso

## Decisiones de Diseño

### ¿Por qué BaseDAO Abstracto?
- Define contrato común para todos los DAOs
- Permite polimorfismo si es necesario
- Documenta métodos requeridos

### ¿Por qué Factory?
- Centraliza creación de DAOs
- Permite inyección de dependencias (database)
- Facilita testing y configuración

### ¿Por qué Validación en DAO?
- Last line of defense antes de persistir
- Asegura integridad de datos
- Consistente con principio de responsabilidad única

### ¿Por qué Métodos Específicos?
- Encapsulaqueries complejas
- Reutilización de lógica común
- API más expresiva y fácil de usar

## Notas de Implementación

### Crear Nuevo DAO
```javascript
class NuevoDAO extends BaseDAO {
  constructor(database) {
    super('tabla_nombre');
    this.db = database;
    this.validationService = ValidationService.getInstance();
  }

  async create(data) {
    // Validar
    const validation = this.validationService.validate('tipo', data);
    if (!validation.isValid) {
      throw new Error(`Datos inválidos: ${validation.errors.join(', ')}`);
    }

    // Persistir
    const result = await this.db.query('INSERT INTO ...', params);
    return await this.findById(result.lastID);
  }

  // Implementar otros métodos CRUD...

  // Métodos específicos del dominio
  async metodoEspecifico() { ... }
}
```

### Manejo de Errores
- DAOs lanzan errores descriptivos
- Errores de BD se capturan y se reformatean
- Validaciones fallan antes de tocar BD

### Transacciones
(No implementado actualmente, pero puede agregarse)
```javascript
async crearUsuarioYPago(usuarioData, pagoData) {
  await this.db.beginTransaction();
  try {
    const usuario = await usuarioDAO.create(usuarioData);
    const pago = await pagoDAO.create({ ...pagoData, usuario_id: usuario.id });
    await this.db.commit();
    return { usuario, pago };
  } catch (error) {
    await this.db.rollback();
    throw error;
  }
}
```

## Referencias
- Core J2EE Patterns: Data Access Object
- Martin Fowler's Patterns of Enterprise Application Architecture: DAO Pattern
- Clean Architecture: The Database is a Detail

