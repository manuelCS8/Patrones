/**
 * Strategy Pattern - Patrón de Comportamiento
 * Define una familia de algoritmos, los encapsula y los hace intercambiables
 * Útil para diferentes tipos de validación
 */

const crypto = require('crypto');

// Interfaz Strategy
class ValidationStrategy {
  validate(data) {
    throw new Error('Método validate debe ser implementado');
  }

  getErrorMessage() {
    return 'Validación falló';
  }
}

// Estrategia para validar emails
class EmailValidationStrategy extends ValidationStrategy {
  validate(email) {
    // Validación más estricta de email
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email) && 
           !email.includes('..') && 
           !email.startsWith('.') && 
           !email.endsWith('.') &&
           email.split('@').length === 2;
  }

  getErrorMessage() {
    return 'Email inválido. Debe tener formato válido (ejemplo@dominio.com)';
  }
}

// Estrategia para validar matrículas UTT
class MatriculaValidationStrategy extends ValidationStrategy {
  validate(matricula) {
    // Formato: YYYY + 3 dígitos (ej: 2024001)
    // Debe ser exactamente 7 caracteres
    if (matricula.length !== 7) return false;
    
    const matriculaRegex = /^20\d{2}\d{3}$/;
    if (!matriculaRegex.test(matricula)) return false;
    
    // Validar que el año sea válido (2023-2025 para matrículas actuales)
    const year = parseInt(matricula.substring(0, 4));
    if (year < 2023 || year > 2025) return false;
    
    // Validar que la secuencia sea válida
    const sequence = parseInt(matricula.substring(4));
    if (year === 2023) {
      // Para 2023, solo secuencias 100-999
      return sequence >= 100 && sequence <= 999;
    } else {
      // Para 2024+, secuencias 001-999
      return sequence >= 1 && sequence <= 999;
    }
  }

  getErrorMessage() {
    return 'Matrícula inválida. Debe tener formato YYYYNNN (ej: 2024001)';
  }

  validateYear(matricula) {
    const year = parseInt(matricula.substring(0, 4));
    const currentYear = new Date().getFullYear();
    return year >= 2020 && year <= currentYear + 1;
  }

  validateSequence(matricula) {
    const sequence = parseInt(matricula.substring(4));
    return sequence >= 1 && sequence <= 999;
  }
}

// Estrategia para validar montos de pago
class MontoValidationStrategy extends ValidationStrategy {
  constructor(minAmount = 1, maxAmount = 50000) {
    super();
    this.minAmount = minAmount;
    this.maxAmount = maxAmount;
  }

  validate(monto) {
    const amount = parseFloat(monto);
    
    if (isNaN(amount)) return false;
    if (amount < this.minAmount) return false;
    if (amount > this.maxAmount) return false;
    
    // Validar que tenga máximo 2 decimales
    const decimalPlaces = (amount.toString().split('.')[1] || '').length;
    return decimalPlaces <= 2;
  }

  getErrorMessage() {
    return `Monto inválido. Debe estar entre $${this.minAmount} y $${this.maxAmount} con máximo 2 decimales`;
  }
}

// Estrategia para validar nombres
class NombreValidationStrategy extends ValidationStrategy {
  validate(nombre) {
    if (!nombre || typeof nombre !== 'string') return false;
    
    // Debe tener al menos 2 palabras
    const words = nombre.trim().split(/\s+/);
    if (words.length < 2) return false;
    
    // Cada palabra debe tener al menos 2 caracteres
    const validWords = words.every(word => 
      word.length >= 2 && /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(word)
    );
    
    return validWords && nombre.length >= 5 && nombre.length <= 100;
  }

  getErrorMessage() {
    return 'Nombre inválido. Debe tener al menos 2 palabras, solo letras y espacios, entre 5 y 100 caracteres';
  }
}

// Estrategia para validar carreras
class CarreraValidationStrategy extends ValidationStrategy {
  constructor() {
    super();
    this.carrerasValidas = [
      'Ingeniería en Software',
      'Ingeniería en Sistemas',
      'Administración',
      'Contaduría',
      'Mercadotecnia',
      'Diseño Gráfico',
      'Gastronomía',
      'Turismo',
      'Ingeniería Industrial',
      'Ingeniería en Mecatrónica'
    ];
  }

  validate(carrera) {
    return this.carrerasValidas.includes(carrera);
  }

  getErrorMessage() {
    return `Carrera inválida. Debe ser una de: ${this.carrerasValidas.join(', ')}`;
  }

