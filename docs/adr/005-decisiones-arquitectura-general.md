# ADR 005: Decisiones de Arquitectura General del Sistema

## Estado
Aceptado

## Contexto
El sistema monolítico de gestión de inscripciones y pagos de la UTT requiere una arquitectura que sea:
- Mantenible y escalable
- Testeable y de alta calidad
- Flexible para cambios futuros
- Bien documentada y comprensible

Se necesitan decisiones arquitectónicas que guíen el desarrollo y aseguren consistencia.

## Decisiones

### 1. Arquitectura en Capas

**Decisión**: Separar el sistema en capas bien definidas:
```
├── Presentación (React Frontend)
├── API (Express Routes)
├── Servicios (Business Logic)
├── Patrones (Design Patterns Layer)
└── Datos (Database Access)
```

**Razón**:
- Separación de responsabilidades
- Facilita testing de cada capa
- Permite cambios independientes

**Consecuencias**:
- ✅ Mejor organización
- ✅ Testing más fácil
- ⚠️ Más archivos y estructura

### 2. Base de Datos: PostgreSQL + SQLite

**Decisión**: Soportar dos bases de datos:
- PostgreSQL para producción
- SQLite para desarrollo y testing

**Razón**:
- PostgreSQL robusto para producción
- SQLite simple para desarrollo local
- No requiere servicios externos para probar

**Implementación**:
- Archivos separados: `database.js` vs `database-sqlite.js`
- Modelos separados: `usuarios.js` vs `usuarios-sqlite.js`
- Scripts npm para cada BD

**Consecuencias**:
- ✅ Desarrollo más ágil
- ✅ Tests más rápidos
- ⚠️ Mantener dos implementaciones

### 3. Testing: Jest + 70% Cobertura

**Decisión**: Usar Jest con objetivo de 70% de cobertura

**Razón**:
- Jest es estándar para Node.js
- 70% balance entre calidad y pragmatismo
- Incluye coverage out-of-the-box

**Estructura de Tests**:
```
__test__/
├── patterns/         # Tests de patrones
├── services/         # Tests de servicios
├── routes/          # Tests de API
└── setup.js         # Configuración global
```

**Consecuencias**:
- ✅ Alta calidad de código
- ✅ Confianza en refactors
- ⚠️ Tiempo de desarrollo inicial mayor

### 4. Linting: ESLint v9 + Prettier

**Decisión**: Usar ESLint v9 con configuración plana y Prettier

**Configuración**:
- `eslint.config.js` (nuevo formato v9)
- Prettier para formateo automático
- Pre-commit hooks (futuro)

**Reglas Principales**:
- No var, preferir const
- Unix line endings
- Comillas simples
- Semicolons required
- No console en producción (warning)

**Consecuencias**:
- ✅ Código consistente
- ✅ Menos bugs
- ⚠️ Curva de aprendizaje ESLint v9

### 5. CI/CD: GitHub Actions

**Decisión**: Usar GitHub Actions para CI/CD

**Pipeline Stages**:
1. Instalación de dependencias
2. Linting y análisis
3. Pruebas unitarias
4. Build
5. Documentación
6. Seguridad (Snyk)
7. Cobertura (Codecov)

**Razón**:
- Integración nativa con GitHub
- Gratis para repos públicos
- Fácil configuración con YAML

**Consecuencias**:
- ✅ Calidad automática
- ✅ Feedback rápido
- ⚠️ Dependencia de GitHub

### 6. Documentación: JSDoc + Mermaid + ADRs

**Decisión**: Triple estrategia de documentación:

1. **JSDoc**: Documentación inline del código
2. **Mermaid**: Diagramas UML en Markdown
3. **ADRs**: Architecture Decision Records

**Estructura docs/**:
```
docs/
├── uml/           # Diagramas Mermaid
├── adr/           # Decision records
├── api/           # JSDoc generado
└── *.md           # Docs adicionales
```

**Razón**:
- JSDoc para desarrolladores
- Mermaid para arquitectura visual
- ADRs para decisiones históricas

**Consecuencias**:
- ✅ Documentación completa
- ✅ Fácil onboarding
- ⚠️ Requiere mantenimiento

### 7. Patrones de Diseño: 4 Principales + Emergentes

**Decisión**: Implementar mix de patrones GoF y emergentes

**Patrones Implementados**:
- **Builder** (GoF): Construcción de pagos
- **Adapter** (GoF): Integración de pagos externos
- **Strategy** (GoF): Validación de datos
- **DAO** (Emergente): Acceso a datos
- **Singleton** (GoF): ValidationService
- **Factory** (GoF): Creación de DAOs y Adapters

**Razón**:
- Resolver problemas específicos del dominio
- Demostrar conocimiento de patrones
- Código más mantenible

**Consecuencias**:
- ✅ Código más robusto
- ✅ Mejor arquitectura
- ⚠️ Complejidad inicial mayor

### 8. Gestión de Dependencias: npm + Dependabot

**Decisión**: Usar npm con Dependabot para actualizaciones

**Configuración**:
- `package.json` con versiones específicas
- Dependabot para PRs automáticos
- Security audits en CI/CD

**Razón**:
- npm es estándar
- Dependabot mantiene deps actualizadas
- Seguridad proactiva

**Consecuencias**:
- ✅ Deps actualizadas
- ✅ Seguridad mejorada
- ⚠️ PRs frecuentes

### 9. Gestión de Errores: Try-Catch + Mensajes Descriptivos

**Decisión**: Manejo consistente de errores en todas las capas

**Estrategia**:
- Try-catch en todos los métodos async
- Mensajes descriptivos específicos
- Logging con console (desarrollo)
- Errores HTTP apropiados en API

**Ejemplo**:
```javascript
try {
  const result = await operation();
  return result;
} catch (error) {
  if (error.message.includes('UNIQUE constraint')) {
    throw new Error('El registro ya existe');
  }
  throw error;
}
```

**Consecuencias**:
- ✅ Debugging más fácil
- ✅ UX mejorada
- ⚠️ Más código boilerplate

### 10. API Design: RESTful + Versionado

**Decisión**: API RESTful con convenciones estándar

**Convenciones**:
- GET /api/recursos - Listar
- GET /api/recursos/:id - Obtener uno
- POST /api/recursos - Crear
- PUT /api/recursos/:id - Actualizar
- DELETE /api/recursos/:id - Eliminar

**Versionado** (futuro):
- `/api/v1/recursos`
- Permite cambios breaking sin afectar clientes

**Consecuencias**:
- ✅ API predecible
- ✅ Fácil consumir
- ✅ Preparado para crecer

## Principios Arquitectónicos

### SOLID
- **S**ingle Responsibility: Cada clase una responsabilidad
- **O**pen/Closed: Abierto a extensión, cerrado a modificación
- **L**iskov Substitution: Subtipos intercambiables
- **I**nterface Segregation: Interfaces específicas
- **D**ependency Inversion: Depender de abstracciones

### DRY (Don't Repeat Yourself)
- Evitar duplicación de código
- Reutilizar componentes
- Centralizar configuración

### KISS (Keep It Simple, Stupid)
- Soluciones simples primero
- Complejidad solo cuando necesaria
- Código legible > código "clever"

### YAGNI (You Aren't Gonna Need It)
- Implementar solo lo necesario
- No sobre-ingeniería
- Iterar según necesidades reales

## Referencias
- Clean Architecture - Robert C. Martin
- Design Patterns - Gang of Four
- Patterns of Enterprise Application Architecture - Martin Fowler
- The Twelve-Factor App - Heroku

