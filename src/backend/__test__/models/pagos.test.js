const Pago = require('../../models/pagos');
const pool = require('../../config/database');

// Mock de la conexión a la base de datos
jest.mock('../../config/database');

describe('Modelo Pago', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('crearTabla', () => {
    it('debería crear la tabla de pagos exitosamente', async () => {
      pool.query.mockResolvedValue({});

      await Pago.crearTabla();

      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('CREATE TABLE IF NOT EXISTS pagos')
      );
    });

    it('debería manejar errores al crear la tabla', async () => {
      pool.query.mockRejectedValue(new Error('Error de conexión'));

      await Pago.crearTabla();

      expect(pool.query).toHaveBeenCalled();
    });
  });

  describe('crear', () => {
    it('debería crear un pago exitosamente', async () => {
      const mockPago = {
        id: 1,
        usuario_id: 1,
        concepto: 'Inscripción Semestral',
        monto: 1500.00,
        referencia: 'PAY-123-ABC'
      };

      pool.query.mockResolvedValue({ rows: [mockPago] });

      const result = await Pago.crear(1, 'Inscripción Semestral', 1500.00);

      expect(pool.query).toHaveBeenCalledWith(
        'INSERT INTO pagos (usuario_id, concepto, monto, referencia) VALUES ($1, $2, $3, $4) RETURNING *',
        expect.arrayContaining([1, 'Inscripción Semestral', 1500.00])
      );
      expect(result).toEqual(mockPago);
    });

    it('debería lanzar error si el usuario no existe (foreign key violation)', async () => {
      const error = new Error('FK violation');
      error.code = '23503';
      pool.query.mockRejectedValue(error);

      await expect(Pago.crear(999, 'Inscripción', 1500))
        .rejects
        .toThrow('El usuario especificado no existe');
    });

    it('debería propagar errores genéricos', async () => {
      pool.query.mockRejectedValue(new Error('Error de conexión'));

      await expect(Pago.crear(1, 'Inscripción', 1500))
        .rejects
        .toThrow('Error de conexión');
    });
  });

  describe('obtenerTodos', () => {
    it('debería obtener todos los pagos con datos de usuario', async () => {
      const mockPagos = [
        { id: 1, concepto: 'Inscripción', monto: 1500, usuario_nombre: 'Ana', matricula: '2024001', carrera: 'TI' },
        { id: 2, concepto: 'Colegiatura', monto: 3000, usuario_nombre: 'Carlos', matricula: '2024002', carrera: 'ISC' }
      ];

      pool.query.mockResolvedValue({ rows: mockPagos });

      const result = await Pago.obtenerTodos();

      expect(pool.query).toHaveBeenCalledWith(expect.stringContaining('SELECT p.*'));
      expect(pool.query).toHaveBeenCalledWith(expect.stringContaining('JOIN usuarios u'));
      expect(result).toEqual(mockPagos);
    });

    it('debería propagar errores', async () => {
      pool.query.mockRejectedValue(new Error('Error de conexión'));

      await expect(Pago.obtenerTodos())
        .rejects
        .toThrow('Error de conexión');
    });
  });

  describe('obtenerPorId', () => {
    it('debería obtener un pago por su ID', async () => {
      const mockPago = {
        id: 1,
        concepto: 'Inscripción',
        monto: 1500,
        usuario_nombre: 'Ana'
      };

      pool.query.mockResolvedValue({ rows: [mockPago] });

      const result = await Pago.obtenerPorId(1);

      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('WHERE p.id = $1'),
        [1]
      );
      expect(result).toEqual(mockPago);
    });

    it('debería retornar undefined si el pago no existe', async () => {
      pool.query.mockResolvedValue({ rows: [] });

      const result = await Pago.obtenerPorId(999);

      expect(result).toBeUndefined();
    });

    it('debería propagar errores', async () => {
      pool.query.mockRejectedValue(new Error('Error de conexión'));

      await expect(Pago.obtenerPorId(1))
        .rejects
        .toThrow('Error de conexión');
    });
  });

  describe('obtenerPorUsuario', () => {
    it('debería obtener pagos de un usuario específico', async () => {
      const mockPagos = [
        { id: 1, concepto: 'Inscripción', monto: 1500, usuario_id: 1 },
        { id: 3, concepto: 'Laboratorio', monto: 500, usuario_id: 1 }
      ];

      pool.query.mockResolvedValue({ rows: mockPagos });

      const result = await Pago.obtenerPorUsuario(1);

      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('WHERE p.usuario_id = $1'),
        [1]
      );
      expect(result).toEqual(mockPagos);
    });

    it('debería retornar array vacío si el usuario no tiene pagos', async () => {
      pool.query.mockResolvedValue({ rows: [] });

      const result = await Pago.obtenerPorUsuario(999);

      expect(result).toEqual([]);
    });

    it('debería propagar errores', async () => {
      pool.query.mockRejectedValue(new Error('Error de conexión'));

      await expect(Pago.obtenerPorUsuario(1))
        .rejects
        .toThrow('Error de conexión');
    });
  });

  describe('actualizarEstado', () => {
    it('debería actualizar el estado de un pago', async () => {
      const mockPago = {
        id: 1,
        concepto: 'Inscripción',
        monto: 1500,
        estado: 'completado'
      };

      pool.query.mockResolvedValue({ rows: [mockPago] });

      const result = await Pago.actualizarEstado(1, 'completado');

      expect(pool.query).toHaveBeenCalledWith(
        'UPDATE pagos SET estado = $1, fecha_actualizacion = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
        ['completado', 1]
      );
      expect(result).toEqual(mockPago);
    });

    it('debería retornar undefined si el pago no existe', async () => {
      pool.query.mockResolvedValue({ rows: [] });

      const result = await Pago.actualizarEstado(999, 'completado');

      expect(result).toBeUndefined();
    });

    it('debería propagar errores', async () => {
      pool.query.mockRejectedValue(new Error('Error de conexión'));

      await expect(Pago.actualizarEstado(1, 'completado'))
        .rejects
        .toThrow('Error de conexión');
    });
  });

  describe('obtenerPorEstado', () => {
    it('debería obtener pagos filtrados por estado', async () => {
      const mockPagos = [
        { id: 1, concepto: 'Inscripción', monto: 1500, estado: 'pendiente' },
        { id: 2, concepto: 'Colegiatura', monto: 3000, estado: 'pendiente' }
      ];

      pool.query.mockResolvedValue({ rows: mockPagos });

      const result = await Pago.obtenerPorEstado('pendiente');

      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('WHERE p.estado = $1'),
        ['pendiente']
      );
      expect(result).toEqual(mockPagos);
    });

    it('debería retornar array vacío si no hay pagos con ese estado', async () => {
      pool.query.mockResolvedValue({ rows: [] });

      const result = await Pago.obtenerPorEstado('cancelado');

      expect(result).toEqual([]);
    });

    it('debería propagar errores', async () => {
      pool.query.mockRejectedValue(new Error('Error de conexión'));

      await expect(Pago.obtenerPorEstado('pendiente'))
        .rejects
        .toThrow('Error de conexión');
    });
  });

  describe('obtenerEstadisticas', () => {
    it('debería obtener estadísticas de pagos', async () => {
      const mockEstadisticas = {
        total_pagos: 10,
        pagos_completados: 5,
        pagos_pendientes: 3,
        pagos_cancelados: 2,
        monto_total_completado: 15000
      };

      pool.query.mockResolvedValue({ rows: [mockEstadisticas] });

      const result = await Pago.obtenerEstadisticas();

      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('COUNT(*) as total_pagos')
      );
      expect(result).toEqual(mockEstadisticas);
    });

    it('debería propagar errores', async () => {
      pool.query.mockRejectedValue(new Error('Error de conexión'));

      await expect(Pago.obtenerEstadisticas())
        .rejects
        .toThrow('Error de conexión');
    });
  });
});
