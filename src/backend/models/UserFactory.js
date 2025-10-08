const Usuario = require('./usuarios');
const Pago = require('./pagos');

class UserFactory {
  static create(type, data) {
    switch (type) {
      case 'usuario':
        return Usuario.crear(data.nombre, data.email, data.matricula, data.carrera);
      case 'pago':
        return Pago.crear(data.usuario_id, data.concepto, data.monto);
      default:
        throw new Error('Tipo de entidad no válido');
    }
  }
}

module.exports = UserFactory;
