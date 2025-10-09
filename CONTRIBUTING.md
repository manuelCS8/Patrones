# 🤝 Guía de Contribución

¡Gracias por tu interés en contribuir al proyecto de Patrones de Diseño UTT! 

## 📋 Tabla de Contenidos

- [Código de Conducta](#código-de-conducta)
- [Cómo Contribuir](#cómo-contribuir)
- [Configuración del Entorno](#configuración-del-entorno)
- [Estándares de Código](#estándares-de-código)
- [Proceso de Pull Request](#proceso-de-pull-request)
- [Reportar Issues](#reportar-issues)

## 🤝 Código de Conducta

Este proyecto se adhiere a un código de conducta. Al participar, se espera que mantengas un ambiente respetuoso y colaborativo.

## 🚀 Cómo Contribuir

### 1. Fork del Repositorio
```bash
# Fork el repositorio en GitHub
# Luego clona tu fork
git clone https://github.com/tu-usuario/Patrones.git
cd Patrones
```

### 2. Configurar el Entorno
```bash
# Instalar dependencias
npm run setup

# Verificar que todo funciona
npm test
npm run lint
```

### 3. Crear una Rama
```bash
git checkout -b feature/nueva-funcionalidad
# o
git checkout -b fix/correccion-bug
```

### 4. Hacer Cambios
- Implementa tu funcionalidad
- Añade pruebas unitarias
- Actualiza documentación si es necesario

### 5. Verificar Calidad
```bash
# Ejecutar pruebas
npm test

# Verificar linting
npm run lint

# Verificar formateo
npm run format:check

# Generar documentación
npm run docs
```

### 6. Commit y Push
```bash
git add .
git commit -m "feat: añadir nueva funcionalidad"
git push origin feature/nueva-funcionalidad
```

### 7. Crear Pull Request
- Ve a GitHub y crea un Pull Request
- Completa la plantilla de PR
- Asigna reviewers si es necesario

## 🛠️ Configuración del Entorno

### Prerrequisitos
- Node.js 18+
- npm 8+
- Git

### Instalación
```bash
# Clonar repositorio
git clone https://github.com/manuelCS8/Patrones.git
cd Patrones

# Instalar dependencias
npm run install:all

# Verificar instalación
npm test
npm run lint
```

### Estructura del Proyecto
```
src/
├── backend/
│   ├── patterns/        # Patrones de diseño
│   ├── services/        # Servicios de negocio
│   ├── routes/          # Rutas de API
│   ├── models/          # Modelos de datos
│   └── __test__/        # Pruebas unitarias
└── frontend/
    ├── src/
    │   ├── components/  # Componentes React
    │   └── services/    # Servicios API
    └── public/          # Archivos públicos
```

## 📝 Estándares de Código

### JavaScript/Node.js
- **ESLint**: Configuración en `.eslintrc.js`
- **Prettier**: Formateo automático
- **JSDoc**: Documentación obligatoria para funciones públicas

### React
- **Functional Components**: Usar hooks
- **Props Validation**: PropTypes o TypeScript
- **CSS Modules**: Para estilos

### Pruebas
- **Cobertura mínima**: 70%
- **Jest**: Framework de pruebas
- **Testing Library**: Para componentes React

### Commits
Usar [Conventional Commits](https://www.conventionalcommits.org/):

```bash
feat: nueva funcionalidad
fix: corrección de bug
docs: actualización de documentación
style: cambios de formato
refactor: refactorización de código
test: añadir o modificar pruebas
chore: tareas de mantenimiento
```

## 🔄 Proceso de Pull Request

### Plantilla de PR
```markdown
## 📝 Descripción
Breve descripción de los cambios realizados.

## 🎯 Tipo de Cambio
- [ ] Bug fix
- [ ] Nueva funcionalidad
- [ ] Breaking change
- [ ] Documentación

## 🧪 Pruebas
- [ ] Pruebas unitarias añadidas/actualizadas
- [ ] Cobertura >70%
- [ ] Pruebas manuales realizadas

## 📋 Checklist
- [ ] Código sigue los estándares del proyecto
- [ ] Self-review completado
- [ ] Documentación actualizada
- [ ] No hay conflictos de merge
```

### Criterios de Aceptación
- ✅ Todas las pruebas pasan
- ✅ Cobertura de código >70%
- ✅ Linting sin errores
- ✅ Documentación actualizada
- ✅ Commits descriptivos
- ✅ Revisión de código aprobada

## 🐛 Reportar Issues

### Antes de Reportar
1. Busca en issues existentes
2. Verifica que sea un bug real
3. Asegúrate de usar la última versión

### Plantilla de Bug Report
```markdown
## 🐛 Descripción del Bug
Descripción clara y concisa del problema.

## 🔄 Pasos para Reproducir
1. Ve a '...'
2. Haz clic en '...'
3. Scroll hacia '...'
4. Ve el error

## 🎯 Comportamiento Esperado
Descripción clara de lo que esperabas que pasara.

## 📸 Screenshots
Si aplica, añade screenshots.

## 🖥️ Entorno
- OS: [e.g. Windows 10]
- Node.js: [e.g. 18.17.0]
- npm: [e.g. 9.6.7]

## 📋 Información Adicional
Cualquier otra información relevante.
```

## 🏷️ Etiquetas de Issues

### Tipos
- `bug`: Algo no funciona
- `enhancement`: Nueva funcionalidad
- `documentation`: Mejoras en documentación
- `question`: Pregunta o duda

### Prioridades
- `priority: high`: Crítico
- `priority: medium`: Importante
- `priority: low`: Mejora menor

### Estados
- `status: needs-triage`: Necesita revisión
- `status: in-progress`: En desarrollo
- `status: blocked`: Bloqueado

## 👥 Roles y Responsabilidades

### Maintainers
- Revisar y aprobar PRs
- Mantener la calidad del código
- Decidir sobre nuevas funcionalidades

### Contributors
- Implementar funcionalidades
- Reportar bugs
- Mejorar documentación
- Sugerir mejoras

## 📚 Recursos Adicionales

- [Documentación de Patrones](./docs/patterns/)
- [Guía de API](./docs/api/)
- [Pipeline CI/CD](./docs/pipeline-documentation.md)
- [Conventional Commits](https://www.conventionalcommits.org/)
- [Semantic Versioning](https://semver.org/)

## ❓ Preguntas Frecuentes

### ¿Cómo ejecutar las pruebas?
```bash
npm test
```

### ¿Cómo verificar la cobertura?
```bash
npm run test:coverage
```

### ¿Cómo generar documentación?
```bash
npm run docs
```

### ¿Cómo formatear el código?
```bash
npm run format
```

---

¡Gracias por contribuir! 🎉
