const request = require('supertest');
const express = require('express');
const pagosRoutes = require('../../routes/pagos');
const Pago = require('../../models/pagos');

// Mock del modelo
jest.mock('../../models/pagos');

const app = express();
app.use(express.json());
app.use('/api/pagos', pagosRoutes);

describe('Rutas de Pagos', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/pagos', () => {
    it('debería obtener todos los pagos', async () => {
      const mockPagos = [
        { id: 1, concepto: 'Inscripción', monto: 100 },
        { id: 2, concepto: 'Colegiatura', monto: 200 }
      ];

      Pago.obtenerTodos.mockResolvedValue(mockPagos);

      const response = await request(app)
        .get('/api/pagos')
        .expect(200);

      expect(response.body).toEqual(mockPagos);
      expect(Pago.obtenerTodos).toHaveBeenCalled();
    });

    it('debería manejar errores al obtener pagos', async () => {
      Pago.obtenerTodos.mockRejectedValue(new Error('Error de base de datos'));

      const response = await request(app)
        .get('/api/pagos')
        .expect(500);

      expect(response.body).toHaveProperty('error', 'Error interno del servidor');
    });
  });

  describe('POST /api/pagos', () => {
    it('debería crear un pago exitosamente', async () => {
      const nuevoPago = {
        id: 1,
        usuario_id: 1,
        concepto: 'Inscripción',
        monto: 100,
        referencia: 'PAY-12345'
      };

      Pago.crear.mockResolvedValue(nuevoPago);

      const response = await request(app)
        .post('/api/pagos')
        .send({
          usuario_id: 1,
          concepto: 'Inscripción',
          monto: 100
        })
        .expect(201);

      expect(response.body).toHaveProperty('mensaje', 'Pago registrado exitosamente');
      expect(response.body.pago).toEqual(nuevoPago);
    });

    it('debería validar campos obligatorios', async () => {
      const response = await request(app)
        .post('/api/pagos')
        .send({})
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Todos los campos son obligatorios');
    });
  });
});