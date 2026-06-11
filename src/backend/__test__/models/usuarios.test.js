const Usuario = require('../../models/usuarios');
const pool = require('../../config/database');

// Mock de la conexión a la base de datos
jest.mock('../../config/database');

describe('Modelo Usuario (cobertura completa)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('crearTabla', () => {
    it('debería crear la tabla de usuarios exitosamente', async () => {
      pool.query.mockResolvedValue({});

      await Usuario.crearTabla();

      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('CREATE TABLE IF NOT EXISTS usuarios')
      );
    });

    it('debería manejar errores al crear la tabla', async () => {
      pool.query.mockRejectedValue(new Error('Error de conexión'));

      await Usuario.crearTabla();

      expect(pool.query).toHaveBeenCalled();
    });
  });

  describe('crear', () => {
    it('debería crear un usuario exitosamente', async () => {
      const mockUsuario = {
        id: 1,
        nombre: 'Ana García',
        email: 'ana@utt.edu.mx',
        matricula: '2024001',
        carrera: 'TI'
      };

      pool.query.mockResolvedValue({ rows: [mockUsuario] });

      const result = await Usuario.crear('Ana García', 'ana@utt.edu.mx', '2024001', 'TI');

      expect(pool.query).toHaveBeenCalledWith(
        'INSERT INTO usuarios (nombre, email, matricula, carrera) VALUES ($1, $2, $3, $4) RETURNING *',
        ['Ana García', 'ana@utt.edu.mx', '2024001', 'TI']
      );
      expect(result).toEqual(mockUsuario);
    });

    it('debería lanzar error por email o matrícula duplicados', async () => {
      const error = { code: '23505' };
      pool.query.mockRejectedValue(error);

      await expect(Usuario.crear('Ana', 'ana@utt.edu.mx', '2024001', 'TI'))
        .rejects
        .toThrow('El email o matrícula ya existen');
    });

    it('debería propagar errores genéricos', async () => {
      pool.query.mockRejectedValue(new Error('Error inesperado'));

      await expect(Usuario.crear('Ana', 'ana@utt.edu.mx', '2024001', 'TI'))
        .rejects
        .toThrow('Error inesperado');
    });
  });

  describe('obtenerTodos', () => {
    it('debería obtener todos los usuarios', async () => {
      const mockUsuarios = [
        { id: 1, nombre: 'Ana García' },
        { id: 2, nombre: 'Carlos López' }
      ];

      pool.query.mockResolvedValue({ rows: mockUsuarios });

      const result = await Usuario.obtenerTodos();

      expect(pool.query).toHaveBeenCalledWith('SELECT * FROM usuarios ORDER BY fecha_inscripcion DESC');
      expect(result).toEqual(mockUsuarios);
    });

    it('debería propagar errores', async () => {
      pool.query.mockRejectedValue(new Error('Error de conexión'));

      await expect(Usuario.obtenerTodos())
        .rejects
        .toThrow('Error de conexión');
    });
  });

  describe('obtenerPorId', () => {
    it('debería obtener un usuario por su ID', async () => {
      const mockUsuario = {
        id: 1,
        nombre: 'Ana García',
        email: 'ana@utt.edu.mx',
        matricula: '2024001',
        carrera: 'TI'
      };

      pool.query.mockResolvedValue({ rows: [mockUsuario] });

      const result = await Usuario.obtenerPorId(1);

      expect(pool.query).toHaveBeenCalledWith('SELECT * FROM usuarios WHERE id = $1', [1]);
      expect(result).toEqual(mockUsuario);
    });

    it('debería retornar undefined si el usuario no existe', async () => {
      pool.query.mockResolvedValue({ rows: [] });

      const result = await Usuario.obtenerPorId(999);

      expect(result).toBeUndefined();
    });

    it('debería propagar errores', async () => {
      pool.query.mockRejectedValue(new Error('Error de conexión'));

      await expect(Usuario.obtenerPorId(1))
        .rejects
        .toThrow('Error de conexión');
    });
  });
});
