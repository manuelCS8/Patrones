/**
 * Shared Express middleware extracted from the three server files
 * (server.js, server-sqlite.js, server-patterns.js) where they
 * were duplicated verbatim.
 */

const cors = require('cors');
const express = require('express');

function setupMiddleware(app) {
  app.use(cors());
  app.use(express.json());

  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
  });
}

function errorHandler(err, req, res, _next) {
  console.error('Error del servidor:', err);
  res.status(500).json({
    error: 'Error interno del servidor',
    detalles: err.message,
  });
}

function notFoundHandler(req, res) {
  res.status(404).json({
    error: 'Ruta no encontrada',
    path: req.originalUrl,
  });
}

module.exports = { setupMiddleware, errorHandler, notFoundHandler };
