# Diagrama UML - Patrón DAO

## Data Access Object Pattern

El patrón DAO abstrae el acceso a datos y proporciona una interfaz común para operaciones CRUD.

```mermaid
classDiagram
    class BaseDAO {
        <<abstract>>
        #tableName: string
        +constructor(tableName)
        +create(data) Promise~Object~
        +findById(id) Promise~Object~
        +findAll(options) Promise~Array~
        +update(id, data) Promise~Object~
        +delete(id) Promise~boolean~
    }

    class UsuarioDAO {
        -db: Database
        -validationService: ValidationService
        +constructor(database)
        +create(usuarioData) Promise~Object~
        +findById(id) Promise~Object~
        +findAll(options) Promise~Array~
        +update(id, updateData) Promise~Object~
        +delete(id) Promise~boolean~
        +findByEmail(email) Promise~Object~
        +findByMatricula(matricula) Promise~Object~
        +findByCarrera(carrera) Promise~Array~
        +getEstadisticas() Promise~Object~
        +getUsuariosPorCarrera() Promise~Array~
    }

    class PagoDAO {
        -db: Database
        -validationService: ValidationService
        +constructor(database)
        +create(pagoData) Promise~Object~
        +findById(id) Promise~Object~
        +findAll(options) Promise~Array~
        +update(id, updateData) Promise~Object~
        +delete(id) Promise~boolean~
        +updateEstado(id, nuevoEstado) Promise~Object~
        +getPagosPorUsuario(usuarioId) Promise~Array~
        +getEstadisticas() Promise~Object~
    }

    class DAOFactory {
        <<static>>
        +createUsuarioDAO(database) UsuarioDAO
        +createPagoDAO(database) PagoDAO
        +createAllDAOs(database) Object
    }

    class Database {
        +query(sql, params) Promise
        +close() Promise
    }

    class ValidationService {
        <<singleton>>
        +validateUsuario(usuario) Object
        +validatePago(pago) Object
    }

    BaseDAO <|-- UsuarioDAO : extends
    BaseDAO <|-- PagoDAO : extends
    UsuarioDAO --> Database : usa
    UsuarioDAO --> ValidationService : usa
    PagoDAO --> Database : usa
    PagoDAO --> ValidationService : usa
    DAOFactory ..> UsuarioDAO : crea
    DAOFactory ..> PagoDAO : crea
```

## Ventajas del Patrón

1. **Separación de Responsabilidades**: Lógica de negocio vs acceso a datos
2. **Abstracción**: Oculta detalles de implementación de base de datos
3. **Reutilización**: DAOs pueden usarse en diferentes servicios
4. **Testabilidad**: Fácil crear mocks para pruebas
5. **Mantenibilidad**: Cambios en BD no afectan lógica de negocio

## Ejemplo de Uso

```javascript
// Crear DAO con factory
const usuarioDAO = DAOFactory.createUsuarioDAO(database);
const pagoDAO = DAOFactory.createPagoDAO(database);

// Crear usuario
const usuario = await usuarioDAO.create({
  nombre: 'Ana García',
  email: 'ana@utt.edu.mx',
  matricula: '2024001',
  carrera: 'Ingeniería en Software'
});

// Buscar usuario
const usuarioEncontrado = await usuarioDAO.findById(1);
const usuarioPorEmail = await usuarioDAO.findByEmail('ana@utt.edu.mx');

// Actualizar usuario
const usuarioActualizado = await usuarioDAO.update(1, {
  nombre: 'Ana García López'
});

// Crear pago
const pago = await pagoDAO.create({
  usuario_id: 1,
  concepto: 'Inscripción Semestral',
  monto: 2000,
  referencia: 'PAY-2024-001'
});

// Obtener estadísticas
const estadisticas = await pagoDAO.getEstadisticas();
console.log(estadisticas);
```

## Métodos CRUD Básicos

- **create(data)**: Crea un nuevo registro
- **findById(id)**: Busca por ID
- **findAll(options)**: Lista todos los registros con filtros opcionales
- **update(id, data)**: Actualiza un registro
- **delete(id)**: Elimina un registro

## Métodos Específicos del Dominio

### UsuarioDAO
- `findByEmail(email)`: Buscar por email
- `findByMatricula(matricula)`: Buscar por matrícula
- `findByCarrera(carrera)`: Listar por carrera
- `getEstadisticas()`: Estadísticas de usuarios
- `getUsuariosPorCarrera()`: Conteo por carrera

### PagoDAO
- `updateEstado(id, estado)`: Actualizar estado de pago
- `getPagosPorUsuario(usuarioId)`: Pagos de un usuario
- `getEstadisticas()`: Estadísticas de pagos

## Casos de Uso

- Operaciones CRUD para usuarios y pagos
- Consultas complejas con joins
- Búsquedas con filtros dinámicos
- Generación de reportes y estadísticas
- Validación de datos antes de persistir

