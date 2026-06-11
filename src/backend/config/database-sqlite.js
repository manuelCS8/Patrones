const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Crear conexión a la base de datos SQLite
const dbPath = path.join(__dirname, '../../database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Error conectando a SQLite:', err.message);
  } else {
    console.log('✅ Conectado a SQLite Database');
  }
});

// Función para ejecutar queries (compatible con PostgreSQL)
const query = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    if (sql.trim().toUpperCase().startsWith('SELECT')) {
      db.all(sql, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve({ rows });
        }
      });
    } else {
      db.run(sql, params, function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ 
            lastID: this.lastID,
            rows: [{ id: this.lastID }],
            rowCount: this.changes,
            changes: this.changes
          });
        }
      });
    }
  });
};

// Cerrar conexión
const close = () => {
  return new Promise((resolve, reject) => {
    db.close((err) => {
      if (err) {
        reject(new Error(`Error cerrando SQLite: ${err.message}`));
      } else {
        console.log('✅ Conexión SQLite cerrada');
        resolve();
      }
    });
  });
};

module.exports = { query, close };
