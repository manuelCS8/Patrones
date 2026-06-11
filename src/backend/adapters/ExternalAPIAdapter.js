const axios = require('axios');

class ExternalAPIAdapter {
  constructor(apiBaseUrl) {
    this.apiBaseUrl = apiBaseUrl;
  }

  async getPagos() {
    try {
      const res = await axios.get(`${this.apiBaseUrl}/api/pagos`);
      return this.transformPagos(res.data);
    } catch (error) {
      const status = error.response?.status;
      const detail = error.response?.data?.error || error.message;
      throw new Error(
        `Error obteniendo pagos desde API externa (status: ${status || 'N/A'}): ${detail}`
      );
    }
  }

  transformPagos(data) {
    if (!Array.isArray(data)) {
      throw new Error('Respuesta inesperada de la API externa: se esperaba un arreglo de pagos');
    }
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
