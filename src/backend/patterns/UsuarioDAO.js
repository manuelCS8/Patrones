/**
 * DAO Pattern - Patrón Emergente (Data Access Object)
 * Abstrae el acceso a datos y proporciona una interfaz común
 * Útil para separar la lógica de negocio del acceso a datos
 */

const { ValidationService } = require('./ValidationStrategy');
const {
  ValidationError,
  NotFoundError,
  ConflictError
} = require('../errors/AppError');

// Interfaz DAO base
class BaseDAO {
  constructor(tableName) {
    this.tableName = tableName;
  }

  async create(data) {
    throw new Error('Método create debe ser implementado');
  }

  async findById(id) {
    throw new Error('Método findById debe ser implementado');
  }

  async findAll() {
    throw new Error('Método findAll debe ser implementado');
  }

  async update(id, data) {
    throw new Error('Método update debe ser implementado');
  }

  async delete(id) {
    throw new Error('Método delete debe ser implementado');
  }
}

// DAO para Usuarios usando SQLite
class UsuarioDAO extends BaseDAO {
  constructor(database) {
    super('usuarios');
    this.db = database;
    this.validationService = ValidationService.getInstance();
  }

  async create(usuarioData) {
    // Validar datos antes de crear
    const validation = this.validationService.validateUsuario(usuarioData);
    if (!validation.isValid) {
      throw new ValidationError(
        `Datos de usuario inválidos: ${validation.errors.join(', ')}`,
        validation.errors
      );
    }

    const { nombre, email, matricula, carrera } = usuarioData;
    
    try {
      const result = await this.db.query(
        'INSERT INTO usuarios (nombre, email, matricula, carrera) VALUES (?, ?, ?, ?)',
        [nombre, email, matricula, carrera]
      );
      
      return await this.findById(result.lastID);
    } catch (error) {
      if (error.message.includes('UNIQUE constraint failed')) {
        throw new ConflictError('El email o matrícula ya existen');
      }
      throw error;
    }
  }

  async findById(id) {
    const result = await this.db.query('SELECT * FROM usuarios WHERE id = ?', [id]);
    return result.rows[0] || null;
  }

  async findAll(options = {}) {
    let query = 'SELECT * FROM usuarios';
    const params = [];

    // Filtros opcionales
    if (options.carrera) {
      query += ' WHERE carrera = ?';
      params.push(options.carrera);
    }

    if (options.search) {
      const searchCondition = options.carrera ? ' AND' : ' WHERE';
      query += `${searchCondition} (nombre LIKE ? OR email LIKE ? OR matricula LIKE ?)`;
      params.push(`%${options.search}%`, `%${options.search}%`, `%${options.search}%`);
    }

    // Ordenamiento
    query += ' ORDER BY fecha_inscripcion DESC';

    // Paginación
    if (options.limit) {
      query += ' LIMIT ?';
      params.push(options.limit);
      
      if (options.offset) {
        query += ' OFFSET ?';
        params.push(options.offset);
      }
    }

    const result = await this.db.query(query, params);
    return result.rows;
  }

  async update(id, updateData) {
    // Validar que el usuario existe
    const existingUser = await this.findById(id);
    if (!existingUser) {
      throw new NotFoundError('Usuario');
    }

    // Validar datos si se proporcionan
    if (updateData.nombre || updateData.email || updateData.matricula || updateData.carrera) {
      const userToValidate = { ...existingUser, ...updateData };
      const validation = this.validationService.validateUsuario(userToValidate);
      if (!validation.isValid) {
        throw new ValidationError(
          `Datos de usuario inválidos: ${validation.errors.join(', ')}`,
          validation.errors
        );
      }
    }

    // Construir query dinámicamente
    const fields = [];
    const values = [];
    
    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(updateData[key]);
      }
    });

    if (fields.length === 0) {
      throw new ValidationError('No hay datos para actualizar');
    }

    values.push(id);
    const query = `UPDATE usuarios SET ${fields.join(', ')} WHERE id = ?`;
    
    try {
      await this.db.query(query, values);
      return await this.findById(id);
    } catch (error) {
      if (error.message.includes('UNIQUE constraint failed')) {
        throw new ConflictError('El email o matrícula ya existen');
      }
      throw error;
    }
  }

  async delete(id) {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundError('Usuario');
    }

    await this.db.query('DELETE FROM usuarios WHERE id = ?', [id]);
    return true;
  }

  // Métodos específicos del dominio de negocio
  async findByEmail(email) {
    const result = await this.db.query('SELECT * FROM usuarios WHERE email = ?', [email]);
    return result.rows[0] || null;
  }

  async findByMatricula(matricula) {
    const result = await this.db.query('SELECT * FROM usuarios WHERE matricula = ?', [matricula]);
    return result.rows[0] || null;
  }

  async findByCarrera(carrera) {
    const result = await this.db.query('SELECT * FROM usuarios WHERE carrera = ? ORDER BY nombre', [carrera]);
    return result.rows;
  }

  async getEstadisticas() {
    const result = await this.db.query(`
      SELECT 
        COUNT(*) as total_usuarios,
        COUNT(DISTINCT carrera) as total_carreras,
        COUNT(CASE WHEN DATE(fecha_inscripcion) = DATE('now') THEN 1 END) as usuarios_hoy,
        COUNT(CASE WHEN DATE(fecha_inscripcion) >= DATE('now', '-7 days') THEN 1 END) as usuarios_semana
      FROM usuarios
    `);
    return result.rows[0];
  }

  async getUsuariosPorCarrera() {
    const result = await this.db.query(`
      SELECT 
        carrera,
        COUNT(*) as cantidad
      FROM usuarios
      GROUP BY carrera
      ORDER BY cantidad DESC
    `);
    return result.rows;
  }
}

