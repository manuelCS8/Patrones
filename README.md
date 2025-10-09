# 🎓 Sistema de Inscripciones y Pagos - UTT

[![CI/CD Pipeline](https://github.com/manuelCS8/Patrones/workflows/CI/CD%20Pipeline/badge.svg)](https://github.com/manuelCS8/Patrones/actions)
[![Quick Tests](https://github.com/manuelCS8/Patrones/workflows/Quick%20Tests/badge.svg)](https://github.com/manuelCS8/Patrones/actions)
[![Security Scan](https://github.com/manuelCS8/Patrones/workflows/Security%20Scan/badge.svg)](https://github.com/manuelCS8/Patrones/actions)
[![Coverage](https://codecov.io/gh/manuelCS8/Patrones/branch/main/graph/badge.svg)](https://codecov.io/gh/manuelCS8/Patrones)
[![Patterns](https://img.shields.io/badge/Patterns-4%20Implemented-brightgreen.svg)](https://github.com/manuelCS8/Patrones)

> **Sistema monolítico para la gestión de inscripciones y pagos estudiantiles** que implementa **4 patrones de diseño GoF** con **CI/CD profesional** y **pruebas unitarias completas**.

---

## 🎯 **Objetivo del Proyecto**

Este proyecto demuestra la implementación práctica de **patrones de diseño** en un sistema real, incluyendo:

- ✅ **4 Patrones de Diseño GoF** (Builder, Adapter, Strategy, DAO)
- ✅ **Pruebas Unitarias** con cobertura >70%
- ✅ **Pipeline CI/CD** completo con GitHub Actions
- ✅ **Documentación profesional** con UML y ADR
- ✅ **Análisis de seguridad** automatizado

---

## 🏗️ **Arquitectura del Sistema**

```mermaid
graph TB
    subgraph "Frontend"
        A[React App] --> B[API Service]
    end
    
    subgraph "Backend - Patrones Implementados"
        C[Express Server] --> D[PagoService]
        D --> E[Builder Pattern]
        D --> F[Adapter Pattern]
        D --> G[Strategy Pattern]
        D --> H[DAO Pattern]
    end
    
    subgraph "Data Layer"
        I[(SQLite Database)]
    end
    
    B --> C
    H --> I
    
    style E fill:#e1f5fe
    style F fill:#f3e5f5
    style G fill:#fff3e0
    style H fill:#e8f5e8
```

---

## 🎨 **Patrones de Diseño Implementados**

### 🏗️ **1. Builder Pattern (Creacional)**
**Archivo**: `src/backend/patterns/PagoBuilder.js`

```javascript
// Construcción paso a paso de pagos complejos
const pago = new PagoBuilder()
  .setUsuario(1)
  .setConcepto('Inscripción Semestral')
  .setMonto(1500)
  .setEstado('pendiente')
  .generarReferenciaAutomatica()
  .build();
```

**Ventajas**:
- ✅ Construcción flexible de objetos complejos
- ✅ Validación en cada paso
- ✅ Fluent interface para mejor legibilidad
- ✅ Separación de construcción y representación

### 🔌 **2. Adapter Pattern (Estructural)**
**Archivo**: `src/backend/patterns/PaymentAdapter.js`

```javascript
// Adaptación de sistemas de pago externos
const paypalAdapter = new PayPalAdapter(paypalSystem);
const stripeAdapter = new StripeAdapter(stripeSystem);

// Interfaz unificada para diferentes proveedores
const result = await paymentService.processPayment('paypal', 100, 'REF-123');
```

**Ventajas**:
- ✅ Integración con múltiples proveedores de pago
- ✅ Interfaz unificada para sistemas incompatibles
- ✅ Fácil extensión a nuevos proveedores
- ✅ Desacoplamiento del código cliente

### 🎯 **3. Strategy Pattern (Comportamiento)**
**Archivo**: `src/backend/patterns/ValidationStrategy.js`

```javascript
// Estrategias de validación intercambiables
const emailStrategy = new EmailValidationStrategy();
const matriculaStrategy = new MatriculaValidationStrategy();

// Contexto que usa las estrategias
const validationService = ValidationService.getInstance();
const isValid = validationService.validate('email', 'test@example.com');
```

**Ventajas**:
- ✅ Algoritmos de validación intercambiables
- ✅ Fácil adición de nuevas validaciones
- ✅ Separación de lógica de validación
- ✅ Reutilización de estrategias

### 🗄️ **4. DAO Pattern (Emergente)**
**Archivo**: `src/backend/patterns/UsuarioDAO.js`

```javascript
// Abstracción del acceso a datos
const usuarioDAO = DAOFactory.createUsuarioDAO(database);
const pagoDAO = DAOFactory.createPagoDAO(database);

// Operaciones CRUD con validación
const usuario = await usuarioDAO.create(usuarioData);
const pagos = await pagoDAO.findAll({ estado: 'pendiente' });
```

**Ventajas**:
- ✅ Abstracción completa del acceso a datos
- ✅ Separación de lógica de negocio y persistencia
- ✅ Fácil cambio de base de datos
- ✅ Reutilización de operaciones comunes

---

## 🛠️ **Stack Tecnológico**

### **Backend**
- **Node.js** 18+ - Runtime de JavaScript
- **Express.js** - Framework web
- **SQLite** - Base de datos (con soporte PostgreSQL)
- **Jest** - Framework de pruebas
- **ESLint** - Linting de código
- **Prettier** - Formateo de código

### **Frontend**
- **React.js** 19+ - Biblioteca de UI
- **Axios** - Cliente HTTP
- **CSS3** - Estilos modernos

### **DevOps & CI/CD**
- **GitHub Actions** - Automatización CI/CD
- **Docker** - Contenerización
- **JSDoc** - Documentación automática
- **Codecov** - Reportes de cobertura

---

## 📦 **Instalación y Configuración**

### **Prerrequisitos**
- Node.js `18+`
- npm `8+`
- Git

### **1. Clonar el Repositorio**
```bash
git clone https://github.com/manuelCS8/Patrones.git
cd Patrones
```

### **2. Instalar Dependencias**

#### Backend
```bash
cd src/backend
npm install
```

#### Frontend
```bash
cd src/frontend
npm install
```

### **3. Configurar Variables de Entorno**
```bash
# Backend
cp src/backend/.env.example src/backend/.env
# Editar las variables según tu configuración
```

---

## 🚀 **Ejecución del Sistema**

### **Opción 1: Con Patrones de Diseño (Recomendado)**
```bash
# Terminal 1 - Backend con Patrones
cd src/backend
npm run start:patterns

# Terminal 2 - Frontend
cd src/frontend
npm start
```

### **Opción 2: Versión Simplificada**
```bash
# Terminal 1 - Backend SQLite
cd src/backend
npm run start:sqlite

# Terminal 2 - Frontend
cd src/frontend
npm start
```

### **URLs del Sistema**
- **Frontend**: http://localhost:3001
- **Backend**: http://localhost:3000
- **API Patrones**: http://localhost:3000/api/pagos-patterns
- **Health Check**: http://localhost:3000/api/health
- **Info Patrones**: http://localhost:3000/api/patterns

---

## 📡 **API Endpoints**

### **Endpoints Tradicionales**
```bash
# Usuarios
GET    /api/usuarios                 # Listar usuarios
POST   /api/usuarios                 # Crear usuario
GET    /api/usuarios/:id             # Obtener usuario

# Pagos
GET    /api/pagos                    # Listar pagos
POST   /api/pagos                    # Crear pago
PUT    /api/pagos/:id/estado         # Actualizar estado
```

### **Endpoints con Patrones de Diseño**
```bash
# Pagos con Builder Pattern
POST   /api/pagos-patterns/inscripcion    # Crear pago inscripción
POST   /api/pagos-patterns/colegiatura    # Crear pago colegiatura

# Pagos con Adapter Pattern
POST   /api/pagos-patterns/:id/procesar   # Procesar con proveedor externo

# Información del Sistema
GET    /api/pagos-patterns/estadisticas   # Estadísticas completas
GET    /api/pagos-patterns/proveedores    # Proveedores disponibles
GET    /api/patterns                      # Info de patrones implementados
```

---

## 🧪 **Pruebas**

### **Ejecutar Todas las Pruebas**
```bash
cd src/backend
npm test
```

### **Pruebas con Cobertura**
```bash
npm run test:coverage
```

### **Pruebas de Patrones Específicos**
```bash
# Solo patrones
npm run test:patterns

# Solo servicios
npm run test:services
```

### **Métricas de Cobertura**
- **Global**: >70% ✅
- **Patrones**: >80% ✅
- **Servicios**: >75% ✅

---

## 🔄 **CI/CD Pipeline**

El proyecto incluye un pipeline CI/CD completo con GitHub Actions:

### **Pipeline Principal** (`.github/workflows/ci-cd.yml`)
1. **🔍 Linting**: ESLint + Prettier
2. **🧪 Pruebas**: Jest con cobertura >70%
3. **🏗️ Build**: Compilación automática
4. **📚 Documentación**: JSDoc automático
5. **🚀 Despliegue**: Automático en main

### **Pipeline de Pruebas Rápidas** (`.github/workflows/quick-tests.yml`)
- Validación en <10 minutos
- Ideal para pull requests

### **Pipeline de Seguridad** (`.github/workflows/security.yml`)
- Análisis de vulnerabilidades
- Auditoría de dependencias
- Escaneo de secretos

---

## 📊 **Ejemplos de Uso**

### **1. Crear Pago con Builder Pattern**
```javascript
const pagoService = new PagoService(database);

// Pago de inscripción
const resultado = await pagoService.crearPago({
  usuario_id: 1,
  monto: 2000,
  semestre: '2024-1'
}, 'inscripcion');
```

### **2. Procesar Pago con Adapter Pattern**
```javascript
// Procesar con PayPal
const resultado = await pagoService.procesarPago(1, 'paypal');

// Procesar con Stripe
const resultado = await pagoService.procesarPago(1, 'stripe');
```

### **3. Validar con Strategy Pattern**
```javascript
const validationService = ValidationService.getInstance();

// Validar usuario completo
const validation = validationService.validateUsuario({
  nombre: 'Ana García',
  email: 'ana@utt.edu.mx',
  matricula: '2024001',
  carrera: 'Ingeniería en Software'
});
```

### **4. Acceso a Datos con DAO Pattern**
```javascript
const usuarioDAO = DAOFactory.createUsuarioDAO(database);

// Operaciones CRUD
const usuario = await usuarioDAO.create(usuarioData);
const usuarios = await usuarioDAO.findAll({ carrera: 'Ingeniería en Software' });
const estadisticas = await usuarioDAO.getEstadisticas();
```

---

## 📚 **Documentación**

### **Estructura de Documentación**
```
docs/
├── api/                    # Documentación JSDoc
├── patterns/               # Documentación de patrones
├── pipeline/               # Documentación CI/CD
├── uml/                    # Diagramas UML
├── adr/                    # Architecture Decision Records
└── reports/                # Reportes de pruebas
```

### **Enlaces Importantes**
- [📖 Documentación de Patrones](./docs/patterns/)
- [🚀 Pipeline CI/CD](./docs/pipeline-documentation.md)
- [📊 Reportes de Cobertura](./docs/reports/)
- [🎯 ADR](./docs/adr/)

---

## 🎯 **Casos de Uso de los Patrones**

### **Builder Pattern**
- ✅ Construcción de pagos complejos con descuentos
- ✅ Validación paso a paso
- ✅ Diferentes tipos de pago (inscripción, colegiatura)

### **Adapter Pattern**
- ✅ Integración con PayPal
- ✅ Integración con Stripe
- ✅ Fácil adición de nuevos proveedores

### **Strategy Pattern**
- ✅ Validación de emails
- ✅ Validación de matrículas UTT
- ✅ Validación de montos
- ✅ Validación de nombres y carreras

### **DAO Pattern**
- ✅ CRUD completo de usuarios
- ✅ CRUD completo de pagos
- ✅ Consultas complejas con filtros
- ✅ Estadísticas y reportes

---

## 🔧 **Desarrollo**

### **Estructura del Proyecto**
```
src/
├── backend/
│   ├── patterns/           # Patrones de diseño
│   │   ├── PagoBuilder.js
│   │   ├── PaymentAdapter.js
│   │   ├── ValidationStrategy.js
│   │   └── UsuarioDAO.js
│   ├── services/           # Servicios de negocio
│   ├── routes/             # Rutas de API
│   ├── models/             # Modelos de datos
│   └── __test__/           # Pruebas unitarias
└── frontend/
    ├── src/
    │   ├── components/     # Componentes React
    │   └── services/       # Servicios API
    └── public/             # Archivos públicos
```

### **Comandos de Desarrollo**
```bash
# Desarrollo con hot reload
npm run dev:patterns

# Pruebas en modo watch
npm run test:watch

# Linting y formateo
npm run lint
npm run format

# Generar documentación
npm run docs
```

---

## 🤝 **Contribución**

### **Cómo Contribuir**
1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

### **Estándares de Código**
- ✅ ESLint configurado
- ✅ Prettier para formateo
- ✅ Pruebas unitarias obligatorias
- ✅ Cobertura mínima 70%
- ✅ Documentación JSDoc

---

## 📈 **Métricas de Calidad**

### **Cobertura de Pruebas**
- **Backend**: 85%+ ✅
- **Frontend**: 80%+ ✅
- **Patrones**: 90%+ ✅

### **Análisis de Código**
- **ESLint**: 0 errores ✅
- **Prettier**: Formateo consistente ✅
- **Security**: Sin vulnerabilidades críticas ✅

---

## 🚀 **Despliegue**

### **Despliegue Automático**
- **Branch `main`**: Despliegue automático a producción
- **Branch `develop`**: Despliegue a staging
- **Pull Requests**: Solo validación

### **URLs de Producción**
- **Frontend**: https://utt-patterns.com
- **Backend**: https://api.utt-patterns.com
- **Documentación**: https://docs.utt-patterns.com

---

## 📞 **Soporte**

### **Contacto**
- **Email**: manuel@utt.edu.mx
- **GitHub**: [@manuelCS8](https://github.com/manuelCS8)
- **Proyecto**: [Patrones Repository](https://github.com/manuelCS8/Patrones)

### **Issues**
Si encuentras algún problema, por favor:
1. Revisa los [Issues existentes](https://github.com/manuelCS8/Patrones/issues)
2. Crea un nuevo issue con la plantilla apropiada
3. Incluye logs y pasos para reproducir

---

## 📄 **Licencia**

Este proyecto está bajo la Licencia MIT. Ver el archivo [LICENSE](LICENSE) para más detalles.

---

## 🎓 **Aprendizajes del Proyecto**

### **Patrones de Diseño**
- ✅ Implementación práctica de 4 patrones GoF
- ✅ Ventajas y desventajas de cada patrón
- ✅ Cuándo usar cada patrón
- ✅ Integración de múltiples patrones

### **CI/CD y DevOps**
- ✅ Pipeline completo con GitHub Actions
- ✅ Automatización de pruebas y despliegue
- ✅ Análisis de seguridad automatizado
- ✅ Reportes de cobertura y calidad

### **Calidad de Código**
- ✅ Pruebas unitarias exhaustivas
- ✅ Cobertura de código >70%
- ✅ Linting y formateo automático
- ✅ Documentación profesional

---

<div align="center">

### 🎉 **¡Proyecto Completado con Éxito!**

**Patrones de Diseño + CI/CD + Pruebas Unitarias + Documentación Profesional**

[![GitHub stars](https://img.shields.io/github/stars/manuelCS8/Patrones?style=social)](https://github.com/manuelCS8/Patrones)
[![GitHub forks](https://img.shields.io/github/forks/manuelCS8/Patrones?style=social)](https://github.com/manuelCS8/Patrones)

</div>