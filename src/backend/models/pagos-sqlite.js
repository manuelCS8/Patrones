const { query } = require('../config/database-sqlite');

class Pago {
  static async crearTabla() {
    try {
      await query(`
        CREATE TABLE IF NOT EXISTS pagos (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          usuario_id INTEGER NOT NULL,
          concepto TEXT NOT NULL,
          monto REAL NOT NULL,
          estado TEXT DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'completado', 'cancelado')),
          referencia TEXT UNIQUE DEFAULT NULL,
          fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
          fecha_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
        )
      `);
      console.log('✅ Tabla de pagos lista en SQLite');
    } catch (error) {
      const msg = `Error creando tabla pagos: ${error.message}`;
      console.error('❌', msg);
      throw new Error(msg);
    }
  }

  static async crear(usuario_id, concepto, monto) {
    try {
      // Generar referencia única
      const referencia = `PAY-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
      
      const result = await query(
        'INSERT INTO pagos (usuario_id, concepto, monto, referencia) VALUES (?, ?, ?, ?)',
        [usuario_id, concepto, monto, referencia]
      );
      return result.rows[0];
    } catch (error) {
      if (error.message.includes('FOREIGN KEY constraint failed')) {
        throw new Error('El usuario especificado no existe');
      }
      throw error;
    }
  }

  static async obtenerTodos() {
    try {
      const result = await query(`
        SELECT p.*, u.nombre as usuario_nombre, u.matricula, u.carrera
        FROM pagos p
        JOIN usuarios u ON p.usuario_id = u.id
        ORDER BY p.fecha_creacion DESC
      `);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  static async obtenerPorId(id) {
    try {
      const result = await query(`
        SELECT p.*, u.nombre as usuario_nombre, u.matricula, u.carrera
        FROM pagos p
        JOIN usuarios u ON p.usuario_id = u.id
        WHERE p.id = ?
      `, [id]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async obtenerPorUsuario(usuario_id) {
    try {
      const result = await query(`
        SELECT p.*, u.nombre as usuario_nombre, u.matricula, u.carrera
        FROM pagos p
        JOIN usuarios u ON p.usuario_id = u.id
        WHERE p.usuario_id = ?
        ORDER BY p.fecha_creacion DESC
      `, [usuario_id]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  static async actualizarEstado(id, nuevoEstado) {
    try {
      const result = await query(
        'UPDATE pagos SET estado = ?, fecha_actualizacion = CURRENT_TIMESTAMP WHERE id = ?',
        [nuevoEstado, id]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async obtenerEstadisticas() {
    try {
      const result = await query(`
        SELECT 
          COUNT(*) as total_pagos,
          COUNT(CASE WHEN estado = 'completado' THEN 1 END) as pagos_completados,
          COUNT(CASE WHEN estado = 'pendiente' THEN 1 END) as pagos_pendientes,
          COUNT(CASE WHEN estado = 'cancelado' THEN 1 END) as pagos_cancelados,
          COALESCE(SUM(CASE WHEN estado = 'completado' THEN monto END), 0) as monto_total_completado
        FROM pagos
      `);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Pago;
