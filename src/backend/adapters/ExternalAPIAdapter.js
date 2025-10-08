const axios = require('axios');

class ExternalAPIAdapter {
  constructor(apiBaseUrl) {
    this.apiBaseUrl = apiBaseUrl;
  }

  async getPagos() {
    const res = await axios.get(`${this.apiBaseUrl}/api/pagos`);
    return this.transformPagos(res.data);
  }

  transformPagos(data) {
    // Estructura uniforme para el frontend
    return data.map(pago => ({
      id: pago.id,
      usuario: pago.usuario_nombre,
      concepto: pago.concepto,
      monto: pago.monto,
      estado: pago.estado,
      referencia: pago.referencia,
    }));
  }
}

module.exports = ExternalAPIAdapter;
