const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

// Importar modelos SQLite
const Usuario = require('./models/usuarios-sqlite');
const Pago = require('./models/pagos-sqlite');

// Importar rutas
const usuariosRoutes = require('./routes/usuarios-sqlite');
const pagosRoutes = require('./routes/pagos-sqlite');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:3001').split(',');
app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json({ limit: '1mb' }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// Logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Rutas API
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/pagos', pagosRoutes);

// Ruta de salud
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: '🚀 Servidor con SQLite funcionando',
    database: 'SQLite',
    timestamp: new Date().toISOString()
  });
});

// Ruta de inicio
app.get('/', (req, res) => {
  res.json({
    message: 'Bienvenido al Sistema de Inscripciones UTT - SQLite',
    endpoints: {
      usuarios: '/api/usuarios',
      pagos: '/api/pagos',
      health: '/api/health'
    }
  });
});

// Función para inicializar base de datos
async function inicializarBaseDeDatos() {
  try {
    console.log('🔄 Inicializando base de datos SQLite...');
    
    // Crear tablas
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
    
  } catch (error) {
    console.error('❌ Error inicializando base de datos:', error);
  }
}

// Manejo de errores
app.use((error, req, res, next) => {
  console.error('Error del servidor:', error);
  res.status(500).json({ 
    error: 'Error interno del servidor'
  });
});

// Manejo de rutas no encontradas
app.use((req, res) => {
  res.status(404).json({
    error: 'Ruta no encontrada',
    path: req.originalUrl
  });
});

// Iniciar servidor
app.listen(PORT, async () => {
  console.log('='.repeat(60));
  console.log('🎓 SISTEMA DE INSCRIPCIONES UTT - SQLITE');
  console.log('='.repeat(60));
  
  await inicializarBaseDeDatos();
  
  console.log(`✅ Servidor ejecutándose en: http://localhost:${PORT}`);
  console.log('🗃️  Base de datos: SQLite');
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log('='.repeat(60));
});
