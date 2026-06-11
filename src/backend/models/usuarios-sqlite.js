const { query } = require('../config/database-sqlite');

class Usuario {
  static async crearTabla() {
    try {
      await query(`
        CREATE TABLE IF NOT EXISTS usuarios (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          nombre TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          matricula TEXT UNIQUE NOT NULL,
          carrera TEXT NOT NULL,
          fecha_inscripcion DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);
      console.log('✅ Tabla de usuarios lista en SQLite');
    } catch (error) {
      const msg = `Error creando tabla usuarios: ${error.message}`;
      console.error('❌', msg);
      throw new Error(msg);
    }
  }

  static async crear(nombre, email, matricula, carrera) {
    try {
      const result = await query(
        'INSERT INTO usuarios (nombre, email, matricula, carrera) VALUES (?, ?, ?, ?)',
        [nombre, email, matricula, carrera]
      );
      return result.rows[0];
    } catch (error) {
      if (error.message.includes('UNIQUE constraint failed')) {
        throw new Error('El email o matrícula ya existen');
      }
      throw error;
    }
  }

  static async obtenerTodos() {
    try {
      const result = await query('SELECT * FROM usuarios ORDER BY fecha_inscripcion DESC');
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  static async obtenerPorId(id) {
    try {
      const result = await query('SELECT * FROM usuarios WHERE id = ?', [id]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Usuario;
