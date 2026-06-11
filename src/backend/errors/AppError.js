/**
 * Custom error classes for proper error propagation and differentiation.
 * Allows route handlers to distinguish validation errors (400) from
 * not-found errors (404) and internal server errors (500).
 */

class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}

class ValidationError extends AppError {
  constructor(message, errors = []) {
    super(message, 400);
    this.errors = errors;
  }
}

class NotFoundError extends AppError {
  constructor(resource = 'Recurso') {
    super(`${resource} no encontrado`, 404);
    this.resource = resource;
  }
}

class ConflictError extends AppError {
  constructor(message = 'El recurso ya existe') {
    super(message, 409);
  }
}

class DatabaseError extends AppError {
  constructor(message = 'Error de base de datos', originalError = null) {
    super(message, 500);
    this.originalError = originalError;
  }
}

class PaymentProviderError extends AppError {
  constructor(provider, message, originalError = null) {
    super(`Error del proveedor ${provider}: ${message}`, 502);
    this.provider = provider;
    this.originalError = originalError;
  }
}

module.exports = {
  AppError,
  ValidationError,
  NotFoundError,
  ConflictError,
  DatabaseError,
  PaymentProviderError
};
