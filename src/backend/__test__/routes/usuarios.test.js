const request = require('supertest');
const express = require('express');
const usuariosRoutes = require('../../routes/usuarios');
const Usuario = require('../../models/usuarios');
const UserFactory = require('../../models/UserFactory');

// Mock de los modelos
jest.mock('../../models/usuarios');
jest.mock('../../models/UserFactory');

const app = express();
app.use(express.json());
app.use('/api/usuarios', usuariosRoutes);

describe('Rutas de Usuarios', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/usuarios', () => {
    it('debería obtener todos los usuarios', async () => {
      const mockUsuarios = [
        { id: 1, nombre: 'Ana García', email: 'ana@utt.edu.mx', matricula: '2024001', carrera: 'TI' },
        { id: 2, nombre: 'Carlos López', email: 'carlos@utt.edu.mx', matricula: '2024002', carrera: 'ISC' }
      ];

      Usuario.obtenerTodos.mockResolvedValue(mockUsuarios);

      const response = await request(app)
        .get('/api/usuarios')
        .expect(200);

      expect(response.body).toEqual(mockUsuarios);
      expect(Usuario.obtenerTodos).toHaveBeenCalled();
    });

    it('debería manejar errores al obtener usuarios', async () => {
      Usuario.obtenerTodos.mockRejectedValue(new Error('Error de base de datos'));

      const response = await request(app)
        .get('/api/usuarios')
        .expect(500);

      expect(response.body).toHaveProperty('error', 'Error interno del servidor');
      expect(response.body).toHaveProperty('detalles', 'Error de base de datos');
    });
  });

  describe('POST /api/usuarios', () => {
    it('debería crear un usuario exitosamente', async () => {
      const mockUsuario = {
        id: 1,
        nombre: 'Ana García',
        email: 'ana@utt.edu.mx',
        matricula: '2024001',
        carrera: 'TI'
      };

      UserFactory.create.mockResolvedValue(mockUsuario);

      const response = await request(app)
        .post('/api/usuarios')
        .send({
          nombre: 'Ana García',
          email: 'ana@utt.edu.mx',
          matricula: '2024001',
          carrera: 'TI'
        })
        .expect(201);

      expect(response.body).toHaveProperty('mensaje', 'Usuario creado exitosamente');
      expect(response.body.usuario).toEqual(mockUsuario);
      expect(UserFactory.create).toHaveBeenCalledWith('usuario', {
        nombre: 'Ana García',
        email: 'ana@utt.edu.mx',
        matricula: '2024001',
        carrera: 'TI'
      });
    });

    it('debería validar campos obligatorios - todos vacíos', async () => {
      const response = await request(app)
        .post('/api/usuarios')
        .send({})
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Todos los campos son obligatorios');
    });

    it('debería validar campos obligatorios - falta nombre', async () => {
      const response = await request(app)
        .post('/api/usuarios')
        .send({ email: 'ana@utt.edu.mx', matricula: '2024001', carrera: 'TI' })
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Todos los campos son obligatorios');
    });

    it('debería validar campos obligatorios - falta email', async () => {
      const response = await request(app)
        .post('/api/usuarios')
        .send({ nombre: 'Ana', matricula: '2024001', carrera: 'TI' })
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Todos los campos son obligatorios');
    });

    it('debería manejar error de email o matrícula duplicados', async () => {
      const error = new Error('Duplicate');
      error.code = '23505';
      UserFactory.create.mockRejectedValue(error);

      const response = await request(app)
        .post('/api/usuarios')
        .send({
          nombre: 'Ana García',
          email: 'ana@utt.edu.mx',
          matricula: '2024001',
          carrera: 'TI'
        })
        .expect(400);

      expect(response.body).toHaveProperty('error', 'El email o matrícula ya están registrados');
    });

    it('debería manejar errores internos del servidor', async () => {
      UserFactory.create.mockRejectedValue(new Error('Error inesperado'));

      const response = await request(app)
        .post('/api/usuarios')
        .send({
          nombre: 'Ana García',
          email: 'ana@utt.edu.mx',
          matricula: '2024001',
          carrera: 'TI'
        })
        .expect(500);

      expect(response.body).toHaveProperty('error', 'Error creando usuario');
      expect(response.body).toHaveProperty('detalles', 'Error inesperado');
    });
  });

  describe('GET /api/usuarios/:id', () => {
    it('debería obtener un usuario por ID', async () => {
      const mockUsuario = {
        id: 1,
        nombre: 'Ana García',
        email: 'ana@utt.edu.mx',
        matricula: '2024001',
        carrera: 'TI'
      };

      Usuario.obtenerPorId.mockResolvedValue(mockUsuario);

      const response = await request(app)
        .get('/api/usuarios/1')
        .expect(200);

      expect(response.body).toEqual(mockUsuario);
      expect(Usuario.obtenerPorId).toHaveBeenCalledWith('1');
    });

    it('debería retornar 404 si el usuario no existe', async () => {
      Usuario.obtenerPorId.mockResolvedValue(undefined);

      const response = await request(app)
        .get('/api/usuarios/999')
        .expect(404);

      expect(response.body).toHaveProperty('error', 'Usuario no encontrado');
    });

    it('debería manejar errores al obtener usuario por ID', async () => {
      Usuario.obtenerPorId.mockRejectedValue(new Error('Error de conexión'));

      const response = await request(app)
        .get('/api/usuarios/1')
        .expect(500);

      expect(response.body).toHaveProperty('error', 'Error obteniendo usuario');
      expect(response.body).toHaveProperty('detalles', 'Error de conexión');
    });
  });
});
