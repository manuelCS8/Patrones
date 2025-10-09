/**
 * Configuración global para las pruebas
 */

// Configurar timeout para pruebas asíncronas
jest.setTimeout(10000);

// Mock de console.log para pruebas más limpias
global.console = {
  ...console,
  // Deshabilitar logs durante las pruebas
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn()
};

// Configurar variables de entorno para pruebas
process.env.NODE_ENV = 'test';
process.env.DB_NAME = 'test_database';
process.env.PORT = '3001';
