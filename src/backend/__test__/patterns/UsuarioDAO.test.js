/**
 * Pruebas unitarias para UsuarioDAO Pattern
 * Cobertura completa del patrón DAO
 */

// Mock de ValidationService ANTES de importar
jest.mock('../../patterns/ValidationStrategy', () => {
  const mockValidationService = {
    validateUsuario: jest.fn().mockReturnValue({ isValid: true, errors: [] }),
    validatePago: jest.fn().mockReturnValue({ isValid: true, errors: [] })
  };
  
  return {
    ValidationService: {
      getInstance: jest.fn(() => mockValidationService)
    }
  };
});

const { BaseDAO, UsuarioDAO, PagoDAO, DAOFactory } = require('../../patterns/UsuarioDAO');

// Mock de la base de datos
const mockDatabase = {
  query: jest.fn()
};

describe('DAO Pattern', () => {
  
  describe('BaseDAO', () => {
    it('debería ser una clase abstracta', () => {
      const dao = new BaseDAO('test_table');
      expect(dao.tableName).toBe('test_table');
      
      expect(() => dao.create()).toThrow('Método create debe ser implementado');
      expect(() => dao.findById()).toThrow('Método findById debe ser implementado');
      expect(() => dao.findAll()).toThrow('Método findAll debe ser implementado');
      expect(() => dao.update()).toThrow('Método update debe ser implementado');
      expect(() => dao.delete()).toThrow('Método delete debe ser implementado');
    });
  });

  describe('UsuarioDAO', () => {
    let usuarioDAO;
    let mockValidationService;

    beforeEach(() => {
      jest.clearAllMocks();
      usuarioDAO = new UsuarioDAO(mockDatabase);
      mockValidationService = usuarioDAO.validationService;
    });

    describe('create', () => {
      it('debería crear usuario exitosamente', async () => {
        const usuarioData = {
          nombre: 'Ana García',
          email: 'ana@utt.edu.mx',
          matricula: '2024001',
          carrera: 'Ingeniería en Software'
        };

        mockValidationService.validateUsuario.mockReturnValue({ isValid: true, errors: [] });
        mockDatabase.query.mockResolvedValueOnce({ lastID: 1 });
        mockDatabase.query.mockResolvedValueOnce({ rows: [{ id: 1, ...usuarioData }] });

        const result = await usuarioDAO.create(usuarioData);

        expect(mockValidationService.validateUsuario).toHaveBeenCalledWith(usuarioData);
        expect(mockDatabase.query).toHaveBeenCalledWith(
          'INSERT INTO usuarios (nombre, email, matricula, carrera) VALUES (?, ?, ?, ?)',
          ['Ana García', 'ana@utt.edu.mx', '2024001', 'Ingeniería en Software']
        );
        expect(result).toEqual({ id: 1, ...usuarioData });
      });

      it('debería lanzar error por datos inválidos', async () => {
        const usuarioData = {
          nombre: 'Ana',
          email: 'invalid-email',
          matricula: 'invalid',
          carrera: 'Carrera Inexistente'
        };

        mockValidationService.validateUsuario.mockReturnValue({
          isValid: false,
          errors: ['Nombre inválido', 'Email inválido']
        });

        await expect(usuarioDAO.create(usuarioData)).rejects.toThrow(
          'Datos de usuario inválidos: Nombre inválido, Email inválido'
        );
      });

      it('debería lanzar error por email/matrícula duplicada', async () => {
        const usuarioData = {
          nombre: 'Ana García',
          email: 'ana@utt.edu.mx',
          matricula: '2024001',
          carrera: 'Ingeniería en Software'
        };

        mockValidationService.validateUsuario.mockReturnValue({ isValid: true, errors: [] });
        mockDatabase.query.mockRejectedValue(new Error('UNIQUE constraint failed'));

        await expect(usuarioDAO.create(usuarioData)).rejects.toThrow('El email o matrícula ya existen');
      });
    });

    describe('findById', () => {
      it('debería encontrar usuario por ID', async () => {
        const mockUsuario = { id: 1, nombre: 'Ana García' };
        mockDatabase.query.mockResolvedValue({ rows: [mockUsuario] });

        const result = await usuarioDAO.findById(1);

        expect(mockDatabase.query).toHaveBeenCalledWith('SELECT * FROM usuarios WHERE id = ?', [1]);
        expect(result).toEqual(mockUsuario);
      });

      it('debería retornar null si no encuentra usuario', async () => {
        mockDatabase.query.mockResolvedValue({ rows: [] });

        const result = await usuarioDAO.findById(999);

        expect(result).toBeNull();
      });
    });

    describe('findAll', () => {
      it('debería obtener todos los usuarios', async () => {
        const mockUsuarios = [
          { id: 1, nombre: 'Ana García' },
          { id: 2, nombre: 'Carlos López' }
        ];
        mockDatabase.query.mockResolvedValue({ rows: mockUsuarios });

        const result = await usuarioDAO.findAll();

        expect(mockDatabase.query).toHaveBeenCalledWith('SELECT * FROM usuarios ORDER BY fecha_inscripcion DESC');
        expect(result).toEqual(mockUsuarios);
      });

      it('debería aplicar filtros correctamente', async () => {
        const mockUsuarios = [{ id: 1, nombre: 'Ana García', carrera: 'Ingeniería en Software' }];
        mockDatabase.query.mockResolvedValue({ rows: mockUsuarios });

        const result = await usuarioDAO.findAll({
          carrera: 'Ingeniería en Software',
          search: 'Ana',
          limit: 10,
          offset: 0
        });

        expect(mockDatabase.query).toHaveBeenCalledWith(
          'SELECT * FROM usuarios WHERE carrera = ? AND (nombre LIKE ? OR email LIKE ? OR matricula LIKE ?) ORDER BY fecha_inscripcion DESC LIMIT ? OFFSET ?',
          ['Ingeniería en Software', '%Ana%', '%Ana%', '%Ana%', 10, 0]
        );
        expect(result).toEqual(mockUsuarios);
      });
    });

    describe('update', () => {
      it('debería actualizar usuario exitosamente', async () => {
        const existingUser = { id: 1, nombre: 'Ana García', email: 'ana@utt.edu.mx' };
        const updateData = { nombre: 'Ana García López' };

        mockDatabase.query.mockResolvedValueOnce({ rows: [existingUser] });
        mockValidationService.validateUsuario.mockReturnValue({ isValid: true, errors: [] });
        mockDatabase.query.mockResolvedValueOnce({});
        mockDatabase.query.mockResolvedValueOnce({ rows: [{ id: 1, ...existingUser, ...updateData }] });

        const result = await usuarioDAO.update(1, updateData);

        expect(mockDatabase.query).toHaveBeenCalledWith(
          'UPDATE usuarios SET nombre = ? WHERE id = ?',
          ['Ana García López', 1]
        );
        expect(result).toEqual({ id: 1, ...existingUser, ...updateData });
      });

      it('debería lanzar error si usuario no existe', async () => {
        mockDatabase.query.mockResolvedValue({ rows: [] });

        await expect(usuarioDAO.update(999, { nombre: 'Test' })).rejects.toThrow('Usuario no encontrado');
      });

      it('debería lanzar error si no hay datos para actualizar', async () => {
        const existingUser = { id: 1, nombre: 'Ana García' };
        mockDatabase.query.mockResolvedValue({ rows: [existingUser] });

        await expect(usuarioDAO.update(1, {})).rejects.toThrow('No hay datos para actualizar');
      });
    });

    describe('delete', () => {
      it('debería eliminar usuario exitosamente', async () => {
        const existingUser = { id: 1, nombre: 'Ana García' };
        mockDatabase.query.mockResolvedValueOnce({ rows: [existingUser] });
        mockDatabase.query.mockResolvedValueOnce({});

        const result = await usuarioDAO.delete(1);

        expect(mockDatabase.query).toHaveBeenCalledWith('DELETE FROM usuarios WHERE id = ?', [1]);
        expect(result).toBe(true);
      });

      it('debería lanzar error si usuario no existe', async () => {
        mockDatabase.query.mockResolvedValue({ rows: [] });

        await expect(usuarioDAO.delete(999)).rejects.toThrow('Usuario no encontrado');
      });
    });

    describe('Métodos específicos del dominio', () => {
      it('debería encontrar usuario por email', async () => {
        const mockUsuario = { id: 1, email: 'ana@utt.edu.mx' };
        mockDatabase.query.mockResolvedValue({ rows: [mockUsuario] });

        const result = await usuarioDAO.findByEmail('ana@utt.edu.mx');

        expect(mockDatabase.query).toHaveBeenCalledWith('SELECT * FROM usuarios WHERE email = ?', ['ana@utt.edu.mx']);
        expect(result).toEqual(mockUsuario);
      });

      it('debería encontrar usuario por matrícula', async () => {
        const mockUsuario = { id: 1, matricula: '2024001' };
        mockDatabase.query.mockResolvedValue({ rows: [mockUsuario] });

        const result = await usuarioDAO.findByMatricula('2024001');

        expect(mockDatabase.query).toHaveBeenCalledWith('SELECT * FROM usuarios WHERE matricula = ?', ['2024001']);
        expect(result).toEqual(mockUsuario);
      });

      it('debería obtener usuarios por carrera', async () => {
        const mockUsuarios = [
          { id: 1, nombre: 'Ana García', carrera: 'Ingeniería en Software' },
          { id: 2, nombre: 'Carlos López', carrera: 'Ingeniería en Software' }
        ];
        mockDatabase.query.mockResolvedValue({ rows: mockUsuarios });

        const result = await usuarioDAO.findByCarrera('Ingeniería en Software');

        expect(mockDatabase.query).toHaveBeenCalledWith(
          'SELECT * FROM usuarios WHERE carrera = ? ORDER BY nombre',
          ['Ingeniería en Software']
        );
        expect(result).toEqual(mockUsuarios);
      });

      it('debería obtener estadísticas', async () => {
        const mockStats = {
          total_usuarios: 100,
          total_carreras: 10,
          usuarios_hoy: 5,
          usuarios_semana: 25
        };
        mockDatabase.query.mockResolvedValue({ rows: [mockStats] });

        const result = await usuarioDAO.getEstadisticas();

        expect(result).toEqual(mockStats);
      });

      it('debería obtener usuarios por carrera', async () => {
        const mockStats = [
          { carrera: 'Ingeniería en Software', cantidad: 25 },
          { carrera: 'Administración', cantidad: 20 }
        ];
        mockDatabase.query.mockResolvedValue({ rows: mockStats });

        const result = await usuarioDAO.getUsuariosPorCarrera();

        expect(result).toEqual(mockStats);
      });
    });
  });

  describe('PagoDAO', () => {
    let pagoDAO;
    let mockValidationService;

    beforeEach(() => {
      jest.clearAllMocks();
      pagoDAO = new PagoDAO(mockDatabase);
      mockValidationService = pagoDAO.validationService;
    });

    describe('create', () => {
      it('debería crear pago exitosamente', async () => {
        const pagoData = {
          usuario_id: 1,
          concepto: 'Inscripción Semestral',
          monto: 1500.50,
          referencia: 'PAY-1234567890123-ABCDE'
        };

        mockValidationService.validatePago.mockReturnValue({ isValid: true, errors: [] });
        mockDatabase.query.mockResolvedValueOnce({ lastID: 1 });
        mockDatabase.query.mockResolvedValueOnce({ rows: [{ id: 1, ...pagoData }] });

        const result = await pagoDAO.create(pagoData);

        expect(mockValidationService.validatePago).toHaveBeenCalledWith(pagoData);
        expect(result).toEqual({ id: 1, ...pagoData });
      });

      it('debería lanzar error por datos inválidos', async () => {
        const pagoData = {
          usuario_id: 0,
          concepto: 'AB',
          monto: -100
        };

        mockValidationService.validatePago.mockReturnValue({
          isValid: false,
          errors: ['Usuario ID inválido', 'Monto inválido']
        });

        await expect(pagoDAO.create(pagoData)).rejects.toThrow(
          'Datos de pago inválidos: Usuario ID inválido, Monto inválido'
        );
      });
    });

    describe('findById', () => {
      it('debería encontrar pago por ID con información de usuario', async () => {
        const mockPago = {
          id: 1,
          concepto: 'Inscripción Semestral',
          usuario_nombre: 'Ana García',
          matricula: '2024001'
        };
        mockDatabase.query.mockResolvedValue({ rows: [mockPago] });

        const result = await pagoDAO.findById(1);

        expect(mockDatabase.query).toHaveBeenCalledWith(
          expect.stringContaining('SELECT p.*, u.nombre as usuario_nombre'),
          [1]
        );
        expect(result).toEqual(mockPago);
      });
    });

    describe('findAll', () => {
      it('debería obtener todos los pagos con información de usuario', async () => {
        const mockPagos = [
          { id: 1, concepto: 'Inscripción', usuario_nombre: 'Ana García' },
          { id: 2, concepto: 'Colegiatura', usuario_nombre: 'Carlos López' }
        ];
        mockDatabase.query.mockResolvedValue({ rows: mockPagos });

        const result = await pagoDAO.findAll();

        expect(mockDatabase.query).toHaveBeenCalledWith(
          expect.stringContaining('SELECT p.*, u.nombre as usuario_nombre'),
          []
        );
        expect(result).toEqual(mockPagos);
      });

      it('debería aplicar filtros de fecha', async () => {
        const mockPagos = [{ id: 1, concepto: 'Inscripción' }];
        mockDatabase.query.mockResolvedValue({ rows: mockPagos });

        const result = await pagoDAO.findAll({
          estado: 'pendiente',
          fecha_desde: '2024-01-01',
          fecha_hasta: '2024-12-31'
        });

        expect(mockDatabase.query).toHaveBeenCalledWith(
          expect.stringContaining('WHERE p.estado = ? AND DATE(p.fecha_creacion) >= DATE(?) AND DATE(p.fecha_creacion) <= DATE(?)'),
          ['pendiente', '2024-01-01', '2024-12-31']
        );
      });
    });

    describe('updateEstado', () => {
      it('debería actualizar estado correctamente', async () => {
        const mockPago = { id: 1, estado: 'pendiente' };
        mockDatabase.query.mockResolvedValueOnce({ rows: [mockPago] });
        mockDatabase.query.mockResolvedValueOnce({});
        mockDatabase.query.mockResolvedValueOnce({ rows: [{ id: 1, estado: 'completado' }] });

        const result = await pagoDAO.updateEstado(1, 'completado');

        expect(mockDatabase.query).toHaveBeenCalledWith(
          'UPDATE pagos SET estado = ? WHERE id = ?',
          ['completado', 1]
        );
        expect(result).toEqual({ id: 1, estado: 'completado' });
      });

      it('debería lanzar error por estado inválido', async () => {
        await expect(pagoDAO.updateEstado(1, 'invalid')).rejects.toThrow(
          'Estado inválido. Debe ser uno de: pendiente, completado, cancelado'
        );
      });
    });

    describe('Métodos específicos del dominio', () => {
      it('debería obtener pagos por usuario', async () => {
        const mockPagos = [{ id: 1, usuario_id: 1, concepto: 'Inscripción' }];
        mockDatabase.query.mockResolvedValue({ rows: mockPagos });

        const result = await pagoDAO.getPagosPorUsuario(1);

        expect(result).toEqual(mockPagos);
      });

      it('debería obtener estadísticas de pagos', async () => {
        const mockStats = {
          total_pagos: 100,
          pagos_completados: 80,
          pagos_pendientes: 15,
          pagos_cancelados: 5,
          monto_total_completado: 150000,
          monto_promedio: 1875
        };
        mockDatabase.query.mockResolvedValue({ rows: [mockStats] });

        const result = await pagoDAO.getEstadisticas();

        expect(result).toEqual(mockStats);
      });
    });
  });

  describe('DAOFactory', () => {
    it('debería crear UsuarioDAO', () => {
      const dao = DAOFactory.createUsuarioDAO(mockDatabase);
      expect(dao).toBeInstanceOf(UsuarioDAO);
    });

    it('debería crear PagoDAO', () => {
      const dao = DAOFactory.createPagoDAO(mockDatabase);
      expect(dao).toBeInstanceOf(PagoDAO);
    });

    it('debería crear todos los DAOs', () => {
      const daos = DAOFactory.createAllDAOs(mockDatabase);
      
      expect(daos.usuarioDAO).toBeInstanceOf(UsuarioDAO);
      expect(daos.pagoDAO).toBeInstanceOf(PagoDAO);
    });
  });
});
