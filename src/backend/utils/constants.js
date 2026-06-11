/**
 * Shared constants used across the application.
 * Eliminates duplicated literals in routes, models, and patterns.
 */

const ESTADOS_VALIDOS = ['pendiente', 'completado', 'cancelado'];

const SEED_USERS = [
  { nombre: 'Ana García', email: 'ana@utt.edu.mx', matricula: '2024001', carrera: 'Ingeniería en Software' },
  { nombre: 'Carlos López', email: 'carlos@utt.edu.mx', matricula: '2024002', carrera: 'Administración' },
  { nombre: 'María Hernández', email: 'maria@utt.edu.mx', matricula: '2024003', carrera: 'Contaduría' },
];

module.exports = { ESTADOS_VALIDOS, SEED_USERS };
