const express = require('express');
require('dotenv').config();

const { setupMiddleware, errorHandler, notFoundHandler } = require('./middleware/common');
const { inicializarBaseDeDatos } = require('./utils/seedDatabase');

// Importar modelos
const Usuario = require('./models/usuarios');
const Pago = require('./models/pagos');

// Importar rutas
const usuariosRoutes = require('./routes/usuarios');
const pagosRoutes = require('./routes/pagos');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
setupMiddleware(app);

// Rutas API
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/pagos', pagosRoutes);

// Ruta de salud
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: '🚀 Servidor con PostgreSQL funcionando',
    database: 'PostgreSQL',
    timestamp: new Date().toISOString()
  });
});

// Ruta de inicio
app.get('/', (req, res) => {
  res.json({
    message: 'Bienvenido al Sistema de Inscripciones UTT - PostgreSQL',
    endpoints: {
      usuarios: '/api/usuarios',
      pagos: '/api/pagos',
      health: '/api/health'
    }
  });
});

// Manejo de errores
app.use(errorHandler);

// Manejo de rutas no encontradas
app.use(notFoundHandler);

// Iniciar servidor
app.listen(PORT, async () => {
  console.log('='.repeat(60));
  console.log('🎓 SISTEMA DE INSCRIPCIONES UTT - POSTGRESQL');
  console.log('='.repeat(60));
  
  await inicializarBaseDeDatos(Usuario, Pago, 'PostgreSQL');
  
  console.log(`✅ Servidor ejecutándose en: http://localhost:${PORT}`);
  console.log('🗃️  Base de datos: PostgreSQL');
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log('='.repeat(60));
});
