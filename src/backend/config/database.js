const { Pool } = require('pg');
require('dotenv').config();

if (!process.env.DB_PASSWORD) {
  console.warn('WARNING: DB_PASSWORD is not set. Database connection may fail.');
}

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'inscripciones_utt',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
});

// Verificar conexión
pool.on('connect', () => {
  console.log('✅ Conectado a PostgreSQL');
});

pool.on('error', (err) => {
  console.error('❌ Error de conexión a PostgreSQL:', err);
});

// Exportar el pool directamente
module.exports = pool;
