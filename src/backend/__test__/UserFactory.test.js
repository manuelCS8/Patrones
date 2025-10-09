const UserFactory = require('../models/UserFactory');
const Usuario = require('../models/usuarios');
const Pago = require('../models/pagos');

// Mock de los módulos
jest.mock('../models/usuarios');
jest.mock('../models/pagos');

describe('UserFactory', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('debería crear un usuario correctamente', async () => {
      const mockUsuario = { id: 1, nombre: 'Juan', email: 'juan@test.com' };
      Usuario.crear.mockResolvedValue(mockUsuario);

      const result = await UserFactory.create('usuario', {
        nombre: 'Juan',
        email: 'juan@test.com',
        matricula: '12345',
        carrera: 'Ingeniería'
      });

      expect(Usuario.crear).toHaveBeenCalledWith('Juan', 'juan@test.com', '12345', 'Ingeniería');
      expect(result).toEqual(mockUsuario);
    });

    it('debería crear un pago correctamente', async () => {
      const mockPago = { id: 1, monto: 100, concepto: 'Inscripción' };
      Pago.crear.mockResolvedValue(mockPago);

      const result = await UserFactory.create('pago', {
        usuario_id: 1,
        concepto: 'Inscripción',
        monto: 100
      });

      expect(Pago.crear).toHaveBeenCalledWith(1, 'Inscripción', 100);
      expect(result).toEqual(mockPago);
    });

    it('debería lanzar error para tipo inválido', async () => {
      await expect(UserFactory.create('tipo_invalido', {}))
        .rejects
        .toThrow('Tipo de entidad no válido');
    });
  });
});