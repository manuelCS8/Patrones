/**
 * Servidor que integra todos los patrones de diseño implementados
 * - Builder Pattern para construcción de pagos
 * - Adapter Pattern para sistemas de pago externos
 * - Strategy Pattern para validaciones
 * - DAO Pattern para acceso a datos
 */

const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Importar modelos SQLite
const Usuario = require('./models/usuarios-sqlite');
const Pago = require('./models/pagos-sqlite');

// Importar rutas con patrones
const usuariosRoutes = require('./routes/usuarios-sqlite');
const pagosRoutes = require('./routes/pagos-sqlite');
const pagosPatternsRoutes = require('./routes/pagos-patterns');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Rutas API tradicionales
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/pagos', pagosRoutes);

// Rutas API con patrones de diseño
app.use('/api/pagos-patterns', pagosPatternsRoutes);

// Ruta de salud
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: '🚀 Servidor con Patrones de Diseño funcionando',
    database: 'SQLite',
    patterns: [
      'Builder Pattern (PagoBuilder)',
      'Adapter Pattern (PaymentAdapter)', 
      'Strategy Pattern (ValidationStrategy)',
      'DAO Pattern (UsuarioDAO, PagoDAO)'
    ],
    timestamp: new Date().toISOString()
  });
});

// Ruta de información de patrones
app.get('/api/patterns', (req, res) => {
  res.json({
    message: 'Patrones de Diseño Implementados',
    patterns: {
      creational: {
        name: 'Builder Pattern',
        file: 'PagoBuilder.js',
        description: 'Permite construir objetos complejos paso a paso',
        usage: 'Crear pagos con diferentes configuraciones (inscripción, colegiatura, personalizado)'
      },
      structural: {
        name: 'Adapter Pattern', 
        file: 'PaymentAdapter.js',
        description: 'Permite que interfaces incompatibles trabajen juntas',
        usage: 'Integrar diferentes sistemas de pago (PayPal, Stripe)'
      },
      behavioral: {
        name: 'Strategy Pattern',
        file: 'ValidationStrategy.js', 
        description: 'Define familia de algoritmos intercambiables',
        usage: 'Diferentes tipos de validación (email, matrícula, monto, etc.)'
      },
      emerging: {
        name: 'DAO Pattern',
        file: 'UsuarioDAO.js',
        description: 'Abstrae el acceso a datos',
        usage: 'Separar lógica de negocio del acceso a base de datos'
      }
    },
    endpoints: {
      traditional: {
        usuarios: '/api/usuarios',
        pagos: '/api/pagos'
      },
      patterns: {
        pagos: '/api/pagos-patterns',
        health: '/api/health',
        patterns: '/api/patterns'
      }
    }
  });
});

// Ruta de inicio
app.get('/', (req, res) => {
  res.json({
    message: 'Sistema de Inscripciones UTT - Patrones de Diseño',
    description: 'Sistema que implementa 4 patrones de diseño: Builder, Adapter, Strategy y DAO',
    endpoints: {
      health: '/api/health',
      patterns: '/api/patterns',
      usuarios: '/api/usuarios',
      pagos: '/api/pagos',
      pagosPatterns: '/api/pagos-patterns'
    },
    examples: {
      createInscripcion: 'POST /api/pagos-patterns/inscripcion',
      createColegiatura: 'POST /api/pagos-patterns/colegiatura', 
      processPayment: 'POST /api/pagos-patterns/:id/procesar',
      getStatistics: 'GET /api/pagos-patterns/estadisticas'
    }
  });
});

// Función para inicializar base de datos
async function inicializarBaseDeDatos() {
  console.log('🔄 Inicializando base de datos SQLite...');
  
  // Crear tablas - errors propagate to prevent server from serving with missing tables
  await Usuario.crearTabla();
  await Pago.crearTabla();
  
  // Verificar si hay datos de prueba
  const usuarios = await Usuario.obtenerTodos();
  if (usuarios.length === 0) {
    console.log('📝 Insertando datos de prueba...');
    
    await Usuario.crear('Ana García', 'ana@utt.edu.mx', '2024001', 'Ingeniería en Software');
    await Usuario.crear('Carlos López', 'carlos@utt.edu.mx', '2024002', 'Administración');
    await Usuario.crear('María Hernández', 'maria@utt.edu.mx', '2024003', 'Contaduría');
    
    console.log('✅ Datos de prueba insertados');
  } else {
    console.log(`📊 Ya existen ${usuarios.length} usuarios en la base de datos`);
  }
}

// Manejo de errores global
app.use((error, req, res, _next) => {
  const { AppError } = require('./errors/AppError');
  const statusCode = error instanceof AppError ? error.statusCode : 500;
  const isServerError = statusCode >= 500;

  if (isServerError) {
    console.error('Error del servidor:', error);
  }

  res.status(statusCode).json({
    success: false,
    error: isServerError ? 'Error interno del servidor' : error.message,
    ...(isServerError && { detalles: error.message })
  });
});

// Manejo de rutas no encontradas
app.use((req, res) => {
  res.status(404).json({
    error: 'Ruta no encontrada',
    path: req.originalUrl,
    availableEndpoints: {
      health: '/api/health',
      patterns: '/api/patterns',
      usuarios: '/api/usuarios',
      pagos: '/api/pagos',
      pagosPatterns: '/api/pagos-patterns'
    }
  });
});

// Iniciar servidor
app.listen(PORT, async () => {
  console.log('='.repeat(70));
  console.log('🎓 SISTEMA DE INSCRIPCIONES UTT - PATRONES DE DISEÑO');
  console.log('='.repeat(70));
  console.log('📋 Patrones Implementados:');
  console.log('   🏗️  Builder Pattern - PagoBuilder.js');
  console.log('   🔌 Adapter Pattern - PaymentAdapter.js'); 
  console.log('   🎯 Strategy Pattern - ValidationStrategy.js');
  console.log('   🗄️  DAO Pattern - UsuarioDAO.js');
  console.log('='.repeat(70));
  
  try {
    await inicializarBaseDeDatos();
  } catch (error) {
    console.error('❌ Error fatal inicializando base de datos:', error.message);
    process.exit(1);
  }
  
  console.log(`✅ Servidor ejecutándose en: http://localhost:${PORT}`);
  console.log('🗃️  Base de datos: SQLite');
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🎨 Patrones info: http://localhost:${PORT}/api/patterns`);
  console.log(`🔧 API Patterns: http://localhost:${PORT}/api/pagos-patterns`);
  console.log('='.repeat(70));
});
