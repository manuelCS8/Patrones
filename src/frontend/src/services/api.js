import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

const apiService = {
  getUsuarios: () => api.get('/usuarios').then(res => res.data),
  createUsuario: (data) => api.post('/usuarios', data).then(res => res.data),
  getPagos: () => api.get('/pagos').then(res => res.data),
  createPago: (data) => api.post('/pagos', data).then(res => res.data),
  updatePagoEstado: (id, estado) => api.put(`/pagos/${id}/estado`, { estado }).then(res => res.data)
};

export default apiService;