  getCarrerasValidas() {
    return [...this.carrerasValidas];
  }
}

// Estrategia para validar referencias de pago
class ReferenciaValidationStrategy extends ValidationStrategy {
  validate(referencia) {
    if (!referencia || typeof referencia !== 'string') return false;
    
    // Formato: PAY-timestamp-randomString
    const referenciaRegex = /^PAY-\d{13}-[A-Z0-9]{5}$/;
    return referenciaRegex.test(referencia);
  }

  getErrorMessage() {
    return 'Referencia inválida. Debe tener formato PAY-timestamp-randomString';
  }

  generateReferencia() {
    const timestamp = Date.now();
    const random = crypto.randomBytes(4).toString('hex').toUpperCase().slice(0, 5);
    return `PAY-${timestamp}-${random}`;
  }
}

// Contexto que usa las estrategias
class ValidationContext {
  constructor() {
    this.strategies = new Map();
    this.setupDefaultStrategies();
  }

  setupDefaultStrategies() {
    this.strategies.set('email', new EmailValidationStrategy());
    this.strategies.set('matricula', new MatriculaValidationStrategy());
    this.strategies.set('monto', new MontoValidationStrategy());
    this.strategies.set('nombre', new NombreValidationStrategy());
    this.strategies.set('carrera', new CarreraValidationStrategy());
    this.strategies.set('referencia', new ReferenciaValidationStrategy());
  }

  setStrategy(type, strategy) {
    this.strategies.set(type, strategy);
  }

  validate(type, data) {
    const strategy = this.strategies.get(type);
    if (!strategy) {
      throw new Error(`Estrategia de validación no encontrada: ${type}`);
    }
    
    return strategy.validate(data);
  }

  validateWithError(type, data) {
    const strategy = this.strategies.get(type);
    if (!strategy) {
      throw new Error(`Estrategia de validación no encontrada: ${type}`);
    }
    
    const isValid = strategy.validate(data);
    return {
      isValid,
      error: isValid ? null : strategy.getErrorMessage()
    };
  }

  // Validación completa de usuario
  validateUsuario(usuario) {
    const errors = [];
    
    const nombreValidation = this.validateWithError('nombre', usuario.nombre);
    if (!nombreValidation.isValid) errors.push(nombreValidation.error);
    
    const emailValidation = this.validateWithError('email', usuario.email);
    if (!emailValidation.isValid) errors.push(emailValidation.error);
    
    const matriculaValidation = this.validateWithError('matricula', usuario.matricula);
    if (!matriculaValidation.isValid) errors.push(matriculaValidation.error);
    
    const carreraValidation = this.validateWithError('carrera', usuario.carrera);
    if (!carreraValidation.isValid) errors.push(carreraValidation.error);
    
    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }

  // Validación completa de pago
  validatePago(pago) {
    const errors = [];
    
    if (!pago.usuario_id || pago.usuario_id <= 0) {
      errors.push('Usuario ID es requerido y debe ser mayor a 0');
    }
    
    if (!pago.concepto || pago.concepto.trim().length < 3) {
      errors.push('Concepto es requerido y debe tener al menos 3 caracteres');
    }
    
    const montoValidation = this.validateWithError('monto', pago.monto);
    if (!montoValidation.isValid) errors.push(montoValidation.error);
    
    if (pago.referencia) {
      const referenciaValidation = this.validateWithError('referencia', pago.referencia);
      if (!referenciaValidation.isValid) errors.push(referenciaValidation.error);
    }
    
    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }

  getAvailableStrategies() {
    return Array.from(this.strategies.keys());
  }
}

// Singleton para uso global
class ValidationService {
  constructor() {
    if (ValidationService.instance) {
      return ValidationService.instance;
    }
    
    this.context = new ValidationContext();
    ValidationService.instance = this;
  }

  static getInstance() {
    if (!ValidationService.instance) {
      ValidationService.instance = new ValidationService();
    }
    return ValidationService.instance;
  }

  validate(type, data) {
    return this.context.validate(type, data);
  }

  validateUsuario(usuario) {
    return this.context.validateUsuario(usuario);
  }

  validatePago(pago) {
    return this.context.validatePago(pago);
  }
}

module.exports = {
  ValidationStrategy,
  EmailValidationStrategy,
  MatriculaValidationStrategy,
  MontoValidationStrategy,
  NombreValidationStrategy,
  CarreraValidationStrategy,
  ReferenciaValidationStrategy,
  ValidationContext,
  ValidationService
};
