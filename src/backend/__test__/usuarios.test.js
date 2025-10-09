const Usuario = require('../models/usuarios');
const pool = require('../config/database');

// Mock de la conexión a la base de datos
jest.mock('../config/database');

describe('Modelo Usuario', () => {
  beforeEach(() => {
    jest.clearAllMocks();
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

    it('debería lanzar error por email duplicado', async () => {
      const error = { code: '23505' };
      pool.query.mockRejectedValue(error);

      await expect(Usuario.crear('Ana', 'ana@utt.edu.mx', '2024001', 'TI'))
        .rejects
        .toThrow('El email o matrícula ya existen');
    });
  });

  describe('obtenerTodos', () => {
    it('debería obtener todos los usuarios', async () => {
      const mockUsuarios = [
        { id: 1, nombre: 'Usuario 1' },
        { id: 2, nombre: 'Usuario 2' }
      ];

      pool.query.mockResolvedValue({ rows: mockUsuarios });

      const result = await Usuario.obtenerTodos();

      expect(pool.query).toHaveBeenCalledWith('SELECT * FROM usuarios ORDER BY fecha_inscripcion DESC');
      expect(result).toEqual(mockUsuarios);
    });
  });
});