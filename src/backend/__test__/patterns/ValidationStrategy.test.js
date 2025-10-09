/**
 * Pruebas unitarias para ValidationStrategy Pattern
 * Cobertura completa del patrón Strategy
 */

const {
  ValidationStrategy,
  EmailValidationStrategy,
  MatriculaValidationStrategy,
  MontoValidationStrategy,
  NombreValidationStrategy,
  CarreraValidationStrategy,
  ReferenciaValidationStrategy,
  ValidationContext,
  ValidationService
} = require('../../patterns/ValidationStrategy');

describe('ValidationStrategy Pattern', () => {
  
  describe('ValidationStrategy (Clase Base)', () => {
    it('debería ser una clase abstracta', () => {
      const strategy = new ValidationStrategy();
      
      expect(() => strategy.validate()).toThrow('Método validate debe ser implementado');
      expect(strategy.getErrorMessage()).toBe('Validación falló');
    });
  });

  describe('EmailValidationStrategy', () => {
    let strategy;

    beforeEach(() => {
      strategy = new EmailValidationStrategy();
    });

    it('debería validar emails correctos', () => {
      const validEmails = [
        'test@example.com',
        'user@domain.org',
        'admin@company.co.uk',
        'test.email@domain.com',
        'user+tag@domain.com'
      ];

      validEmails.forEach(email => {
        expect(strategy.validate(email)).toBe(true);
      });
    });

    it('debería rechazar emails inválidos', () => {
      const invalidEmails = [
        'invalid-email',
        '@domain.com',
        'user@',
        'user@domain',
        'user..name@domain.com',
        'user@domain..com'
      ];

      invalidEmails.forEach(email => {
        expect(strategy.validate(email)).toBe(false);
      });
    });

    it('debería retornar mensaje de error correcto', () => {
      expect(strategy.getErrorMessage()).toBe('Email inválido. Debe tener formato válido (ejemplo@dominio.com)');
    });
  });

  describe('MatriculaValidationStrategy', () => {
    let strategy;

    beforeEach(() => {
      strategy = new MatriculaValidationStrategy();
    });

    it('debería validar matrículas correctas', () => {
      const validMatriculas = [
        '2024001',
        '2024999',
        '2023100',
        '2025001'
      ];

      validMatriculas.forEach(matricula => {
        expect(strategy.validate(matricula)).toBe(true);
      });
    });

    it('debería rechazar matrículas inválidas', () => {
      const invalidMatriculas = [
        '2023001', // Año muy antiguo
        '2030001', // Año futuro
        '20240001', // Demasiados dígitos
        '202401', // Muy pocos dígitos
        'abcd001', // No numérico
        '2024abc' // Contiene letras
      ];

      invalidMatriculas.forEach(matricula => {
        expect(strategy.validate(matricula)).toBe(false);
      });
    });

    it('debería validar año correctamente', () => {
      expect(strategy.validateYear('2024001')).toBe(true);
      expect(strategy.validateYear('2030001')).toBe(false);
      expect(strategy.validateYear('2019001')).toBe(false);
    });

    it('debería validar secuencia correctamente', () => {
      expect(strategy.validateSequence('2024001')).toBe(true);
      expect(strategy.validateSequence('2024999')).toBe(true);
      expect(strategy.validateSequence('2024000')).toBe(false);
      expect(strategy.validateSequence('2025000')).toBe(false);
    });

    it('debería retornar mensaje de error correcto', () => {
      expect(strategy.getErrorMessage()).toBe('Matrícula inválida. Debe tener formato YYYYNNN (ej: 2024001)');
    });
  });

  describe('MontoValidationStrategy', () => {
    let strategy;

    beforeEach(() => {
      strategy = new MontoValidationStrategy(1, 50000);
    });

    it('debería validar montos correctos', () => {
      const validMontos = [
        1,
        100,
        1000.50,
        25000,
        50000
      ];

      validMontos.forEach(monto => {
        expect(strategy.validate(monto)).toBe(true);
      });
    });

    it('debería rechazar montos inválidos', () => {
      const invalidMontos = [
        0, // Muy bajo
        -100, // Negativo
        50001, // Muy alto
        100.999, // Más de 2 decimales
        'abc', // No numérico
        null,
        undefined
      ];

      invalidMontos.forEach(monto => {
        expect(strategy.validate(monto)).toBe(false);
      });
    });

    it('debería retornar mensaje de error correcto', () => {
      expect(strategy.getErrorMessage()).toBe('Monto inválido. Debe estar entre $1 y $50000 con máximo 2 decimales');
    });
  });

  describe('NombreValidationStrategy', () => {
    let strategy;

    beforeEach(() => {
      strategy = new NombreValidationStrategy();
    });

    it('debería validar nombres correctos', () => {
      const validNombres = [
        'Ana García',
        'Carlos López Hernández',
        'María José Fernández',
        'José María de la Cruz',
        'Ángela Méndez'
      ];

      validNombres.forEach(nombre => {
        expect(strategy.validate(nombre)).toBe(true);
      });
    });

    it('debería rechazar nombres inválidos', () => {
      const invalidNombres = [
        'Ana', // Solo una palabra
        'A', // Muy corto
        'José123', // Contiene números
        'María@García', // Contiene símbolos
        '', // Vacío
        '   ', // Solo espacios
        null,
        undefined,
        'Este es un nombre extremadamente largo que excede los cien caracteres permitidos por la validación del sistema de inscripciones universitarias' // Muy largo
      ];

      invalidNombres.forEach(nombre => {
        expect(strategy.validate(nombre)).toBe(false);
      });
    });

    it('debería retornar mensaje de error correcto', () => {
      expect(strategy.getErrorMessage()).toBe('Nombre inválido. Debe tener al menos 2 palabras, solo letras y espacios, entre 5 y 100 caracteres');
    });
  });

  describe('CarreraValidationStrategy', () => {
    let strategy;

    beforeEach(() => {
      strategy = new CarreraValidationStrategy();
    });

    it('debería validar carreras correctas', () => {
      const validCarreras = [
        'Ingeniería en Software',
        'Administración',
        'Contaduría',
        'Mercadotecnia',
        'Diseño Gráfico',
        'Gastronomía',
        'Turismo',
        'Ingeniería Industrial',
        'Ingeniería en Mecatrónica'
      ];

      validCarreras.forEach(carrera => {
        expect(strategy.validate(carrera)).toBe(true);
      });
    });

    it('debería rechazar carreras inválidas', () => {
      const invalidCarreras = [
        'Carrera Inexistente',
        'Programación',
        'Software Engineering',
        '',
        null,
        undefined
      ];

      invalidCarreras.forEach(carrera => {
        expect(strategy.validate(carrera)).toBe(false);
      });
    });

    it('debería retornar carreras válidas', () => {
      const carreras = strategy.getCarrerasValidas();
      expect(carreras).toHaveLength(10);
      expect(carreras).toContain('Ingeniería en Software');
      expect(carreras).toContain('Administración');
    });

    it('debería retornar mensaje de error correcto', () => {
      const expectedMessage = 'Carrera inválida. Debe ser una de: ' + strategy.getCarrerasValidas().join(', ');
      expect(strategy.getErrorMessage()).toBe(expectedMessage);
    });
  });

  describe('ReferenciaValidationStrategy', () => {
    let strategy;

    beforeEach(() => {
      strategy = new ReferenciaValidationStrategy();
    });

    it('debería validar referencias correctas', () => {
      const validReferencias = [
        'PAY-1234567890123-ABCDE',
        'PAY-9876543210987-12345',
        'PAY-1111111111111-ABC12'
      ];

      validReferencias.forEach(referencia => {
        expect(strategy.validate(referencia)).toBe(true);
      });
    });

    it('debería rechazar referencias inválidas', () => {
      const invalidReferencias = [
        'PAY-123-ABC', // Formato incorrecto
        'REF-1234567890123-ABCDE', // Prefijo incorrecto
        'PAY-1234567890123-ABC', // Random string muy corto
        'PAY-1234567890123-ABCDEF', // Random string muy largo
        'PAY-abc-ABCDE', // Timestamp no numérico
        '',
        null,
        undefined
      ];

      invalidReferencias.forEach(referencia => {
        expect(strategy.validate(referencia)).toBe(false);
      });
    });

    it('debería generar referencia válida', () => {
      const referencia = strategy.generateReferencia();
      expect(strategy.validate(referencia)).toBe(true);
      expect(referencia).toMatch(/^PAY-\d{13}-[A-Z0-9]{5}$/);
    });

    it('debería retornar mensaje de error correcto', () => {
      expect(strategy.getErrorMessage()).toBe('Referencia inválida. Debe tener formato PAY-timestamp-randomString');
    });
  });

  describe('ValidationContext', () => {
    let context;

    beforeEach(() => {
      context = new ValidationContext();
    });

    it('debería inicializar con estrategias por defecto', () => {
      expect(context.strategies.has('email')).toBe(true);
      expect(context.strategies.has('matricula')).toBe(true);
      expect(context.strategies.has('monto')).toBe(true);
      expect(context.strategies.has('nombre')).toBe(true);
      expect(context.strategies.has('carrera')).toBe(true);
      expect(context.strategies.has('referencia')).toBe(true);
    });

    it('debería validar con estrategia específica', () => {
      expect(context.validate('email', 'test@example.com')).toBe(true);
      expect(context.validate('email', 'invalid-email')).toBe(false);
      expect(context.validate('matricula', '2024001')).toBe(true);
      expect(context.validate('matricula', 'invalid')).toBe(false);
    });

    it('debería validar con mensaje de error', () => {
      const result = context.validateWithError('email', 'test@example.com');
      expect(result).toEqual({ isValid: true, error: null });

      const invalidResult = context.validateWithError('email', 'invalid-email');
      expect(invalidResult).toEqual({
        isValid: false,
        error: 'Email inválido. Debe tener formato válido (ejemplo@dominio.com)'
      });
    });

    it('debería validar usuario completo', () => {
      const usuarioValido = {
        nombre: 'Ana García',
        email: 'ana@utt.edu.mx',
        matricula: '2024001',
        carrera: 'Ingeniería en Software'
      };

      const resultado = context.validateUsuario(usuarioValido);
      expect(resultado.isValid).toBe(true);
      expect(resultado.errors).toHaveLength(0);

      const usuarioInvalido = {
        nombre: 'Ana',
        email: 'invalid-email',
        matricula: 'invalid',
        carrera: 'Carrera Inexistente'
      };

      const resultadoInvalido = context.validateUsuario(usuarioInvalido);
      expect(resultadoInvalido.isValid).toBe(false);
      expect(resultadoInvalido.errors).toHaveLength(4);
    });

    it('debería validar pago completo', () => {
      const pagoValido = {
        usuario_id: 1,
        concepto: 'Inscripción Semestral',
        monto: 1500.50,
        referencia: 'PAY-1234567890123-ABCDE'
      };

      const resultado = context.validatePago(pagoValido);
      expect(resultado.isValid).toBe(true);
      expect(resultado.errors).toHaveLength(0);

      const pagoInvalido = {
        usuario_id: 0,
        concepto: 'AB',
        monto: -100,
        referencia: 'INVALID-REF'
      };

      const resultadoInvalido = context.validatePago(pagoInvalido);
      expect(resultadoInvalido.isValid).toBe(false);
      expect(resultadoInvalido.errors.length).toBeGreaterThan(0);
    });

    it('debería permitir agregar estrategia personalizada', () => {
      const customStrategy = {
        validate: (data) => data === 'custom',
        getErrorMessage: () => 'Custom error'
      };

      context.setStrategy('custom', customStrategy);
      expect(context.validate('custom', 'custom')).toBe(true);
      expect(context.validate('custom', 'other')).toBe(false);
    });

    it('debería lanzar error para estrategia no encontrada', () => {
      expect(() => {
        context.validate('nonexistent', 'data');
      }).toThrow('Estrategia de validación no encontrada: nonexistent');
    });

    it('debería listar estrategias disponibles', () => {
      const strategies = context.getAvailableStrategies();
      expect(strategies).toContain('email');
      expect(strategies).toContain('matricula');
      expect(strategies).toContain('monto');
      expect(strategies).toContain('nombre');
      expect(strategies).toContain('carrera');
      expect(strategies).toContain('referencia');
    });
  });

  describe('ValidationService (Singleton)', () => {
    it('debería ser singleton', () => {
      const instance1 = ValidationService.getInstance();
      const instance2 = ValidationService.getInstance();
      
      expect(instance1).toBe(instance2);
    });

    it('debería validar usuario usando contexto', () => {
      const service = ValidationService.getInstance();
      const usuario = {
        nombre: 'Ana García',
        email: 'ana@utt.edu.mx',
        matricula: '2024001',
        carrera: 'Ingeniería en Software'
      };

      const resultado = service.validateUsuario(usuario);
      expect(resultado.isValid).toBe(true);
    });

    it('debería validar pago usando contexto', () => {
      const service = ValidationService.getInstance();
      const pago = {
        usuario_id: 1,
        concepto: 'Inscripción Semestral',
        monto: 1500.50
      };

      const resultado = service.validatePago(pago);
      expect(resultado.isValid).toBe(true);
    });

    it('debería validar tipo específico', () => {
      const service = ValidationService.getInstance();
      
      expect(service.validate('email', 'test@example.com')).toBe(true);
      expect(service.validate('email', 'invalid')).toBe(false);
      expect(service.validate('monto', 100)).toBe(true);
      expect(service.validate('monto', -50)).toBe(false);
    });
  });
});