// DAO para Pagos
class PagoDAO extends BaseDAO {
  constructor(database) {
    super('pagos');
    this.db = database;
    this.validationService = ValidationService.getInstance();
  }

  async create(pagoData) {
    // Validar datos antes de crear
    const validation = this.validationService.validatePago(pagoData);
    if (!validation.isValid) {
      throw new ValidationError(
        `Datos de pago inválidos: ${validation.errors.join(', ')}`,
        validation.errors
      );
    }

    const { usuario_id, concepto, monto, referencia } = pagoData;
    
    const result = await this.db.query(
      'INSERT INTO pagos (usuario_id, concepto, monto, referencia) VALUES (?, ?, ?, ?)',
      [usuario_id, concepto, monto, referencia]
    );
    
    return await this.findById(result.lastID);
  }

  async findById(id) {
    const result = await this.db.query(`
      SELECT p.*, u.nombre as usuario_nombre, u.matricula, u.carrera
      FROM pagos p
      JOIN usuarios u ON p.usuario_id = u.id
      WHERE p.id = ?
    `, [id]);
    return result.rows[0] || null;
  }

  async findAll(options = {}) {
    let query = `
      SELECT p.*, u.nombre as usuario_nombre, u.matricula, u.carrera
      FROM pagos p
      JOIN usuarios u ON p.usuario_id = u.id
    `;
    const params = [];

    // Filtros opcionales
    const conditions = [];
    
    if (options.estado) {
      conditions.push('p.estado = ?');
      params.push(options.estado);
    }

    if (options.usuario_id) {
      conditions.push('p.usuario_id = ?');
      params.push(options.usuario_id);
    }

    if (options.fecha_desde) {
      conditions.push('DATE(p.fecha_creacion) >= DATE(?)');
      params.push(options.fecha_desde);
    }

    if (options.fecha_hasta) {
      conditions.push('DATE(p.fecha_creacion) <= DATE(?)');
      params.push(options.fecha_hasta);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    // Ordenamiento
    query += ' ORDER BY p.fecha_creacion DESC';

    // Paginación
    if (options.limit) {
      query += ' LIMIT ?';
      params.push(options.limit);
      
      if (options.offset) {
        query += ' OFFSET ?';
        params.push(options.offset);
      }
    }

    const result = await this.db.query(query, params);
    return result.rows;
  }

  async update(id, updateData) {
    const existingPago = await this.findById(id);
    if (!existingPago) {
      throw new NotFoundError('Pago');
    }

    // Construir query dinámicamente
    const fields = [];
    const values = [];
    
    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(updateData[key]);
      }
    });

    if (fields.length === 0) {
      throw new ValidationError('No hay datos para actualizar');
    }

    // Agregar fecha de actualización
    if (!fields.includes('fecha_actualizacion')) {
      fields.push('fecha_actualizacion = CURRENT_TIMESTAMP');
    }

    values.push(id);
    const query = `UPDATE pagos SET ${fields.join(', ')} WHERE id = ?`;
    
    await this.db.query(query, values);
    return await this.findById(id);
  }

  async delete(id) {
    const pago = await this.findById(id);
    if (!pago) {
      throw new NotFoundError('Pago');
    }

    await this.db.query('DELETE FROM pagos WHERE id = ?', [id]);
    return true;
  }

  // Métodos específicos del dominio de negocio
  async updateEstado(id, nuevoEstado) {
    const estadosValidos = ['pendiente', 'completado', 'cancelado'];
    if (!estadosValidos.includes(nuevoEstado)) {
      throw new ValidationError(
        `Estado inválido. Debe ser uno de: ${estadosValidos.join(', ')}`
      );
    }

    return await this.update(id, { estado: nuevoEstado });
  }

  async getPagosPorUsuario(usuarioId) {
    return await this.findAll({ usuario_id: usuarioId });
  }

  async getEstadisticas() {
    const result = await this.db.query(`
      SELECT 
        COUNT(*) as total_pagos,
        COUNT(CASE WHEN estado = 'completado' THEN 1 END) as pagos_completados,
        COUNT(CASE WHEN estado = 'pendiente' THEN 1 END) as pagos_pendientes,
        COUNT(CASE WHEN estado = 'cancelado' THEN 1 END) as pagos_cancelados,
        COALESCE(SUM(CASE WHEN estado = 'completado' THEN monto END), 0) as monto_total_completado,
        COALESCE(AVG(CASE WHEN estado = 'completado' THEN monto END), 0) as monto_promedio
      FROM pagos
    `);
    return result.rows[0];
  }
}

// Factory para crear DAOs
class DAOFactory {
  static createUsuarioDAO(database) {
    return new UsuarioDAO(database);
  }

  static createPagoDAO(database) {
    return new PagoDAO(database);
  }

  static createAllDAOs(database) {
    return {
      usuarioDAO: new UsuarioDAO(database),
      pagoDAO: new PagoDAO(database)
    };
  }
}

module.exports = {
  BaseDAO,
  UsuarioDAO,
  PagoDAO,
  DAOFactory
};
