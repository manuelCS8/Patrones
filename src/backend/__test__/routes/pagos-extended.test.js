const request = require('supertest');
const express = require('express');
const pagosRoutes = require('../../routes/pagos');
const Pago = require('../../models/pagos');

// Mock del modelo
jest.mock('../../models/pagos');

const app = express();
app.use(express.json());
app.use('/api/pagos', pagosRoutes);

describe('Rutas de Pagos (cobertura extendida)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/pagos - validaciones adicionales', () => {
    it('debería rechazar monto inválido (no numérico)', async () => {
      const response = await request(app)
        .post('/api/pagos')
        .send({
          usuario_id: 1,
          concepto: 'Inscripción',
          monto: 'abc'
        })
        .expect(400);

      expect(response.body).toHaveProperty('error', 'El monto debe ser un número positivo');
    });

    it('debería rechazar monto negativo', async () => {
      const response = await request(app)
        .post('/api/pagos')
        .send({
          usuario_id: 1,
          concepto: 'Inscripción',
          monto: -100
        })
        .expect(400);

      expect(response.body).toHaveProperty('error', 'El monto debe ser un número positivo');
    });

    it('debería rechazar monto cero (campos obligatorios)', async () => {
      const response = await request(app)
        .post('/api/pagos')
        .send({
          usuario_id: 1,
          concepto: 'Inscripción',
          monto: 0
        })
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Todos los campos son obligatorios');
    });

    it('debería manejar error de usuario inexistente', async () => {
      const UserFactory = require('../../models/UserFactory');
      jest.mock('../../models/UserFactory');
      UserFactory.create = jest.fn().mockRejectedValue(new Error('El usuario especificado no existe'));

      const response = await request(app)
        .post('/api/pagos')
        .send({
          usuario_id: 999,
          concepto: 'Inscripción',
          monto: 1500
        })
        .expect(400);

      expect(response.body).toHaveProperty('error', 'El usuario especificado no existe');
    });

    it('debería manejar errores internos al crear pago', async () => {
      const UserFactory = require('../../models/UserFactory');
      jest.mock('../../models/UserFactory');
      UserFactory.create = jest.fn().mockRejectedValue(new Error('Error de base de datos'));

      const response = await request(app)
        .post('/api/pagos')
        .send({
          usuario_id: 1,
          concepto: 'Inscripción',
          monto: 1500
        })
        .expect(500);

      expect(response.body).toHaveProperty('error', 'Error registrando pago');
      expect(response.body).toHaveProperty('detalles', 'Error de base de datos');
    });
  });

  describe('GET /api/pagos/:id', () => {
    it('debería obtener un pago por ID', async () => {
      const mockPago = {
        id: 1,
        concepto: 'Inscripción',
        monto: 1500,
        usuario_nombre: 'Ana'
      };

      Pago.obtenerPorId.mockResolvedValue(mockPago);

      const response = await request(app)
        .get('/api/pagos/1')
        .expect(200);

      expect(response.body).toEqual(mockPago);
      expect(Pago.obtenerPorId).toHaveBeenCalledWith('1');
    });

    it('debería retornar 404 si el pago no existe', async () => {
      Pago.obtenerPorId.mockResolvedValue(undefined);

      const response = await request(app)
        .get('/api/pagos/999')
        .expect(404);

      expect(response.body).toHaveProperty('error', 'Pago no encontrado');
    });

    it('debería manejar errores al obtener pago por ID', async () => {
      Pago.obtenerPorId.mockRejectedValue(new Error('Error de conexión'));

      const response = await request(app)
        .get('/api/pagos/1')
        .expect(500);

      expect(response.body).toHaveProperty('error', 'Error obteniendo pago');
      expect(response.body).toHaveProperty('detalles', 'Error de conexión');
    });
  });

  describe('GET /api/pagos/usuario/:usuario_id', () => {
    it('debería obtener pagos de un usuario', async () => {
      const mockPagos = [
        { id: 1, concepto: 'Inscripción', monto: 1500, usuario_id: 1 }
      ];

      Pago.obtenerPorUsuario.mockResolvedValue(mockPagos);

      const response = await request(app)
        .get('/api/pagos/usuario/1')
        .expect(200);

      expect(response.body).toEqual(mockPagos);
      expect(Pago.obtenerPorUsuario).toHaveBeenCalledWith('1');
    });

    it('debería manejar errores al obtener pagos del usuario', async () => {
      Pago.obtenerPorUsuario.mockRejectedValue(new Error('Error de conexión'));

      const response = await request(app)
        .get('/api/pagos/usuario/1')
        .expect(500);

      expect(response.body).toHaveProperty('error', 'Error obteniendo pagos del usuario');
    });
  });

  describe('GET /api/pagos/estado/:estado', () => {
    it('debería obtener pagos por estado válido', async () => {
      const mockPagos = [
        { id: 1, concepto: 'Inscripción', monto: 1500, estado: 'pendiente' }
      ];

      Pago.obtenerPorEstado.mockResolvedValue(mockPagos);

      const response = await request(app)
        .get('/api/pagos/estado/pendiente')
        .expect(200);

      expect(response.body).toEqual(mockPagos);
      expect(Pago.obtenerPorEstado).toHaveBeenCalledWith('pendiente');
    });

    it('debería rechazar estado inválido', async () => {
      const response = await request(app)
        .get('/api/pagos/estado/invalido')
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Estado inválido. Estados válidos: pendiente, completado, cancelado');
    });

    it('debería manejar errores al obtener pagos por estado', async () => {
      Pago.obtenerPorEstado.mockRejectedValue(new Error('Error de conexión'));

      const response = await request(app)
        .get('/api/pagos/estado/completado')
        .expect(500);

      expect(response.body).toHaveProperty('error', 'Error obteniendo pagos por estado');
    });
  });

  describe('PUT /api/pagos/:id/estado', () => {
    it('debería actualizar estado de pago exitosamente', async () => {
      const mockPago = {
        id: 1,
        concepto: 'Inscripción',
        monto: 1500,
        estado: 'completado'
      };

      Pago.actualizarEstado.mockResolvedValue(mockPago);

      const response = await request(app)
        .put('/api/pagos/1/estado')
        .send({ estado: 'completado' })
        .expect(200);

      expect(response.body).toHaveProperty('mensaje', 'Estado de pago actualizado exitosamente');
      expect(response.body.pago).toEqual(mockPago);
    });

    it('debería rechazar si no se proporciona estado', async () => {
      const response = await request(app)
        .put('/api/pagos/1/estado')
        .send({})
        .expect(400);

      expect(response.body).toHaveProperty('error', 'El estado es obligatorio');
    });

    it('debería rechazar estado inválido', async () => {
      const response = await request(app)
        .put('/api/pagos/1/estado')
        .send({ estado: 'invalido' })
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Estado inválido. Estados válidos: pendiente, completado, cancelado');
    });

    it('debería retornar 404 si el pago no existe', async () => {
      Pago.actualizarEstado.mockResolvedValue(undefined);

      const response = await request(app)
        .put('/api/pagos/999/estado')
        .send({ estado: 'completado' })
        .expect(404);

      expect(response.body).toHaveProperty('error', 'Pago no encontrado');
    });

    it('debería manejar errores al actualizar estado', async () => {
      Pago.actualizarEstado.mockRejectedValue(new Error('Error de conexión'));

      const response = await request(app)
        .put('/api/pagos/1/estado')
        .send({ estado: 'completado' })
        .expect(500);

      expect(response.body).toHaveProperty('error', 'Error actualizando estado del pago');
    });
  });

  describe('GET /api/pagos/estadisticas/dashboard', () => {
    it('debería obtener estadísticas del dashboard', async () => {
      const mockEstadisticas = {
        total_pagos: 10,
        pagos_completados: 5,
        pagos_pendientes: 3,
        pagos_cancelados: 2,
        monto_total_completado: 15000
      };

      Pago.obtenerEstadisticas.mockResolvedValue(mockEstadisticas);

      const response = await request(app)
        .get('/api/pagos/estadisticas/dashboard')
        .expect(200);

      expect(response.body).toEqual(mockEstadisticas);
      expect(Pago.obtenerEstadisticas).toHaveBeenCalled();
    });

    it('debería manejar errores al obtener estadísticas', async () => {
      Pago.obtenerEstadisticas.mockRejectedValue(new Error('Error de conexión'));

      const response = await request(app)
        .get('/api/pagos/estadisticas/dashboard')
        .expect(500);

      expect(response.body).toHaveProperty('error', 'Error obteniendo estadísticas');
    });
  });
});
